"use client"

import VerLicencias from "./(Licencias)/VerLicencias"

export default function Licencias() {
  return (
    <div className="flex h-full flex-1 flex-col gap-3 p-5">
      <h1 className="text-center text-xl font-bold xl:text-2xl">LICENCIAS</h1>

      <div className="flex w-full min-w-0 flex-1 flex-col gap-3">
        <VerLicencias />
      </div>
    </div>
  )
}
