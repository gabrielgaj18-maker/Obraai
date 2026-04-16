import { NextRequest } from "next/server"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const registerSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = registerSchema.safeParse(body)

    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      )
    }

    const { name, email, password } = parsed.data

    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return Response.json(
        { error: "Este email já está cadastrado." },
        { status: 409 }
      )
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const trialEndsAt = new Date()
    trialEndsAt.setDate(trialEndsAt.getDate() + 14)

    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        plan: "PROFISSIONAL",
        trialEndsAt,
      },
    })

    return Response.json({ success: true }, { status: 201 })
  } catch (err) {
    console.error("Register error:", err)
    return Response.json(
      { error: "Erro interno. Tente novamente." },
      { status: 500 }
    )
  }
}
