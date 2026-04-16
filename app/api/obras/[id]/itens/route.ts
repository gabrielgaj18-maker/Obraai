import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { NextRequest } from "next/server"
import { z } from "zod"

export async function GET(
  _request: NextRequest,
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

  const itens = await prisma.itemOrcamento.findMany({
    where: { obraId: id },
    orderBy: [{ categoria: "asc" }, { descricao: "asc" }],
  })

  return Response.json(itens)
}

const itemSchema = z.object({
  categoria: z.enum([
    "FUNDACAO",
    "ALVENARIA",
    "COBERTURA",
    "INSTALACOES_ELETRICAS",
    "INSTALACOES_HIDRAULICAS",
    "ACABAMENTO",
    "OUTROS",
  ]),
  descricao: z.string().min(1),
  unidade: z.string().min(1),
  quantidade: z.number().positive(),
  custoUnitario: z.number().positive(),
  origem: z.enum(["AI_GERADO", "MANUAL"]).default("MANUAL"),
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

  const body = await request.json()

  // Handle bulk insert (array) or single
  const items = Array.isArray(body) ? body : [body]

  const results = []
  for (const item of items) {
    const parsed = itemSchema.safeParse(item)
    if (!parsed.success) continue

    const custoTotal = parsed.data.quantidade * parsed.data.custoUnitario

    const created = await prisma.itemOrcamento.create({
      data: {
        obraId: id,
        ...parsed.data,
        custoTotal,
      },
    })
    results.push(created)
  }

  // Recalculate orcamentoTotal
  const aggregate = await prisma.itemOrcamento.aggregate({
    where: { obraId: id },
    _sum: { custoTotal: true },
  })

  await prisma.obra.update({
    where: { id },
    data: { orcamentoTotal: aggregate._sum.custoTotal ?? 0 },
  })

  return Response.json(results, { status: 201 })
}
