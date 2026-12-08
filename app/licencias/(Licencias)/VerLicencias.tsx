"use client"

import { useCallback, useState, useMemo } from "react"
import { useVerLicencias } from "./useVerLicencias"
import { AlertDialogTemplate } from "@/components/componentsClient"
import { Boton } from "@/components/components"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function VerLicencias() {
  const { licenciasFiltered, loading, error, filterEstado, setFilterEstado, filterAnio, setFilterAnio, handleAprobar, handleDesaprobar } = useVerLicencias()
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [confirmAction, setConfirmAction] = useState<"aprobar" | "desaprobar" | null>(null)

  const estados = ["EN REVISION", "APROBADA", "RECHAZADA"]
  const anios = useMemo(() => {
    const years = new Set(licenciasFiltered.map((lic) => new Date(lic.fecha_solicitud).getFullYear()))
    return Array.from(years).sort((a, b) => b - a)
  }, [licenciasFiltered])

  const onAction = useCallback((id: number, action: "aprobar" | "desaprobar") => {
    setSelectedId(id)
    setConfirmAction(action)
    setConfirmOpen(true)
  }, [])

  const handleConfirm = useCallback(async () => {
    if (selectedId === null || !confirmAction) return

    switch (confirmAction) {
      case "aprobar":
        await handleAprobar(selectedId)
        break
      case "desaprobar":
        await handleDesaprobar(selectedId)
        break
    }

    setConfirmOpen(false)
    setSelectedId(null)
    setConfirmAction(null)
  }, [selectedId, confirmAction, handleAprobar, handleDesaprobar])

  if (loading) {
    return <div className="flex flex-1 items-center justify-center">Cargando...</div>
  }

  if (error) {
    return <div className="flex flex-1 items-center justify-center text-red-500">{error}</div>
  }

  return (
    <div className="flex flex-1 flex-col gap-3 overflow-y-auto rounded bg-background1 p-4">
      <div className="mb-4 flex items-center gap-4">
        <div className="flex items-center gap-2">
          <label className="text-sm font-semibold">Filtrar por año:</label>
          <Select value={String(filterAnio || "todas")} onValueChange={(val) => {
            if (val === "todas" || !val) {
              setFilterAnio(null)
            } else {
              setFilterAnio(parseInt(val, 10))
            }
          }}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas</SelectItem>
              {anios.map((anio) => (
                <SelectItem key={anio} value={String(anio)}>
                  {anio}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm font-semibold">Filtrar por estado:</label>
          <Select value={filterEstado || "todas"} onValueChange={(val) => setFilterEstado(val === "todas" ? null : val)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas</SelectItem>
              {estados.map((estado) => (
                <SelectItem key={estado} value={estado}>
                  {estado}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {licenciasFiltered.length === 0 ? (
        <div className="flex flex-1 items-center justify-center text-gray-500">
          No hay licencias
        </div>
      ) : (
        licenciasFiltered.map((lic) => (
          <div
            key={lic.id_licencia}
            className="rounded border border-background5 bg-background3 p-4 flex items-start justify-between"
          >
            <div className="flex-1">
              <h3 className="font-bold text-bluecremona">
                {lic.nombre_usuario_solicitante} {lic.apellido_usuario_solicitante}
              </h3>
              <p className="mt-1 text-sm">
                <strong>ESTADO:</strong>{" "}
                <span
                  className={`rounded px-2 py-0.5 text-xs font-semibold ${
                    lic.estado === "APROBADA"
                      ? "bg-greencremona/80 text-greencremona-700 dark:bg-greencremona-900 dark:text-greencremona-200"
                      : lic.estado === "RECHAZADA"
                        ? "bg-redcremona/80 text-redcremona-700 dark:bg-redcremona-900 dark:text-redcremona-200"
                        : "bg-yellowcremona/80 text-yellowcremona-700 dark:bg-yellowcremona-900 dark:text-yellowcremona-200"
                  }`}
                >
                  {lic.estado}
                </span>
              </p>
              <p className="mt-1 text-sm">
                <strong>MOTIVO:</strong> {lic.motivo}
              </p>
              <p className="mt-1 text-sm">
                <strong>DESDE</strong> {new Date(lic.fecha_inicio).toLocaleDateString()} <strong>|</strong>{" "}
                <strong>HASTA</strong> {new Date(lic.fecha_fin).toLocaleDateString()}
              </p>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                <strong>FECHA DE SOLICITUD:</strong> {new Date(lic.fecha_solicitud).toLocaleDateString()}
              </p>
            </div>
            <div className="ml-4 flex flex-col gap-2">
              {lic.estado === "EN REVISION" && (
                <>
                  <Boton
                    onClick={() => onAction(lic.id_licencia, "aprobar")}
                    extraClass="px-3 py-2 text-xs bg-greencremona/80 hover:bg-greencremona/60 text-white font-semibold rounded"
                    placeholder="APROBAR"
                  />
                  <Boton
                    onClick={() => onAction(lic.id_licencia, "desaprobar")}
                    extraClass="px-3 py-2 text-xs bg-redcremona/80 hover:bg-redcremona/60 text-white font-semibold rounded"
                    placeholder="RECHAZAR"
                  />
                </>
              )}
            </div>
          </div>
        ))
      )}

      <AlertDialogTemplate
        open={confirmOpen}
        title={`Confirmar ${confirmAction === "aprobar" ? "aprobación" : "rechazo"}`}
        description={`¿Estás seguro de que deseas ${confirmAction === "aprobar" ? "aprobar" : "rechazar"} esta solicitud de licencia?`}
        onConfirm={handleConfirm}
        onOpenChange={setConfirmOpen}
      />
    </div>
  )
}
