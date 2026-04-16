import { NextRequest } from "next/server"
import Stripe from "stripe"
import { prisma } from "@/lib/prisma"

export async function POST(request: NextRequest) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2026-03-25.dahlia",
  })
  const body = await request.text()
  const signature = request.headers.get("stripe-signature")

  if (!signature) {
    return Response.json({ error: "Missing signature" }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET ?? ""
    )
  } catch (err) {
    console.error("Webhook signature verification failed:", err)
    return Response.json({ error: "Invalid signature" }, { status: 400 })
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session
      const userId = session.metadata?.userId
      const plan = session.metadata?.plan as "STARTER" | "PROFISSIONAL" | "AVANCADO" | undefined

      if (userId && plan && session.subscription) {
        await prisma.user.update({
          where: { id: userId },
          data: {
            plan,
            stripeSubscriptionId: session.subscription as string,
            trialEndsAt: null,
          },
        })
      }
      break
    }

    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription
      const customerId = sub.customer as string

      const user = await prisma.user.findFirst({
        where: { stripeCustomerId: customerId },
      })

      if (user) {
        const priceId = sub.items.data[0]?.price?.id
        let plan: "STARTER" | "PROFISSIONAL" | "AVANCADO" = "STARTER"

        if (priceId === process.env.STRIPE_PRICE_PROFISSIONAL) {
          plan = "PROFISSIONAL"
        } else if (priceId === process.env.STRIPE_PRICE_AVANCADO) {
          plan = "AVANCADO"
        }

        await prisma.user.update({
          where: { id: user.id },
          data: { plan, stripeSubscriptionId: sub.id },
        })
      }
      break
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription
      const customerId = sub.customer as string

      const user = await prisma.user.findFirst({
        where: { stripeCustomerId: customerId },
      })

      if (user) {
        await prisma.user.update({
          where: { id: user.id },
          data: { plan: "STARTER", stripeSubscriptionId: null },
        })
      }
      break
    }
  }

  return Response.json({ received: true })
}
