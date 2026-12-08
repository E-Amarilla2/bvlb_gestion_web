"use client"

import { useCallback, useState } from "react"
import { Boton } from "@/components/components"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"

interface DialogAgregarNovedadProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCrear: (titulo: string, descripcion: string) => Promise<boolean>
  onRefresh: () => Promise<void>
}

export default function DialogAgregarNovedad({
  open,
  onOpenChange,
  onCrear,
  onRefresh,
}: DialogAgregarNovedadProps) {
  const [titulo, setTitulo] = useState("")
  const [descripcion, setDescripcion] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const handleSubmit = useCallback(async () => {
    if (!titulo.trim() || !descripcion.trim()) {
      setMessage({ type: "error", text: "Todos los campos son obligatorios" })
      return
    }

    setLoading(true)
    try {
      const success = await onCrear(titulo, descripcion)
      if (success) {
        setTitulo("")
        setDescripcion("")
        setMessage(null)
        await onRefresh()
        onOpenChange(false)
      } else {
        setMessage({ type: "error", text: "Error al crear novedad" })
      }
    } catch {
      setMessage({ type: "error", text: "Error al crear novedad" })
    } finally {
      setLoading(false)
    }
  }, [titulo, descripcion, onCrear, onRefresh, onOpenChange])

  const handleOpenChange = (newOpen: boolean) => {
    if (!loading) {
      setTitulo("")
      setDescripcion("")
      setMessage(null)
      onOpenChange(newOpen)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crear Novedad</DialogTitle>
          <DialogDescription>
            Ingresa los detalles de la nueva novedad
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold">Título</label>
            <Input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ingresa el título de la novedad"
              disabled={loading}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold">Descripción</label>
            <Textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Ingresa la descripción de la novedad"
              disabled={loading}
              className="min-h-32"
            />
          </div>

          {message && (
            <div
              className={`rounded p-3 text-sm ${
                message.type === "success"
                  ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200"
                  : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200"
              }`}
            >
              {message.text}
            </div>
          )}
        </div>

        <DialogFooter>
          <Boton
            onClick={() => handleOpenChange(false)}
            disabled={loading}
            extraClass="bg-redcremona hover:bg-redcremona/80 text-white font-semibold py-2 rounded"
            placeholder="Cancelar"
          />
          <Boton
            onClick={handleSubmit}
            disabled={loading}
            extraClass="bg-greencremona hover:bg-greencremona/80 text-white font-semibold py-2 rounded"
            placeholder={loading ? "Cargando..." : "Crear novedad"}
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
