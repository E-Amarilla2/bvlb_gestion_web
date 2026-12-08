import { NextRequest } from "next/server"
import { handleGetRequest } from "@/app/api/_utils/getHelper"

export async function GET(request: NextRequest) {
  return handleGetRequest(request, "/novedades/lista")
}
