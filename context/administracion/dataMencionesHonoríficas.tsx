"use client"

import { useCallback, useEffect, useState, useRef, useMemo } from "react"
import { fetchWithConnectionCheck } from "@/lib/connectionManager"
import { filtrarActivos } from "@/lib/estadoUtils"
import { useAuth } from "@/context/AuthProvider"

interface MencionHonorifera {
  id_mencion: number
  id_usuario_mencionado: string
  nombre_usuario_mencionado: string
  apellido_usuario_mencionado: string
  titulo: string
  descripcion: string
  estado: "ACTIVO" | "INACTIVO"
  fecha_registro: string
}

export function useMencionesHonoríficas() {
  const [menciones, setMenciones] = useState<MencionHonorifera[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, authLoading } = useAuth()
  const mountedRef = useRef(true)

  const fetchMenciones = useCallback(async () => {
    if (authLoading || !user) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetchWithConnectionCheck(
        "/api/administracion/menciones-honorificas/lista",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        }
      )

      if (!response.ok) throw new Error("Error al obtener menciones")

      const body = await response.json()
      const list = Array.isArray(body?.data) ? body.data : body

      if (!mountedRef.current) return
      setMenciones(Array.isArray(list) ? (list as MencionHonorifera[]) : [])
    } catch (err: unknown) {
      if (!mountedRef.current) return
      setMenciones([])
      setError(
        err instanceof Error ? err.message : "Error al obtener menciones"
      )
    } finally {
      if (mountedRef.current) setLoading(false)
    }
  }, [authLoading, user])

  const crearMencion = useCallback(
    async (
      id_usuario_mencionado: string,
      nombre_usuario_mencionado: string,
      apellido_usuario_mencionado: string,
      titulo: string,
      descripcion: string
    ) => {
      try {
        const resp = await fetchWithConnectionCheck(
          "/api/administracion/menciones-honorificas/crear",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id_usuario_mencionado,
              nombre_usuario_mencionado,
              apellido_usuario_mencionado,
              titulo,
              descripcion,
            }),
          }
        )

        if (!resp.ok) throw new Error("Error al crear mención")
        await fetchMenciones()
        return true
      } catch {
        return false
      }
    },
    [fetchMenciones]
  )

  const eliminarMencion = useCallback(
    async (id_mencion: number) => {
      try {
        const resp = await fetchWithConnectionCheck(
          "/api/administracion/menciones-honorificas/eliminar",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_mencion }),
          }
        )

        if (!resp.ok) throw new Error("Error al eliminar mención")
        await fetchMenciones()
        return true
      } catch {
        return false
      }
    },
    [fetchMenciones]
  )

  useEffect(() => {
    mountedRef.current = true

    if (authLoading || !user) {
      return () => {
        mountedRef.current = false
      }
    }

    const timeoutId = window.setTimeout(() => {
      void fetchMenciones()
    }, 0)

    return () => {
      mountedRef.current = false
      window.clearTimeout(timeoutId)
    }
  }, [authLoading, fetchMenciones, user])

  const mencionesActivas = useMemo(
    () => filtrarActivos(menciones),
    [menciones]
  )

  return {
    menciones,
    mencionesActivas,
    loading,
    error,
    refresh: fetchMenciones,
    crearMencion,
    eliminarMencion,
  }
}
