"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
  Upload,
  Brain,
  Loader2,
  FileText,
  AlertCircle,
  CheckCircle,
  X,
} from "lucide-react"
import { toast } from "sonner"

export default function NovaObraPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [step, setStep] = useState<"form" | "upload" | "processing" | "done">(
    "form"
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [obraId, setObraId] = useState<string | null>(null)

  const [form, setForm] = useState({
    nome: "",
    endereco: "",
    clienteNome: "",
    dataInicio: "",
    dataPrevisaoFim: "",
  })

  const [file, setFile] = useState<File | null>(null)
  const [tipoDoc, setTipoDoc] = useState("PLANTA")

  function handleFormChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleCreateObra(e: React.FormEvent) {
    e.preventDefault()
    if (!form.nome.trim()) {
      setError("Nome da obra é obrigatório.")
      return
    }

    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/obras", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })

      const data = await res.json()

      if (!res.ok) {
        if (data.limitReached) {
          setError(
            `${data.error} Faça upgrade do seu plano para criar mais obras.`
          )
        } else {
          setError(data.error || "Erro ao criar obra.")
        }
        setLoading(false)
        return
      }

      setObraId(data.id)
      setStep("upload")
      setLoading(false)
    } catch {
      setError("Erro de conexão. Tente novamente.")
      setLoading(false)
    }
  }

  async function handleUploadAndProcess() {
    if (!obraId) return

    if (!file) {
      // Skip upload, go to obra page
      router.push(`/dashboard/obras/${obraId}`)
      return
    }

    setStep("processing")

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("tipo", tipoDoc)

      const res = await fetch(`/api/obras/${obraId}/upload`, {
        method: "POST",
        body: formData,
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error("Erro ao processar documento", {
          description: data.error,
        })
        router.push(`/dashboard/obras/${obraId}`)
        return
      }

      toast.success(`Orçamento gerado com sucesso!`, {
        description: `${data.itensGerados} itens extraídos automaticamente pela AI.`,
      })

      setStep("done")
      setTimeout(() => {
        router.push(`/dashboard/obras/${obraId}`)
      }, 2000)
    } catch {
      toast.error("Erro de conexão ao processar arquivo.")
      router.push(`/dashboard/obras/${obraId}`)
    }
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0]
    if (selected) {
      const maxSize = 10 * 1024 * 1024 // 10MB
      if (selected.size > maxSize) {
        toast.error("Arquivo muito grande. Máximo 10MB.")
        return
      }
      setFile(selected)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <Link href="/dashboard/obras">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Nova Obra</h1>
          <p className="text-muted-foreground">
            Preencha os dados e faça o upload do documento
          </p>
        </div>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2">
        {["form", "upload", "processing", "done"].map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                s === step
                  ? "bg-primary text-white"
                  : ["processing", "done"].includes(step) &&
                    ["form", "upload"].includes(s)
                  ? "bg-green-500 text-white"
                  : step === "done" && s === "processing"
                  ? "bg-green-500 text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              {(step === "done" && s !== "done") ||
              (step === "processing" && ["form", "upload"].includes(s)) ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                i + 1
              )}
            </div>
            {i < 3 && <div className="flex-1 h-0.5 bg-gray-200 min-w-4" />}
          </div>
        ))}
        <div className="ml-2 text-sm text-muted-foreground">
          {step === "form" && "Dados da obra"}
          {step === "upload" && "Upload de documento"}
          {step === "processing" && "Processando com AI..."}
          {step === "done" && "Concluído!"}
        </div>
      </div>

      {/* Step 1: Form */}
      {step === "form" && (
        <Card>
          <CardHeader>
            <CardTitle>Dados da Obra</CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <form onSubmit={handleCreateObra} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome da obra *</Label>
                <Input
                  id="nome"
                  name="nome"
                  placeholder="Ex: Residencial Jardins — Bloco A"
                  value={form.nome}
                  onChange={handleFormChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="clienteNome">Nome do cliente</Label>
                <Input
                  id="clienteNome"
                  name="clienteNome"
                  placeholder="Ex: João Silva"
                  value={form.clienteNome}
                  onChange={handleFormChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endereco">Endereço da obra</Label>
                <Input
                  id="endereco"
                  name="endereco"
                  placeholder="Ex: Rua das Flores, 123 — São Paulo, SP"
                  value={form.endereco}
                  onChange={handleFormChange}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dataInicio">Data de início</Label>
                  <Input
                    id="dataInicio"
                    name="dataInicio"
                    type="date"
                    value={form.dataInicio}
                    onChange={handleFormChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dataPrevisaoFim">Previsão de entrega</Label>
                  <Input
                    id="dataPrevisaoFim"
                    name="dataPrevisaoFim"
                    type="date"
                    value={form.dataPrevisaoFim}
                    onChange={handleFormChange}
                  />
                </div>
              </div>
              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Criando...
                  </>
                ) : (
                  "Criar Obra e Continuar"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Upload */}
      {step === "upload" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary" />
              Gerar Orçamento com AI
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Faça upload da planta arquitetônica ou memorial descritivo para que
              a AI gere o orçamento automaticamente. Ou pule esta etapa e adicione
              os itens manualmente.
            </p>

            <div className="space-y-2">
              <Label>Tipo de documento</Label>
              <Select value={tipoDoc} onValueChange={(v) => setTipoDoc(v ?? tipoDoc)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PLANTA">Planta Arquitetônica</SelectItem>
                  <SelectItem value="MEMORIAL">Memorial Descritivo</SelectItem>
                  <SelectItem value="OUTRO">Outro documento</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                file
                  ? "border-primary bg-primary/5"
                  : "border-gray-300 hover:border-primary/50"
              }`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                const dropped = e.dataTransfer.files[0]
                if (dropped) {
                  const evt = { target: { files: [dropped] } } as unknown as React.ChangeEvent<HTMLInputElement>
                  handleFileSelect(evt)
                }
              }}
            >
              {file ? (
                <div className="flex items-center justify-center gap-3">
                  <FileText className="w-8 h-8 text-primary" />
                  <div className="text-left">
                    <p className="font-medium text-sm">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="ml-2"
                    onClick={() => setFile(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div>
                  <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm font-medium mb-1">
                    Arraste o arquivo aqui ou clique para selecionar
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PDF, JPG, PNG — máximo 10MB
                  </p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                className="hidden"
                onChange={handleFileSelect}
              />
              {!file && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Selecionar arquivo
                </Button>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => router.push(`/dashboard/obras/${obraId}`)}
              >
                Pular e adicionar manualmente
              </Button>
              <Button
                className="flex-1 bg-primary hover:bg-primary/90"
                onClick={handleUploadAndProcess}
                disabled={!file}
              >
                <Brain className="w-4 h-4 mr-2" />
                Gerar Orçamento com AI
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Processing */}
      {step === "processing" && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="relative mb-6">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                <Brain className="w-10 h-10 text-primary" />
              </div>
              <Loader2 className="w-8 h-8 text-primary animate-spin absolute -top-2 -right-2" />
            </div>
            <h2 className="text-xl font-semibold mb-2">
              Analisando documento com AI...
            </h2>
            <p className="text-muted-foreground text-sm text-center max-w-sm">
              A IA está lendo seu documento e extraindo os quantitativos para
              gerar o orçamento. Isso pode levar alguns instantes.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Done */}
      {step === "done" && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold mb-2">
              Orçamento gerado com sucesso!
            </h2>
            <p className="text-muted-foreground text-sm text-center">
              Redirecionando para a página da obra...
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
