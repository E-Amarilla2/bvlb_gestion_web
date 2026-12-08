"use client"

import { useCallback, useEffect, useState, useRef, useMemo } from "react"
import { fetchWithConnectionCheck } from "@/lib/connectionManager"
import { filtrarActivos } from "@/lib/estadoUtils"
import { useAuth } from "@/context/AuthProvider"

interface Aptitud {
  id_aptitud: number
  id_usuario_registrado: string
  nombre_usuario_registrado: string
  apellido_usuario_registrado: string
  titulo: string
  descripcion: string
  estado: "ACTIVO" | "INACTIVO"
  fecha_registro: string
}

export function useAptitudes() {
  const [aptitudes, setAptitudes] = useState<Aptitud[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, authLoading } = useAuth()
  const mountedRef = useRef(true)

  const fetchAptitudes = useCallback(async () => {
    if (authLoading || !user) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetchWithConnectionCheck(
        "/api/administracion/aptitudes/lista",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        }
      )

      if (!response.ok) throw new Error("Error al obtener aptitudes")

      const body = await response.json()
      const list = Array.isArray(body?.data) ? body.data : body

      if (!mountedRef.current) return
      setAptitudes(Array.isArray(list) ? (list as Aptitud[]) : [])
    } catch (err: unknown) {
      if (!mountedRef.current) return
      setAptitudes([])
      setError(
        err instanceof Error ? err.message : "Error al obtener aptitudes"
      )
    } finally {
      if (mountedRef.current) setLoading(false)
    }
  }, [authLoading, user])

  const crearAptitud = useCallback(
    async (
      id_usuario_registrado: string,
      nombre_usuario_registrado: string,
      apellido_usuario_registrado: string,
      titulo: string,
      descripcion: string
    ) => {
      try {
        const resp = await fetchWithConnectionCheck(
          "/api/administracion/aptitudes/crear",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id_usuario_registrado,
              nombre_usuario_registrado,
              apellido_usuario_registrado,
              titulo,
              descripcion,
            }),
          }
        )

        if (!resp.ok) throw new Error("Error al crear aptitud")
        await fetchAptitudes()
        return true
      } catch {
        return false
      }
    },
    [fetchAptitudes]
  )

  const eliminarAptitud = useCallback(
    async (id_aptitud: number) => {
      try {
        const resp = await fetchWithConnectionCheck(
          "/api/administracion/aptitudes/eliminar",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_aptitud }),
          }
        )

        if (!resp.ok) throw new Error("Error al eliminar aptitud")
        await fetchAptitudes()
        return true
      } catch {
        return false
      }
    },
    [fetchAptitudes]
  )

  useEffect(() => {
    mountedRef.current = true

    if (authLoading || !user) {
      return () => {
        mountedRef.current = false
      }
    }

    const timeoutId = window.setTimeout(() => {
      void fetchAptitudes()
    }, 0)

    return () => {
      mountedRef.current = false
      window.clearTimeout(timeoutId)
    }
  }, [authLoading, fetchAptitudes, user])

  const aptitudesActivas = useMemo(
    () => filtrarActivos(aptitudes),
    [aptitudes]
  )

  return {
    aptitudes,
    aptitudesActivas,
    loading,
    error,
    refresh: fetchAptitudes,
    crearAptitud,
    eliminarAptitud,
  }
}
