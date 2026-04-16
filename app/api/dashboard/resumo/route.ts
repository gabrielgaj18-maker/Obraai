import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Não autorizado" }, { status: 401 })
  }

  const userId = session.user.id

  const obras = await prisma.obra.findMany({
    where: { userId },
    include: {
      alertas: { where: { lido: false } },
    },
    orderBy: { updatedAt: "desc" },
    take: 5,
  })

  const totalObras = await prisma.obra.count({
    where: { userId, status: { in: ["ORCAMENTO", "EM_ANDAMENTO"] } },
  })

  const totals = await prisma.obra.aggregate({
    where: { userId },
    _sum: { orcamentoTotal: true, gastoReal: true },
  })

  const totalOrcado = Number(totals._sum.orcamentoTotal ?? 0)
  const totalGasto = Number(totals._sum.gastoReal ?? 0)
  const desvioMedio =
    totalOrcado > 0
      ? ((totalGasto - totalOrcado) / totalOrcado) * 100
      : 0

  const alertasNaoLidos = await prisma.alerta.count({
    where: {
      obra: { userId },
      lido: false,
    },
  })

  return Response.json({
    totalObrasAtivas: totalObras,
    totalOrcado,
    totalGasto,
    desvioMedio,
    alertasNaoLidos,
    obrasRecentes: obras.map((o) => ({
      id: o.id,
      nome: o.nome,
      clienteNome: o.clienteNome,
      status: o.status,
      orcamentoTotal: Number(o.orcamentoTotal),
      gastoReal: Number(o.gastoReal),
      dataPrevisaoFim: o.dataPrevisaoFim,
      alertasNaoLidos: o.alertas.length,
    })),
  })
}
