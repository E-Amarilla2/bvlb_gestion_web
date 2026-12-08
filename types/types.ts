export interface PermisosData {
  nombre?: string
  descripcion?: string
}

export interface ModulosData {
  nombre?: string
  subdominio?: string
  path?: string
  icono?: string
  habilitado?: boolean
}

export interface SubmodulosData {
  nombre?: string
  modulo_padre?: string
  path?: string
  icono?: string
  habilitado?: boolean
}

export interface GruposData {
  nombre?: string
  permisos?: (string | PermisosData)[]
  modulos?: (string | ModuloPersonal)[]
  submodulos?: (string | SubmodulosData)[]
}

export interface UsersData {
  id?: string
  email?: string
  nombre?: string
  apellido?: string
  legajo?: number
  dni?: number
  habilitado?: boolean
  cambiar_password?: boolean
  password?: string
  password_confirmation?: string
  grupos?: (string | GruposData)[]
  modulos?: (string | ModulosData)[]
  submodulos?: (string | SubmodulosData)[]
  modulos_personales?: Record<string, ModuloPersonal>
  submodulos_personales?: Record<string, SubmoduloPersonal>
  permisos?: (string | PermisosData)[]

  grupo?: string
  apellidoNombre?: string
}

// ─────────────────────────────────────────────────────────────────────────
// TIPOS PARA OPERACIONES CRUD
// ─────────────────────────────────────────────────────────────────────────

// Para listados y detalles (lo que devuelve la API)
export type ApiResponse<T> = T

export interface ApiListResult<T, P = Paginacion> {
  data: T[]
  paginacion: P
}

export interface FetchParams {
  numeroPagina?: number
  filtro?: string | null
}

// Para paginación
export interface Paginacion {
  total_paginas: number
  total_registros: number
}

// Para respuestas de listado paginado
export interface ListadoPaginado<T, P = Paginacion> {
  data: T[]
  paginacion: P
}

// Para respuestas simples de detalle
export type DetalleResponse<T> = T

// Para respuestas de operaciones (crear/editar/eliminar)
export interface OperacionResponse {
  detail: string
}

// ─────────────────────────────────────────────────────────────────────────
// UTILITY TYPES para validación en diferentes contextos
// ─────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────
// CONTEXTOS DE AUTENTICACIÓN Y COMPONENTES
// ─────────────────────────────────────────────────────────────────────────

export interface AuthContextType {
  user: UsersData | null
  loading: boolean
  authLoading: boolean
  login: () => Promise<OperacionResponse>
  logout: () => Promise<boolean>
}

export interface UserAvatarProps {
  nombre?: string | null
  apellido?: string | null
  loading?: boolean
  sizeClass?: string
  textClass?: string
}

// ─────────────────────────────────────────────────────────────────────────
// MAPEO DE MÓDULOS PERSONALES (caso específico)
// ─────────────────────────────────────────────────────────────────────────

export interface ModuloPersonal {
  path: string
  icono: string
  habilitado: boolean
}

export interface SubmoduloPersonal {
  path: string
  icono: string
}

export type ModulosPersonales = Record<string, ModuloPersonal>
export type SubmodulosPersonales = Record<string, SubmoduloPersonal>

// ------------------------------------CONEXION Y CONTEXTO------------------------------------

export type ApiConnectionSource = "auth" | "unknown"

export interface ConnectionErrorState {
  hasError: boolean
  failedApis: ApiConnectionSource[]
  messages: string[]
}

export type ConnectionErrorListener = (state: ConnectionErrorState) => void

export interface ConnectionErrorItem {
  apiSource: ApiConnectionSource
  message: string
}

export interface ConnectionContextType {
  isConnectionError: boolean
  connectionErrors: ConnectionErrorItem[]
  resetConnectionError: () => void
}

export interface UserContextType {
  id_current_user: string
  nombre_usuario_logeado: string
  apellido_usuario_logeado: string
}



// ------------------------------------DOMINIO ADMINISTRACIÓN------------------------------------

export interface Fichada {
  id?: number
  id_usuario_fichante: string
  nombre_usuario_fichante: string
  apellido_usuario_fichante: string
  hora_fichada: string
  tipo_fichada: "INGRESO" | "EGRESO"
  id_usuario_registrante: string
  nombre_usuario_registrante: string
  apellido_usuario_registrante: string
  fecha_registrado?: string
}

export interface Novedad {
  id: number
  titulo: string
  descripcion: string
  fecha: string
  creador: string
}

export interface Advertencia {
  id?: number
  id_usuario_advertido: number
  nombre_usuario_advertido: string
  apellido_usuario_advertido: string
  motivo: string
  detalles: string
  fecha_registro?: string
  anio?: number
}

export interface Licencia {
  id?: number
  id_usuario_solicitante: number
  nombre_usuario_solicitante: string
  apellido_usuario_solicitante: string
  motivo: string
  fecha_inicio: string
  fecha_fin: string
  estado: "EN REVISION" | "APROBADA" | "RECHAZADA"
  fecha_solicitud?: string
}

export interface Aptitud {
  id?: number
  id_usuario: number
  nombre_usuario: string
  apellido_usuario: string
  titulo: string
  descripcion: string
  fecha_registro?: string
}

export interface MencionHonorifica {
  id?: number
  id_usuario_mencionado: number
  nombre_usuario_mencionado: string
  apellido_usuario_mencionado: string
  titulo: string
  descripcion: string
  fecha_registro?: string
}



export type NombreConNombre = string | { nombre?: string } | null | undefined

// ------------------------------------COMPONENTES------------------------------------

export type SimpleArray = (string | number | undefined)[]
export type ObjectArray = object[]
export type ArrayData = SimpleArray | ObjectArray

export interface CambioPassProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}
