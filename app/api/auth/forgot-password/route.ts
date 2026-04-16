import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import nodemailer from "nodemailer"
import { z } from "zod"

const schema = z.object({
  email: z.string().email(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = schema.safeParse(body)

    if (!parsed.success) {
      return Response.json({ error: "Email inválido" }, { status: 400 })
    }

    const { email } = parsed.data

    const user = await prisma.user.findUnique({ where: { email } })

    // Don't reveal if user exists
    if (!user) {
      return Response.json({ success: true })
    }

    // Generate reset token
    const token = crypto.randomUUID()
    const expires = new Date()
    expires.setHours(expires.getHours() + 1)

    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token,
        expires,
      },
    })

    const resetUrl = `${process.env.NEXTAUTH_URL}/nova-senha?token=${token}&email=${email}`

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_SERVER_HOST,
      port: Number(process.env.EMAIL_SERVER_PORT),
      auth: {
        user: process.env.EMAIL_SERVER_USER,
        pass: process.env.EMAIL_SERVER_PASSWORD,
      },
    })

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "Recuperação de senha — ObraAI",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #f97316;">Recuperar senha</h2>
          <p>Olá, ${user.name || ""}!</p>
          <p>Recebemos uma solicitação para redefinir a senha da sua conta ObraAI.</p>
          <p>Clique no botão abaixo para criar uma nova senha:</p>
          <a href="${resetUrl}" style="display: inline-block; background: #f97316; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin: 16px 0;">
            Redefinir senha
          </a>
          <p style="color: #666; font-size: 14px;">Este link expira em 1 hora. Se você não solicitou a recuperação, ignore este email.</p>
        </div>
      `,
    })

    return Response.json({ success: true })
  } catch (err) {
    console.error("Forgot password error:", err)
    return Response.json({ error: "Erro interno." }, { status: 500 })
  }
}
