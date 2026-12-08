"use client"

import { useCallback, useState } from "react"
import { Boton } from "@/components/components"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"

interface DialogAgregarAptitudProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAgregar: (titulo: string, descripcion: string) => void
}

export default function DialogAgregarAptitud({
  open,
  onOpenChange,
  onAgregar,
}: DialogAgregarAptitudProps) {
  const [titulo, setTitulo] = useState("")
  const [descripcion, setDescripcion] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleAgregar = useCallback(() => {
    if (!titulo.trim() || !descripcion.trim()) {
      setError("El título y descripción son requeridos")
      return
    }

    onAgregar(titulo, descripcion)
    setTitulo("")
    setDescripcion("")
    setError(null)
    onOpenChange(false)
  }, [titulo, descripcion, onAgregar, onOpenChange])

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setTitulo("")
      setDescripcion("")
      setError(null)
    }
    onOpenChange(newOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Cargar Aptitud</DialogTitle>
          <DialogDescription>
            Ingresa los detalles de la aptitud
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold">Título de Aptitud</label>
            <Input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej: Primeros Auxilios"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold">Descripción</label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Ej: Certificación en RCP y primeros auxilios básicos"
              className="px-3 py-2 rounded bg-background2 border border-background5 text-sm resize-none"
              rows={4}
            />
          </div>

          {error && (
            <div className="text-sm p-2 rounded bg-red-100 text-red-800">
              {error}
            </div>
          )}
        </div>

        <DialogFooter className="mt-4">
          <Boton
            onClick={() => handleOpenChange(false)}
            extraClass="px-4 py-2 text-sm bg-gray-300 hover:bg-gray-400 text-gray-900 font-semibold rounded"
            placeholder="Cancelar"
          />
          <Boton
            onClick={handleAgregar}
            extraClass="px-4 py-2 text-sm bg-bluecremona hover:bg-bluecremona/80 text-white font-semibold rounded"
            placeholder="Agregar"
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
