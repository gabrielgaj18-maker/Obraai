import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Plus, HardHat, Bell, Calendar } from "lucide-react"
import {
  formatCurrency,
  getStatusColor,
  getStatusLabel,
} from "@/lib/obra-utils"
import { differenceInDays, format } from "date-fns"
import { ptBR } from "date-fns/locale"

export default async function ObrasPage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const obras = await prisma.obra.findMany({
    where: { userId: session.user.id },
    include: {
      alertas: { where: { lido: false } },
      _count: { select: { itens: true, gastos: true } },
    },
    orderBy: { updatedAt: "desc" },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Obras</h1>
          <p className="text-muted-foreground">
            {obras.length} obra{obras.length !== 1 ? "s" : ""} cadastrada{obras.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link href="/dashboard/obras/nova">
          <Button className="bg-primary hover:bg-primary/90">
            <Plus className="w-4 h-4 mr-2" />
            Nova Obra
          </Button>
        </Link>
      </div>

      {obras.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <HardHat className="w-16 h-16 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Nenhuma obra ainda</h2>
            <p className="text-muted-foreground text-sm mb-6 text-center max-w-sm">
              Crie sua primeira obra e gere um orçamento completo com AI em minutos.
            </p>
            <Link href="/dashboard/obras/nova">
              <Button className="bg-primary hover:bg-primary/90">
                <Plus className="w-4 h-4 mr-2" />
                Criar primeira obra
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {obras.map((obra) => {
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
            const desvio =
              Number(obra.orcamentoTotal) > 0
                ? ((Number(obra.gastoReal) - Number(obra.orcamentoTotal)) /
                    Number(obra.orcamentoTotal)) *
                  100
                : 0

            return (
              <Link key={obra.id} href={`/dashboard/obras/${obra.id}`}>
                <Card className="hover:border-primary/50 hover:shadow-sm transition-all cursor-pointer">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-base">{obra.nome}</h3>
                          {obra.alertas.length > 0 && (
                            <Badge variant="destructive" className="text-xs px-1.5 py-0">
                              <Bell className="w-3 h-3 mr-0.5" />
                              {obra.alertas.length}
                            </Badge>
                          )}
                        </div>
                        {obra.clienteNome && (
                          <p className="text-sm text-muted-foreground">
                            Cliente: {obra.clienteNome}
                          </p>
                        )}
                        {obra.endereco && (
                          <p className="text-xs text-muted-foreground">{obra.endereco}</p>
                        )}
                      </div>
                      <Badge className={getStatusColor(obra.status)}>
                        {getStatusLabel(obra.status)}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Orçado</p>
                        <p className="font-semibold text-sm">
                          {formatCurrency(Number(obra.orcamentoTotal))}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Gasto</p>
                        <p className="font-semibold text-sm">
                          {formatCurrency(Number(obra.gastoReal))}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Desvio</p>
                        <p
                          className={`font-semibold text-sm ${
                            desvio > 10
                              ? "text-red-600"
                              : desvio > 5
                              ? "text-yellow-600"
                              : "text-green-600"
                          }`}
                        >
                          {desvio >= 0 ? "+" : ""}
                          {desvio.toFixed(1)}%
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Itens / Gastos</p>
                        <p className="font-semibold text-sm">
                          {obra._count.itens} / {obra._count.gastos}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{pct.toFixed(0)}% consumido</span>
                        {diasRestantes !== null && (
                          <span
                            className={`flex items-center gap-1 ${
                              diasRestantes < 7
                                ? "text-red-600 font-medium"
                                : "text-muted-foreground"
                            }`}
                          >
                            <Calendar className="w-3 h-3" />
                            {diasRestantes < 0
                              ? `${Math.abs(diasRestantes)}d de atraso`
                              : `${diasRestantes}d restantes`}
                          </span>
                        )}
                      </div>
                      <Progress value={pct} className="h-2" />
                    </div>

                    {obra.dataPrevisaoFim && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Previsão:{" "}
                        {format(obra.dataPrevisaoFim, "dd/MM/yyyy", { locale: ptBR })}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
