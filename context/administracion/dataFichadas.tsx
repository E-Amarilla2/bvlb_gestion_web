"use client"

import { useCallback, useEffect, useState, useRef } from "react"
import { fetchWithConnectionCheck } from "@/lib/connectionManager"
import { useAuth } from "@/context/AuthProvider"

interface Fichada {
  id_fichada: number
  id_usuario_registrante: string
  nombre_usuario_registrante: string
  apellido_usuario_registrante: string
  hora_fichada: string
  tipo_fichada: "INGRESO" | "EGRESO"
  id_usuario_fichante: string
  nombre_usuario_fichante: string
  apellido_usuario_fichante: string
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

export function useFichadas() {
  const [fichadas, setFichadas] = useState<Fichada[]>([])
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingUsuarios, setLoadingUsuarios] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fecha, setFecha] = useState(new Date().toISOString().split("T")[0])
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

  const fetchFichadas = useCallback(
    async (fechaParam?: string) => {
      if (authLoading || !user) return

      const fechaUsada = fechaParam || fecha
      setLoading(true)
      setError(null)

      try {
        const response = await fetchWithConnectionCheck(
          "/api/administracion/fichadas/listar-por-dia",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fecha: fechaUsada }),
          }
        )

        if (!response.ok) throw new Error("Error al obtener fichadas")

        const body = await response.json()
        const list = Array.isArray(body?.data) ? body.data : body

        if (!mountedRef.current) return
        setFichadas(Array.isArray(list) ? (list as Fichada[]) : [])
      } catch (err: unknown) {
        if (!mountedRef.current) return
        setFichadas([])
        setError(
          err instanceof Error ? err.message : "Error al obtener fichadas"
        )
      } finally {
        if (mountedRef.current) setLoading(false)
      }
    },
    [authLoading, user, fecha]
  )

  const crearIngreso = useCallback(
    async (
      id_usuario_fichante: string,
      nombre_usuario_fichante: string,
      apellido_usuario_fichante: string,
      hora_fichada: string
    ) => {
      try {
        const resp = await fetchWithConnectionCheck(
          "/api/administracion/fichadas/crear-ingreso",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id_usuario_fichante,
              nombre_usuario_fichante,
              apellido_usuario_fichante,
              hora_fichada,
            }),
          }
        )

        if (!resp.ok) throw new Error("Error al crear ingreso")
        await fetchFichadas()
        return true
      } catch {
        return false
      }
    },
    [fetchFichadas]
  )

  const crearEgreso = useCallback(
    async (
      id_usuario_fichante: string,
      nombre_usuario_fichante: string,
      apellido_usuario_fichante: string,
      hora_fichada: string
    ) => {
      try {
        const resp = await fetchWithConnectionCheck(
          "/api/administracion/fichadas/crear-egreso",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id_usuario_fichante,
              nombre_usuario_fichante,
              apellido_usuario_fichante,
              hora_fichada,
            }),
          }
        )

        if (!resp.ok) throw new Error("Error al crear egreso")
        await fetchFichadas()
        return true
      } catch {
        return false
      }
    },
    [fetchFichadas]
  )

  const eliminarFichada = useCallback(async (id_fichada: number) => {
    try {
      const resp = await fetchWithConnectionCheck(
        "/api/administracion/fichadas/eliminar",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id_fichada }),
        }
      )

      if (!resp.ok) throw new Error("Error al eliminar fichada")
      await fetchFichadas()
      return true
    } catch {
      return false
    }
  }, [fetchFichadas])

  useEffect(() => {
    mountedRef.current = true

    if (authLoading || !user) {
      return () => {
        mountedRef.current = false
      }
    }

    const timeoutId = window.setTimeout(() => {
      void fetchFichadas()
      void fetchUsuarios()
    }, 0)

    return () => {
      mountedRef.current = false
      window.clearTimeout(timeoutId)
    }
  }, [authLoading, fetchFichadas, fetchUsuarios, user])

  return {
    fichadas,
    usuarios,
    loading,
    loadingUsuarios,
    error,
    fecha,
    setFecha,
    refresh: fetchFichadas,
    crearIngreso,
    crearEgreso,
    eliminarFichada,
  }
}
