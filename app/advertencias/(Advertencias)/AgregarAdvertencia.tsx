"use client"

import { useCallback, useState } from "react"
import { useAdvertencias } from "@/context/administracion/dataAdvertencias"
import { Boton } from "@/components/components"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
} from "@/components/ui/combobox"

interface AgregarAdvertenciaProps {
  onRefresh: () => Promise<void>
}

export default function AgregarAdvertencia({ onRefresh }: AgregarAdvertenciaProps) {
  const { crearAdvertencia, usuarios, loadingUsuarios } = useAdvertencias()
  const [selectedUsuario, setSelectedUsuario] = useState<{ id: string; nombre: string; apellido: string } | null>(null)
  const [fecha, setFecha] = useState("")
  const [motivo, setMotivo] = useState("")
  const [detalles, setDetalles] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const handleSeleccionarUsuario = (value: string | null) => {
    if (!value) {
      setSelectedUsuario(null)
      return
    }
    const usuario = usuarios.find((u) => `${u.nombre} ${u.apellido}` === value)
    if (usuario) {
      setSelectedUsuario({ id: usuario.id, nombre: usuario.nombre, apellido: usuario.apellido })
    }
  }

  const handleSubmit = useCallback(async () => {
    if (!selectedUsuario) {
      setMessage({ type: "error", text: "Debes seleccionar un usuario" })
      return
    }

    if (!fecha.trim() || !motivo.trim() || !detalles.trim()) {
      setMessage({ type: "error", text: "Todos los campos son obligatorios" })
      return
    }

    setLoading(true)
    try {
      const success = await crearAdvertencia(selectedUsuario.id, selectedUsuario.nombre, selectedUsuario.apellido, motivo, detalles)
      if (success) {
        setSelectedUsuario(null)
        setFecha("")
        setMotivo("")
        setDetalles("")
        setMessage(null)
        await onRefresh()
      } else {
        setMessage({ type: "error", text: "Error al registrar advertencia" })
      }
    } catch {
      setMessage({ type: "error", text: "Error al registrar advertencia" })
    } finally {
      setLoading(false)
    }
  }, [selectedUsuario, fecha, motivo, detalles, crearAdvertencia, onRefresh])

  return (
    <div className="flex flex-col gap-4 rounded bg-background1 p-4 h-full">
      <h2 className="font-semibold">REGISTRAR ADVERTENCIA</h2>
      
      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold">Usuario</label>
        <Combobox value={selectedUsuario ? `${selectedUsuario.nombre} ${selectedUsuario.apellido}` : ""} onValueChange={handleSeleccionarUsuario}>
          <ComboboxInput 
            placeholder="Buscar usuario..." 
            disabled={loading || loadingUsuarios} 
            showClear
          />
          <ComboboxContent>
            <ComboboxList>
              {usuarios.length === 0 ? (
                <ComboboxEmpty>No hay usuarios disponibles</ComboboxEmpty>
              ) : (
                usuarios.map((usuario) => (
                  <ComboboxItem key={usuario.id} value={`${usuario.nombre} ${usuario.apellido}`}>
                    {usuario.nombre} {usuario.apellido}
                  </ComboboxItem>
                ))
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold">Fecha</label>
        <Input
          type="date"
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          disabled={loading}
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

      <Boton
        onClick={handleSubmit}
        disabled={loading || !selectedUsuario}
        extraClass="bg-bluecremona hover:bg-bluecremona/80 text-white font-semibold py-2 rounded disabled:opacity-50"
        placeholder={loading ? "Cargando..." : "REGISTRAR"}
      />
    </div>
  )
}
