"use client"

import { useState } from "react"
import VerNovedades from "./(Novedades)/VerNovedades"
import DialogAgregarNovedad from "./(Novedades)/DialogAgregarNovedad"
import { useNovedades } from "@/context/administracion/dataNovedades"

export default function Novedades() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const { novedadesActivas, loading, error, crearNovedad, eliminarNovedad, refresh } = useNovedades()

  return (
    <div className="flex h-full flex-1 flex-col items-center gap-3 p-5">
      <h1 className="text-xl font-bold xl:text-2xl">NOVEDADES</h1>

      <div className="flex w-full min-w-0 flex-1 flex-col gap-3">
        <VerNovedades 
          onOpenDialog={() => setDialogOpen(true)}
          novedades={novedadesActivas}
          loading={loading}
          error={error}
          onEliminar={eliminarNovedad}
        />
      </div>

      <DialogAgregarNovedad
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onCrear={crearNovedad}
        onRefresh={refresh}
      />
    </div>
  )
}
