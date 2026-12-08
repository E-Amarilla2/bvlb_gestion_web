import { NextRequest } from "next/server"
import { handlePostRequest } from "@/app/api/_utils/postHelper"

export async function POST(request: NextRequest) {
  return handlePostRequest(request, "/menciones-honorificas/lista-personal")
}
