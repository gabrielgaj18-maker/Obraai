"use client"

import { useState } from "react"
import Link from "next/link"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  ArrowLeft,
  Plus,
  Bell,
  CheckCircle,
  AlertTriangle,
  Clock,
  TrendingUp,
  Edit,
  Trash2,
  Loader2,
  Upload,
  FileText,
} from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import {
  formatCurrency,
  getStatusColor,
  getStatusLabel,
  getCategoriaLabel,
} from "@/lib/obra-utils"
import { format, differenceInDays } from "date-fns"
import { ptBR } from "date-fns/locale"
import { toast } from "sonner"

type ItemOrcamento = {
  id: string
  categoria: string
  descricao: string
  unidade: string
  quantidade: number
  custoUnitario: number
  custoTotal: number
  origem: string
}

type LancamentoGasto = {
  id: string
  descricao: string
  valor: number
  data: string
  itemOrcamentoId: string | null
  comprovante: string | null
  criadoPor: string | null
  itemOrcamento: { descricao: string; categoria: string } | null
}

type Alerta = {
  id: string
  tipo: string
  mensagem: string
  lido: boolean
  createdAt: string
}

type Obra = {
  id: string
  nome: string
  endereco: string | null
  clienteNome: string | null
  status: string
  orcamentoTotal: number
  gastoReal: number
  dataInicio: string | null
  dataPrevisaoFim: string | null
  itens: ItemOrcamento[]
  gastos: LancamentoGasto[]
  alertas: Alerta[]
}

const CATEGORIAS = [
  "FUNDACAO",
  "ALVENARIA",
  "COBERTURA",
  "INSTALACOES_ELETRICAS",
  "INSTALACOES_HIDRAULICAS",
  "ACABAMENTO",
  "OUTROS",
]

