import * as React from "react"

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@/components/ui/combobox"

import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { LucideIcon } from "lucide-react"
import { Virtuoso } from "react-virtuoso"
import type { ArrayData, ObjectArray } from "@/types/types"

//---------------------------------------BOTONES---------------------------------------//
type BotonProps = React.ComponentProps<typeof Button> & {
  extraClass?: string
  placeholder?: React.ReactNode
}

export function Boton({
  extraClass,
  placeholder,
  onClick,
  disabled = false,
  children,
  type = "button",
  variant = "default",
  className,
  ...props
}: BotonProps) {
  return (
    <Button
      type={type as "button" | "submit" | "reset"}
      className={`items-center justify-center rounded border-2 ${extraClass} ${
        disabled ? "cursor-not-allowed! opacity-50" : "cursor-pointer"
      } ${className ?? ""}`}
      onClick={onClick}
      disabled={disabled}
      variant={variant}
      {...props}
    >
      {children ?? placeholder}
    </Button>
  )
}

type BotonIconoProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  icono: LucideIcon
  buttonClass?: string
  iconClass?: string
}

export function BotonIcono({
  icono: Icono,
  buttonClass,
  iconClass,
  onClick,
  disabled = false,
  title,
  className,
  ...props
}: BotonIconoProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${buttonClass ?? ""} ${
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
      } ${className ?? ""}`.trim()}
      disabled={disabled}
      title={title}
      {...props}
    >
      <Icono className={iconClass ?? undefined} />
    </button>
  )
}

//---------------------------------------SELECTORES---------------------------------------//
function isObjectArray(data: ArrayData): data is ObjectArray {
  return Array.isArray(data) && data.length > 0 && typeof data[0] === "object"
}

type SelectorBaseProps = {
  placeholder: string
  data: ArrayData
  keyId?: string
  keyLabel?: string
  searchPlaceholder?: string
  extraClass?: string
  disabled?: boolean
  [key: string]: unknown
}

type SelectorSimpleProps = {
  value?: string
  onValueChange?: (value: string) => void
  values?: never
  onValuesChange?: never
}

type SelectorMultipleProps = {
  values: (string | number)[]
  onValuesChange: (values: string[]) => void
  value?: never
  onValueChange?: never
}

type SelectorProps = SelectorBaseProps &
  (SelectorSimpleProps | SelectorMultipleProps)

type SelectorOption = {
  id: string
  label: string
}

const toSelectorOptions = (
  data: ArrayData,
  keyId: string,
  keyLabel: string
): SelectorOption[] => {
  if (isObjectArray(data)) {
    return data.map((opcion, index) => {
      const record = opcion as Record<string, unknown>
      const rawId = record[keyId] ?? record.id
      const id =
        rawId !== undefined && rawId !== null && String(rawId) !== ""
          ? String(rawId)
          : `fallback-${index}`

      const label = String(
        record[keyLabel] ?? record.nombre ?? record.label ?? ""
      )

      return { id, label }
    })
  }

  return data.map((value, index) => {
    const normalizedValue = value ?? ""
    const id =
      normalizedValue === "" ? `fallback-${index}` : String(normalizedValue)

    return { id, label: String(normalizedValue) }
  })
}

export const SelectorConBusqueda = React.memo(function SelectorConBusqueda({
  placeholder,
  data,
  keyId = "id",
  keyLabel = "nombre",
  searchPlaceholder,
  onValueChange,
  onValuesChange,
  extraClass,
  value,
  values,
  disabled = false,
}: SelectorProps) {
  const isMultiple =
    Array.isArray(values) && typeof onValuesChange === "function"
  const selectedValues = React.useMemo(
    () => values?.map(String) ?? [],
    [values]
  )
  const options = React.useMemo(
    () => toSelectorOptions(data, keyId, keyLabel),
    [data, keyId, keyLabel]
  )

  const selectedOption = React.useMemo(() => {
    if (isMultiple || value === undefined || value === "") {
      return null
    }

    return options.find((option) => option.id === String(value)) ?? null
  }, [isMultiple, options, value])

  const selectedOptions = React.useMemo(
    () => options.filter((option) => selectedValues.includes(option.id)),
    [options, selectedValues]
  )

  const handleSingleValue = React.useCallback(
    (nextValue: SelectorOption | null) => {
      onValueChange?.(nextValue ? nextValue.id : "")
    },
    [onValueChange]
  )

  const handleMultipleValues = React.useCallback(
    (nextValues: SelectorOption[] | null) => {
      onValuesChange?.((nextValues ?? []).map((option) => option.id))
    },
    [onValuesChange]
  )

  if (isMultiple) {
    return (
      <Combobox
        multiple
        items={options}
        value={selectedOptions}
        onValueChange={handleMultipleValues}
        disabled={disabled}
        isItemEqualToValue={(a: SelectorOption, b: SelectorOption) =>
          a.id === b.id
        }
      >
        <ComboboxChips
          className={`min-h-8 w-full rounded border-2 border-background6 bg-background3 px-2 py-1 text-sm transition-colors focus-within:border-background6 ${extraClass ?? ""}`}
        >
          <ComboboxValue>
            {() => (
              <>
                {selectedOptions.map((option) => (
                  <ComboboxChip key={option.id}>{option.label}</ComboboxChip>
                ))}
                <ComboboxChipsInput
                  placeholder={
                    searchPlaceholder ??
                    `Buscar ${placeholder.toLowerCase()}...`
                  }
                  className="text-sm"
                />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent
          className={extraClass ? `z-110 ${extraClass}` : "z-110"}
        >
          <ComboboxInput
            showTrigger={false}
            placeholder={
              searchPlaceholder ?? `Buscar ${placeholder.toLowerCase()}...`
            }
            className="h-9"
            disabled={disabled}
          />
          <ComboboxEmpty>No se encontraron resultados.</ComboboxEmpty>
          <ComboboxList>
            {(item: SelectorOption) => (
              <ComboboxItem key={item.id} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    )
  }

  return (
    <Combobox
      items={options}
      value={selectedOption}
      onValueChange={handleSingleValue}
      disabled={disabled}
      isItemEqualToValue={(a: SelectorOption, b: SelectorOption) =>
        a.id === b.id
      }
    >
      <ComboboxTrigger
        className={`flex min-h-8 w-full items-center justify-between rounded border-2 border-background6 bg-background3 px-3 py-2 text-sm font-normal shadow-none hover:bg-background3 focus:border-background6 ${extraClass ?? ""}`}
        disabled={disabled}
      >
        <span
          className={`truncate text-left ${
            selectedOption ? "text-foreground" : "opacity-60"
          }`}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
      </ComboboxTrigger>
      <ComboboxContent className={extraClass ? `z-110 ${extraClass}` : "z-110"}>
        <ComboboxInput
          showTrigger={false}
          placeholder={searchPlaceholder ?? "Buscar..."}
          className="h-9"
          disabled={disabled}
        />
        <ComboboxEmpty>No se encontraron resultados.</ComboboxEmpty>
        <ComboboxList>
          {(item: SelectorOption) => (
            <ComboboxItem key={item.id} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
})

export const TextScrollArea = React.memo(function TextScrollArea<
  T extends React.ReactNode,
>({
  tags,
  subtitles,
  selectedIndex,
  extraClass,
  placeholder,
  placeholderExtraClass,
  headerActions,
  extras,
  onTagClick,
  withHover = true,
  withPointer = true,
  withSearch = true,
  searchPlaceholder = "Buscar...",
  renderItem,
  rowClassName,
}: {
  tags: T[]
  subtitles?: string[]
  selectedIndex?: number
  extraClass?: string
  placeholder?: string
  placeholderExtraClass?: string
  headerActions?: React.ReactNode
  extras?: (tag: T, index: number) => React.ReactNode
  onTagClick?: (tag: T, index: number) => void
  withHover?: boolean
  withPointer?: boolean
  withSearch?: boolean
  searchPlaceholder?: string
  renderItem?: (params: {
    tag: T
    subtitle?: string
    index: number
    isSelected: boolean
  }) => React.ReactNode
  rowClassName?: (tag: T, index: number) => string
}) {
  const [search, setSearch] = React.useState("")

  const filteredItems = React.useMemo(() => {
    const query = search.trim().toLowerCase()

    return tags
      .map((tag, index) => ({
        tag,
        subtitle: subtitles?.[index],
        index,
      }))
      .filter(({ tag, subtitle }) => {
        if (!query) return true
        const searchableTag =
          typeof tag === "string" || typeof tag === "number"
            ? String(tag)
            : (subtitle ?? "")
        return `${searchableTag} ${subtitle ?? ""}`
          .toLowerCase()
          .includes(query)
      })
  }, [tags, subtitles, search])

  return (
    <div className={`flex flex-col gap-2 rounded ${extraClass || ""}`}>
      {placeholder && (
        <div className="flex w-full items-center justify-between gap-3">
          <h4
            className={`leading-none font-medium ${placeholderExtraClass || ""}`}
          >
            {placeholder}
          </h4>
          {headerActions}
        </div>
      )}

      {withSearch && (
        <Inputs
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={searchPlaceholder}
          extraClass="rounded border-2 bg-background3 px-3 py-2 text-sm focus:border-background6"
        />
      )}

      {tags.length === 0 ? (
        <div className="flex flex-1 items-center justify-center opacity-50">
          <p className="text-sm">No hay datos disponibles</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex flex-1 items-center justify-center opacity-50">
          <p className="text-sm">No se encontraron resultados</p>
        </div>
      ) : (
        <Virtuoso
          style={{ flex: 1, minHeight: 0, height: "100%", overflow: "auto" }}
          totalCount={filteredItems.length}
          components={{
            Footer: () => (
              <p className="py-4 text-center text-sm opacity-50">
                No hay más datos disponibles
              </p>
            ),
          }}
          itemContent={(filteredIndex) => {
            const { tag, subtitle, index } = filteredItems[filteredIndex]
            const isSelected = selectedIndex === index
            const rowContent = renderItem ? (
              renderItem({ tag, subtitle, index, isSelected })
            ) : (
              <div className="flex w-full items-center justify-between">
                <div
                  onClick={() => onTagClick?.(tag, index)}
                  className={`flex min-w-0 flex-1 flex-col gap-1 py-2 ${withPointer ? "cursor-pointer" : ""}`}
                >
                  <span
                    className={`wrap-break-word ${isSelected ? "font-semibold" : ""}`}
                  >
                    {tag}
                  </span>
                  {subtitle && (
                    <span className="text-xs wrap-break-word opacity-50">
                      {subtitle}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-center">
                  {extras?.(tag, index)}
                </div>
              </div>
            )

            return (
              <div key={`${tag}-${index}`} className="mr-4 w-full">
                <div
                  className={`flex w-full flex-row items-start gap-2 rounded px-2 ${rowClassName?.(tag, index) ?? ""} ${withHover ? "hover:bg-foreground/10" : ""} ${isSelected ? "bg-foreground/10" : ""}`}
                >
                  {rowContent}
                </div>
                {filteredIndex < filteredItems.length - 1 && (
                  <Separator className="my-2" />
                )}
              </div>
            )
          }}
        />
      )}
    </div>
  )
})

//---------------------------------------INPUTS---------------------------------------//
type InputsProps = React.InputHTMLAttributes<HTMLInputElement> & {
  extraClass?: string
}

export function Inputs({
  placeholder,
  type,
  disabled = false,
  value,
  onChange,
  extraClass,
  className,
  ...props
}: InputsProps) {
  return (
    <Input
      placeholder={placeholder}
      type={type}
      disabled={disabled}
      value={value}
      onChange={onChange}
      className={`w-full rounded border-2 border-background6 bg-background3 px-3 py-2 text-sm focus:border-background6 ${extraClass || ""} ${className ?? ""}`}
      {...props}
    />
  )
}

//---------------------------------------TEXTAREA---------------------------------------//
type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  extraClass?: string
}

export function Textarea({
  placeholder,
  value = "",
  onChange = () => {},
  className,
  extraClass,
  ...props
}: TextareaProps) {
  return (
    <textarea
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className={`min-h-24 w-full resize-none rounded border-2 border-background6 bg-background3 px-3 py-2 text-sm focus:border-background6 focus:outline-none ${extraClass || ""} ${className ?? ""}`}
      {...props}
    />
  )
}

//---------------------------------------CAMPOS---------------------------------------//
