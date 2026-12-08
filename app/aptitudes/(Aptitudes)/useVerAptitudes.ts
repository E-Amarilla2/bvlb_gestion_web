"use client"

import { useCallback } from "react"
import { useAptitudes } from "@/context/administracion/dataAptitudes"

export function useVerAptitudes() {
  const { aptitudes, loading, error, eliminarAptitud, refresh } = useAptitudes()

  const handleEliminar = useCallback(
    async (id: number) => {
      const success = await eliminarAptitud(id)
      if (success) {
        await refresh()
      }
      return success
    },
    [eliminarAptitud, refresh]
  )

  return {
    aptitudes,
    loading,
    error,
    handleEliminar,
  }
}
