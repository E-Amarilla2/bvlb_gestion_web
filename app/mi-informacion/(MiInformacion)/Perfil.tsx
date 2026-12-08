"use client"

import { Input } from "@/components/ui/input"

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

interface PerfilProps {
  usuario: Usuario
}

export default function Perfil({ usuario }: PerfilProps) {
  return (
    <div className="rounded bg-background1 p-4">
      <h2 className="font-semibold mb-4">INFORMACIÓN PERSONAL</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold">Nombre</label>
          <Input
            value={usuario.nombre}
            disabled
            className="bg-background3 border-background5"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold">Apellido</label>
          <Input
            value={usuario.apellido}
            disabled
            className="bg-background3 border-background5"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold">Correo</label>
          <Input
            value={usuario.email}
            disabled
            className="bg-background3 border-background5"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold">Legajo</label>
          <Input
            value={usuario.legajo || "N/A"}
            disabled
            className="bg-background3 border-background5"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold">DNI</label>
          <Input
            value={usuario.dni || "N/A"}
            disabled
            className="bg-background3 border-background5"
          />
        </div>
      </div>
    </div>
  )
}
