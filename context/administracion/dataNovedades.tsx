"use client"

import { useCallback, useEffect, useState, useRef, useMemo } from "react"
import { fetchWithConnectionCheck } from "@/lib/connectionManager"
import { filtrarActivos } from "@/lib/estadoUtils"
import { useAuth } from "@/context/AuthProvider"

interface Novedad {
  id_novedad: number
  id_usuario_creador: string
  nombre_usuario_creador: string
  apellido_usuario_creador: string
  titulo: string
  fecha: string
  descripcion: string
  estado: "ACTIVO" | "INACTIVO"
}

export function useNovedades() {
  const [novedades, setNovedades] = useState<Novedad[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, authLoading } = useAuth()
  const mountedRef = useRef(true)

  const fetchNovedades = useCallback(async () => {
    if (authLoading || !user) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetchWithConnectionCheck(
        "/api/administracion/novedades/lista",
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }
      )

      if (!response.ok) throw new Error("Error al obtener novedades")

      const body = await response.json()
      const list = Array.isArray(body?.data) ? body.data : body

      if (!mountedRef.current) return
      setNovedades(Array.isArray(list) ? (list as Novedad[]) : [])
    } catch (err: unknown) {
      if (!mountedRef.current) return
      setNovedades([])
      setError(
        err instanceof Error ? err.message : "Error al obtener novedades"
      )
    } finally {
      if (mountedRef.current) setLoading(false)
    }
  }, [authLoading, user])

  const crearNovedad = useCallback(
    async (titulo: string, descripcion: string) => {
      try {
        const resp = await fetchWithConnectionCheck(
          "/api/administracion/novedades/crear",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ titulo, descripcion }),
          }
        )

        if (!resp.ok) throw new Error("Error al crear novedad")
        await fetchNovedades()
        return true
      } catch {
        return false
      }
    },
    [fetchNovedades]
  )

  const eliminarNovedad = useCallback(
    async (id_novedad: number) => {
      try {
        const resp = await fetchWithConnectionCheck(
          "/api/administracion/novedades/eliminar",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_novedad }),
          }
        )

        if (!resp.ok) throw new Error("Error al eliminar novedad")
        await fetchNovedades()
        return true
      } catch {
        return false
      }
    },
    [fetchNovedades]
  )

  useEffect(() => {
    mountedRef.current = true

    if (authLoading || !user) {
      return () => {
        mountedRef.current = false
      }
    }

    const timeoutId = window.setTimeout(() => {
      void fetchNovedades()
    }, 0)

    return () => {
      mountedRef.current = false
      window.clearTimeout(timeoutId)
    }
  }, [authLoading, fetchNovedades, user])

  const novedadesActivas = useMemo(
    () => filtrarActivos(novedades),
    [novedades]
  )

  return {
    novedades,
    novedadesActivas,
    loading,
    error,
    refresh: fetchNovedades,
    crearNovedad,
    eliminarNovedad,
  }
}
