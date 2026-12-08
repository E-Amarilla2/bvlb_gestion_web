"use client"

import { useCallback, useState } from "react"
import { useFichadas } from "@/context/administracion/dataFichadas"
import { Boton } from "@/components/components"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
} from "@/components/ui/combobox"

interface RegistrarFichadaProps {
  onRefresh: () => Promise<void>
}

export default function RegistrarFichada({ onRefresh }: RegistrarFichadaProps) {
  const { crearIngreso, crearEgreso, usuarios, loadingUsuarios } = useFichadas()
  const [selectedUsuario, setSelectedUsuario] = useState<{ id: string; nombre: string; apellido: string } | null>(null)
  const [hora, setHora] = useState("")
  const [useHoraActual, setUseHoraActual] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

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

  const handleRegistrar = useCallback(
    async (tipo: "ingreso" | "egreso") => {
      if (!selectedUsuario) {
        setError("Debes seleccionar un usuario")
        return
      }

      if (!useHoraActual && !hora) {
        setError("Debes seleccionar una hora o activar 'Usar hora actual'")
        return
      }

      setLoading(true)
      setError(null)
      try {
        const horaFinal = useHoraActual
          ? new Date().toISOString()
          : `${new Date().toISOString().split("T")[0]}T${hora}:00`

        const success =
          tipo === "ingreso"
            ? await crearIngreso(selectedUsuario.id, selectedUsuario.nombre, selectedUsuario.apellido, horaFinal)
            : await crearEgreso(selectedUsuario.id, selectedUsuario.nombre, selectedUsuario.apellido, horaFinal)

        if (success) {
          setSelectedUsuario(null)
          setHora("")
          setUseHoraActual(true)
          setError(null)
          await onRefresh()
        } else {
          setError(`Error al registrar ${tipo}`)
        }
      } catch {
        setError(`Error al registrar ${tipo}`)
      } finally {
        setLoading(false)
      }
    },
    [selectedUsuario, hora, useHoraActual, crearIngreso, crearEgreso, onRefresh]
  )

  return (
    <div className="flex flex-col gap-4 rounded bg-background1 p-4 flex-1 h-full">
      <div>
        <h2 className="font-semibold">REGISTRAR FICHADA</h2>

        <div className="flex flex-col gap-2 mt-4">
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

        <div className="flex flex-col gap-2 mt-4">
          <label className="text-sm font-semibold">Hora</label>
          <Input
            type="time"
            value={hora}
            onChange={(e) => setHora(e.target.value)}
            disabled={loading || useHoraActual}
          />
        </div>

        <div className="flex items-center gap-2 mt-4">
          <Checkbox
            id="useHoraActual"
            checked={useHoraActual}
            onCheckedChange={(checked) => setUseHoraActual(checked as boolean)}
            disabled={loading}
          />
          <label htmlFor="useHoraActual" className="text-sm font-semibold cursor-pointer">
            Usar hora actual
          </label>
        </div>

        {error && (
          <div className="mt-4 rounded p-3 text-sm bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200">
            {error}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 mt-auto">
        <Boton
          onClick={() => handleRegistrar("ingreso")}
          disabled={loading || !selectedUsuario}
          extraClass="flex-1 bg-greencremona/60 hover:bg-greencremona/40 text-white font-semibold py-3 rounded disabled:opacity-50"
          placeholder={loading ? "Cargando..." : "REGISTRAR INGRESO"}
        />
        <Boton
          onClick={() => handleRegistrar("egreso")}
          disabled={loading || !selectedUsuario}
          extraClass="flex-1 bg-redcremona/75 hover:bg-redcremona/50 text-white font-semibold py-3 rounded disabled:opacity-50"
          placeholder={loading ? "Cargando..." : "REGISTRAR EGRESO"}
        />
      </div>
    </div>
  )
}
