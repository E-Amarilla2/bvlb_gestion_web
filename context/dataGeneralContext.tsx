"use client"

import { useCallback, useEffect, useState, useRef, useMemo } from "react"
import { fetchWithConnectionCheck } from "@/lib/connectionManager"
import { filtrarActivos } from "@/lib/estadoUtils"
import { useAuth } from "@/context/AuthProvider"

export function useGenericToggleList<T extends Record<string, unknown>>({
  endpoint,
  enableEndpoint,
  disableEndpoint,
  keyName,
  entityLabel,
}: {
  endpoint: string
  enableEndpoint: string
  disableEndpoint: string
  keyName: string
  entityLabel: string
}) {
  const [items, setItems] = useState<T[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, authLoading } = useAuth()
  const mountedRef = useRef(true)

  const fetchItems = useCallback(async () => {
    if (authLoading) return
    if (!user) {
      setItems([])
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetchWithConnectionCheck(endpoint)
      if (!response.ok) {
        throw new Error(`Error al obtener ${entityLabel}`)
      }

      const body = await response.json()
      const list = Array.isArray(body?.data) ? body.data : body

      if (!mountedRef.current) return
      setItems(Array.isArray(list) ? (list as T[]) : [])
    } catch (err: unknown) {
      if (!mountedRef.current) return

      setItems([])
      setError(
        err instanceof Error ? err.message : `Error al obtener ${entityLabel}`
      )
    } finally {
      if (mountedRef.current) setLoading(false)
    }
  }, [authLoading, endpoint, entityLabel, user])

  const habilitarItem = useCallback(
    async (id: number) => {
      try {
        const resp = await fetchWithConnectionCheck(enableEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ [keyName]: id }),
        })

        if (!resp.ok) throw new Error(`Error al habilitar ${entityLabel}`)
        await fetchItems()
        return true
      } catch {
        return false
      }
    },
    [enableEndpoint, entityLabel, fetchItems, keyName]
  )

  const deshabilitarItem = useCallback(
    async (id: number) => {
      try {
        const resp = await fetchWithConnectionCheck(disableEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ [keyName]: id }),
        })

        if (!resp.ok) throw new Error(`Error al deshabilitar ${entityLabel}`)
        await fetchItems()
        return true
      } catch {
        return false
      }
    },
    [disableEndpoint, entityLabel, fetchItems, keyName]
  )

  useEffect(() => {
    mountedRef.current = true

    if (authLoading || !user) {
      return () => {
        mountedRef.current = false
      }
    }

    const timeoutId = window.setTimeout(() => {
      void fetchItems()
    }, 0)

    return () => {
      mountedRef.current = false
      window.clearTimeout(timeoutId)
    }
  }, [authLoading, fetchItems, user])

  const itemsActivos = useMemo(() => filtrarActivos(items), [items])

  return {
    items,
    itemsActivos,
    loading,
    error,
    refresh: fetchItems,
    habilitarItem,
    deshabilitarItem,
  }
}
