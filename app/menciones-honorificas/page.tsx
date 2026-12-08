"use client"

import { useState } from "react"
import VerMenciones from "./(Menciones)/VerMenciones"
import AgregarMencion from "./(Menciones)/AgregarMencion"
import { Boton } from "@/components/components"

const secciones = [
  {
    id: 1,
    nombre: "VER MENCIONES",
    extraClasses:
      "bg-amber-500/20 hover:bg-amber-500/60 text-amber-500 border-2 border-amber-500",
  },
  {
    id: 2,
    nombre: "REGISTRAR MENCIÓN",
    extraClasses:
      "bg-yellow-500/20 hover:bg-yellow-500/60 text-yellow-500 border-2 border-yellow-500",
  },
]

export default function MencionesHonoríficas() {
  const [seccionActiva, setSeccionActiva] = useState<number>(1)

  return (
    <div className="flex h-full flex-1 flex-col items-center gap-3 p-5">
      <h1 className="text-xl font-bold xl:text-2xl">MENCIONES HONORÍFICAS</h1>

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
          <VerMenciones />
        </div>

        <div className={seccionActiva === 2 ? "flex flex-1" : "hidden"}>
          <AgregarMencion />
        </div>
      </div>
    </div>
  )
}
