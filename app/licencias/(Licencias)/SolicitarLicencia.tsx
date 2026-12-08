"use client"

import { useCallback, useState } from "react"
import { useLicencias } from "@/context/administracion/dataLicencias"
import { Boton } from "@/components/components"
import { Input } from "@/components/ui/input"

export default function SolicitarLicencia() {
  const { crearLicencia, refresh } = useLicencias()
  const [motivo, setMotivo] = useState("")
  const [fechaInicio, setFechaInicio] = useState("")
  const [fechaFin, setFechaFin] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const handleSubmit = useCallback(async () => {
    if (!motivo.trim() || !fechaInicio || !fechaFin) {
      setMessage({ type: "error", text: "Todos los campos son obligatorios" })
      return
    }

    if (new Date(fechaInicio) > new Date(fechaFin)) {
      setMessage({ type: "error", text: "La fecha de inicio debe ser menor a la de fin" })
      return
    }

    setLoading(true)
    try {
      const success = await crearLicencia(
        motivo,
        `${fechaInicio}T00:00:00`,
        `${fechaFin}T23:59:59`
      )
      if (success) {
        setMessage({ type: "success", text: "Licencia solicitada exitosamente" })
        setMotivo("")
        setFechaInicio("")
        setFechaFin("")
        await refresh()
      } else {
        setMessage({ type: "error", text: "Error al solicitar licencia" })
      }
    } catch {
      setMessage({ type: "error", text: "Error al solicitar licencia" })
    } finally {
      setLoading(false)
    }
  }, [motivo, fechaInicio, fechaFin, crearLicencia, refresh])

  return (
    <div className="flex flex-1 flex-col gap-4 overflow-y-auto rounded bg-slate-50 p-4 dark:bg-slate-900">
      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold">Motivo</label>
        <Input
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          placeholder="Ej: Enfermedad, Vacaciones, Trámites"
          disabled={loading}
          maxLength={50}
        />
        <p className="text-xs text-gray-500">{motivo.length}/50 caracteres</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold">Fecha Inicio</label>
          <Input
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
            disabled={loading}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold">Fecha Fin</label>
          <Input
            type="date"
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
            disabled={loading}
          />
        </div>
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

      <Boton
        onClick={handleSubmit}
        disabled={loading}
        extraClass="bg-purplecremona hover:bg-purplecremona/80 text-white font-semibold py-2 rounded"
        placeholder={loading ? "Cargando..." : "SOLICITAR LICENCIA"}
      />
    </div>
  )
}
