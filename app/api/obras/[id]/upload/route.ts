import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { NextRequest } from "next/server"
import Anthropic from "@anthropic-ai/sdk"
import path from "path"
import fs from "fs/promises"

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }

  const { id } = await params

  const obra = await prisma.obra.findFirst({
    where: { id, userId: session.user.id },
  })

  if (!obra) {
    return Response.json({ error: "Obra não encontrada" }, { status: 404 })
  }

  const formData = await request.formData()
  const file = formData.get("file") as File | null
  const tipo = (formData.get("tipo") as string) || "OUTRO"

  if (!file) {
    return Response.json({ error: "Arquivo não enviado" }, { status: 400 })
  }

  // Save file locally
  const uploadsDir = path.join(process.cwd(), "uploads", id)
  await fs.mkdir(uploadsDir, { recursive: true })

  const fileName = `${Date.now()}-${file.name.replace(/\s+/g, "_")}`
  const filePath = path.join(uploadsDir, fileName)
  const arrayBuffer = await file.arrayBuffer()
  await fs.writeFile(filePath, Buffer.from(arrayBuffer))

  const fileUrl = `/uploads/${id}/${fileName}`

  // Save doc record
  const doc = await prisma.documentoUpload.create({
    data: {
      obraId: id,
      nomeArquivo: file.name,
      url: fileUrl,
      tipo: tipo as "PLANTA" | "MEMORIAL" | "OUTRO",
      processado: false,
    },
  })

  // Process with Claude AI
  try {
    const fileBuffer = await fs.readFile(filePath)
    const base64 = fileBuffer.toString("base64")

    let mediaType: "application/pdf" | "image/jpeg" | "image/png" | "image/webp" =
      "application/pdf"
    if (file.type.includes("jpeg") || file.type.includes("jpg")) {
      mediaType = "image/jpeg"
    } else if (file.type.includes("png")) {
      mediaType = "image/png"
    } else if (file.type.includes("webp")) {
      mediaType = "image/webp"
    }

    const isPdf = mediaType === "application/pdf"

    const messageContent: Anthropic.MessageParam["content"] = []

    if (isPdf) {
      messageContent.push({
        type: "document",
        source: {
          type: "base64",
          media_type: "application/pdf",
          data: base64,
        },
      } as Anthropic.DocumentBlockParam)
    } else {
      messageContent.push({
        type: "image",
        source: {
          type: "base64",
          media_type: mediaType,
          data: base64,
        },
      } as Anthropic.ImageBlockParam)
    }

    messageContent.push({
      type: "text",
      text: `Você é um especialista em orçamento de construção civil brasileira com amplo conhecimento na tabela SINAPI.

Analise este documento (planta arquitetônica ou memorial descritivo) e extraia todos os quantitativos possíveis para orçamento de obra.

Para cada item encontrado, retorne um JSON com os seguintes campos:
- categoria: uma das opções: FUNDACAO, ALVENARIA, COBERTURA, INSTALACOES_ELETRICAS, INSTALACOES_HIDRAULICAS, ACABAMENTO, OUTROS
- descricao: descrição clara e objetiva do item
- unidade: unidade de medida (m², m³, m, kg, un, vb, etc.)
- quantidade: valor numérico estimado da quantidade
- custoUnitario: custo unitário estimado em reais brasileiros baseado em valores SINAPI e mercado 2024-2025
- custoTotal: resultado de quantidade × custoUnitario

Retorne APENAS um array JSON válido, sem nenhum texto adicional antes ou depois. Exemplo de formato:
[
  {
    "categoria": "FUNDACAO",
    "descricao": "Concreto armado para sapatas",
    "unidade": "m³",
    "quantidade": 12.5,
    "custoUnitario": 850.00,
    "custoTotal": 10625.00
  }
]

Se não conseguir extrair quantitativos do documento, retorne um array com itens genéricos baseados no tipo de construção aparente.`,
    })

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: messageContent,
        },
      ],
    })

    const text = response.content[0].type === "text" ? response.content[0].text : ""

    // Parse JSON response
    const jsonMatch = text.match(/\[[\s\S]*\]/)
    if (!jsonMatch) {
      throw new Error("Resposta da AI não contém JSON válido")
    }

    const itens = JSON.parse(jsonMatch[0]) as Array<{
      categoria: string
      descricao: string
      unidade: string
      quantidade: number
      custoUnitario: number
      custoTotal: number
    }>

    // Save items to DB
    for (const item of itens) {
      await prisma.itemOrcamento.create({
        data: {
          obraId: id,
          categoria: (item.categoria as "FUNDACAO" | "ALVENARIA" | "COBERTURA" | "INSTALACOES_ELETRICAS" | "INSTALACOES_HIDRAULICAS" | "ACABAMENTO" | "OUTROS") ?? "OUTROS",
          descricao: item.descricao,
          unidade: item.unidade,
          quantidade: item.quantidade,
          custoUnitario: item.custoUnitario,
          custoTotal: item.custoTotal,
          origem: "AI_GERADO",
        },
      })
    }

    // Recalculate orcamentoTotal
    const aggregate = await prisma.itemOrcamento.aggregate({
      where: { obraId: id },
      _sum: { custoTotal: true },
    })

    await Promise.all([
      prisma.obra.update({
        where: { id },
        data: {
          orcamentoTotal: aggregate._sum.custoTotal ?? 0,
          status: "EM_ANDAMENTO",
        },
      }),
      prisma.documentoUpload.update({
        where: { id: doc.id },
        data: { processado: true },
      }),
    ])

    return Response.json({
      success: true,
      documento: doc,
      itensGerados: itens.length,
    })
  } catch (err) {
    console.error("AI processing error:", err)

    await prisma.documentoUpload.update({
      where: { id: doc.id },
      data: { processado: false },
    })

    return Response.json(
      {
        error: "Erro ao processar documento com AI. O arquivo foi salvo mas não foi possível gerar o orçamento automaticamente.",
        documento: doc,
      },
      { status: 422 }
    )
  }
}
