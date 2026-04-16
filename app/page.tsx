import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  CheckCircle,
  Upload,
  Brain,
  BarChart3,
  AlertTriangle,
  Building2,
  FileText,
  TrendingUp,
  Clock,
  Shield,
  ArrowRight,
  Star,
} from "lucide-react"

const plans = [
  {
    name: "Starter",
    price: "R$ 297",
    period: "/mês",
    description: "Para construtoras iniciando a digitalização",
    features: [
      "Até 3 obras ativas",
      "Geração de orçamento com AI",
      "Controle de gastos",
      "Alertas de desvio",
      "Exportação em PDF",
      "Suporte por email",
    ],
    highlighted: false,
  },
  {
    name: "Profissional",
    price: "R$ 597",
    period: "/mês",
    description: "Para construtoras em crescimento",
    features: [
      "Até 10 obras ativas",
      "Tudo do Starter",
      "Análise de plantas e memoriais",
      "Indicadores avançados",
      "Projeção de custo final",
      "Suporte prioritário",
    ],
    highlighted: true,
  },
  {
    name: "Avançado",
    price: "R$ 997",
    period: "/mês",
    description: "Para construtoras consolidadas",
    features: [
      "Até 20 obras ativas",
      "Tudo do Profissional",
      "Múltiplos usuários",
      "Relatórios personalizados",
      "Integração com sistemas",
      "Gerente de conta dedicado",
    ],
    highlighted: false,
  },
]

