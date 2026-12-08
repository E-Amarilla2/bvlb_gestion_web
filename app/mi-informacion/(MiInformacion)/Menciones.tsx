"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"

interface Mencion {
  id: string | number
  nombre: string
  descripcion: string
}

interface MencionesProps {
  menciones: Mencion[]
  loading: boolean
}

export default function Menciones({ menciones, loading }: MencionesProps) {
  if (loading) {
    return (
      <div className="rounded bg-background1 p-4">
        <h2 className="font-semibold mb-4">MENCIONES HONORÍFICAS</h2>
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    )
  }

  return (
    <div className="rounded bg-background1 p-4">
      <h2 className="font-semibold mb-4">MENCIONES HONORÍFICAS</h2>
      
      {menciones.length === 0 ? (
        <p className="text-sm text-gray-500">No tienes menciones honoríficas registradas</p>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Título</TableHead>
                <TableHead>Descripción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {menciones.map((mencion) => (
                <TableRow key={mencion.id}>
                  <TableCell>{mencion.nombre}</TableCell>
                  <TableCell>{mencion.descripcion}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
