import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { NextRequest } from "next/server"
import bcrypt from "bcryptjs"
import { z } from "zod"

const schema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
})

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }

  const body = await request.json()
  const parsed = schema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: "Dados inválidos" }, { status: 400 })
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  })

  if (!user || !user.passwordHash) {
    return Response.json(
      { error: "Usuário não possui senha definida (login social)." },
      { status: 400 }
    )
  }

  const valid = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash)

  if (!valid) {
    return Response.json({ error: "Senha atual incorreta." }, { status: 400 })
  }

  const newHash = await bcrypt.hash(parsed.data.newPassword, 12)

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: newHash },
  })

  return Response.json({ success: true })
}
