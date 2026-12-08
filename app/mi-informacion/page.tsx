"use client"

import { MiInformacionProvider, useMiInformacion } from "@/context/administracion/dataMiInformacion"
import Perfil from "./(MiInformacion)/Perfil"
import Aptitudes from "./(MiInformacion)/Aptitudes"
import Menciones from "./(MiInformacion)/Menciones"
import Advertencias from "./(MiInformacion)/Advertencias"
import Licencias from "./(MiInformacion)/Licencias"

function MiInformacionContent() {
  const { usuario, aptitudes, menciones, advertencias, licencias, loadingAptitudes, loadingMenciones, loadingAdvertencias, loadingLicencias, refresh, crearLicencia } = useMiInformacion()

  if (!usuario) {
    return <div className="text-center p-5">Cargando información...</div>
  }

  return (
    <div className="flex h-full flex-1 flex-col gap-3 p-5">
      <h1 className="text-center text-xl font-bold xl:text-2xl">MI INFORMACIÓN</h1>

      <div className="flex w-full min-w-0 flex-1 flex-col gap-4 overflow-y-auto">
        <Perfil usuario={usuario} />
        <Aptitudes aptitudes={aptitudes} loading={loadingAptitudes} />
        <Menciones menciones={menciones} loading={loadingMenciones} />
        <Advertencias advertencias={advertencias} loading={loadingAdvertencias} />
        <Licencias licencias={licencias} loading={loadingLicencias} onRefresh={refresh} onCrearLicencia={crearLicencia} />
      </div>
    </div>
  )
}

export default function MiInformacion() {
  return (
    <MiInformacionProvider>
      <MiInformacionContent />
    </MiInformacionProvider>
  )
}
