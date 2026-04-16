import { prisma } from "./prisma"
import { differenceInDays } from "date-fns"

export async function verificarAlertas(obraId: string) {
  const obra = await prisma.obra.findUnique({
    where: { id: obraId },
    include: {
      itens: true,
      gastos: true,
    },
  })

  if (!obra) return

  const orcamento = Number(obra.orcamentoTotal)
  const gasto = Number(obra.gastoReal)

  // Alert 1: gasto > 80% do orçamento antes de 80% do prazo
  if (obra.dataInicio && obra.dataPrevisaoFim && orcamento > 0) {
    const totalDias = differenceInDays(obra.dataPrevisaoFim, obra.dataInicio)
    const diasDecorridos = differenceInDays(new Date(), obra.dataInicio)
    const pctPrazo = totalDias > 0 ? diasDecorridos / totalDias : 1
    const pctGasto = gasto / orcamento

    if (pctGasto > 0.8 && pctPrazo < 0.8) {
      const existing = await prisma.alerta.findFirst({
        where: { obraId, tipo: "DESVIO_ORCAMENTO", lido: false },
      })
      if (!existing) {
        await prisma.alerta.create({
          data: {
            obraId,
            tipo: "DESVIO_ORCAMENTO",
            mensagem: `Atenção! ${(pctGasto * 100).toFixed(0)}% do orçamento consumido antes de ${(pctPrazo * 100).toFixed(0)}% do prazo.`,
          },
        })
      }
    }
  }

  // Alert 2: faltam 7 dias para o prazo e obra ainda em andamento
  if (obra.dataPrevisaoFim && obra.status === "EM_ANDAMENTO") {
    const diasRestantes = differenceInDays(obra.dataPrevisaoFim, new Date())
    if (diasRestantes <= 7 && diasRestantes >= 0) {
      const existing = await prisma.alerta.findFirst({
        where: { obraId, tipo: "PRAZO_PROXIMO", lido: false },
      })
      if (!existing) {
        await prisma.alerta.create({
          data: {
            obraId,
            tipo: "PRAZO_PROXIMO",
            mensagem: `Prazo se aproximando! Faltam ${diasRestantes} dias para a entrega prevista.`,
          },
        })
      }
    }
  }

  // Alert 3: item ultrapassou 110% do orçado
  for (const item of obra.itens) {
    const gastosItem = obra.gastos
      .filter((g) => g.itemOrcamentoId === item.id)
      .reduce((sum, g) => sum + Number(g.valor), 0)

    const custoTotal = Number(item.custoTotal)
    if (custoTotal > 0 && gastosItem > custoTotal * 1.1) {
      const existing = await prisma.alerta.findFirst({
        where: {
          obraId,
          tipo: "ITEM_ESTOURADO",
          lido: false,
          mensagem: { contains: item.descricao },
        },
      })
      if (!existing) {
        const pct = ((gastosItem / custoTotal) * 100).toFixed(0)
        await prisma.alerta.create({
          data: {
            obraId,
            tipo: "ITEM_ESTOURADO",
            mensagem: `Item "${item.descricao}" ultrapassou ${pct}% do valor orçado.`,
          },
        })
      }
    }
  }
}
