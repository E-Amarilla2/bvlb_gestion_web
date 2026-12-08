"use client"

import { useCallback, useEffect, useState } from "react"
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

interface DialogEditarAdvertenciaProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  idAdvertencia: number | null
  onObtenerDetalle: (id: number) => Promise<any>
  onEditar: (id: number, motivo: string, detalles: string) => Promise<boolean>
  onRefresh: () => Promise<void>
}

export default function DialogEditarAdvertencia({
  open,
  onOpenChange,
  idAdvertencia,
  onObtenerDetalle,
  onEditar,
  onRefresh,
}: DialogEditarAdvertenciaProps) {
  const [nombre, setNombre] = useState("")
  const [apellido, setApellido] = useState("")
  const [fecha, setFecha] = useState("")
  const [motivo, setMotivo] = useState("")
  const [detalles, setDetalles] = useState("")
  const [loading, setLoading] = useState(false)
  const [loadingDetalle, setLoadingDetalle] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  useEffect(() => {
    if (open && idAdvertencia) {
      setLoadingDetalle(true)
      setMessage(null)
      
      onObtenerDetalle(idAdvertencia)
        .then((data) => {
          if (data?.data) {
            const advertencia = data.data
            setNombre(advertencia.nombre_usuario_advertido || "")
            setApellido(advertencia.apellido_usuario_advertido || "")
            setFecha(advertencia.fecha || "")
            setMotivo(advertencia.motivo || "")
            setDetalles(advertencia.detalles || "")
          }
        })
        .catch(() => {
          setMessage({ type: "error", text: "Error al cargar detalles" })
        })
        .finally(() => {
          setLoadingDetalle(false)
        })
    }
  }, [open, idAdvertencia, onObtenerDetalle])

  const handleSubmit = useCallback(async () => {
    if (!motivo.trim() || !detalles.trim()) {
      setMessage({ type: "error", text: "Todos los campos son obligatorios" })
      return
    }

    if (!idAdvertencia) return

    setLoading(true)
    try {
      const success = await onEditar(idAdvertencia, motivo, detalles)
      if (success) {
        setMessage(null)
        await onRefresh()
        onOpenChange(false)
      } else {
        setMessage({ type: "error", text: "Error al editar advertencia" })
      }
    } catch {
      setMessage({ type: "error", text: "Error al editar advertencia" })
    } finally {
      setLoading(false)
    }
  }, [motivo, detalles, idAdvertencia, onEditar, onRefresh, onOpenChange])

  const handleOpenChange = (newOpen: boolean) => {
    if (!loading && !loadingDetalle) {
      setNombre("")
      setApellido("")
      setFecha("")
      setMotivo("")
      setDetalles("")
      setMessage(null)
      onOpenChange(newOpen)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar Advertencia</DialogTitle>
          <DialogDescription>
            Modifica los detalles de la advertencia
          </DialogDescription>
        </DialogHeader>

        {loadingDetalle ? (
          <div className="flex h-32 items-center justify-center">
            <p className="text-sm text-gray-500">Cargando detalles...</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold">Nombre</label>
              <Input
                value={nombre}
                disabled
                className="bg-gray-100 dark:bg-gray-800"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold">Apellido</label>
              <Input
                value={apellido}
                disabled
                className="bg-gray-100 dark:bg-gray-800"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold">Fecha</label>
              <Input
                value={fecha ? new Date(fecha).toLocaleDateString() : ""}
                disabled
                className="bg-gray-100 dark:bg-gray-800"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold">Motivo</label>
              <Input
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                placeholder="Motivo de la advertencia"
                disabled={loading}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold">Detalles</label>
              <Textarea
                value={detalles}
                onChange={(e) => setDetalles(e.target.value)}
                placeholder="Detalles adicionales"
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
        )}

        <DialogFooter>
          <Boton
            onClick={() => handleOpenChange(false)}
            disabled={loading || loadingDetalle}
            extraClass="bg-redcremona hover:bg-redcremona/80 text-white font-semibold py-2 rounded"
            placeholder="Cancelar"
          />
          <Boton
            onClick={handleSubmit}
            disabled={loading || loadingDetalle}
            extraClass="bg-bluecremona hover:bg-bluecremona/80 text-white font-semibold py-2 rounded"
            placeholder={loading ? "Cargando..." : "Guardar Cambios"}
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
