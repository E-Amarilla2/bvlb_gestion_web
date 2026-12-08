"use client"

import { useCallback, useState } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface DialogCrearLicenciaProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onRefresh: () => Promise<void>
  onCrearLicencia: (motivo: string, fecha_inicio: string, fecha_fin: string) => Promise<boolean>
}

export default function DialogCrearLicencia({
  open,
  onOpenChange,
  onRefresh,
  onCrearLicencia,
}: DialogCrearLicenciaProps) {
  const [motivo, setMotivo] = useState("")
  const [fechaInicio, setFechaInicio] = useState("")
  const [fechaFin, setFechaFin] = useState("")
  const [loadingSubmit, setLoadingSubmit] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const handleSubmit = useCallback(async () => {
    if (!motivo.trim() || !fechaInicio || !fechaFin) {
      setMessage({ type: "error", text: "Todos los campos son obligatorios" })
      return
    }

    if (new Date(fechaInicio) > new Date(fechaFin)) {
      setMessage({ type: "error", text: "La fecha de inicio no puede ser mayor a la fecha de fin" })
      return
    }

    setLoadingSubmit(true)
    try {
      const success = await onCrearLicencia(motivo, `${fechaInicio}T00:00:00Z`, `${fechaFin}T23:59:59Z`)
      if (success) {
        setMotivo("")
        setFechaInicio("")
        setFechaFin("")
        setMessage(null)
        onOpenChange(false)
        await onRefresh()
      } else {
        setMessage({ type: "error", text: "Error al crear la licencia" })
      }
    } catch {
      setMessage({ type: "error", text: "Error al crear la licencia" })
    } finally {
      setLoadingSubmit(false)
    }
  }, [motivo, fechaInicio, fechaFin, onCrearLicencia, onRefresh, onOpenChange])

  const handleOpenChange = (newOpen: boolean) => {
    if (!loadingSubmit) {
      setMotivo("")
      setFechaInicio("")
      setFechaFin("")
      setMessage(null)
      onOpenChange(newOpen)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>SOLICITAR LICENCIA</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold">Motivo</label>
            <Textarea
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Motivo de la licencia"
              disabled={loadingSubmit}
              className="min-h-20"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold">Fecha Inicio</label>
            <Input
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              disabled={loadingSubmit}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold">Fecha Fin</label>
            <Input
              type="date"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              disabled={loadingSubmit}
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

          <Button
            onClick={handleSubmit}
            disabled={loadingSubmit || !motivo.trim() || !fechaInicio || !fechaFin}
            className="bg-bluecremona hover:bg-bluecremona/80 text-white font-semibold py-2 rounded disabled:opacity-50"
          >
            {loadingSubmit ? "Enviando..." : "SOLICITAR"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
