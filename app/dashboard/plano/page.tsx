"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, Loader2, Crown, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { toast } from "sonner"

const plans = [
  {
    id: "STARTER",
    name: "Starter",
    price: "R$ 297",
    period: "/mês",
    description: "Para construtoras iniciando",
    features: [
      "Até 3 obras ativas",
      "Geração de orçamento com AI",
      "Controle de gastos",
      "Alertas de desvio",
      "Exportação em PDF",
    ],
  },
  {
    id: "PROFISSIONAL",
    name: "Profissional",
    price: "R$ 597",
    period: "/mês",
    description: "Para construtoras em crescimento",
    features: [
      "Até 10 obras ativas",
      "Tudo do Starter",
      "Análise de plantas e memoriais",
      "Indicadores avançados",
      "Suporte prioritário",
    ],
  },
  {
    id: "AVANCADO",
    name: "Avançado",
    price: "R$ 997",
    period: "/mês",
    description: "Para construtoras consolidadas",
    features: [
      "Até 20 obras ativas",
      "Tudo do Profissional",
      "Múltiplos usuários",
      "Relatórios personalizados",
      "Gerente de conta dedicado",
    ],
  },
]

function PlanoContent() {
  const searchParams = useSearchParams()
  const [currentPlan, setCurrentPlan] = useState<string | null>(null)
  const [trialEndsAt, setTrialEndsAt] = useState<string | null>(null)
  const [loading, setLoading] = useState<string | null>(null)
  const [fetchingPlan, setFetchingPlan] = useState(true)

  const success = searchParams.get("success")
  const canceled = searchParams.get("canceled")

  useEffect(() => {
    if (success) {
      toast.success("Assinatura ativada com sucesso!")
    }
    if (canceled) {
      toast.error("Pagamento cancelado.")
    }
  }, [success, canceled])

  useEffect(() => {
    fetch("/api/user/me")
      .then((r) => r.json())
      .then((data) => {
        setCurrentPlan(data.plan)
        setTrialEndsAt(data.trialEndsAt)
        setFetchingPlan(false)
      })
      .catch(() => setFetchingPlan(false))
  }, [])

  async function handleSelectPlan(planId: string) {
    setLoading(planId)
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId }),
      })

      const data = await res.json()

      if (res.ok && data.url) {
        window.location.href = data.url
      } else {
        toast.error(data.error || "Erro ao iniciar pagamento.")
      }
    } catch {
      toast.error("Erro de conexão.")
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold">Meu Plano</h1>
        <p className="text-muted-foreground">Gerencie sua assinatura</p>
      </div>

      {trialEndsAt && new Date(trialEndsAt) > new Date() && (
        <Alert>
          <Crown className="h-4 w-4 text-primary" />
          <AlertDescription>
            Você está no <strong>trial gratuito</strong>. Expira em{" "}
            <strong>
              {new Date(trialEndsAt).toLocaleDateString("pt-BR")}
            </strong>
            . Assine um plano para continuar usando após o trial.
          </AlertDescription>
        </Alert>
      )}

      {currentPlan && (
        <div className="flex items-center gap-2 p-4 bg-primary/5 border border-primary/20 rounded-lg">
          <Crown className="w-5 h-5 text-primary" />
          <span className="text-sm">
            Seu plano atual:{" "}
            <strong className="text-primary">
              {plans.find((p) => p.id === currentPlan)?.name || currentPlan}
            </strong>
          </span>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const isCurrent = currentPlan === plan.id
          const isLoading = loading === plan.id

          return (
            <Card
              key={plan.id}
              className={`relative ${isCurrent ? "border-primary shadow-md" : ""}`}
            >
              {isCurrent && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-white border-0 px-3">
                    Plano atual
                  </Badge>
                </div>
              )}
              <CardHeader className="pt-8">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <p className="text-sm text-muted-foreground">{plan.description}</p>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground text-sm">{plan.period}</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>

                {isCurrent ? (
                  <Button variant="outline" className="w-full" disabled>
                    <CheckCircle className="w-4 h-4 mr-2 text-primary" />
                    Plano Ativo
                  </Button>
                ) : fetchingPlan ? (
                  <Button variant="outline" className="w-full" disabled>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Carregando...
                  </Button>
                ) : (
                  <Button
                    className="w-full bg-primary hover:bg-primary/90"
                    onClick={() => handleSelectPlan(plan.id)}
                    disabled={!!loading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Redirecionando...
                      </>
                    ) : (
                      "Assinar"
                    )}
                  </Button>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription className="text-sm">
          Os pagamentos são processados com segurança pelo Stripe. Você pode
          cancelar ou mudar de plano a qualquer momento.
        </AlertDescription>
      </Alert>
    </div>
  )
}

export default function PlanoPage() {
  return (
    <Suspense fallback={null}>
      <PlanoContent />
    </Suspense>
  )
}
