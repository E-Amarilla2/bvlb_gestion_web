"use client"

import { useCallback, useState } from "react"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Boton } from "@/components/components"
import { AlertDialogTemplate } from "@/components/componentsClient"

interface Fichada {
  id_fichada: number
  id_usuario_registrante: string
  nombre_usuario_registrante: string
  apellido_usuario_registrante: string
  hora_fichada: string
  tipo_fichada: "INGRESO" | "EGRESO"
  id_usuario_fichante: string
  nombre_usuario_fichante: string
  apellido_usuario_fichante: string
}

interface VerFichadasProps {
  fichadas: Fichada[]
  loading: boolean
  error: string | null
  fecha: string
  onFechaChange: (fecha: string) => void
  onEliminar: (id: number) => Promise<boolean>
}

export default function VerFichadas({
  fichadas,
  loading,
  error,
  fecha,
  onFechaChange,
  onEliminar,
}: VerFichadasProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const fichadasOrdenadas = [...fichadas].sort(
    (a, b) => new Date(b.hora_fichada).getTime() - new Date(a.hora_fichada).getTime()
  )

  const onEliminarClick = useCallback((id: number) => {
    setSelectedId(id)
    setConfirmOpen(true)
  }, [])

  const handleConfirm = useCallback(async () => {
    if (selectedId !== null) {
      await onEliminar(selectedId)
      setConfirmOpen(false)
      setSelectedId(null)
    }
  }, [selectedId, onEliminar])

  if (loading) {
    return <div className="flex flex-1 items-center justify-center">Cargando...</div>
  }

  if (error) {
    return <div className="flex flex-1 items-center justify-center text-red-500">{error}</div>
  }

  return (
    <div className="flex flex-1 flex-col gap-4 overflow-y-auto rounded bg-background1 p-4">
      <div className="mb-2 flex items-center gap-2">
        <label className="text-sm font-semibold">Seleccionar Fecha:</label>
        <Input
          type="date"
          value={fecha}
          onChange={(e) => onFechaChange(e.target.value)}
          className="w-40"
        />
      </div>

      {fichadasOrdenadas.length === 0 ? (
        <div className="flex flex-1 items-center justify-center text-gray-500">
          No hay fichadas para esta fecha
        </div>
      ) : (
        <div className="overflow-x-auto rounded border">
          <Table>
            <TableHeader className="bg-background3 dark:bg-background3">
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Hora</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Registrado por</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fichadasOrdenadas.map((fichada) => (
                <TableRow key={fichada.id_fichada}>
                  <TableCell className="font-semibold">
                    {fichada.nombre_usuario_fichante} {fichada.apellido_usuario_fichante}
                  </TableCell>
                  <TableCell>{new Date(fichada.hora_fichada).toLocaleTimeString()}</TableCell>
                  <TableCell>
                    <span
                      className={`rounded px-2 py-1 text-xs font-semibold ${
                        fichada.tipo_fichada === "INGRESO"
                          ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200"
                          : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200"
                      }`}
                    >
                      {fichada.tipo_fichada}
                    </span>
                  </TableCell>
                  <TableCell className="font-semibold">
                    {fichada.nombre_usuario_registrante} {fichada.apellido_usuario_registrante}
                  </TableCell>
                  <TableCell>
                    <Boton
                      onClick={() => onEliminarClick(fichada.id_fichada)}
                      extraClass="px-2 py-1 text-xs bg-red-500 hover:bg-red-600 text-white"
                      placeholder="Eliminar"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <AlertDialogTemplate
        open={confirmOpen}
        title="Eliminar Fichada"
        description="¿Estás seguro de que deseas eliminar esta fichada? Esta acción no se puede deshacer."
        onConfirm={handleConfirm}
        onOpenChange={setConfirmOpen}
      />
    </div>
  )
}
