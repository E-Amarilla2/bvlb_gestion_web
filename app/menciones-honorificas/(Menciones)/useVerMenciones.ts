"use client"

import { useCallback } from "react"
import { useMencionesHonoríficas } from "@/context/administracion/dataMencionesHonoríficas"

export function useVerMenciones() {
  const { menciones, loading, error, eliminarMencion, refresh } = useMencionesHonoríficas()

  const handleEliminar = useCallback(
    async (id: number) => {
      const success = await eliminarMencion(id)
      if (success) {
        await refresh()
      }
      return success
    },
    [eliminarMencion, refresh]
  )

  return {
    menciones,
    loading,
    error,
    handleEliminar,
  }
}
