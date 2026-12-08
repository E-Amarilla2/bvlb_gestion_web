"use client"

import { useCallback, useState } from "react"
import { useVerAptitudes } from "./useVerAptitudes"
import { AlertDialogTemplate } from "@/components/componentsClient"
import { Boton } from "@/components/components"

export default function VerAptitudes() {
  const { aptitudes, loading, error, handleEliminar } = useVerAptitudes()
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const onEliminar = useCallback((id: number) => {
    setSelectedId(id)
    setConfirmOpen(true)
  }, [])

  const handleConfirm = useCallback(async () => {
    if (selectedId !== null) {
      await handleEliminar(selectedId)
      setConfirmOpen(false)
      setSelectedId(null)
    }
  }, [selectedId, handleEliminar])

  if (loading) {
    return <div className="flex flex-1 items-center justify-center">Cargando...</div>
  }

  if (error) {
    return <div className="flex flex-1 items-center justify-center text-red-500">{error}</div>
  }

  return (
    <div className="flex flex-1 flex-col gap-3 overflow-y-auto rounded bg-slate-50 p-4 dark:bg-slate-900">
      {aptitudes.length === 0 ? (
        <div className="flex flex-1 items-center justify-center text-gray-500">
          No hay aptitudes registradas
        </div>
      ) : (
        aptitudes.map((apt) => (
          <div
            key={apt.id_aptitud}
            className="rounded border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-slate-800"
          >
            <div className="mb-2 flex items-start justify-between">
              <div>
                <h3 className="font-bold text-cyanecremona">{apt.titulo}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {apt.nombre_usuario_registrado} {apt.apellido_usuario_registrado} •{" "}
                  {new Date(apt.fecha_registro).toLocaleDateString()}
                </p>
              </div>
              <Boton
                onClick={() => onEliminar(apt.id_aptitud)}
                extraClass="px-2 py-1 text-xs bg-red-500 hover:bg-red-600 text-white"
                placeholder="Eliminar"
              />
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300">{apt.descripcion}</p>
          </div>
        ))
      )}

      <AlertDialogTemplate
        open={confirmOpen}
        title="Eliminar Aptitud"
        description="¿Estás seguro de que deseas eliminar esta aptitud? Esta acción no se puede deshacer."
        onConfirm={handleConfirm}
        onOpenChange={setConfirmOpen}
      />
    </div>
  )
}
