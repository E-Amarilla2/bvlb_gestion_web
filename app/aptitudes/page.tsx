"use client"

import { useState } from "react"
import VerAptitudes from "./(Aptitudes)/VerAptitudes"
import AgregarAptitud from "./(Aptitudes)/AgregarAptitud"
import { Boton } from "@/components/components"

const secciones = [
  {
    id: 1,
    nombre: "VER APTITUDES",
    extraClasses:
      "bg-cyanecremona/20 hover:bg-cyanecremona/60 text-cyanecremona border-2 border-cyanecremona",
  },
  {
    id: 2,
    nombre: "REGISTRAR APTITUD",
    extraClasses:
      "bg-indigo-500/20 hover:bg-indigo-500/60 text-indigo-500 border-2 border-indigo-500",
  },
]

export default function Aptitudes() {
  const [seccionActiva, setSeccionActiva] = useState<number>(1)

  return (
    <div className="flex h-full flex-1 flex-col items-center gap-3 p-5">
      <h1 className="text-xl font-bold xl:text-2xl">APTITUDES</h1>

      <div className="flex w-full flex-row items-center justify-center gap-3">
        {secciones.map(({ id, nombre, extraClasses }) => {
          const isActive = seccionActiva === id
          return (
            <Boton
              key={id}
              onClick={() => setSeccionActiva(id)}
              extraClass={`flex flex-1 items-center justify-center rounded font-semibold transition-all duration-200 ${
                isActive
                  ? `${extraClasses} opacity-100`
                  : `${extraClasses} opacity-50`
              }`}
              placeholder={nombre}
            />
          )
        })}
      </div>

      <div className="flex w-full min-w-0 flex-1 flex-col gap-3">
        <div className={seccionActiva === 1 ? "flex flex-1" : "hidden"}>
          <VerAptitudes />
        </div>

        <div className={seccionActiva === 2 ? "flex flex-1" : "hidden"}>
          <AgregarAptitud />
        </div>
      </div>
    </div>
  )
}
