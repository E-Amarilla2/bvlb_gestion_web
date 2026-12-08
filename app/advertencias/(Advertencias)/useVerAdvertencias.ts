"use client"

import { useCallback, useMemo, useState } from "react"
import { useAdvertencias } from "@/context/administracion/dataAdvertencias"

interface Advertencia {
  id_advertencia: number
  id_usuario_advertido: string
  nombre_usuario_advertido: string
  apellido_usuario_advertido: string
  fecha: string
  motivo: string
  detalles?: string
  id_usuario_advirtiente: string
  nombre_usuario_advirtiente: string
  apellido_usuario_advirtiente: string
}

interface UseVerAdvertenciasReturn {
  advertenciasFiltered: Advertencia[]
  loading: boolean
  error: string | null
  filterYear: number
  setFilterYear: (year: number) => void
  handleEliminar: (id: number) => Promise<boolean>
  handleEditar: (id: number, motivo: string, detalles: string) => Promise<boolean>
}

export function useVerAdvertencias(): UseVerAdvertenciasReturn {
  const { advertencias, loading, error, eliminarAdvertencia, editarAdvertencia, refresh } = useAdvertencias()
  const [filterYear, setFilterYear] = useState<number>(new Date().getFullYear())

  const advertenciasFiltered = useMemo(() => {
    return advertencias.filter((adv) => {
      const year = new Date(adv.fecha).getFullYear()
      return year === filterYear
    })
  }, [advertencias, filterYear])

  const handleEliminar = useCallback(
    async (id: number) => {
      const success = await eliminarAdvertencia(id)
      if (success) {
        await refresh()
      }
      return success
    },
    [eliminarAdvertencia, refresh]
  )

  const handleEditar = useCallback(
    async (id: number, motivo: string, detalles: string) => {
      const success = await editarAdvertencia(id, motivo, detalles)
      if (success) {
        await refresh()
      }
      return success
    },
    [editarAdvertencia, refresh]
  )

  return {
    advertenciasFiltered,
    loading,
    error,
    filterYear,
    setFilterYear,
    handleEliminar,
    handleEditar,
  }
}
