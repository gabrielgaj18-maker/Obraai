import { auth } from "@/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  HardHat,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  Plus,
  ArrowRight,
  Bell,
} from "lucide-react"
import { formatCurrency, formatDesvio, getStatusColor, getStatusLabel } from "@/lib/obra-utils"
import { differenceInDays } from "date-fns"

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const userId = session.user.id

  const [obras, alertas, totals, totalObrasAtivas] = await Promise.all([
    prisma.obra.findMany({
      where: { userId },
      include: { alertas: { where: { lido: false } } },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
    prisma.alerta.findMany({
      where: { obra: { userId }, lido: false },
      include: { obra: { select: { nome: true } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.obra.aggregate({
      where: { userId },
      _sum: { orcamentoTotal: true, gastoReal: true },
    }),
    prisma.obra.count({
      where: { userId, status: { in: ["ORCAMENTO", "EM_ANDAMENTO"] } },
    }),
  ])

  const totalOrcado = Number(totals._sum.orcamentoTotal ?? 0)
  const totalGasto = Number(totals._sum.gastoReal ?? 0)
  const desvioMedio =
    totalOrcado > 0 ? ((totalGasto - totalOrcado) / totalOrcado) * 100 : 0

  const stats = [
    {
      title: "Obras Ativas",
      value: totalObrasAtivas,
      icon: HardHat,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      title: "Total Orçado",
      value: formatCurrency(totalOrcado),
      icon: DollarSign,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Total Gasto",
      value: formatCurrency(totalGasto),
      icon: TrendingUp,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "Desvio Médio",
      value: formatDesvio(desvioMedio),
      icon: AlertTriangle,
      color: desvioMedio > 10 ? "text-red-600" : desvioMedio > 5 ? "text-yellow-600" : "text-green-600",
      bg: desvioMedio > 10 ? "bg-red-50" : desvioMedio > 5 ? "bg-yellow-50" : "bg-green-50",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            Olá, {session.user.name?.split(" ")[0]}! 👋
          </h1>
          <p className="text-muted-foreground">Aqui está o resumo das suas obras</p>
        </div>
        <Link href="/dashboard/obras/nova">
          <Button className="bg-primary hover:bg-primary/90">
            <Plus className="w-4 h-4 mr-2" />
            Nova Obra
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.bg}`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent obras */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-semibold">Obras Recentes</CardTitle>
              <Link href="/dashboard/obras">
                <Button variant="ghost" size="sm" className="text-primary">
                  Ver todas
                  <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-4">
              {obras.length === 0 ? (
                <div className="text-center py-8">
                  <HardHat className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground text-sm">Nenhuma obra ainda</p>
                  <Link href="/dashboard/obras/nova">
                    <Button size="sm" className="mt-3 bg-primary hover:bg-primary/90">
                      Criar primeira obra
                    </Button>
                  </Link>
                </div>
              ) : (
                obras.map((obra) => {
                  const pct =
                    Number(obra.orcamentoTotal) > 0
                      ? Math.min(
                          100,
                          (Number(obra.gastoReal) / Number(obra.orcamentoTotal)) * 100
                        )
                      : 0
                  const diasRestantes = obra.dataPrevisaoFim
                    ? differenceInDays(obra.dataPrevisaoFim, new Date())
                    : null

                  return (
                    <Link key={obra.id} href={`/dashboard/obras/${obra.id}`}>
                      <div className="border rounded-lg p-4 hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-pointer">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <p className="font-medium text-sm">{obra.nome}</p>
                            {obra.clienteNome && (
                              <p className="text-xs text-muted-foreground">
                                {obra.clienteNome}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {obra.alertas.length > 0 && (
                              <Badge variant="destructive" className="text-xs px-1.5 py-0.5">
                                <Bell className="w-3 h-3 mr-1" />
                                {obra.alertas.length}
                              </Badge>
                            )}
                            <Badge
                              className={`text-xs ${getStatusColor(obra.status)}`}
                            >
                              {getStatusLabel(obra.status)}
                            </Badge>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>{formatCurrency(Number(obra.gastoReal))} gasto</span>
                            <span>{formatCurrency(Number(obra.orcamentoTotal))} orçado</span>
                          </div>
                          <Progress value={pct} className="h-1.5" />
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">{pct.toFixed(0)}% consumido</span>
                            {diasRestantes !== null && (
                              <span
                                className={
                                  diasRestantes < 7
                                    ? "text-red-600 font-medium"
                                    : "text-muted-foreground"
                                }
                              >
                                {diasRestantes < 0
                                  ? `${Math.abs(diasRestantes)}d atrasada`
                                  : `${diasRestantes}d restantes`}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  )
                })
              )}
            </CardContent>
          </Card>
        </div>

        {/* Alerts */}
        <div>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-semibold">
                Alertas
                {alertas.length > 0 && (
                  <Badge variant="destructive" className="ml-2 text-xs">
                    {alertas.length}
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {alertas.length === 0 ? (
                <div className="text-center py-6">
                  <Bell className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Nenhum alerta</p>
                </div>
              ) : (
                alertas.map((alerta) => (
                  <div
                    key={alerta.id}
                    className="p-3 bg-amber-50 border border-amber-200 rounded-lg"
                  >
                    <p className="text-xs font-medium text-amber-800">
                      {alerta.obra.nome}
                    </p>
                    <p className="text-xs text-amber-700 mt-0.5">{alerta.mensagem}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
