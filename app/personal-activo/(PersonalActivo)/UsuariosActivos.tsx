"use client"

import { useEffect, useState, useCallback } from "react"
import { fetchWithConnectionCheck } from "@/lib/connectionManager"
import { useAuth } from "@/context/AuthProvider"
import { Clock } from "lucide-react"

interface UsuarioActivo {
  id_usuario_fichante: string
  nombre_usuario_fichante: string
  apellido_usuario_fichante: string
  hora_fichada: string
  tipo_fichada: string
}

export default function UsuariosActivos() {
  const [usuarios, setUsuarios] = useState<UsuarioActivo[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, authLoading } = useAuth()

  const cargarUsuariosActivos = useCallback(async () => {
    if (authLoading || !user) return

    setLoading(true)
    setError(null)
    try {
      const response = await fetchWithConnectionCheck("/api/administracion/fichadas/usuarios-activos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      })

      if (!response.ok) {
        throw new Error("Error al cargar usuarios activos")
      }

      const data = await response.json()
      if (data.success && Array.isArray(data.data)) {
        setUsuarios(data.data)
      }
    } catch (err) {
      console.error("Error al cargar usuarios activos:", err)
      setError(err instanceof Error ? err.message : "Error desconocido")
    } finally {
      setLoading(false)
    }
  }, [authLoading, user])

  useEffect(() => {
    cargarUsuariosActivos()
  }, [cargarUsuariosActivos])

  const formatearHora = (horaISO: string): string => {
    try {
      const fecha = new Date(horaISO)
      return fecha.toLocaleTimeString("es-ES", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    } catch {
      return horaISO
    }
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-gray-500">Cargando usuarios activos...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-red-500">{error}</p>
      </div>
    )
  }

  if (usuarios.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-gray-500">No hay usuarios activos en este momento</p>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-3 overflow-y-auto rounded bg-background1 p-4">
      <div className="flex flex-col items-center gap-2 mb-4">
        <h1 className="text-center text-xl font-bold xl:text-2xl">PERSONAL ACTIVO</h1>
        <span className="text-sm text-gray-500">Total: {usuarios.length}</span>
      </div>

      <div className="flex flex-col gap-3">
        {usuarios.map((usuario, index) => (
          <div
            key={index}
            className="flex items-center justify-between rounded border border-background5 bg-background3 p-4 hover:bg-background4 transition-colors"
          >
            <div className="flex-1">
              <h3 className="font-semibold text-white">
                {usuario.nombre_usuario_fichante} {usuario.apellido_usuario_fichante}
              </h3>
              <p className="text-sm text-gray-500">
                Entrada: {formatearHora(usuario.hora_fichada)}
              </p>
            </div>

            <div className="flex items-center gap-3 ml-4">
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-100">
                <div className="w-2 h-2 rounded-full bg-green-600 animate-pulse"></div>
                <span className="text-sm font-semibold text-green-700">ACTIVO</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
