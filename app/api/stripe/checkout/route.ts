import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { NextRequest } from "next/server"
import Stripe from "stripe"
import { z } from "zod"

const schema = z.object({
  plan: z.enum(["STARTER", "PROFISSIONAL", "AVANCADO"]),
})

export async function POST(request: NextRequest) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2026-03-25.dahlia",
  })

  const PRICE_MAP: Record<string, string | undefined> = {
    STARTER: process.env.STRIPE_PRICE_STARTER,
    PROFISSIONAL: process.env.STRIPE_PRICE_PROFISSIONAL,
    AVANCADO: process.env.STRIPE_PRICE_AVANCADO,
  }
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }

  const body = await request.json()
  const parsed = schema.safeParse(body)

  if (!parsed.success) {
    return Response.json({ error: "Plano inválido" }, { status: 400 })
  }

  const { plan } = parsed.data
  const priceId = PRICE_MAP[plan]

  if (!priceId) {
    return Response.json(
      { error: "Configuração de preço não encontrada." },
      { status: 500 }
    )
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  })

  if (!user) {
    return Response.json({ error: "Usuário não encontrado" }, { status: 404 })
  }

  let customerId = user.stripeCustomerId

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      name: user.name ?? undefined,
      metadata: { userId: user.id },
    })
    customerId = customer.id

    await prisma.user.update({
      where: { id: user.id },
      data: { stripeCustomerId: customerId },
    })
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXTAUTH_URL}/dashboard/plano?success=true`,
    cancel_url: `${process.env.NEXTAUTH_URL}/dashboard/plano?canceled=true`,
    metadata: {
      userId: user.id,
      plan,
    },
  })

  return Response.json({ url: checkoutSession.url })
}
