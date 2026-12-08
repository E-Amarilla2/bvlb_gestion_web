"use client"

import { useCallback, useState } from "react"
import { useNovedades } from "@/context/administracion/dataNovedades"
import { Boton } from "@/components/components"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

export default function AgregarNovedades() {
  const { crearNovedad, refresh } = useNovedades()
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
      const success = await crearNovedad(titulo, descripcion)
      if (success) {
        setMessage({ type: "success", text: "Novedad creada exitosamente" })
        setTitulo("")
        setDescripcion("")
        await refresh()
      } else {
        setMessage({ type: "error", text: "Error al crear novedad" })
      }
    } catch {
      setMessage({ type: "error", text: "Error al crear novedad" })
    } finally {
      setLoading(false)
    }
  }, [titulo, descripcion, crearNovedad, refresh])

  return (
    <div className="flex flex-1 flex-col gap-4 rounded bg-slate-50 p-4 dark:bg-slate-900">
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

      <Boton
        onClick={handleSubmit}
        disabled={loading}
        extraClass="bg-greencremona hover:bg-greencremona/80 text-white font-semibold py-2 rounded"
        placeholder={loading ? "Cargando..." : "Crear novedad"}
      />
    </div>
  )
}
