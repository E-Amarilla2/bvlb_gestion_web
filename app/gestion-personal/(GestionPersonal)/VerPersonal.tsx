"use client"

import { useCallback, useState } from "react"
import { AlertDialogTemplate } from "@/components/componentsClient"
import { Boton } from "@/components/components"
import DialogEditarPersonal from "./DialogEditarPersonal"

interface Usuario {
  id: string
  nombre: string
  apellido: string
  email: string
  grupo: "GRUPO_OFICIALES" | "GRUPO_EQUIPOS_ESPECIALES"
  legajo?: number
  dni?: number
}

interface VerPersonalProps {
  usuarios: Usuario[]
  loading: boolean
  error: string | null
  onEliminar: (userId: string) => Promise<boolean>
  onObtenerDetalle: (userId: string) => Promise<any>
  onEditar: (userId: string, nombre?: string, apellido?: string, email?: string, grupo?: "GRUPO_OFICIALES" | "GRUPO_EQUIPOS_ESPECIALES", legajo?: number, dni?: number) => Promise<boolean>
  onRefresh: () => Promise<void>
}

export default function VerPersonal({
  usuarios,
  loading,
  error,
  onEliminar,
  onObtenerDetalle,
  onEditar,
  onRefresh,
}: VerPersonalProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [confirmAction, setConfirmAction] = useState<"eliminar" | null>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedEditId, setSelectedEditId] = useState<string | null>(null)

  const onEliminarClick = useCallback((id: string) => {
    setSelectedId(id)
    setConfirmAction("eliminar")
    setConfirmOpen(true)
  }, [])

  const handleConfirm = useCallback(async () => {
    if (selectedId === null || !confirmAction) return

    if (confirmAction === "eliminar") {
      await onEliminar(selectedId)
    }

    setConfirmOpen(false)
    setSelectedId(null)
    setConfirmAction(null)
  }, [selectedId, confirmAction, onEliminar])

  if (loading) {
    return <div className="flex flex-1 items-center justify-center">Cargando...</div>
  }

  if (error) {
    return <div className="flex flex-1 items-center justify-center text-red-500">{error}</div>
  }

  if (usuarios.length === 0) {
    return (
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto rounded bg-background1 p-4">
        <div className="flex flex-1 items-center justify-center text-gray-500">
          No hay personal registrado
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-3 overflow-y-auto rounded bg-background1 p-4">
      {usuarios.map((usuario) => (
        <div
          key={usuario.id}
          className="rounded border border-background5 bg-background3 p-4 flex items-start justify-between"
        >
          <div className="flex-1">
            <h3 className="font-bold text-bluecremona">
              {usuario.nombre} {usuario.apellido}
            </h3>
            <p className="mt-2 text-sm">
              <strong>Grupo:</strong> {usuario.grupo === "GRUPO_OFICIALES" ? "GRUPO_OFICIALES" : "GRUPO_EQUIPOS_ESPECIALES"}
            </p>
            {usuario.legajo && (
              <p className="mt-1 text-sm">
                <strong>Legajo:</strong> {usuario.legajo}
              </p>
            )}
          </div>
          <div className="ml-4 flex flex-col gap-2">
            <Boton
              onClick={() => {
                setSelectedEditId(usuario.id)
                setEditDialogOpen(true)
              }}
              extraClass="px-3 py-2 text-xs bg-bluecremona hover:bg-bluecremona/80 text-white font-semibold rounded"
              placeholder="Editar"
            />
            <Boton
              onClick={() => onEliminarClick(usuario.id)}
              extraClass="px-3 py-2 text-xs bg-red-500 hover:bg-red-600 text-white font-semibold rounded"
              placeholder="Eliminar"
            />
          </div>
        </div>
      ))}

      <AlertDialogTemplate
        open={confirmOpen}
        title="Eliminar Personal"
        description="¿Estás seguro de que deseas eliminar este usuario? Esta acción no se puede deshacer."
        onConfirm={handleConfirm}
        onOpenChange={setConfirmOpen}
      />

      <DialogEditarPersonal
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        userId={selectedEditId}
        onObtenerDetalle={onObtenerDetalle}
        onEditar={onEditar}
        onRefresh={onRefresh}
      />
    </div>
  )
}
