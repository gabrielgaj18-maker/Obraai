import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { NextRequest } from "next/server"
import { z } from "zod"
import { PLAN_LIMITS } from "@/lib/obra-utils"

const createObraSchema = z.object({
  nome: z.string().min(1),
  endereco: z.string().optional(),
  clienteNome: z.string().optional(),
  dataInicio: z.string().optional(),
  dataPrevisaoFim: z.string().optional(),
})

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }

  const obras = await prisma.obra.findMany({
    where: { userId: session.user.id },
    include: {
      alertas: { where: { lido: false } },
      _count: { select: { itens: true, gastos: true } },
    },
    orderBy: { updatedAt: "desc" },
  })

  return Response.json(obras)
}

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  })

  if (!user) {
    return Response.json({ error: "Usuário não encontrado" }, { status: 404 })
  }

  // Check plan limits
  const limit = PLAN_LIMITS[user.plan] ?? 3
  const activeCount = await prisma.obra.count({
    where: {
      userId: user.id,
      status: { in: ["ORCAMENTO", "EM_ANDAMENTO"] },
    },
  })

  if (activeCount >= limit) {
    return Response.json(
      {
        error: `Limite do plano atingido. Seu plano ${user.plan} permite até ${limit} obras ativas.`,
        limitReached: true,
      },
      { status: 403 }
    )
  }

  const body = await request.json()
  const parsed = createObraSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    )
  }

  const obra = await prisma.obra.create({
    data: {
      userId: session.user.id,
      nome: parsed.data.nome,
      endereco: parsed.data.endereco,
      clienteNome: parsed.data.clienteNome,
      dataInicio: parsed.data.dataInicio ? new Date(parsed.data.dataInicio) : undefined,
      dataPrevisaoFim: parsed.data.dataPrevisaoFim
        ? new Date(parsed.data.dataPrevisaoFim)
        : undefined,
    },
  })

  return Response.json(obra, { status: 201 })
}
