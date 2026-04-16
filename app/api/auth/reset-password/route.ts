import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { z } from "zod"

const schema = z.object({
  token: z.string().min(1),
  email: z.string().email(),
  newPassword: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = schema.safeParse(body)

    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      )
    }

    const { token, email, newPassword } = parsed.data

    const verificationToken = await prisma.verificationToken.findFirst({
      where: { identifier: email, token },
    })

    if (!verificationToken) {
      return Response.json(
        { error: "Token inválido ou expirado." },
        { status: 400 }
      )
    }

    if (verificationToken.expires < new Date()) {
      await prisma.verificationToken.delete({
        where: { identifier_token: { identifier: email, token } },
      })
      return Response.json(
        { error: "Este link expirou. Solicite um novo email de recuperação." },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({ where: { email } })

    if (!user) {
      return Response.json({ error: "Usuário não encontrado." }, { status: 404 })
    }

    const passwordHash = await bcrypt.hash(newPassword, 12)

    await Promise.all([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordHash },
      }),
      prisma.verificationToken.delete({
        where: { identifier_token: { identifier: email, token } },
      }),
    ])

    return Response.json({ success: true })
  } catch (err) {
    console.error("Reset password error:", err)
    return Response.json({ error: "Erro interno. Tente novamente." }, { status: 500 })
  }
}
