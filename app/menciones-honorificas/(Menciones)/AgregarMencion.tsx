"use client"

import { useCallback, useState } from "react"
import { useMencionesHonoríficas } from "@/context/administracion/dataMencionesHonoríficas"
import { Boton } from "@/components/components"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

export default function AgregarMencion() {
  const { crearMencion, refresh } = useMencionesHonoríficas()
  const [idUsuario, setIdUsuario] = useState("")
  const [nombre, setNombre] = useState("")
  const [apellido, setApellido] = useState("")
  const [titulo, setTitulo] = useState("")
  const [descripcion, setDescripcion] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const handleSubmit = useCallback(async () => {
    if (!idUsuario.trim() || !nombre.trim() || !apellido.trim() || !titulo.trim() || !descripcion.trim()) {
      setMessage({ type: "error", text: "Todos los campos son obligatorios" })
      return
    }

    setLoading(true)
    try {
      const success = await crearMencion(idUsuario, nombre, apellido, titulo, descripcion)
      if (success) {
        setMessage({ type: "success", text: "Mención registrada exitosamente" })
        setIdUsuario("")
        setNombre("")
        setApellido("")
        setTitulo("")
        setDescripcion("")
        await refresh()
      } else {
        setMessage({ type: "error", text: "Error al registrar mención" })
      }
    } catch {
      setMessage({ type: "error", text: "Error al registrar mención" })
    } finally {
      setLoading(false)
    }
  }, [idUsuario, nombre, apellido, titulo, descripcion, crearMencion, refresh])

  return (
    <div className="flex flex-1 flex-col gap-4 overflow-y-auto rounded bg-slate-50 p-4 dark:bg-slate-900">
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold">ID Usuario</label>
          <Input
            value={idUsuario}
            onChange={(e) => setIdUsuario(e.target.value)}
            placeholder="Ej: USR123"
            disabled={loading}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold">Nombre</label>
          <Input
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Nombre del usuario"
            disabled={loading}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold">Apellido</label>
        <Input
          value={apellido}
          onChange={(e) => setApellido(e.target.value)}
          placeholder="Apellido del usuario"
          disabled={loading}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold">Título de la Mención</label>
        <Input
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Ej: Mención por Valentía"
          disabled={loading}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold">Descripción</label>
        <Textarea
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Descripción de la mención"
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
        extraClass="bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2 rounded"
        placeholder={loading ? "Cargando..." : "REGISTRAR MENCIÓN"}
      />
    </div>
  )
}
