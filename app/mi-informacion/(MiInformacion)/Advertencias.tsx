"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"

interface Advertencia {
  id?: string | number
  motivo: string
  detalles?: string
}

interface AdvertenciasProps {
  advertencias: Advertencia[]
  loading: boolean
}

export default function Advertencias({ advertencias, loading }: AdvertenciasProps) {
  if (loading) {
    return (
      <div className="rounded bg-background1 p-4">
        <h2 className="font-semibold mb-4">ADVERTENCIAS</h2>
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    )
  }

  return (
    <div className="rounded bg-background1 p-4">
      <h2 className="font-semibold mb-4">ADVERTENCIAS</h2>
      
      {advertencias.length === 0 ? (
        <p className="text-sm text-gray-500">No tienes advertencias registradas</p>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Motivo</TableHead>
                <TableHead>Detalles</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {advertencias.map((advertencia, index) => (
                <TableRow key={advertencia.id ?? index}>
                  <TableCell>{advertencia.motivo}</TableCell>
                  <TableCell>{advertencia.detalles ?? "N/A"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
