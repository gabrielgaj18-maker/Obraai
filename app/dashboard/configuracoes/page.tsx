"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Loader2, Save } from "lucide-react"
import { toast } from "sonner"

type UserData = {
  name: string
  email: string
  nomeEmpresa: string
  cnpj: string
}

export default function ConfiguracoesPage() {
  const [userData, setUserData] = useState<UserData>({
    name: "",
    email: "",
    nomeEmpresa: "",
    cnpj: "",
  })
  const [loading, setLoading] = useState(false)
  const [fetchingUser, setFetchingUser] = useState(true)

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })
  const [changingPassword, setChangingPassword] = useState(false)

  useEffect(() => {
    fetch("/api/user/me")
      .then((r) => r.json())
      .then((data) => {
        setUserData({
          name: data.name || "",
          email: data.email || "",
          nomeEmpresa: data.nomeEmpresa || "",
          cnpj: data.cnpj || "",
        })
        setFetchingUser(false)
      })
  }, [])

  async function handleSaveProfile() {
    setLoading(true)
    try {
      const res = await fetch("/api/user/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: userData.name,
          nomeEmpresa: userData.nomeEmpresa,
          cnpj: userData.cnpj,
        }),
      })

      if (res.ok) {
        toast.success("Perfil atualizado com sucesso!")
      } else {
        toast.error("Erro ao salvar. Tente novamente.")
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleChangePassword() {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("As senhas não coincidem.")
      return
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error("A nova senha deve ter pelo menos 6 caracteres.")
      return
    }

    setChangingPassword(true)
    try {
      const res = await fetch("/api/user/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      })

      if (res.ok) {
        toast.success("Senha alterada com sucesso!")
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        })
      } else {
        const data = await res.json()
        toast.error(data.error || "Erro ao alterar senha.")
      }
    } finally {
      setChangingPassword(false)
    }
  }

  if (fetchingUser) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Configurações</h1>
        <p className="text-muted-foreground">Gerencie suas informações pessoais</p>
      </div>

      {/* Personal Info */}
      <Card>
        <CardHeader>
          <CardTitle>Informações Pessoais</CardTitle>
          <CardDescription>
            Atualize seu nome e email de acesso
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Nome completo</Label>
            <Input
              value={userData.name}
              onChange={(e) =>
                setUserData((p) => ({ ...p, name: e.target.value }))
              }
              placeholder="Seu nome"
            />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={userData.email} disabled className="bg-muted" />
            <p className="text-xs text-muted-foreground">
              O email não pode ser alterado por aqui.
            </p>
          </div>
          <Button
            className="bg-primary hover:bg-primary/90"
            onClick={handleSaveProfile}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Salvar Alterações
          </Button>
        </CardContent>
      </Card>

      {/* Company Info */}
      <Card>
        <CardHeader>
          <CardTitle>Dados da Empresa</CardTitle>
          <CardDescription>
            Informações que aparecem nos orçamentos exportados
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Nome da empresa</Label>
            <Input
              value={userData.nomeEmpresa}
              onChange={(e) =>
                setUserData((p) => ({ ...p, nomeEmpresa: e.target.value }))
              }
              placeholder="Ex: Construtora Silva Ltda"
            />
          </div>
          <div className="space-y-2">
            <Label>CNPJ</Label>
            <Input
              value={userData.cnpj}
              onChange={(e) =>
                setUserData((p) => ({ ...p, cnpj: e.target.value }))
              }
              placeholder="00.000.000/0001-00"
            />
          </div>
          <Button
            className="bg-primary hover:bg-primary/90"
            onClick={handleSaveProfile}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Salvar Empresa
          </Button>
        </CardContent>
      </Card>

      <Separator />

      {/* Change Password */}
      <Card>
        <CardHeader>
          <CardTitle>Alterar Senha</CardTitle>
          <CardDescription>
            Escolha uma senha segura de pelo menos 6 caracteres
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Senha atual</Label>
            <Input
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({
                  ...p,
                  currentPassword: e.target.value,
                }))
              }
              placeholder="••••••••"
            />
          </div>
          <div className="space-y-2">
            <Label>Nova senha</Label>
            <Input
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({
                  ...p,
                  newPassword: e.target.value,
                }))
              }
              placeholder="••••••••"
            />
          </div>
          <div className="space-y-2">
            <Label>Confirmar nova senha</Label>
            <Input
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({
                  ...p,
                  confirmPassword: e.target.value,
                }))
              }
              placeholder="••••••••"
            />
          </div>
          <Button
            onClick={handleChangePassword}
            disabled={changingPassword}
            variant="outline"
          >
            {changingPassword ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : null}
            Alterar Senha
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
