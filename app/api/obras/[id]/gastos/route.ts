import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { NextRequest } from "next/server"
import { z } from "zod"
import { verificarAlertas } from "@/lib/alertas"

const gastoSchema = z.object({
  descricao: z.string().min(1),
  valor: z.number().positive(),
  data: z.string(),
  itemOrcamentoId: z.string().optional().nullable(),
  comprovante: z.string().optional().nullable(),
  criadoPor: z.string().optional(),
})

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

  const gastos = await prisma.lancamentoGasto.findMany({
    where: { obraId: id },
    include: {
      itemOrcamento: { select: { descricao: true, categoria: true } },
    },
    orderBy: { data: "desc" },
  })

  return Response.json(gastos)
}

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
  const parsed = gastoSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0].message }, { status: 400 })
  }

  const gasto = await prisma.lancamentoGasto.create({
    data: {
      obraId: id,
      descricao: parsed.data.descricao,
      valor: parsed.data.valor,
      data: new Date(parsed.data.data),
      itemOrcamentoId: parsed.data.itemOrcamentoId || null,
      comprovante: parsed.data.comprovante || null,
      criadoPor: session.user.name || session.user.email,
    },
  })

  // Recalculate gastoReal
  const aggregate = await prisma.lancamentoGasto.aggregate({
    where: { obraId: id },
    _sum: { valor: true },
  })

  await prisma.obra.update({
    where: { id },
    data: { gastoReal: aggregate._sum.valor ?? 0 },
  })

  // Check alerts
  await verificarAlertas(id)

  return Response.json(gasto, { status: 201 })
}
