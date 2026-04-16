import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { NextRequest } from "next/server"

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

  const alertas = await prisma.alerta.findMany({
    where: { obraId: id },
    orderBy: [{ lido: "asc" }, { createdAt: "desc" }],
  })

  return Response.json(alertas)
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }

  const { id } = await params
  const { alertaId, lido } = await request.json()

  const obra = await prisma.obra.findFirst({
    where: { id, userId: session.user.id },
  })

  if (!obra) {
    return Response.json({ error: "Obra não encontrada" }, { status: 404 })
  }

  if (alertaId) {
    await prisma.alerta.update({
      where: { id: alertaId },
      data: { lido },
    })
  } else {
    // Mark all as read
    await prisma.alerta.updateMany({
      where: { obraId: id },
      data: { lido: true },
    })
  }

  return Response.json({ success: true })
}
