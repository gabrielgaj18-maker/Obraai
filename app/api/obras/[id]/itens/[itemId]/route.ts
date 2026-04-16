import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { NextRequest } from "next/server"
import { z } from "zod"

const updateSchema = z.object({
  descricao: z.string().min(1).optional(),
  unidade: z.string().optional(),
  quantidade: z.number().positive().optional(),
  custoUnitario: z.number().positive().optional(),
  categoria: z
    .enum([
      "FUNDACAO",
      "ALVENARIA",
      "COBERTURA",
      "INSTALACOES_ELETRICAS",
      "INSTALACOES_HIDRAULICAS",
      "ACABAMENTO",
      "OUTROS",
    ])
    .optional(),
})

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }

  const { id, itemId } = await params

  const obra = await prisma.obra.findFirst({
    where: { id, userId: session.user.id },
  })

  if (!obra) {
    return Response.json({ error: "Obra não encontrada" }, { status: 404 })
  }

  const body = await request.json()
  const parsed = updateSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0].message }, { status: 400 })
  }

  const existing = await prisma.itemOrcamento.findFirst({
    where: { id: itemId, obraId: id },
  })

  if (!existing) {
    return Response.json({ error: "Item não encontrado" }, { status: 404 })
  }

  const newQtd = parsed.data.quantidade ?? Number(existing.quantidade)
  const newCusto = parsed.data.custoUnitario ?? Number(existing.custoUnitario)
  const custoTotal = newQtd * newCusto

  const item = await prisma.itemOrcamento.update({
    where: { id: itemId },
    data: {
      ...parsed.data,
      custoTotal,
    },
  })

  // Recalculate orcamentoTotal
  const aggregate = await prisma.itemOrcamento.aggregate({
    where: { obraId: id },
    _sum: { custoTotal: true },
  })

  await prisma.obra.update({
    where: { id },
    data: { orcamentoTotal: aggregate._sum.custoTotal ?? 0 },
  })

  return Response.json(item)
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }

  const { id, itemId } = await params

  const obra = await prisma.obra.findFirst({
    where: { id, userId: session.user.id },
  })

  if (!obra) {
    return Response.json({ error: "Obra não encontrada" }, { status: 404 })
  }

  await prisma.itemOrcamento.deleteMany({
    where: { id: itemId, obraId: id },
  })

  const aggregate = await prisma.itemOrcamento.aggregate({
    where: { obraId: id },
    _sum: { custoTotal: true },
  })

  await prisma.obra.update({
    where: { id },
    data: { orcamentoTotal: aggregate._sum.custoTotal ?? 0 },
  })

  return Response.json({ success: true })
}
