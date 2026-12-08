"use client"

import { useCallback, useMemo } from "react"
import { useNovedades } from "@/context/administracion/dataNovedades"
import type { ToggleListItem } from "./types"

export function useVerNovedades() {
  const { novedades, loading, error, eliminarNovedad, refresh } = useNovedades()

  const novedadItems: ToggleListItem[] = useMemo(
    () =>
      novedades.map((novedad) => ({
        id: novedad.id_novedad,
        titulo: novedad.titulo,
        descripcion: novedad.descripcion,
        fecha: novedad.fecha,
        creador: `${novedad.nombre_usuario_creador} ${novedad.apellido_usuario_creador}`,
      })),
    [novedades]
  )

  const handleEliminar = useCallback(
    async (id: number) => {
      const success = await eliminarNovedad(id)
      if (success) {
        await refresh()
      }
      return success
    },
    [eliminarNovedad, refresh]
  )

  return {
    novedadItems,
    loading,
    error,
    handleEliminar,
    refresh,
  }
}
