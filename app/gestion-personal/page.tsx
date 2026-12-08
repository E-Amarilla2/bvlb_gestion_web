"use client"

import { useCallback } from "react"
import CrearPersonal from "./(GestionPersonal)/CrearPersonal"
import VerPersonal from "./(GestionPersonal)/VerPersonal"
import { usePersonal } from "@/context/administracion/dataPersonal"

export default function GestionPersonal() {
  const { usuarios, loading, error, refresh, eliminarPersonal, obtenerDetallePersonal, editarPersonal } = usePersonal()

  return (
    <div className="flex h-full flex-1 flex-col gap-3 p-5">
      <h1 className="text-center text-xl font-bold xl:text-2xl">GESTIÓN DEL PERSONAL</h1>

      <div className="flex w-full min-w-0 flex-1 gap-4">
        {/* Columna izquierda: Formulario */}
        <div className="w-80 flex-shrink-0 overflow-y-auto flex flex-col">
          <CrearPersonal onRefresh={refresh} />
        </div>

        {/* Columna derecha: Listado */}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <VerPersonal 
            usuarios={usuarios}
            loading={loading}
            error={error}
            onEliminar={eliminarPersonal}
            onObtenerDetalle={obtenerDetallePersonal}
            onEditar={editarPersonal}
            onRefresh={refresh}
          />
        </div>
      </div>
    </div>
  )
}
