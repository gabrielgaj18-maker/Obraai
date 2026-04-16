import { auth } from "@/auth"
import { redirect, notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { ObraDetailClient } from "./obra-detail-client"

export default async function ObraPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const { id } = await params

  const obra = await prisma.obra.findFirst({
    where: { id, userId: session.user.id },
    include: {
      itens: { orderBy: [{ categoria: "asc" }, { descricao: "asc" }] },
      gastos: {
        orderBy: { data: "desc" },
        include: {
          itemOrcamento: { select: { descricao: true, categoria: true } },
        },
      },
      alertas: { orderBy: [{ lido: "asc" }, { createdAt: "desc" }] },
      documentos: { orderBy: { createdAt: "desc" } },
    },
  })

  if (!obra) notFound()

  return <ObraDetailClient obra={JSON.parse(JSON.stringify(obra))} />
}