export function ObraDetailClient({ obra: initialObra }: { obra: Obra }) {
  const [obra, setObra] = useState(initialObra)
  const [activeTab, setActiveTab] = useState("orcamento")

  const [uploadingDoc, setUploadingDoc] = useState(false)
  const [uploadTipo, setUploadTipo] = useState("PLANTA")

  const [addItemOpen, setAddItemOpen] = useState(false)
  const [addingItem, setAddingItem] = useState(false)
  const [newItem, setNewItem] = useState({
    categoria: "OUTROS",
    descricao: "",
    unidade: "un",
    quantidade: "",
    custoUnitario: "",
  })

  const [addGastoOpen, setAddGastoOpen] = useState(false)
  const [addingGasto, setAddingGasto] = useState(false)
  const [newGasto, setNewGasto] = useState({
    descricao: "",
    valor: "",
    data: new Date().toISOString().split("T")[0],
    itemOrcamentoId: "",
  })

  const [editItem, setEditItem] = useState<ItemOrcamento | null>(null)
  const [editingItem, setEditingItem] = useState(false)

  async function refreshObra() {
    const res = await fetch(`/api/obras/${obra.id}`)
    if (res.ok) {
      const data = await res.json()
      setObra(JSON.parse(JSON.stringify(data)))
    }
  }

  async function handleAddItem() {
    if (!newItem.descricao || !newItem.quantidade || !newItem.custoUnitario) {
      toast.error("Preencha todos os campos obrigatórios.")
      return
    }

    setAddingItem(true)
    try {
      const res = await fetch(`/api/obras/${obra.id}/itens`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newItem,
          quantidade: Number(newItem.quantidade),
          custoUnitario: Number(newItem.custoUnitario),
          origem: "MANUAL",
        }),
      })

      if (res.ok) {
        toast.success("Item adicionado com sucesso!")
        setAddItemOpen(false)
        setNewItem({
          categoria: "OUTROS",
          descricao: "",
          unidade: "un",
          quantidade: "",
          custoUnitario: "",
        })
        await refreshObra()
      } else {
        toast.error("Erro ao adicionar item.")
      }
    } finally {
      setAddingItem(false)
    }
  }

  async function handleEditItem() {
    if (!editItem) return
    setEditingItem(true)

    try {
      const res = await fetch(`/api/obras/${obra.id}/itens/${editItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          descricao: editItem.descricao,
          quantidade: Number(editItem.quantidade),
          custoUnitario: Number(editItem.custoUnitario),
          unidade: editItem.unidade,
          categoria: editItem.categoria,
        }),
      })

      if (res.ok) {
        toast.success("Item atualizado!")
        setEditItem(null)
        await refreshObra()
      } else {
        toast.error("Erro ao atualizar item.")
      }
    } finally {
      setEditingItem(false)
    }
  }

  async function handleDeleteItem(itemId: string) {
    if (!confirm("Confirmar exclusão do item?")) return

    const res = await fetch(`/api/obras/${obra.id}/itens/${itemId}`, {
      method: "DELETE",
    })

    if (res.ok) {
      toast.success("Item removido.")
      await refreshObra()
    } else {
      toast.error("Erro ao remover item.")
    }
  }

  async function handleAddGasto() {
    if (!newGasto.descricao || !newGasto.valor || !newGasto.data) {
      toast.error("Preencha todos os campos obrigatórios.")
      return
    }

    setAddingGasto(true)
    try {
      const res = await fetch(`/api/obras/${obra.id}/gastos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newGasto,
          valor: Number(newGasto.valor),
          itemOrcamentoId: newGasto.itemOrcamentoId || null,
        }),
      })

      if (res.ok) {
        toast.success("Gasto registrado com sucesso!")
        setAddGastoOpen(false)
        setNewGasto({
          descricao: "",
          valor: "",
          data: new Date().toISOString().split("T")[0],
          itemOrcamentoId: "",
        })
        await refreshObra()
      } else {
        toast.error("Erro ao registrar gasto.")
      }
    } finally {
      setAddingGasto(false)
    }
  }

  async function handleUploadDoc(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingDoc(true)
    const formData = new FormData()
    formData.append("file", file)
    formData.append("tipo", uploadTipo)

    try {
      const res = await fetch(`/api/obras/${obra.id}/upload`, {
        method: "POST",
        body: formData,
      })

      const data = await res.json()

      if (res.ok) {
        toast.success(`Documento processado! ${data.itensGerados} itens gerados com AI.`)
        await refreshObra()
      } else {
        toast.error(data.error || "Erro ao processar documento.")
      }
    } finally {
      setUploadingDoc(false)
      e.target.value = ""
    }
  }

  async function handleMarcarAlertaLido(alertaId: string) {
    await fetch(`/api/obras/${obra.id}/alertas`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alertaId, lido: true }),
    })
    await refreshObra()
  }

  const itensPorCategoria = CATEGORIAS.reduce(
    (acc, cat) => {
      const items = obra.itens.filter((i) => i.categoria === cat)
      if (items.length > 0) acc[cat] = items
      return acc
    },
    {} as Record<string, ItemOrcamento[]>
  )

  const chartData = CATEGORIAS.map((cat) => {
    const itensCategoria = obra.itens.filter((i) => i.categoria === cat)
    const orcado = itensCategoria.reduce((s, i) => s + Number(i.custoTotal), 0)
    const gastosCategoria = obra.gastos.filter((g) => {
      if (!g.itemOrcamentoId) return false
      const item = obra.itens.find((i) => i.id === g.itemOrcamentoId)
      return item?.categoria === cat
    })
    const gasto = gastosCategoria.reduce((s, g) => s + Number(g.valor), 0)

    if (orcado === 0 && gasto === 0) return null

    return {
      name: getCategoriaLabel(cat).split(" ")[0],
      Orçado: orcado,
      Gasto: gasto,
    }
  }).filter(Boolean)

  const pctConsumo =
    Number(obra.orcamentoTotal) > 0
      ? (Number(obra.gastoReal) / Number(obra.orcamentoTotal)) * 100
      : 0

  const diasTotal =
    obra.dataInicio && obra.dataPrevisaoFim
      ? differenceInDays(new Date(obra.dataPrevisaoFim), new Date(obra.dataInicio))
      : null
  const diasDecorridos =
    obra.dataInicio
      ? differenceInDays(new Date(), new Date(obra.dataInicio))
      : null
  const diasRestantes =
    obra.dataPrevisaoFim
      ? differenceInDays(new Date(obra.dataPrevisaoFim), new Date())
      : null
  const pctTempo =
    diasTotal && diasDecorridos !== null
      ? Math.min(100, (diasDecorridos / diasTotal) * 100)
      : null

  const projecaoCustoFinal =
    pctTempo && pctConsumo > 0 && pctTempo > 0
      ? (Number(obra.gastoReal) / (pctTempo / 100))
      : null

  const statusGeral =
    pctConsumo > 90 || (diasRestantes !== null && diasRestantes < 0)
      ? "CRITICO"
      : pctConsumo > 70 || (diasRestantes !== null && diasRestantes <= 7)
      ? "ATENCAO"
      : "NO_PRAZO"

  const alertasNaoLidos = obra.alertas.filter((a) => !a.lido)

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <Link href="/dashboard/obras">
            <Button variant="ghost" size="icon" className="rounded-full mt-0.5">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{obra.nome}</h1>
              <Badge className={getStatusColor(obra.status as "ORCAMENTO" | "EM_ANDAMENTO" | "CONCLUIDA" | "PAUSADA")}>
                {getStatusLabel(obra.status as "ORCAMENTO" | "EM_ANDAMENTO" | "CONCLUIDA" | "PAUSADA")}
              </Badge>
              {alertasNaoLidos.length > 0 && (
                <Badge variant="destructive">
                  <Bell className="w-3 h-3 mr-1" />
                  {alertasNaoLidos.length}
                </Badge>
              )}
            </div>
            <div className="flex gap-3 text-sm text-muted-foreground mt-1">
              {obra.clienteNome && <span>{obra.clienteNome}</span>}
              {obra.endereco && <span>• {obra.endereco}</span>}
              {obra.dataPrevisaoFim && (
                <span>
                  • Entrega:{" "}
                  {format(new Date(obra.dataPrevisaoFim), "dd/MM/yyyy", { locale: ptBR })}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Orçado", value: formatCurrency(Number(obra.orcamentoTotal)), color: "text-blue-600" },
          { label: "Total Gasto", value: formatCurrency(Number(obra.gastoReal)), color: "text-foreground" },
          {
            label: "Saldo",
            value: formatCurrency(Number(obra.orcamentoTotal) - Number(obra.gastoReal)),
            color: Number(obra.orcamentoTotal) - Number(obra.gastoReal) >= 0 ? "text-green-600" : "text-red-600",
          },
          {
            label: "Consumido",
            value: `${pctConsumo.toFixed(1)}%`,
            color: pctConsumo > 90 ? "text-red-600" : pctConsumo > 70 ? "text-yellow-600" : "text-green-600",
          },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="pt-4 pb-4">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className={`text-lg font-bold mt-1 ${s.color}`}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="orcamento">Orçamento</TabsTrigger>
          <TabsTrigger value="execucao">Execução</TabsTrigger>
          <TabsTrigger value="indicadores">Indicadores</TabsTrigger>
          <TabsTrigger value="alertas">
            Alertas{" "}
            {alertasNaoLidos.length > 0 && (
              <Badge variant="destructive" className="ml-1 text-xs px-1 py-0">
                {alertasNaoLidos.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Orçamento Tab */}
        <TabsContent value="orcamento" className="space-y-4 mt-4">
          {/* AI Document Upload */}
          <Card className="border-dashed">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Gerar orçamento com AI</p>
                    <p className="text-xs text-muted-foreground">
                      Envie uma planta ou memorial descritivo — Claude extrai os itens automaticamente
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Select value={uploadTipo} onValueChange={(v) => v && setUploadTipo(v)}>
                    <SelectTrigger className="w-36 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PLANTA">Planta</SelectItem>
                      <SelectItem value="MEMORIAL">Memorial Desc.</SelectItem>
                      <SelectItem value="OUTRO">Outro</SelectItem>
                    </SelectContent>
                  </Select>
                  <label htmlFor="doc-upload">
                    <Button
                      size="sm"
                      variant="outline"
                      className="cursor-pointer"
                      disabled={uploadingDoc}
                      onClick={() => document.getElementById("doc-upload")?.click()}
                    >
                      {uploadingDoc ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-1" />
                      ) : (
                        <Upload className="w-4 h-4 mr-1" />
                      )}
                      {uploadingDoc ? "Processando..." : "Enviar documento"}
                    </Button>
                  </label>
                  <input
                    id="doc-upload"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    className="hidden"
                    onChange={handleUploadDoc}
                    disabled={uploadingDoc}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Itens de Orçamento</h2>
            <Button
              size="sm"
              className="bg-primary hover:bg-primary/90"
              onClick={() => setAddItemOpen(true)}
            >
              <Plus className="w-4 h-4 mr-1" />
              Adicionar Item
            </Button>
          </div>

          <Dialog open={addItemOpen} onOpenChange={setAddItemOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Adicionar Item de Orçamento</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <Label>Categoria</Label>
                  <Select
                    value={newItem.categoria}
                    onValueChange={(v) => setNewItem((p) => ({ ...p, categoria: v ?? p.categoria }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIAS.map((c) => (
                        <SelectItem key={c} value={c}>
                          {getCategoriaLabel(c)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Descrição *</Label>
                  <Input
                    value={newItem.descricao}
                    onChange={(e) => setNewItem((p) => ({ ...p, descricao: e.target.value }))}
                    placeholder="Ex: Concreto armado para pilares"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <Label>Unidade</Label>
                    <Input
                      value={newItem.unidade}
                      onChange={(e) => setNewItem((p) => ({ ...p, unidade: e.target.value }))}
                      placeholder="m², un"
                    />
                  </div>
                  <div>
                    <Label>Quantidade *</Label>
                    <Input
                      type="number"
                      value={newItem.quantidade}
                      onChange={(e) => setNewItem((p) => ({ ...p, quantidade: e.target.value }))}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label>Custo Unit. (R$) *</Label>
                    <Input
                      type="number"
                      value={newItem.custoUnitario}
                      onChange={(e) => setNewItem((p) => ({ ...p, custoUnitario: e.target.value }))}
                      placeholder="0,00"
                    />
                  </div>
                </div>
                {newItem.quantidade && newItem.custoUnitario && (
                  <p className="text-sm text-muted-foreground">
                    Total:{" "}
                    <strong>
                      {formatCurrency(Number(newItem.quantidade) * Number(newItem.custoUnitario))}
                    </strong>
                  </p>
                )}
                <Button
                  className="w-full bg-primary hover:bg-primary/90"
                  onClick={handleAddItem}
                  disabled={addingItem}
                >
                  {addingItem ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Adicionar
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {obra.itens.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-muted-foreground">
                  Nenhum item no orçamento. Adicione manualmente ou faça upload de um documento para gerar com AI.
                </p>
              </CardContent>
            </Card>
          ) : (
            Object.entries(itensPorCategoria).map(([cat, items]) => {
              const total = items.reduce((s, i) => s + Number(i.custoTotal), 0)
              return (
                <Card key={cat}>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-sm font-semibold">{getCategoriaLabel(cat)}</CardTitle>
                      <span className="text-sm font-semibold text-primary">{formatCurrency(total)}</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Descrição</TableHead>
                          <TableHead className="text-right">Qtd</TableHead>
                          <TableHead>Un</TableHead>
                          <TableHead className="text-right">Unit.</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                          <TableHead className="text-right">Origem</TableHead>
                          <TableHead />
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {items.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="font-medium text-sm">{item.descricao}</TableCell>
                            <TableCell className="text-right text-sm">
                              {Number(item.quantidade).toLocaleString("pt-BR")}
                            </TableCell>
                            <TableCell className="text-sm">{item.unidade}</TableCell>
                            <TableCell className="text-right text-sm">
                              {formatCurrency(Number(item.custoUnitario))}
                            </TableCell>
                            <TableCell className="text-right text-sm font-medium">
                              {formatCurrency(Number(item.custoTotal))}
                            </TableCell>
                            <TableCell className="text-right">
                              <Badge
                                variant={item.origem === "AI_GERADO" ? "default" : "outline"}
                                className="text-xs"
                              >
                                {item.origem === "AI_GERADO" ? "AI" : "Manual"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={() => setEditItem(item)}
                                >
                                  <Edit className="w-3 h-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 text-red-500 hover:text-red-700"
                                  onClick={() => handleDeleteItem(item.id)}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )
            })
          )}

          {obra.itens.length > 0 && (
            <Card>
              <CardContent className="pt-4 flex justify-between items-center">
                <span className="font-semibold">Total Geral</span>
                <span className="text-xl font-bold text-primary">
                  {formatCurrency(Number(obra.orcamentoTotal))}
                </span>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Execução Tab */}
        <TabsContent value="execucao" className="space-y-4 mt-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Controle de Gastos</h2>
            <Button
              size="sm"
              className="bg-primary hover:bg-primary/90"
              onClick={() => setAddGastoOpen(true)}
            >
              <Plus className="w-4 h-4 mr-1" />
              Lançar Gasto
            </Button>
          </div>

          <Dialog open={addGastoOpen} onOpenChange={setAddGastoOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Lançar Gasto</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <Label>Descrição *</Label>
                  <Input
                    value={newGasto.descricao}
                    onChange={(e) => setNewGasto((p) => ({ ...p, descricao: e.target.value }))}
                    placeholder="Ex: Compra de cimento - 50 sacos"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Valor (R$) *</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={newGasto.valor}
                      onChange={(e) => setNewGasto((p) => ({ ...p, valor: e.target.value }))}
                      placeholder="0,00"
                    />
                  </div>
                  <div>
                    <Label>Data *</Label>
                    <Input
                      type="date"
                      value={newGasto.data}
                      onChange={(e) => setNewGasto((p) => ({ ...p, data: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <Label>Vincular ao item de orçamento</Label>
                  <Select
                    value={newGasto.itemOrcamentoId}
                    onValueChange={(v) => setNewGasto((p) => ({ ...p, itemOrcamentoId: v ?? "" }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecionar item (opcional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Nenhum</SelectItem>
                      {obra.itens.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.descricao}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  className="w-full bg-primary hover:bg-primary/90"
                  onClick={handleAddGasto}
                  disabled={addingGasto}
                >
                  {addingGasto ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Registrar Gasto
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {chartData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Orçado vs. Realizado por Categoria</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis
                      tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`}
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                    <Legend />
                    <Bar dataKey="Orçado" fill="#f97316" opacity={0.7} />
                    <Bar dataKey="Gasto" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Lançamentos de Gasto</CardTitle>
            </CardHeader>
            <CardContent>
              {obra.gastos.length === 0 ? (
                <p className="text-center text-muted-foreground py-8 text-sm">
                  Nenhum gasto lançado ainda.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead>Item</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                      <TableHead>Registrado por</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {obra.gastos.map((gasto) => (
                      <TableRow key={gasto.id}>
                        <TableCell className="text-sm">
                          {format(new Date(gasto.data), "dd/MM/yyyy", { locale: ptBR })}
                        </TableCell>
                        <TableCell className="text-sm font-medium">{gasto.descricao}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {gasto.itemOrcamento?.descricao || "—"}
                        </TableCell>
                        <TableCell className="text-right text-sm font-semibold">
                          {formatCurrency(Number(gasto.valor))}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {gasto.criadoPor || "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Indicadores Tab */}
        <TabsContent value="indicadores" className="space-y-4 mt-4">
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Status Geral</CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${
                    statusGeral === "NO_PRAZO"
                      ? "bg-green-100 text-green-700"
                      : statusGeral === "ATENCAO"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {statusGeral === "NO_PRAZO" ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <AlertTriangle className="w-4 h-4" />
                  )}
                  {statusGeral === "NO_PRAZO" ? "No Prazo" : statusGeral === "ATENCAO" ? "Atenção" : "Crítico"}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Clock className="w-4 h-4" /> Prazo
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {diasRestantes !== null ? (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Dias restantes</span>
                      <span className={diasRestantes < 0 ? "text-red-600 font-semibold" : "font-semibold"}>
                        {diasRestantes < 0
                          ? `${Math.abs(diasRestantes)}d atrasada`
                          : `${diasRestantes}d`}
                      </span>
                    </div>
                    {pctTempo !== null && (
                      <>
                        <Progress value={pctTempo} className="h-2" />
                        <p className="text-xs text-muted-foreground">
                          {pctTempo.toFixed(0)}% do prazo decorrido
                        </p>
                      </>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">Sem data de entrega definida</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">% do Orçamento Consumido</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{formatCurrency(Number(obra.gastoReal))}</span>
                  <span className="text-muted-foreground">de {formatCurrency(Number(obra.orcamentoTotal))}</span>
                </div>
                <Progress value={Math.min(100, pctConsumo)} className="h-3" />
                <p className="text-xs text-muted-foreground">{pctConsumo.toFixed(1)}% consumido</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" /> Projeção de Custo Final
                </CardTitle>
              </CardHeader>
              <CardContent>
                {projecaoCustoFinal ? (
                  <div className="space-y-1">
                    <p className="text-2xl font-bold">{formatCurrency(projecaoCustoFinal)}</p>
                    <p
                      className={`text-sm ${
                        projecaoCustoFinal > Number(obra.orcamentoTotal) ? "text-red-600" : "text-green-600"
                      }`}
                    >
                      {projecaoCustoFinal > Number(obra.orcamentoTotal)
                        ? `+${formatCurrency(projecaoCustoFinal - Number(obra.orcamentoTotal))} acima do orçado`
                        : `${formatCurrency(Number(obra.orcamentoTotal) - projecaoCustoFinal)} abaixo do orçado`}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Dados insuficientes para projeção</p>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Desvio por Categoria</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Categoria</TableHead>
                    <TableHead className="text-right">Orçado</TableHead>
                    <TableHead className="text-right">Gasto</TableHead>
                    <TableHead className="text-right">Desvio</TableHead>
                    <TableHead className="text-right">%</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {CATEGORIAS.map((cat) => {
                    const itensCategoria = obra.itens.filter((i) => i.categoria === cat)
                    const orcado = itensCategoria.reduce((s, i) => s + Number(i.custoTotal), 0)
                    if (orcado === 0) return null

                    const gastosCategoria = obra.gastos
                      .filter((g) => {
                        if (!g.itemOrcamentoId) return false
                        const item = obra.itens.find((i) => i.id === g.itemOrcamentoId)
                        return item?.categoria === cat
                      })
                      .reduce((s, g) => s + Number(g.valor), 0)

                    const desvio = gastosCategoria - orcado
                    const pctDesvio = orcado > 0 ? (desvio / orcado) * 100 : 0

                    return (
                      <TableRow key={cat}>
                        <TableCell className="text-sm">{getCategoriaLabel(cat)}</TableCell>
                        <TableCell className="text-right text-sm">{formatCurrency(orcado)}</TableCell>
                        <TableCell className="text-right text-sm">{formatCurrency(gastosCategoria)}</TableCell>
                        <TableCell className="text-right text-sm">{formatCurrency(desvio)}</TableCell>
                        <TableCell
                          className={`text-right text-sm font-medium ${
                            pctDesvio > 10 ? "text-red-600" : pctDesvio > 0 ? "text-yellow-600" : "text-green-600"
                          }`}
                        >
                          {pctDesvio >= 0 ? "+" : ""}
                          {pctDesvio.toFixed(1)}%
                        </TableCell>
                      </TableRow>
                    )
                  }).filter(Boolean)}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alertas Tab */}
        <TabsContent value="alertas" className="space-y-4 mt-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Alertas ({obra.alertas.length})</h2>
            {alertasNaoLidos.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  await fetch(`/api/obras/${obra.id}/alertas`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ lido: true }),
                  })
                  await refreshObra()
                }}
              >
                Marcar todos como lidos
              </Button>
            )}
          </div>

          {obra.alertas.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">Nenhum alerta.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {obra.alertas.map((alerta) => (
                <Alert
                  key={alerta.id}
                  className={alerta.lido ? "opacity-60" : ""}
                  variant={
                    alerta.tipo === "ITEM_ESTOURADO" || alerta.tipo === "DESVIO_ORCAMENTO"
                      ? "destructive"
                      : "default"
                  }
                >
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription className="flex items-center justify-between">
                    <div>
                      <span className="font-medium text-xs uppercase mr-2">
                        {alerta.tipo === "DESVIO_ORCAMENTO"
                          ? "Desvio de Orçamento"
                          : alerta.tipo === "PRAZO_PROXIMO"
                          ? "Prazo Próximo"
                          : "Item Estourado"}
                      </span>
                      {alerta.mensagem}
                      <span className="block text-xs opacity-70 mt-0.5">
                        {format(new Date(alerta.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                      </span>
                    </div>
                    {!alerta.lido && (
                      <Button variant="ghost" size="sm" onClick={() => handleMarcarAlertaLido(alerta.id)}>
                        <CheckCircle className="w-4 h-4" />
                      </Button>
                    )}
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Edit Item Dialog */}
      <Dialog open={!!editItem} onOpenChange={(o) => !o && setEditItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Item</DialogTitle>
          </DialogHeader>
          {editItem && (
            <div className="space-y-3">
              <div>
                <Label>Categoria</Label>
                <Select
                  value={editItem.categoria}
                  onValueChange={(v) => setEditItem((p) => p && { ...p, categoria: v ?? p.categoria })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIAS.map((c) => (
                      <SelectItem key={c} value={c}>
                        {getCategoriaLabel(c)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Descrição</Label>
                <Input
                  value={editItem.descricao}
                  onChange={(e) => setEditItem((p) => p && { ...p, descricao: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label>Unidade</Label>
                  <Input
                    value={editItem.unidade}
                    onChange={(e) => setEditItem((p) => p && { ...p, unidade: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Quantidade</Label>
                  <Input
                    type="number"
                    value={editItem.quantidade}
                    onChange={(e) =>
                      setEditItem((p) => p && { ...p, quantidade: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <Label>Custo Unit.</Label>
                  <Input
                    type="number"
                    value={editItem.custoUnitario}
                    onChange={(e) =>
                      setEditItem((p) => p && { ...p, custoUnitario: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
              <Button
                className="w-full bg-primary hover:bg-primary/90"
                onClick={handleEditItem}
                disabled={editingItem}
              >
                {editingItem ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Salvar Alterações
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
