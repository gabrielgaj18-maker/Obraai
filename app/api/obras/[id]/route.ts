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
    include: {
      itens: { orderBy: [{ categoria: "asc" }, { descricao: "asc" }] },
      gastos: { orderBy: { data: "desc" } },
      alertas: { orderBy: { createdAt: "desc" } },
      documentos: { orderBy: { createdAt: "desc" } },
    },
  })

  if (!obra) {
    return Response.json({ error: "Obra não encontrada" }, { status: 404 })
  }

  return Response.json(obra)
}

const updateObraSchema = z.object({
  nome: z.string().min(1).optional(),
  endereco: z.string().optional(),
  clienteNome: z.string().optional(),
  dataInicio: z.string().optional().nullable(),
  dataPrevisaoFim: z.string().optional().nullable(),
  status: z
    .enum(["ORCAMENTO", "EM_ANDAMENTO", "CONCLUIDA", "PAUSADA"])
    .optional(),
})

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }

  const { id } = await params

  const existing = await prisma.obra.findFirst({
    where: { id, userId: session.user.id },
  })

  if (!existing) {
    return Response.json({ error: "Obra não encontrada" }, { status: 404 })
  }

  const body = await request.json()
  const parsed = updateObraSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0].message }, { status: 400 })
  }

  const { dataInicio, dataPrevisaoFim, ...rest } = parsed.data

  const obra = await prisma.obra.update({
    where: { id },
    data: {
      ...rest,
      ...(dataInicio !== undefined
        ? { dataInicio: dataInicio ? new Date(dataInicio) : null }
        : {}),
      ...(dataPrevisaoFim !== undefined
        ? { dataPrevisaoFim: dataPrevisaoFim ? new Date(dataPrevisaoFim) : null }
        : {}),
    },
  })

  return Response.json(obra)
}
