"use client"

import { useCallback, useState, useMemo } from "react"
import { useAutorizacion } from "@/context/useAutorizacion"
import { AUTORIZACIONES } from "@/lib/permisos"
import { AlertDialogTemplate } from "@/components/componentsClient"
import { Boton } from "@/components/components"
import type { ToggleListItem } from "./types"

interface Novedad {
  id_novedad: number
  titulo: string
  descripcion: string
  fecha: string
  nombre_usuario_creador: string
  apellido_usuario_creador: string
}

interface VerNovedadesProps {
  onOpenDialog: () => void
  novedades: Novedad[]
  loading: boolean
  error: string | null
  onEliminar: (id: number) => Promise<boolean>
}

export default function VerNovedades({ 
  onOpenDialog, 
  novedades, 
  loading, 
  error, 
  onEliminar 
}: VerNovedadesProps) {
  const { tienePermiso } = useAutorizacion()
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const puedeCrear = tienePermiso(AUTORIZACIONES.PERMISO_CREAR_NOVEDADES_GESTION)

  const novedadesOrdenadas = useMemo(
    () => [...novedades].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()),
    [novedades]
  )

  const onEliminarClick = useCallback(
    async (id: number) => {
      setSelectedId(id)
      setConfirmOpen(true)
    },
    []
  )

  const handleConfirm = useCallback(async () => {
    if (selectedId !== null) {
      await onEliminar(selectedId)
      setConfirmOpen(false)
      setSelectedId(null)
    }
  }, [selectedId, onEliminar])

  if (loading) {
    return <div className="flex flex-1 items-center justify-center">Cargando...</div>
  }

  if (error) {
    return <div className="flex flex-1 items-center justify-center text-red-500">{error}</div>
  }

  return (
    <div className="flex flex-1 flex-col gap-3 overflow-y-auto rounded p-4 bg-background1">
      {puedeCrear && (
        <Boton
          onClick={onOpenDialog}
          extraClass="bg-bluecremona hover:bg-bluecremona/80 text-white font-semibold py-2 px-4 rounded w-full"
          placeholder="CREAR NOVEDAD"
        />
      )}
      {novedades.length === 0 ? (
        <div className="flex flex-1 items-center justify-center text-gray-500">
          No hay novedades
        </div>
      ) : (
        novedadesOrdenadas.map((novedad) => (
          <div
            key={novedad.id_novedad}
            className="rounded border border-background5 bg-background3 p-4"
          >
            <div className="mb-2 flex items-start justify-between">
              <div>
                <h3 className="font-bold text-bluecremona">{novedad.titulo}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {novedad.nombre_usuario_creador} {novedad.apellido_usuario_creador} • {new Date(novedad.fecha).toLocaleDateString()}
                </p>
              </div>
              <Boton
                onClick={() => onEliminarClick(novedad.id_novedad)}
                extraClass="px-2 py-1 text-xs bg-red-500 hover:bg-red-600 text-white"
                placeholder="Eliminar"
              />
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              {novedad.descripcion}
            </p>
          </div>
        ))
      )}

      <AlertDialogTemplate
        open={confirmOpen}
        title="Eliminar Novedad"
        description="¿Estás seguro de que deseas eliminar esta novedad? Esta acción no se puede deshacer."
        onConfirm={handleConfirm}
        onOpenChange={setConfirmOpen}
      />
    </div>
  )
}
