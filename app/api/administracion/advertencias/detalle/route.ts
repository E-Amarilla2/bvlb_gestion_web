import { NextRequest, NextResponse } from "next/server"
import { handleGetRequest } from "@/app/api/_utils/getHelper"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")

  if (!id) {
    return NextResponse.json(
      { error: "Parámetro 'id' requerido" },
      { status: 400 }
    )
  }

  return handleGetRequest(request, `/advertencias/detalle/${id}`)
}
