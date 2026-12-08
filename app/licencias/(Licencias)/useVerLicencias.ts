"use client"

import { useCallback, useMemo, useState } from "react"
import { useLicencias } from "@/context/administracion/dataLicencias"

export function useVerLicencias() {
  const { licencias, loading, error, aprobarLicencia, desaprobarLicencia, refresh } = useLicencias()
  const [filterEstado, setFilterEstado] = useState<string | null>(null)
  const [filterAnio, setFilterAnio] = useState<number | null>(null)

  const licenciasFiltered = useMemo(() => {
    return licencias.filter((lic) => {
      if (filterEstado && lic.estado !== filterEstado) return false
      if (filterAnio) {
        const licAnio = new Date(lic.fecha_solicitud).getFullYear()
        if (licAnio !== filterAnio) return false
      }
      return true
    })
  }, [licencias, filterEstado, filterAnio])

  const handleAprobar = useCallback(
    async (id: number) => {
      const success = await aprobarLicencia(id)
      if (success) {
        await refresh()
      }
      return success
    },
    [aprobarLicencia, refresh]
  )

  const handleDesaprobar = useCallback(
    async (id: number) => {
      const success = await desaprobarLicencia(id)
      if (success) {
        await refresh()
      }
      return success
    },
    [desaprobarLicencia, refresh]
  )

  return {
    licenciasFiltered,
    loading,
    error,
    filterEstado,
    setFilterEstado,
    filterAnio,
    setFilterAnio,
    handleAprobar,
    handleDesaprobar,
  }
}
