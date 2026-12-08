"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"

interface Aptitud {
  id: string | number
  nombre: string
  descripcion: string
}

interface AptitudesProps {
  aptitudes: Aptitud[]
  loading: boolean
}

export default function Aptitudes({ aptitudes, loading }: AptitudesProps) {
  if (loading) {
    return (
      <div className="rounded bg-background1 p-4">
        <h2 className="font-semibold mb-4">APTITUDES</h2>
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    )
  }

  return (
    <div className="rounded bg-background1 p-4">
      <h2 className="font-semibold mb-4">APTITUDES</h2>
      
      {aptitudes.length === 0 ? (
        <p className="text-sm text-gray-500">No tienes aptitudes registradas</p>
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
              {aptitudes.map((aptitud) => (
                <TableRow key={aptitud.id}>
                  <TableCell>{aptitud.nombre}</TableCell>
                  <TableCell>{aptitud.descripcion}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
