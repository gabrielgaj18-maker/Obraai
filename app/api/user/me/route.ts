import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      plan: true,
      trialEndsAt: true,
      nomeEmpresa: true,
      cnpj: true,
      logoUrl: true,
      createdAt: true,
    },
  })

  if (!user) {
    return Response.json({ error: "Usuário não encontrado" }, { status: 404 })
  }

  return Response.json(user)
}

export async function PUT(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }

  const body = await request.json()
  const { name, nomeEmpresa, cnpj } = body

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: {
      ...(name && { name }),
      ...(nomeEmpresa !== undefined && { nomeEmpresa }),
      ...(cnpj !== undefined && { cnpj }),
    },
    select: {
      id: true,
      name: true,
      email: true,
      plan: true,
      nomeEmpresa: true,
      cnpj: true,
    },
  })

  return Response.json(user)
}
