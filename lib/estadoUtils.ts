export function estaActivo(estado: unknown): boolean {
  if (typeof estado === "string") {
    const normalizado = estado.trim().toLowerCase()

    if (
      [
        "false",
        "0",
        "inactivo",
        "deshabilitado",
        "disabled",
        "eliminado",
      ].includes(normalizado)
    ) {
      return false
    }

    return ["", "activo", "true", "1", "habilitado", "enabled"].includes(
      normalizado
    )
  }

  if (estado === false || estado === 0) return false
  if (estado === undefined || estado === null) return true

  return estado === true || estado === 1
}

export function filtrarActivos<T extends { estado?: unknown }>(
  items: readonly T[]
) {
  return items.filter((item) => estaActivo(item.estado))
}
