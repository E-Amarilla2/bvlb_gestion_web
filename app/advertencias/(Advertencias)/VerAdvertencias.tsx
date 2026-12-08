"use client"

import { useCallback, useState, useMemo } from "react"
import { AlertDialogTemplate } from "@/components/componentsClient"
import DialogEditarAdvertencia from "./DialogEditarAdvertencia"
import { Boton } from "@/components/components"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Advertencia {
  id_advertencia: number
  id_usuario_advertido: string
  nombre_usuario_advertido: string
  apellido_usuario_advertido: string
  fecha: string
  motivo: string
  detalles?: string
  id_usuario_advirtiente: string
  nombre_usuario_advirtiente: string
  apellido_usuario_advirtiente: string
}

interface VerAdvertenciasProps {
  advertencias: Advertencia[]
  loading: boolean
  error: string | null
  onEliminar: (id: number) => Promise<boolean>
  onObtenerDetalle: (id: number) => Promise<any>
  onEditar: (id: number, motivo: string, detalles: string) => Promise<boolean>
  onRefresh: () => Promise<void>
}

export default function VerAdvertencias({
  advertencias,
  loading,
  error,
  onEliminar,
  onObtenerDetalle,
  onEditar,
  onRefresh,
}: VerAdvertenciasProps) {
  const [filterYear, setFilterYear] = useState<number>(new Date().getFullYear())
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [selectedEditId, setSelectedEditId] = useState<number | null>(null)

  const advertenciasFiltered = useMemo(() => {
    return advertencias.filter((adv) => {
      const year = new Date(adv.fecha).getFullYear()
      return year === filterYear
    })
  }, [advertencias, filterYear])

  const years = useMemo(() => {
    const uniqueYears = new Set(advertencias.map((adv) => new Date(adv.fecha).getFullYear()))
    return Array.from(uniqueYears).sort((a, b) => b - a)
  }, [advertencias])

  const onEliminarClick = useCallback((id: number) => {
    setSelectedId(id)
    setConfirmOpen(true)
  }, [])

  const onEditarClick = useCallback((id: number) => {
    setSelectedEditId(id)
    setEditOpen(true)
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

  if (advertencias.length === 0) {
    return (
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto rounded bg-background1 p-4">
        <div className="flex flex-1 items-center justify-center text-gray-500">
          No hay advertencias
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-3 overflow-y-auto rounded bg-background1 p-4">
      <div className="mb-4 flex items-center gap-2">
        <label className="text-sm font-semibold">Filtrar por año:</label>
        <Select value={String(filterYear)} onValueChange={(val) => {
          if (val) setFilterYear(parseInt(val, 10))
        }}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {years.map((year) => (
              <SelectItem key={year} value={year.toString()}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {advertenciasFiltered.length === 0 ? (
        <div className="flex flex-1 items-center justify-center text-gray-500">
          No hay advertencias
        </div>
      ) : (
        advertenciasFiltered.map((adv) => (
          <div
            key={adv.id_advertencia}
            className="rounded border border-background5 bg-background3 p-4"
          >
            <div className="mb-1 flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-bold text-bluecremona">
                  {adv.nombre_usuario_advertido} {adv.apellido_usuario_advertido}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {adv.nombre_usuario_advirtiente} {adv.apellido_usuario_advirtiente} •{" "}
                  {new Date(adv.fecha).toLocaleDateString()}
                </p>
                <p className="mt-3 text-sm text-redcremona">{adv.motivo}</p>
              </div>
              <div className="flex flex-col gap-2">
                <Boton
                  onClick={() => onEditarClick(adv.id_advertencia)}
                  extraClass="px-2 py-1 text-xs bg-bluecremona hover:bg-bluecremona/80 text-white"
                  placeholder="Editar"
                />
                <Boton
                  onClick={() => onEliminarClick(adv.id_advertencia)}
                  extraClass="px-2 py-1 text-xs bg-red-500 hover:bg-red-600 text-white"
                  placeholder="Eliminar"
                />
              </div>
            </div>
          </div>
        ))
      )}

      <AlertDialogTemplate
        open={confirmOpen}
        title="Eliminar Advertencia"
        description="¿Estás seguro de que deseas eliminar esta advertencia? Esta acción no se puede deshacer."
        onConfirm={handleConfirm}
        onOpenChange={setConfirmOpen}
      />

      <DialogEditarAdvertencia
        open={editOpen}
        onOpenChange={setEditOpen}
        idAdvertencia={selectedEditId}
        onObtenerDetalle={onObtenerDetalle}
        onEditar={onEditar}
        onRefresh={onRefresh}
      />
    </div>
  )
}