const steps = [
  {
    number: "01",
    icon: <Upload className="w-8 h-8" />,
    title: "Upload da Planta ou Memorial",
    description:
      "Faça upload do PDF ou imagem da planta arquitetônica ou memorial descritivo da obra.",
  },
  {
    number: "02",
    icon: <Brain className="w-8 h-8" />,
    title: "AI Gera o Orçamento",
    description:
      "Nossa IA analisa o documento e extrai quantitativos automaticamente, gerando um orçamento detalhado com base em preços SINAPI.",
  },
  {
    number: "03",
    icon: <BarChart3 className="w-8 h-8" />,
    title: "Controle em Tempo Real",
    description:
      "Registre os gastos reais durante a execução e acompanhe desvios do orçamento com alertas automáticos.",
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b bg-white/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold">ObraAI</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <a href="#como-funciona" className="text-muted-foreground hover:text-foreground transition-colors">
              Como funciona
            </a>
            <a href="#precos" className="text-muted-foreground hover:text-foreground transition-colors">
              Preços
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Entrar</Button>
            </Link>
            <Link href="/cadastro">
              <Button size="sm" className="bg-primary hover:bg-primary/90">
                Começar grátis
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-amber-50 via-orange-50 to-white py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <Badge className="mb-6 bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100">
            ✨ Powered by Claude AI
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-gray-900 mb-6">
            Orçamento de obra em{" "}
            <span className="text-primary">minutos</span>,<br />
            controle de custo em{" "}
            <span className="text-primary">tempo real</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Faça upload da planta ou memorial descritivo e receba um orçamento completo gerado por AI.
            Acompanhe os gastos reais e evite estouros de orçamento.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/cadastro">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-white px-8 h-12 text-base">
                Começar trial grátis de 14 dias
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="#como-funciona">
              <Button size="lg" variant="outline" className="px-8 h-12 text-base">
                Ver como funciona
              </Button>
            </Link>
          </div>
          <p className="text-sm text-muted-foreground">
            Sem necessidade de cartão de crédito • 14 dias grátis • Cancele quando quiser
          </p>

          {/* Mock Dashboard Preview */}
          <div className="mt-16 relative mx-auto max-w-4xl">
            <div className="bg-white rounded-xl shadow-2xl border overflow-hidden">
              <div className="bg-gray-100 h-8 flex items-center px-4 gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
                <div className="mx-auto bg-white rounded px-4 py-0.5 text-xs text-gray-500">
                  app.obraai.com.br/dashboard
                </div>
              </div>
              <div className="p-6 grid grid-cols-4 gap-4">
                {[
                  { label: "Obras Ativas", value: "8", color: "text-primary" },
                  { label: "Total Orçado", value: "R$ 2,4M", color: "text-blue-600" },
                  { label: "Total Gasto", value: "R$ 1,8M", color: "text-green-600" },
                  { label: "Desvio Médio", value: "+3,2%", color: "text-orange-600" },
                ].map((stat) => (
                  <div key={stat.label} className="bg-gray-50 rounded-lg p-4 text-center">
                    <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                    <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>
              <div className="px-6 pb-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium">Residencial Jardins — Fase 2</span>
                    <span className="text-green-600 font-medium">No prazo</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full" style={{ width: "73%" }} />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>R$ 730.000 / R$ 1.000.000</span>
                    <span>73% consumido</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Cansado de perder dinheiro em obras?
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              A maioria das construtoras ainda gerencia obras com planilhas desatualizadas
              e orçamentos feitos no &ldquo;olhômetro&rdquo;.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <FileText className="w-8 h-8 text-red-400" />,
                title: "Orçamentos imprecisos",
                description:
                  "Horas estimando quantitativos manualmente, com alto risco de erros que custam caro na execução.",
              },
              {
                icon: <AlertTriangle className="w-8 h-8 text-yellow-400" />,
                title: "Surpresas no bolso",
                description:
                  "Sem controle financeiro em tempo real, os estouros de orçamento só aparecem quando já é tarde demais.",
              },
              {
                icon: <Clock className="w-8 h-8 text-orange-400" />,
                title: "Tempo desperdiçado",
                description:
                  "Construtor gasta mais tempo com papelada e planilhas do que gerenciando a obra de verdade.",
              },
            ].map((problem) => (
              <div key={problem.title} className="text-center">
                <div className="flex justify-center mb-4">{problem.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{problem.title}</h3>
                <p className="text-gray-400">{problem.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="como-funciona" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-amber-100 text-amber-800 border-amber-200">
              Como funciona
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Do upload ao controle total em 3 passos
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Nossa AI lê os seus documentos técnicos e transforma em um orçamento profissional
              em minutos, não em dias.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 relative">
            {steps.map((step) => (
              <div key={step.number} className="text-center relative">
                <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-6 mx-auto">
                  {step.icon}
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-primary text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {step.number.slice(-1)}
                  </span>
                </div>
                <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-amber-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Tudo que você precisa para uma obra sem surpresas
            </h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: <Brain className="w-6 h-6 text-primary" />,
                title: "Orçamento com AI",
                description: "Claude AI analisa plantas e memoriais e gera orçamentos detalhados com preços SINAPI.",
              },
              {
                icon: <BarChart3 className="w-6 h-6 text-primary" />,
                title: "Controle Financeiro",
                description: "Compare orçado vs. realizado em tempo real com gráficos intuitivos.",
              },
              {
                icon: <AlertTriangle className="w-6 h-6 text-primary" />,
                title: "Alertas Inteligentes",
                description: "Receba alertas automáticos quando itens ultrapassam 110% do orçado.",
              },
              {
                icon: <TrendingUp className="w-6 h-6 text-primary" />,
                title: "Projeções de Custo",
                description: "Veja a projeção do custo final baseada no ritmo atual de gastos.",
              },
              {
                icon: <FileText className="w-6 h-6 text-primary" />,
                title: "Exportação em PDF",
                description: "Gere relatórios profissionais de orçamento para clientes e bancos.",
              },
              {
                icon: <Shield className="w-6 h-6 text-primary" />,
                title: "Dados Seguros",
                description: "Seus projetos protegidos com criptografia e backups automáticos.",
              },
            ].map((feature) => (
              <Card key={feature.title} className="border-0 shadow-sm">
                <CardHeader className="pb-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-3">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="precos" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-amber-100 text-amber-800 border-amber-200">
              Preços
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Planos para toda construtora
            </h2>
            <p className="text-muted-foreground text-lg">
              Comece com 14 dias grátis. Sem cartão de crédito.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <Card
                key={plan.name}
                className={`relative ${
                  plan.highlighted
                    ? "border-primary shadow-xl scale-105"
                    : "border-gray-200"
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary text-white border-0 px-4">
                      Mais popular
                    </Badge>
                  </div>
                )}
                <CardHeader className="pt-8">
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{plan.description}</p>
                  <div className="flex items-baseline gap-1 mt-4">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link href="/cadastro">
                    <Button
                      className={`w-full ${
                        plan.highlighted
                          ? "bg-primary hover:bg-primary/90 text-white"
                          : ""
                      }`}
                      variant={plan.highlighted ? "default" : "outline"}
                    >
                      Começar grátis
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">O que construtores dizem</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Carlos Mendes",
                role: "Diretor, Construtora Mendes SP",
                text: "Reduzi o tempo de orçamento de 3 dias para 30 minutos. A IA acertou 94% dos quantitativos da última obra.",
                rating: 5,
              },
              {
                name: "Ana Rodrigues",
                role: "Engenheira Civil, AR Engenharia",
                text: "Os alertas de desvio me salvaram de um estouro de R$ 80.000 em uma obra. Ferramenta indispensável.",
                rating: 5,
              },
              {
                name: "Roberto Alves",
                role: "CEO, Alves Construções",
                text: "Gerencio 8 obras simultâneas com muito mais controle. Minha equipe adora os relatórios automáticos.",
                rating: 5,
              },
            ].map((testimonial) => (
              <Card key={testimonial.name} className="border-0 shadow-sm">
                <CardContent className="pt-6">
                  <div className="flex mb-3">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-gray-700 mb-4 italic">
                    &ldquo;{testimonial.text}&rdquo;
                  </p>
                  <div>
                    <div className="font-semibold text-sm">{testimonial.name}</div>
                    <div className="text-xs text-muted-foreground">{testimonial.role}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary">
        <div className="max-w-4xl mx-auto px-4 text-center text-white">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Pronto para transformar sua gestão de obras?
          </h2>
          <p className="text-white/80 text-lg mb-8">
            Comece hoje com 14 dias grátis. Sem cartão de crédito. Cancele quando quiser.
          </p>
          <Link href="/cadastro">
            <Button
              size="lg"
              className="bg-white text-primary hover:bg-gray-100 px-8 h-12 text-base font-semibold"
            >
              Criar conta gratuita
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-white font-bold text-xl">ObraAI</span>
            </div>
            <div className="flex gap-6 text-sm">
              <a href="#" className="hover:text-white transition-colors">Privacidade</a>
              <a href="#" className="hover:text-white transition-colors">Termos</a>
              <a href="#" className="hover:text-white transition-colors">Contato</a>
            </div>
            <p className="text-sm">
              © 2025 ObraAI. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
