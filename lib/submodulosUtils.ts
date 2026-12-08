import { urlConfig } from "@/lib/config"
import { type LucideProps, CircleHelp } from "lucide-react"
import { type ComponentType } from "react"
import { icons as lucideIcons } from "lucide-react"
import { type SubmodulosPersonales } from "@/types/types"

const fallbackIcon: ComponentType<LucideProps> = CircleHelp

const resolveIcon = (iconName: string) => {
  if (!iconName) {
    return fallbackIcon
  }

  // Mapeo de nombres especiales que no coinciden con camelCase
  const specialCases: Record<string, string> = {
    "octagon-exclamation-point": "OctagonAlert",
    "octagon-exclamation": "OctagonAlert",
    "circle-question-mark": "HelpCircle",
    "question-mark": "HelpCircle",
    "question": "HelpCircle",
    "exclamation": "AlertCircle",
    "exclamation-mark": "AlertCircle",
    "user-round-clock": "Clock",
    "users-round-collaboration": "UsersRoundCollaboration",
    "user-cog": "UserCog",
    "bell-electric": "BellElectric",
    "book-user": "BookUser"
  }

  // Verificar si existe en casos especiales
  const specialName = specialCases[iconName.toLowerCase()]
  if (specialName) {
    const lucideIcon = lucideIcons[specialName as keyof typeof lucideIcons]
    if (lucideIcon) {
      return lucideIcon
    }
  }

  // Intentar con el nombre original
  let lucideIcon = lucideIcons[iconName as keyof typeof lucideIcons]
  if (lucideIcon) {
    return lucideIcon
  }

  // Si tiene guiones, convertir a camelCase
  if (iconName.includes("-")) {
    const camelCaseName = iconName
      .split("-")
      .map((word, i) => {
        if (i === 0) return word.charAt(0).toUpperCase() + word.slice(1)
        return word.charAt(0).toUpperCase() + word.slice(1)
      })
      .join("")

    lucideIcon = lucideIcons[camelCaseName as keyof typeof lucideIcons]
    if (lucideIcon) {
      return lucideIcon
    }
  }

  // Capitalizar primera letra
  const capitalizedName = iconName.charAt(0).toUpperCase() + iconName.slice(1)
  lucideIcon = lucideIcons[capitalizedName as keyof typeof lucideIcons]

  return lucideIcon ?? fallbackIcon
}

const toTitle = (value: string) =>
  value
    .replace(/^SUBMODULO/, "")
    .replace(/_/g, " ")
    .replace(/GENERALES$/, "")
    .toUpperCase()

export interface SubmoduloItem {
  nombre: string
  titulo: string
  path: string
  Icon?: ComponentType<LucideProps>
  isSpecial?: boolean
}

export const getUnifiedSubmodulos = (
  userSubmodulos: SubmodulosPersonales = {},
  tieneAcceso: (nombre: string) => boolean,
  includeIcons: boolean = false,
  includeSpecial: boolean = true
): SubmoduloItem[] => {
  const items: SubmoduloItem[] = []

  if (includeSpecial) {
    items.push({
      nombre: "HOME",
      titulo: "HOME",
      path: urlConfig.homeUrl,
      Icon: includeIcons ? resolveIcon("Home") : undefined,
      isSpecial: true,
    })
  }

  const usuarioSubmodulos = Object.entries(userSubmodulos ?? {})
    .filter(([nombre]) => tieneAcceso(nombre))
    .map(([nombre, submodulo]) => ({
      nombre,
      titulo: toTitle(nombre),
      path: submodulo.path,
      Icon: includeIcons ? resolveIcon(submodulo.icono) : undefined,
      isSpecial: false,
    }))
    .sort((a, b) => a.titulo.localeCompare(b.titulo))

  items.push(...usuarioSubmodulos)

  return items
}
