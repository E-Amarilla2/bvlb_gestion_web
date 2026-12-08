"use client"

import { useCallback, useEffect, useState } from "react"
import { Boton } from "@/components/components"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { X } from "lucide-react"
import { fetchWithConnectionCheck } from "@/lib/connectionManager"
import DialogAgregarAptitud from "./DialogAgregarAptitud"
import DialogAgregarMencion from "./DialogAgregarMencion"

interface Aptitud {
  id_aptitud?: number
  titulo: string
  descripcion: string
  esNueva?: boolean
  markedForDeletion?: boolean
}

interface Mencion {
  id_mencion?: number
  titulo: string
  descripcion: string
  esNueva?: boolean
  markedForDeletion?: boolean
}

interface DialogEditarPersonalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string | null
  onObtenerDetalle: (userId: string) => Promise<any>
  onEditar: (
    userId: string,
    nombre?: string,
    apellido?: string,
    email?: string,
    grupo?: "GRUPO_OFICIALES" | "GRUPO_EQUIPOS_ESPECIALES",
    legajo?: number,
    dni?: number
  ) => Promise<boolean>
  onRefresh: () => Promise<void>
}

export default function DialogEditarPersonal({
  open,
  onOpenChange,
  userId,
  onObtenerDetalle,
  onEditar,
  onRefresh,
}: DialogEditarPersonalProps) {
  const [nombre, setNombre] = useState("")
  const [apellido, setApellido] = useState("")
  const [email, setEmail] = useState("")
  const [grupo, setGrupo] = useState<"GRUPO_OFICIALES" | "GRUPO_EQUIPOS_ESPECIALES">(
    "GRUPO_OFICIALES"
  )
  const [legajo, setLegajo] = useState<number | undefined>(undefined)
  const [dni, setDni] = useState<number | undefined>(undefined)
  const [loading, setLoading] = useState(false)
  const [loadingDetalle, setLoadingDetalle] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  // Aptitudes
  const [aptitudes, setAptitudes] = useState<Aptitud[]>([])
  const [dialogAptitudOpen, setDialogAptitudOpen] = useState(false)

  // Menciones
  const [menciones, setMenciones] = useState<Mencion[]>([])
  const [dialogMencionOpen, setDialogMencionOpen] = useState(false)

  // Cargar detalles y aptitudes/menciones existentes
  useEffect(() => {
    if (open && userId) {
      setLoadingDetalle(true)
      setMessage(null)

      const loadAllData = async () => {
        try {
          // Cargar usuario
          const userData = await onObtenerDetalle(userId)
          if (userData?.data || userData) {
            const usuario = userData.data || userData
            setNombre(usuario.nombre || "")
            setApellido(usuario.apellido || "")
            setEmail(usuario.email || "")
            setGrupo(usuario.grupo || "GRUPO_OFICIALES")
            setLegajo(usuario.legajo != null ? Number(usuario.legajo) : undefined)
            setDni(usuario.dni != null ? Number(usuario.dni) : undefined)
          }

          // Cargar aptitudes
          const aptitudesResponse = await fetchWithConnectionCheck("/api/administracion/aptitudes/lista", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              id_usuario_registrado: userId,
            }),
          })

          if (aptitudesResponse.ok) {
            const aptitudesData = await aptitudesResponse.json()
            if (aptitudesData.success && Array.isArray(aptitudesData.data)) {
              setAptitudes(aptitudesData.data)
            }
          }

          // Cargar menciones
          const mencionesResponse = await fetchWithConnectionCheck("/api/administracion/menciones-honorificas/lista", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              id_usuario_mencionado: userId,
            }),
          })

          if (mencionesResponse.ok) {
            const mencionesData = await mencionesResponse.json()
            if (mencionesData.success && Array.isArray(mencionesData.data)) {
              setMenciones(mencionesData.data)
            }
          }
        } catch (error) {
          console.error("Error loading user details:", error)
          setMessage({ type: "error", text: "Error al cargar detalles del usuario" })
        } finally {
          setLoadingDetalle(false)
        }
      }

      loadAllData()
    }
  }, [open, userId])

  const agregarAptitud = useCallback((titulo: string, descripcion: string) => {
    setAptitudes((prev) => [...prev, { titulo, descripcion, esNueva: true }])
  }, [])

  const eliminarAptitud = useCallback((index: number) => {
    setAptitudes((prev) => {
      const aptitud = prev[index]
      if (aptitud?.esNueva) {
        // Si es nueva, eliminar del array
        return prev.filter((_, i) => i !== index)
      } else {
        // Si existe en BD, marcar para eliminar
        return prev.map((a, i) => (i === index ? { ...a, markedForDeletion: true } : a))
      }
    })
  }, [])

  const agregarMencion = useCallback((titulo: string, descripcion: string) => {
    setMenciones((prev) => [...prev, { titulo, descripcion, esNueva: true }])
  }, [])

  const eliminarMencion = useCallback((index: number) => {
    setMenciones((prev) => {
      const mencion = prev[index]
      if (mencion?.esNueva) {
        // Si es nueva, eliminar del array
        return prev.filter((_, i) => i !== index)
      } else {
        // Si existe en BD, marcar para eliminar
        return prev.map((m, i) => (i === index ? { ...m, markedForDeletion: true } : m))
      }
    })
  }, [])

  const crearAptitudes = useCallback(
    async (userId: string, nombre: string, apellido: string, aptitudesToCreate: Aptitud[]) => {
      const aptitudesNuevas = aptitudesToCreate.filter((a) => a.esNueva)
      if (aptitudesNuevas.length === 0) return

      console.log(`Iniciando creación de ${aptitudesNuevas.length} aptitudes para usuario ${userId}`)
      for (const aptitud of aptitudesNuevas) {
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
    []
  )

  const crearMenciones = useCallback(
    async (userId: string, nombre: string, apellido: string, mencionesToCreate: Mencion[]) => {
      const mencionesNuevas = mencionesToCreate.filter((m) => m.esNueva)
      if (mencionesNuevas.length === 0) return

      console.log(`Iniciando creación de ${mencionesNuevas.length} menciones para usuario ${userId}`)
      for (const mencion of mencionesNuevas) {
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
    []
  )

  const eliminarAptitudEnAPI = useCallback(
    async (idAptitud: number) => {
      try {
        console.log("Eliminando aptitud con ID:", idAptitud)
        const response = await fetchWithConnectionCheck("/api/administracion/aptitudes/eliminar", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id_aptitud: idAptitud,
          }),
        })

        if (response.ok) {
          console.log("Aptitud eliminada exitosamente:", idAptitud)
          return true
        } else {
          const errorData = await response.json().catch(() => ({}))
          console.error("Error al eliminar aptitud:", idAptitud, response.status, errorData)
          return false
        }
      } catch (err) {
        console.error("Error al eliminar aptitud:", err)
        return false
      }
    },
    []
  )

  const eliminarMencionEnAPI = useCallback(
    async (idMencion: number) => {
      try {
        console.log("Eliminando mención con ID:", idMencion)
        const response = await fetchWithConnectionCheck("/api/administracion/menciones-honorificas/eliminar", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id_mencion: idMencion,
          }),
        })

        if (response.ok) {
          console.log("Mención eliminada exitosamente:", idMencion)
          return true
        } else {
          const errorData = await response.json().catch(() => ({}))
          console.error("Error al eliminar mención:", idMencion, response.status, errorData)
          return false
        }
      } catch (err) {
        console.error("Error al eliminar mención:", err)
        return false
      }
    },
    []
  )

  const handleSubmit = useCallback(async () => {
    if (!nombre.trim() || !apellido.trim() || !email.trim()) {
      setMessage({ type: "error", text: "Nombre, apellido y email son obligatorios" })
      return
    }

    if (!userId) return

    setLoading(true)
    try {
      const success = await onEditar(
        userId,
        nombre,
        apellido,
        email,
        grupo,
        legajo,
        dni
      )
      if (success) {
        // Crear nuevas aptitudes
        if (aptitudes.some((a) => a.esNueva)) {
          await crearAptitudes(userId, nombre, apellido, aptitudes)
        }

        // Crear nuevas menciones
        if (menciones.some((m) => m.esNueva)) {
          await crearMenciones(userId, nombre, apellido, menciones)
        }

        // Eliminar aptitudes marcadas
        const aptitudesAEliminar = aptitudes.filter((a) => a.markedForDeletion && a.id_aptitud)
        if (aptitudesAEliminar.length > 0) {
          console.log(`Eliminando ${aptitudesAEliminar.length} aptitudes...`)
          for (const aptitud of aptitudesAEliminar) {
            if (aptitud.id_aptitud) {
              await eliminarAptitudEnAPI(aptitud.id_aptitud)
            }
          }
        }

        // Eliminar menciones marcadas
        const mencionesAEliminar = menciones.filter((m) => m.markedForDeletion && m.id_mencion)
        if (mencionesAEliminar.length > 0) {
          console.log(`Eliminando ${mencionesAEliminar.length} menciones...`)
          for (const mencion of mencionesAEliminar) {
            if (mencion.id_mencion) {
              await eliminarMencionEnAPI(mencion.id_mencion)
            }
          }
        }

        setMessage(null)
        await onRefresh()
        onOpenChange(false)
      } else {
        setMessage({ type: "error", text: "Error al editar usuario" })
      }
    } catch (error) {
      console.error("Error editing user:", error)
      setMessage({ type: "error", text: "Error al editar usuario" })
    } finally {
      setLoading(false)
    }
  }, [userId, nombre, apellido, email, grupo, legajo, dni, onEditar, onRefresh, onOpenChange, crearAptitudes, crearMenciones, eliminarAptitudEnAPI, eliminarMencionEnAPI, aptitudes, menciones]) // aptitudes y menciones necesarias para leer el estado actual

  const handleOpenChange = (newOpen: boolean) => {
    if (!loading && !loadingDetalle) {
      setNombre("")
      setApellido("")
      setEmail("")
      setGrupo("GRUPO_OFICIALES")
      setLegajo(undefined)
      setDni(undefined)
      setAptitudes([])
      setMenciones([])
      setMessage(null)
      onOpenChange(newOpen)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>EDITAR INFORMACIÓN PERSONAL</DialogTitle>
          <DialogDescription>
            Modifica los datos del usuario, aptitudes y menciones honoríficas
          </DialogDescription>
        </DialogHeader>

        {loadingDetalle ? (
          <div className="flex h-32 items-center justify-center">
            <p className="text-sm text-gray-500">Cargando detalles...</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Datos personales */}
            <div className="border-b pb-4">              
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">Nombre</label>
                <Input
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Nombre"
                />
              </div>

              <div className="flex flex-col gap-2 mt-2">
                <label className="text-sm font-semibold">Apellido</label>
                <Input
                  value={apellido}
                  onChange={(e) => setApellido(e.target.value)}
                  placeholder="Apellido"
                />
              </div>

              <div className="flex flex-col gap-2 mt-2">
                <label className="text-sm font-semibold">Email</label>
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  type="email"
                />
              </div>

              <div className="flex flex-col gap-2 mt-2">
                <label className="text-sm font-semibold">Grupo</label>
                <Select value={grupo} onValueChange={(value: any) => setGrupo(value)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GRUPO_OFICIALES">GRUPO_OFICIALES</SelectItem>
                    <SelectItem value="GRUPO_EQUIPOS_ESPECIALES">GRUPO_EQUIPOS_ESPECIALES</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2 mt-2">
                <label className="text-sm font-semibold">Legajo (opcional)</label>
                <Input
                  value={legajo?.toString() || ""}
                  onChange={(e) => setLegajo(e.target.value ? Number(e.target.value) : undefined)}
                  placeholder="Legajo"
                  type="number"
                />
              </div>

              <div className="flex flex-col gap-2 mt-2">
                <label className="text-sm font-semibold">DNI (opcional)</label>
                <Input
                  value={dni?.toString() || ""}
                  onChange={(e) => setDni(e.target.value ? Number(e.target.value) : undefined)}
                  placeholder="DNI"
                  type="number"
                />
              </div>
            </div>

            {/* Aptitudes */}
            <div className="border-b pb-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Aptitudes</h3>
                <Boton
                  onClick={() => setDialogAptitudOpen(true)}
                  extraClass="px-3 py-1 text-xs bg-bluecremona hover:bg-bluecremona/80 text-white font-semibold rounded"
                  placeholder="CARGAR APTITUD"
                />
              </div>
              
              {aptitudes.length > 0 ? (
                <ScrollArea className="h-auto max-h-[28rem] border border-background5 rounded p-2 w-full">
                  <div className="flex flex-col gap-2">
                    {aptitudes.map((aptitud, index) => (
                      <div
                        key={index}
                        className={`flex items-start justify-between p-2 rounded border ${
                          aptitud.markedForDeletion
                            ? "bg-red-50 border-red-300 opacity-60"
                            : "bg-background3 border-background5"
                        }`}
                      >
                        <div className="flex-1">
                          <p className={`text-sm font-semibold ${aptitud.markedForDeletion ? "line-through text-red-600" : ""}`}>
                            {aptitud.titulo}
                          </p>
                          <p className="text-xs text-gray-500">{aptitud.descripcion}</p>
                          <div className="flex gap-2 mt-1">
                          </div>
                        </div>
                        <button
                          onClick={() => eliminarAptitud(index)}
                          className="ml-2 text-red-500 hover:text-red-700"
                          title={aptitud.markedForDeletion ? "Cancelar eliminación" : "Eliminar"}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <p className="text-sm text-gray-500">No hay aptitudes</p>
              )}
            </div>

            {/* Menciones */}
            <div className="border-b pb-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Menciones Honoríficas</h3>
                <Boton
                  onClick={() => setDialogMencionOpen(true)}
                  extraClass="px-3 py-1 text-xs bg-bluecremona hover:bg-bluecremona/80 text-white font-semibold rounded"
                  placeholder="CARGAR MENCIÓN"
                />
              </div>

              {menciones.length > 0 ? (
                <ScrollArea className="h-auto max-h-[28rem] border border-background5 rounded p-2 w-full">
                  <div className="flex flex-col gap-2">
                    {menciones.map((mencion, index) => (
                      <div
                        key={index}
                        className={`flex items-start justify-between p-2 rounded border ${
                          mencion.markedForDeletion
                            ? "bg-red-50 border-red-300 opacity-60"
                            : "bg-background3 border-background5"
                        }`}
                      >
                        <div className="flex-1">
                          <p className={`text-sm font-semibold ${mencion.markedForDeletion ? "line-through text-red-600" : ""}`}>
                            {mencion.titulo}
                          </p>
                          <p className="text-xs text-gray-500">{mencion.descripcion}</p>
                          <div className="flex gap-2 mt-1">
                          </div>
                        </div>
                        <button
                          onClick={() => eliminarMencion(index)}
                          className="ml-2 text-red-500 hover:text-red-700"
                          title={mencion.markedForDeletion ? "Cancelar eliminación" : "Eliminar"}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <p className="text-sm text-gray-500">No hay menciones honoríficas</p>
              )}
            </div>

            {message && (
              <div
                className={`text-sm p-2 rounded ${
                  message.type === "success"
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {message.text}
              </div>
            )}
          </div>
        )}

        <DialogFooter className="mt-4">
          <Boton
            onClick={() => handleOpenChange(false)}
            extraClass="px-4 py-2 text-sm bg-gray-300 hover:bg-gray-400 text-gray-900 font-semibold rounded"
            placeholder="Cancelar"
            disabled={loading || loadingDetalle}
          />
          <Boton
            onClick={handleSubmit}
            extraClass="px-4 py-2 text-sm bg-bluecremona hover:bg-bluecremona/80 text-white font-semibold rounded disabled:opacity-50"
            placeholder="Guardar Cambios"
            disabled={loading || loadingDetalle}
          />
        </DialogFooter>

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
      </DialogContent>
    </Dialog>
  )
}
