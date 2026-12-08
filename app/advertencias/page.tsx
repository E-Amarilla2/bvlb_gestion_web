"use client"

import VerAdvertencias from "./(Advertencias)/VerAdvertencias"
import AgregarAdvertencia from "./(Advertencias)/AgregarAdvertencia"
import { useAdvertencias } from "@/context/administracion/dataAdvertencias"

export default function Advertencias() {
  const { advertencias, loading, error, eliminarAdvertencia, crearAdvertencia, obtenerDetalleAdvertencia, editarAdvertencia, refresh } = useAdvertencias()

  return (
    <div className="flex h-full flex-1 flex-col gap-3 p-5">
      <h1 className="text-center text-xl font-bold xl:text-2xl">ADVERTENCIAS</h1>

      <div className="flex w-full min-w-0 flex-1 gap-4">
        {/* Columna izquierda: Formulario */}
        <div className="w-80 flex-shrink-0 overflow-y-auto">
          <AgregarAdvertencia onRefresh={refresh} />
        </div>

        {/* Columna derecha: Listado */}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <VerAdvertencias 
            advertencias={advertencias}
            loading={loading}
            error={error}
            onEliminar={eliminarAdvertencia}
            onObtenerDetalle={obtenerDetalleAdvertencia}
            onEditar={editarAdvertencia}
            onRefresh={refresh}
          />
        </div>
      </div>
    </div>
  )
}
