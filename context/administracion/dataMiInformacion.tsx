"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react"
import { useAuth } from "@/context/AuthProvider"
import { fetchWithConnectionCheck } from "@/lib/connectionManager"

interface Usuario {
  id: string
  nombre: string
  apellido: string
  email: string
  legajo: number
  dni: number
  grupos: { nombre: string }[]
  permisos: { nombre: string }[]
  limite_adelanto: number
}

interface Aptitud {
  id: string | number
  nombre: string
  descripcion: string
}

interface Mencion {
  id: string | number
  nombre: string
  descripcion: string
}

interface Advertencia {
  id?: string | number
  motivo: string
  detalles?: string
}

interface Licencia {
  estado: string
  fecha_inicio: string
  fecha_fin: string
  motivo: string
}

interface ApiResponse<T> {
  success: boolean
  detail: string
  data: T[]
}

interface MiInformacionContextType {
  usuario: Usuario | null
  aptitudes: Aptitud[]
  menciones: Mencion[]
  advertencias: Advertencia[]
  licencias: Licencia[]
  loadingAptitudes: boolean
  loadingMenciones: boolean
  loadingAdvertencias: boolean
  loadingLicencias: boolean
  error: string | null
  crearLicencia: (motivo: string, fecha_inicio: string, fecha_fin: string) => Promise<boolean>
  refresh: () => Promise<void>
}

const MiInformacionContext = createContext<MiInformacionContextType | undefined>(undefined)

