"use client"

import { useCallback, useEffect, useState, useRef } from "react"
import { fetchWithConnectionCheck } from "@/lib/connectionManager"
import { useAuth } from "@/context/AuthProvider"

interface Licencia {
  id_licencia: number
  id_usuario_solicitante: string
  nombre_usuario_solicitante: string
  apellido_usuario_solicitante: string
  estado: "EN REVISION" | "APROBADA" | "RECHAZADA"
  motivo: string
  fecha_inicio: string
  fecha_fin: string
  fecha_solicitud: string
}

export function useLicencias() {
  const [licencias, setLicencias] = useState<Licencia[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, authLoading } = useAuth()
  const mountedRef = useRef(true)

  const fetchLicencias = useCallback(
    async (anio?: number, estado?: string, id_usuario_solicitante?: string) => {
      if (authLoading || !user) return

      setLoading(true)
      setError(null)

      try {
        const response = await fetchWithConnectionCheck(
          "/api/administracion/licencias/lista",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...(anio && { anio }),
              ...(estado && { estado }),
              ...(id_usuario_solicitante && { id_usuario_solicitante }),
            }),
          }
        )

        if (!response.ok) throw new Error("Error al obtener licencias")

        const body = await response.json()
        const list = Array.isArray(body?.data) ? body.data : body

        if (!mountedRef.current) return
        setLicencias(Array.isArray(list) ? (list as Licencia[]) : [])
      } catch (err: unknown) {
        if (!mountedRef.current) return
        setLicencias([])
        setError(
          err instanceof Error ? err.message : "Error al obtener licencias"
        )
      } finally {
        if (mountedRef.current) setLoading(false)
      }
    },
    [authLoading, user]
  )

  const crearLicencia = useCallback(
    async (
      motivo: string,
      fecha_inicio: string,
      fecha_fin: string
    ) => {
      try {
        const resp = await fetchWithConnectionCheck(
          "/api/administracion/licencias/crear",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ motivo, fecha_inicio, fecha_fin }),
          }
        )

        if (!resp.ok) throw new Error("Error al crear licencia")
        await fetchLicencias()
        return true
      } catch {
        return false
      }
    },
    [fetchLicencias]
  )

  const aprobarLicencia = useCallback(
    async (id_licencia: number) => {
      try {
        const resp = await fetchWithConnectionCheck(
          "/api/administracion/licencias/aprobar",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_licencia }),
          }
        )

        if (!resp.ok) throw new Error("Error al aprobar licencia")
        await fetchLicencias()
        return true
      } catch {
        return false
      }
    },
    [fetchLicencias]
  )

  const desaprobarLicencia = useCallback(
    async (id_licencia: number) => {
      try {
        const resp = await fetchWithConnectionCheck(
          "/api/administracion/licencias/desaprobar",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_licencia }),
          }
        )

        if (!resp.ok) throw new Error("Error al desaprobar licencia")
        await fetchLicencias()
        return true
      } catch {
        return false
      }
    },
    [fetchLicencias]
  )

  const eliminarLicencia = useCallback(
    async (id_licencia: number) => {
      try {
        const resp = await fetchWithConnectionCheck(
          "/api/administracion/licencias/eliminar",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_licencia }),
          }
        )

        if (!resp.ok) throw new Error("Error al eliminar licencia")
        await fetchLicencias()
        return true
      } catch {
        return false
      }
    },
    [fetchLicencias]
  )

  useEffect(() => {
    mountedRef.current = true

    if (authLoading || !user) {
      return () => {
        mountedRef.current = false
      }
    }

    const timeoutId = window.setTimeout(() => {
      void fetchLicencias()
    }, 0)

    return () => {
      mountedRef.current = false
      window.clearTimeout(timeoutId)
    }
  }, [authLoading, fetchLicencias, user])

  return {
    licencias,
    loading,
    error,
    refresh: fetchLicencias,
    crearLicencia,
    aprobarLicencia,
    desaprobarLicencia,
    eliminarLicencia,
  }
}
