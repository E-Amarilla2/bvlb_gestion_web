"use client"

import { useCallback, useEffect, useState, useRef } from "react"
import { fetchWithConnectionCheck } from "@/lib/connectionManager"
import { useAuth } from "@/context/AuthProvider"

interface Usuario {
  id: string
  nombre: string
  apellido: string
  email: string
  grupo: "GRUPO_OFICIALES" | "GRUPO_EQUIPOS_ESPECIALES"
  legajo?: number
  dni?: number
}

export function usePersonal() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, authLoading } = useAuth()
  const mountedRef = useRef(true)

  const fetchPersonal = useCallback(async () => {
    if (authLoading || !user) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetchWithConnectionCheck("/api/gestion-personal/lista", {
        method: "GET",
      })

      if (!response.ok) throw new Error("Error al obtener personal")

      const data = await response.json()
      const list = Array.isArray(data) ? data : []

      if (!mountedRef.current) return
      setUsuarios(list)
    } catch (err: unknown) {
      if (!mountedRef.current) return
      setUsuarios([])
      setError(err instanceof Error ? err.message : "Error al obtener personal")
    } finally {
      if (mountedRef.current) setLoading(false)
    }
  }, [authLoading, user])

  const crearUsuario = useCallback(
    async (
      nombre: string,
      apellido: string,
      email: string,
      grupo: "GRUPO_OFICIALES" | "GRUPO_EQUIPOS_ESPECIALES",
      legajo?: number,
      dni?: number,
      password?: string
    ) => {
      try {
        const formData = new FormData()
        formData.append("nombre", nombre)
        formData.append("apellido", apellido)
        formData.append("email", email)
        // No enviar grupo - el backend asigna automáticamente GRUPO_BOMBEROS_GESTION
        // formData.append("grupo", grupo)
        if (legajo) formData.append("legajo", String(legajo))
        if (dni) formData.append("dni", String(dni))

        const response = await fetchWithConnectionCheck("/api/gestion-personal/crear", {
          method: "POST",
          body: formData,
        })

        if (!response.ok) throw new Error("Error al crear usuario")
        const data = await response.json()
        await fetchPersonal()
        return data
      } catch (err) {
        console.error("Error al crear usuario:", err)
        return false
      }
    },
    [fetchPersonal]
  )

  const obtenerDetallePersonal = useCallback(
    async (userId: string) => {
      try {
        const response = await fetchWithConnectionCheck(`/api/gestion-personal/detalle?userId=${userId}`, {
          method: "GET",
        })

        if (!response.ok) throw new Error("Error al obtener detalles")
        const data = await response.json()
        return data
      } catch (err) {
        console.error("Error al obtener detalles:", err)
        return null
      }
    },
    []
  )

  const editarPersonal = useCallback(
    async (
      userId: string,
      nombre?: string,
      apellido?: string,
      email?: string,
      grupo?: "GRUPO_OFICIALES" | "GRUPO_EQUIPOS_ESPECIALES",
      legajo?: number,
      dni?: number
    ) => {
      try {
        const formData = new FormData()
        if (nombre) formData.append("nombre", nombre)
        if (apellido) formData.append("apellido", apellido)
        if (email) formData.append("email", email)
        if (grupo) formData.append("grupo", grupo)
        if (legajo) formData.append("legajo", String(legajo))
        if (dni) formData.append("dni", String(dni))

        const response = await fetchWithConnectionCheck(`/api/gestion-personal/editar?userId=${userId}`, {
          method: "PUT",
          body: formData,
        })

        if (!response.ok) throw new Error("Error al editar usuario")
        await fetchPersonal()
        return true
      } catch (err) {
        console.error("Error al editar usuario:", err)
        return false
      }
    },
    [fetchPersonal]
  )

  const eliminarPersonal = useCallback(
    async (userId: string) => {
      try {
        const response = await fetchWithConnectionCheck(`/api/gestion-personal/eliminar?userId=${userId}`, {
          method: "DELETE",
        })

        if (!response.ok) throw new Error("Error al eliminar usuario")
        await fetchPersonal()
        return true
      } catch (err) {
        console.error("Error al eliminar usuario:", err)
        return false
      }
    },
    [fetchPersonal]
  )

  useEffect(() => {
    mountedRef.current = true

    if (authLoading || !user) {
      return () => {
        mountedRef.current = false
      }
    }

    const timeoutId = window.setTimeout(() => {
      void fetchPersonal()
    }, 0)

    return () => {
      mountedRef.current = false
      window.clearTimeout(timeoutId)
    }
  }, [authLoading, fetchPersonal, user])

  return {
    usuarios,
    loading,
    error,
    refresh: fetchPersonal,
    crearUsuario,
    obtenerDetallePersonal,
    editarPersonal,
    eliminarPersonal,
  }
}
