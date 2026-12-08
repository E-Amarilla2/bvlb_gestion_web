"use client"

import { useCallback } from "react"
import { useFichadas } from "@/context/administracion/dataFichadas"

export function useVerFichadas() {
  const { fichadas, loading, error, fecha, setFecha, refresh } = useFichadas()

  const loadFichadas = useCallback(async () => {
    await refresh(fecha)
  }, [fecha, refresh])

  return {
    fichadas,
    loading,
    error,
    fecha,
    setFecha,
    loadFichadas,
  }
}
