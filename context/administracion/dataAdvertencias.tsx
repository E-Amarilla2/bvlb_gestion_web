"use client"

import { useCallback, useEffect, useState, useRef } from "react"
import { fetchWithConnectionCheck } from "@/lib/connectionManager"
import { useAuth } from "@/context/AuthProvider"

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

interface Usuario {
  id: string
  nombre: string
  apellido: string
  email: string
  grupo: "GRUPO_OFICIALES" | "GRUPO_EQUIPOS_ESPECIALES"
  legajo?: number
  dni?: number
}

export function useAdvertencias() {
  const [advertencias, setAdvertencias] = useState<Advertencia[]>([])
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingUsuarios, setLoadingUsuarios] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, authLoading } = useAuth()
  const mountedRef = useRef(true)

  const fetchUsuarios = useCallback(async () => {
    if (authLoading || !user) return

    setLoadingUsuarios(true)

    try {
      const response = await fetchWithConnectionCheck("/api/gestion-personal/lista", {
        method: "GET",
      })

      if (!response.ok) throw new Error("Error al obtener usuarios")

      const data = await response.json()
      const list = Array.isArray(data) ? data : []

      if (!mountedRef.current) return
      setUsuarios(list)
    } catch (err: unknown) {
      if (!mountedRef.current) return
      setUsuarios([])
    } finally {
      if (mountedRef.current) setLoadingUsuarios(false)
    }
  }, [authLoading, user])

  const fetchAdvertencias = useCallback(
    async (anio?: number, id_usuario_advertido?: string) => {
      if (authLoading || !user) return

      setLoading(true)
      setError(null)

      try {
        const response = await fetchWithConnectionCheck(
          "/api/administracion/advertencias/lista",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...(anio && { anio }),
              ...(id_usuario_advertido && { id_usuario_advertido }),
            }),
          }
        )

        if (!response.ok) throw new Error("Error al obtener advertencias")

        const body = await response.json()
        const list = Array.isArray(body?.data) ? body.data : body

        if (!mountedRef.current) return
        setAdvertencias(Array.isArray(list) ? (list as Advertencia[]) : [])
      } catch (err: unknown) {
        if (!mountedRef.current) return
        setAdvertencias([])
        setError(
          err instanceof Error ? err.message : "Error al obtener advertencias"
        )
      } finally {
        if (mountedRef.current) setLoading(false)
      }
    },
    [authLoading, user]
  )

  const crearAdvertencia = useCallback(
    async (
      id_usuario_advertido: string,
      nombre_usuario_advertido: string,
      apellido_usuario_advertido: string,
      motivo: string,
      detalles: string
    ) => {
      try {
        const resp = await fetchWithConnectionCheck(
          "/api/administracion/advertencias/crear",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id_usuario_advertido,
              nombre_usuario_advertido,
              apellido_usuario_advertido,
              motivo,
              detalles,
            }),
          }
        )

        if (!resp.ok) throw new Error("Error al crear advertencia")
        await fetchAdvertencias()
        return true
      } catch {
        return false
      }
    },
    [fetchAdvertencias]
  )

  const obtenerDetalleAdvertencia = useCallback(
    async (id_advertencia: number) => {
      try {
        const resp = await fetchWithConnectionCheck(
          `/api/administracion/advertencias/detalle?id=${id_advertencia}`,
          {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          }
        )

        if (!resp.ok) throw new Error("Error al obtener detalles")
        return await resp.json()
      } catch (err) {
        console.error("Error en obtenerDetalleAdvertencia:", err)
        return null
      }
    },
    []
  )

  const editarAdvertencia = useCallback(
    async (
      id_advertencia: number,
      motivo?: string,
      detalles?: string
    ) => {
      try {
        const resp = await fetchWithConnectionCheck(
          "/api/administracion/advertencias/editar",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id_advertencia,
              ...(motivo && { motivo }),
              ...(detalles && { detalles }),
            }),
          }
        )

        if (!resp.ok) throw new Error("Error al editar advertencia")
        await fetchAdvertencias()
        return true
      } catch {
        return false
      }
    },
    [fetchAdvertencias]
  )

  const eliminarAdvertencia = useCallback(
    async (id_advertencia: number) => {
      try {
        const resp = await fetchWithConnectionCheck(
          "/api/administracion/advertencias/eliminar",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_advertencia }),
          }
        )

        if (!resp.ok) throw new Error("Error al eliminar advertencia")
        await fetchAdvertencias()
        return true
      } catch {
        return false
      }
    },
    [fetchAdvertencias]
  )

  useEffect(() => {
    mountedRef.current = true

    if (authLoading || !user) {
      return () => {
        mountedRef.current = false
      }
    }

    const timeoutId = window.setTimeout(() => {
      void fetchAdvertencias()
      void fetchUsuarios()
    }, 0)

    return () => {
      mountedRef.current = false
      window.clearTimeout(timeoutId)
    }
  }, [authLoading, fetchAdvertencias, fetchUsuarios, user])

  return {
    advertencias,
    usuarios,
    loading,
    loadingUsuarios,
    error,
    refresh: fetchAdvertencias,
    crearAdvertencia,
    obtenerDetalleAdvertencia,
    editarAdvertencia,
    eliminarAdvertencia,
  }
}
