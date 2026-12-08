"use client"

import VerFichadas from "./(Fichadas)/VerFichadas"
import RegistrarFichada from "./(Fichadas)/RegistrarFichada"
import { useFichadas } from "@/context/administracion/dataFichadas"
import { useCallback } from "react"

export default function Fichadas() {
  const { fichadas, loading, error, fecha, setFecha, refresh, eliminarFichada } = useFichadas()

  const handleFechaChange = useCallback(
    (newFecha: string) => {
      setFecha(newFecha)
      void refresh(newFecha)
    },
    [setFecha, refresh]
  )

  return (
    <div className="flex h-full flex-1 flex-col gap-3 p-5">
      <h1 className="text-center text-xl font-bold xl:text-2xl">FICHADAS</h1>

      <div className="flex w-full min-w-0 flex-1 gap-4">
        {/* Columna izquierda: Formulario */}
        <div className="w-80 flex-shrink-0 overflow-y-auto flex flex-col">
          <RegistrarFichada onRefresh={refresh} />
        </div>

        {/* Columna derecha: Listado */}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <VerFichadas 
            fichadas={fichadas}
            loading={loading}
            error={error}
            fecha={fecha}
            onFechaChange={handleFechaChange}
            onEliminar={eliminarFichada}
          />
        </div>
      </div>
    </div>
  )
}
