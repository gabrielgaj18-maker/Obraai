import type { ObraStatus } from "./generated/prisma/enums"

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDesvio(pct: number): string {
  const sign = pct >= 0 ? "+" : ""
  return `${sign}${pct.toFixed(1)}%`
}

export function getStatusColor(status: ObraStatus): string {
  switch (status) {
    case "ORCAMENTO":
      return "bg-blue-100 text-blue-700 border-blue-200"
    case "EM_ANDAMENTO":
      return "bg-green-100 text-green-700 border-green-200"
    case "CONCLUIDA":
      return "bg-gray-100 text-gray-700 border-gray-200"
    case "PAUSADA":
      return "bg-yellow-100 text-yellow-700 border-yellow-200"
    default:
      return "bg-gray-100 text-gray-700"
  }
}

export function getStatusLabel(status: ObraStatus): string {
  switch (status) {
    case "ORCAMENTO":
      return "Orçamento"
    case "EM_ANDAMENTO":
      return "Em andamento"
    case "CONCLUIDA":
      return "Concluída"
    case "PAUSADA":
      return "Pausada"
    default:
      return status
  }
}

export function getCategoriaLabel(categoria: string): string {
  const labels: Record<string, string> = {
    FUNDACAO: "Fundação",
    ALVENARIA: "Alvenaria",
    COBERTURA: "Cobertura",
    INSTALACOES_ELETRICAS: "Instalações Elétricas",
    INSTALACOES_HIDRAULICAS: "Instalações Hidráulicas",
    ACABAMENTO: "Acabamento",
    OUTROS: "Outros",
  }
  return labels[categoria] || categoria
}

export const PLAN_LIMITS: Record<string, number> = {
  STARTER: 3,
  PROFISSIONAL: 10,
  AVANCADO: 20,
}