export function MiInformacionProvider({ children }: { children: React.ReactNode }) {
  const { user, authLoading } = useAuth()
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [aptitudes, setAptitudes] = useState<Aptitud[]>([])
  const [menciones, setMenciones] = useState<Mencion[]>([])
  const [advertencias, setAdvertencias] = useState<Advertencia[]>([])
  const [licencias, setLicencias] = useState<Licencia[]>([])
  const [loadingAptitudes, setLoadingAptitudes] = useState(false)
  const [loadingMenciones, setLoadingMenciones] = useState(false)
  const [loadingAdvertencias, setLoadingAdvertencias] = useState(false)
  const [loadingLicencias, setLoadingLicencias] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const mountedRef = useRef(true)

  const fetchAptitudes = useCallback(async () => {
    if (!mountedRef.current) return
    setLoadingAptitudes(true)
    setError(null)
    try {
      const response = await fetchWithConnectionCheck("/api/administracion/aptitudes/lista-personal", {
        method: "POST",
        body: JSON.stringify({}),
      })
      if (response?.ok && mountedRef.current) {
        const apiResponse: ApiResponse<{ id_aptitud: number; titulo: string; descripcion: string }> = await response.json()
        if (apiResponse?.data && Array.isArray(apiResponse.data)) {
          const mappedData: Aptitud[] = apiResponse.data.map((apt) => ({
            id: apt.id_aptitud,
            nombre: apt.titulo,
            descripcion: apt.descripcion,
          }))
          setAptitudes(mappedData)
        } else {
          setAptitudes([])
        }
      } else if (mountedRef.current) {
        setAptitudes([])
      }
    } catch (err) {
      if (mountedRef.current) {
        setAptitudes([])
        setError(`Error al cargar aptitudes: ${err instanceof Error ? err.message : "Error desconocido"}`)
      }
    } finally {
      if (mountedRef.current) {
        setLoadingAptitudes(false)
      }
    }
  }, [])

  const fetchMenciones = useCallback(async () => {
    if (!mountedRef.current) return
    setLoadingMenciones(true)
    setError(null)
    try {
      const response = await fetchWithConnectionCheck("/api/administracion/menciones-honorificas/lista-personal", {
        method: "POST",
        body: JSON.stringify({}),
      })
      if (response?.ok && mountedRef.current) {
        const apiResponse: ApiResponse<{ id_mencion: number; titulo: string; descripcion: string }> = await response.json()
        if (apiResponse?.data && Array.isArray(apiResponse.data)) {
          const mappedData: Mencion[] = apiResponse.data.map((men) => ({
            id: men.id_mencion,
            nombre: men.titulo,
            descripcion: men.descripcion,
          }))
          setMenciones(mappedData)
        } else {
          setMenciones([])
        }
      } else if (mountedRef.current) {
        setMenciones([])
      }
    } catch (err) {
      if (mountedRef.current) {
        setMenciones([])
        setError(`Error al cargar menciones: ${err instanceof Error ? err.message : "Error desconocido"}`)
      }
    } finally {
      if (mountedRef.current) {
        setLoadingMenciones(false)
      }
    }
  }, [])

  const fetchAdvertencias = useCallback(async () => {
    if (!mountedRef.current) return
    setLoadingAdvertencias(true)
    setError(null)
    try {
      const response = await fetchWithConnectionCheck("/api/administracion/advertencias/lista-personal", {
        method: "POST",
        body: JSON.stringify({}),
      })
      if (response?.ok && mountedRef.current) {
        const apiResponse: ApiResponse<{ id?: number; motivo: string; detalles?: string }> = await response.json()
        if (apiResponse?.data && Array.isArray(apiResponse.data)) {
          setAdvertencias(apiResponse.data)
        } else {
          setAdvertencias([])
        }
      } else if (mountedRef.current) {
        setAdvertencias([])
      }
    } catch (err) {
      if (mountedRef.current) {
        setAdvertencias([])
        setError(`Error al cargar advertencias: ${err instanceof Error ? err.message : "Error desconocido"}`)
      }
    } finally {
      if (mountedRef.current) {
        setLoadingAdvertencias(false)
      }
    }
  }, [])

  const fetchLicencias = useCallback(async () => {
    if (!mountedRef.current) return
    setLoadingLicencias(true)
    setError(null)
    try {
      const response = await fetchWithConnectionCheck("/api/administracion/licencias/lista-personal", {
        method: "POST",
        body: JSON.stringify({}),
      })
      if (response?.ok && mountedRef.current) {
        const apiResponse: ApiResponse<{ estado: string; fecha_inicio: string; fecha_fin: string; motivo: string }> = await response.json()
        if (apiResponse?.data && Array.isArray(apiResponse.data)) {
          setLicencias(apiResponse.data)
        } else {
          setLicencias([])
        }
      } else if (mountedRef.current) {
        setLicencias([])
      }
    } catch (err) {
      if (mountedRef.current) {
        setLicencias([])
        setError(`Error al cargar licencias: ${err instanceof Error ? err.message : "Error desconocido"}`)
      }
    } finally {
      if (mountedRef.current) {
        setLoadingLicencias(false)
      }
    }
  }, [])

  const crearLicencia = useCallback(
    async (motivo: string, fecha_inicio: string, fecha_fin: string): Promise<boolean> => {
      try {
        const response = await fetchWithConnectionCheck("/api/administracion/licencias/crear", {
          method: "POST",
          body: JSON.stringify({
            motivo,
            fecha_inicio,
            fecha_fin,
          }),
        })
        if (response?.ok) {
          await fetchLicencias()
          return true
        }
        return false
      } catch {
        return false
      }
    },
    [fetchLicencias]
  )

  const refresh = useCallback(async () => {
    await Promise.all([fetchAptitudes(), fetchMenciones(), fetchAdvertencias(), fetchLicencias()])
  }, [fetchAptitudes, fetchMenciones, fetchAdvertencias, fetchLicencias])

  // Cargar datos cuando el usuario está autenticado
  useEffect(() => {
    mountedRef.current = true

    if (authLoading || !user) {
      return () => {
        mountedRef.current = false
      }
    }

    // Actualizar información del usuario
    setUsuario({
      id: user.id ?? "",
      nombre: user.nombre ?? "",
      apellido: user.apellido ?? "",
      email: user.email ?? "",
      legajo: typeof user.legajo === "number" ? user.legajo : 0,
      dni: typeof user.dni === "number" ? user.dni : 0,
      grupos: (user.grupos || []).map((g) => ({
        nombre: typeof g === "string" ? g : (g?.nombre ?? ""),
      })),
      permisos: (user.permisos || []).map((p) => ({
        nombre: typeof p === "string" ? p : (p?.nombre ?? ""),
      })),
      limite_adelanto: 0,
    })

    // Cargar datos personales
    void refresh()

    return () => {
      mountedRef.current = false
    }
  }, [authLoading, user, refresh])

  return (
    <MiInformacionContext.Provider
      value={{
        usuario,
        aptitudes,
        menciones,
        advertencias,
        licencias,
        loadingAptitudes,
        loadingMenciones,
        loadingAdvertencias,
        loadingLicencias,
        error,
        crearLicencia,
        refresh,
      }}
    >
      {children}
    </MiInformacionContext.Provider>
  )
}

export function useMiInformacion() {
  const context = useContext(MiInformacionContext)
  if (!context) {
    throw new Error("useMiInformacion must be used within MiInformacionProvider")
  }
  return context
}

