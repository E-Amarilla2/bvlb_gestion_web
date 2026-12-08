"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { Boton } from "@/components/components"
import DialogCrearLicencia from "./DialogCrearLicencia"

interface Licencia {
  estado: string
  fecha_inicio: string
  fecha_fin: string
  motivo: string
}

interface LicenciasProps {
  licencias: Licencia[]
  loading: boolean
  onRefresh: () => Promise<void>
  onCrearLicencia: (motivo: string, fecha_inicio: string, fecha_fin: string) => Promise<boolean>
}

export default function Licencias({ licencias, loading, onRefresh, onCrearLicencia }: LicenciasProps) {
  const [openDialog, setOpenDialog] = useState(false)

  const getEstadoColor = (estado: string) => {
    switch (estado?.toLowerCase()) {
      case "aprobada":
        return "text-green-600 font-semibold"
      case "pendiente":
        return "text-yellow-600 font-semibold"
      case "rechazada":
        return "text-red-600 font-semibold"
      default:
        return ""
    }
  }

  if (loading) {
    return (
      <div className="rounded bg-background1 p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold">LICENCIAS</h2>
        </div>
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    )
  }

  return (
    <div className="rounded bg-background1 p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-semibold">LICENCIAS</h2>
        <Boton
          placeholder="+ AGREGAR LICENCIA"
          onClick={() => setOpenDialog(true)}
          extraClass="bg-bluecremona hover:bg-bluecremona/80 text-white font-semibold py-2 px-4 rounded text-sm"
        />
      </div>

      {licencias.length === 0 ? (
        <p className="text-sm text-gray-500">No tienes licencias registradas</p>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Motivo</TableHead>
                <TableHead>Fecha Inicio</TableHead>
                <TableHead>Fecha Fin</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {licencias.map((licencia, index) => (
                <TableRow key={index}>
                  <TableCell>{licencia.motivo}</TableCell>
                  <TableCell>{new Date(licencia.fecha_inicio).toLocaleDateString()}</TableCell>
                  <TableCell>{new Date(licencia.fecha_fin).toLocaleDateString()}</TableCell>
                  <TableCell className={getEstadoColor(licencia.estado)}>
                    {licencia.estado}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <DialogCrearLicencia
        open={openDialog}
        onOpenChange={setOpenDialog}
        onRefresh={onRefresh}
        onCrearLicencia={onCrearLicencia}
      />
    </div>
  )
}
