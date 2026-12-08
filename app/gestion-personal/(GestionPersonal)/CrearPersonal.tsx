"use client"

import { useCallback, useState } from "react"
import { usePersonal } from "@/context/administracion/dataPersonal"
import { Boton } from "@/components/components"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { fetchWithConnectionCheck } from "@/lib/connectionManager"
import { X } from "lucide-react"
import DialogAgregarAptitud from "./DialogAgregarAptitud"
import DialogAgregarMencion from "./DialogAgregarMencion"

interface Aptitud {
  titulo: string
  descripcion: string
}

interface Mencion {
  titulo: string
  descripcion: string
}

interface CrearPersonalProps {
  onRefresh: () => Promise<void>
}

export default function CrearPersonal({ onRefresh }: CrearPersonalProps) {
  const { crearUsuario } = usePersonal()
  const [nombre, setNombre] = useState("")
  const [apellido, setApellido] = useState("")
  const [legajo, setLegajo] = useState("")
  const [dni, setDni] = useState("")
  const [correo, setCorreo] = useState("")
  const [grupo, setGrupo] = useState<"GRUPO_OFICIALES" | "GRUPO_EQUIPOS_ESPECIALES">("GRUPO_OFICIALES")
  const [contrasena, setContrasena] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Aptitudes
  const [aptitudes, setAptitudes] = useState<Aptitud[]>([])
  const [dialogAptitudOpen, setDialogAptitudOpen] = useState(false)

  // Menciones
  const [menciones, setMenciones] = useState<Mencion[]>([])
  const [dialogMencionOpen, setDialogMencionOpen] = useState(false)

  const agregarAptitud = useCallback((titulo: string, descripcion: string) => {
    setAptitudes([...aptitudes, { titulo, descripcion }])
  }, [aptitudes])

  const eliminarAptitud = useCallback((index: number) => {
    setAptitudes(aptitudes.filter((_, i) => i !== index))
  }, [aptitudes])

  const agregarMencion = useCallback((titulo: string, descripcion: string) => {
    setMenciones([...menciones, { titulo, descripcion }])
  }, [menciones])

  const eliminarMencion = useCallback((index: number) => {
    setMenciones(menciones.filter((_, i) => i !== index))
  }, [menciones])

  const crearAptitudes = useCallback(
    async (userId: string, nombre: string, apellido: string) => {
      console.log(`Iniciando creación de ${aptitudes.length} aptitudes para usuario ${userId}`)
      for (const aptitud of aptitudes) {
        try {
          console.log("Creando aptitud:", aptitud.titulo)
          const response = await fetchWithConnectionCheck("/api/administracion/aptitudes/crear", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              id_usuario_registrado: userId,
              nombre_usuario_registrado: nombre,
              apellido_usuario_registrado: apellido,
              titulo: aptitud.titulo,
              descripcion: aptitud.descripcion,
            }),
          })

          if (response.ok) {
            console.log("Aptitud creada exitosamente:", aptitud.titulo)
          } else {
            const errorData = await response.json().catch(() => ({}))
            console.error("Error al crear aptitud:", aptitud.titulo, response.status, errorData)
          }
        } catch (err) {
          console.error("Error al crear aptitud:", err)
        }
      }
      console.log("Proceso de creación de aptitudes completado")
    },
    [aptitudes]
  )

  const crearMenciones = useCallback(
    async (userId: string, nombre: string, apellido: string) => {
      console.log(`Iniciando creación de ${menciones.length} menciones para usuario ${userId}`)
      for (const mencion of menciones) {
        try {
          console.log("Creando mención:", mencion.titulo)
          const response = await fetchWithConnectionCheck("/api/administracion/menciones-honorificas/crear", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              id_usuario_mencionado: userId,
              nombre_usuario_mencionado: nombre,
              apellido_usuario_mencionado: apellido,
              titulo: mencion.titulo,
              descripcion: mencion.descripcion,
            }),
          })

          if (response.ok) {
            console.log("Mención creada exitosamente:", mencion.titulo)
          } else {
            const errorData = await response.json().catch(() => ({}))
            console.error("Error al crear mención:", mencion.titulo, response.status, errorData)
          }
        } catch (err) {
          console.error("Error al crear mención:", err)
        }
      }
      console.log("Proceso de creación de menciones completado")
    },
    [menciones]
  )

  const handleCrear = useCallback(async () => {
    if (!nombre.trim() || !apellido.trim() || !correo.trim()) {
      setError("Nombre, Apellido y Correo son obligatorios")
      return
    }

    setLoading(true)
    setError(null)
    try {
      const result = await crearUsuario(
        nombre,
        apellido,
        correo,
        grupo,
        legajo ? parseInt(legajo, 10) : undefined,
        dni ? parseInt(dni, 10) : undefined,
        contrasena || undefined
      )

      // Verificar si la creación fue exitosa y extraer el user_id
      if (result && typeof result === "object" && result.success && result.user_id) {
        const userId = result.user_id
        
        console.log("Usuario creado exitosamente con ID:", userId)
        
        // Crear aptitudes y menciones
        if (aptitudes.length > 0) {
          console.log("Creando aptitudes...")
          await crearAptitudes(userId, nombre, apellido)
        }
        
        if (menciones.length > 0) {
          console.log("Creando menciones...")
          await crearMenciones(userId, nombre, apellido)
        }

        // Limpiar formulario
        setNombre("")
        setApellido("")
        setLegajo("")
        setDni("")
        setCorreo("")
        setGrupo("GRUPO_OFICIALES")
        setContrasena("")
        setAptitudes([])
        setMenciones([])
        setError(null)
        await onRefresh()
      } else {
        setError("Error al crear el usuario: " + (result?.detail || "respuesta inválida"))
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido")
    } finally {
      setLoading(false)
    }
  }, [nombre, apellido, correo, grupo, legajo, dni, contrasena, crearUsuario, onRefresh, crearAptitudes, crearMenciones, aptitudes.length, menciones.length])

  return (
    <div className="flex flex-col gap-4 rounded bg-background1 p-4 flex-1 h-full overflow-y-auto">
      <div>
        <h2 className="font-semibold">CREAR PERSONAL</h2>

        <div className="grid grid-cols-2 gap-2 mt-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold">Nombre</label>
            <Input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Nombre"
              disabled={loading}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold">Apellido</label>
            <Input
              value={apellido}
              onChange={(e) => setApellido(e.target.value)}
              placeholder="Apellido"
              disabled={loading}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 mt-4">
          <label className="text-sm font-semibold">Correo</label>
          <Input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            placeholder="correo@example.com"
            disabled={loading}
          />
        </div>

        <div className="grid grid-cols-2 gap-2 mt-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold">Legajo</label>
            <Input
              type="number"
              value={legajo}
              onChange={(e) => setLegajo(e.target.value)}
              placeholder="Legajo"
              disabled={loading}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold">DNI</label>
            <Input
              type="number"
              value={dni}
              onChange={(e) => setDni(e.target.value)}
              placeholder="DNI"
              disabled={loading}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 mt-4">
          <label className="text-sm font-semibold">Grupo</label>
          <Select value={grupo} onValueChange={(val) => setGrupo(val as "GRUPO_OFICIALES" | "GRUPO_EQUIPOS_ESPECIALES")}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="GRUPO_OFICIALES">GRUPO_OFICIALES</SelectItem>
              <SelectItem value="GRUPO_EQUIPOS_ESPECIALES">GRUPO_EQUIPOS_ESPECIALES</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2 mt-4">
          <label className="text-sm font-semibold">Contraseña</label>
          <Input
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            placeholder="Dejar en blanco para contraseña por defecto"
            disabled={loading}
          />
        </div>

        {/* APTITUDES */}
        <div className="border-t border-background5 mt-4 pt-4">
          <div className="flex flex-col gap-3">
            <Boton
              onClick={() => setDialogAptitudOpen(true)}
              disabled={loading}
              extraClass="w-full px-3 py-2 text-sm bg-bluecremona hover:bg-bluecremona/80 text-white font-semibold rounded"
              placeholder="CARGAR APTITUD"
            />

            {/* Lista de aptitudes */}
            {aptitudes.length > 0 && (
              <div className="bg-background3 rounded border border-background5 p-3 max-h-28 overflow-y-auto space-y-2">
                {aptitudes.map((apt, idx) => (
                  <div key={idx} className="bg-background2 rounded p-2 flex items-start justify-between gap-3 hover:bg-background5 transition">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-bluecremona text-sm truncate">{apt.titulo}</p>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-2">{apt.descripcion}</p>
                    </div>
                    <button
                      onClick={() => eliminarAptitud(idx)}
                      className="text-red-500 hover:text-red-700 flex-shrink-0"
                      disabled={loading}
                      title="Eliminar"
                    >
                      <X size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* MENCIONES HONORÍFICAS */}
        <div className="border-t border-background5 mt-4 pt-4">
          <div className="flex flex-col gap-3">
            <Boton
              onClick={() => setDialogMencionOpen(true)}
              disabled={loading}
              extraClass="w-full px-3 py-2 text-sm bg-purplecremona hover:bg-purplecremona/80 text-white font-semibold rounded"
              placeholder="CARGAR MENCIÓN HONORÍFICA"
            />

            {/* Lista de menciones */}
            {menciones.length > 0 && (
              <div className="bg-background3 rounded border border-background5 p-3 max-h-28 overflow-y-auto space-y-2">
                {menciones.map((men, idx) => (
                  <div key={idx} className="bg-background2 rounded p-2 flex items-start justify-between gap-3 hover:bg-background5 transition">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-purplecremona text-sm truncate">{men.titulo}</p>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-2">{men.descripcion}</p>
                    </div>
                    <button
                      onClick={() => eliminarMencion(idx)}
                      className="text-red-500 hover:text-red-700 flex-shrink-0"
                      disabled={loading}
                      title="Eliminar"
                    >
                      <X size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded p-3 text-sm bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200">
            {error}
          </div>
        )}
      </div>

      <div className="border-t border-background5 pt-4 mt-auto">
        <Boton
          onClick={handleCrear}
          disabled={loading}
          extraClass="w-full px-3 py-3 text-sm bg-greencremona/60 hover:bg-greencremona/40 text-white font-semibold rounded"
          placeholder={loading ? "Creando..." : "CREAR USUARIO"}
        />
      </div>

      {/* Diálogos */}
      <DialogAgregarAptitud
        open={dialogAptitudOpen}
        onOpenChange={setDialogAptitudOpen}
        onAgregar={agregarAptitud}
      />

      <DialogAgregarMencion
        open={dialogMencionOpen}
        onOpenChange={setDialogMencionOpen}
        onAgregar={agregarMencion}
      />
    </div>
  )
}
