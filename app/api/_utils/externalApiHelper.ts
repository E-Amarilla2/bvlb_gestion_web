import { NextResponse, NextRequest } from "next/server"
import { getBearerTokenFromRequest } from "@/app/api/_utils/authApi"

const EXTERNAL_API_BASE_URL =
  process.env.NEXT_PUBLIC_GESTION_GENERAL_API || "https://apikeycloak.bomberosvoluntarioslb.com"

export async function handleExternalGetRequest(
  request: NextRequest,
  endpoint: string
) {
  const token = getBearerTokenFromRequest(request)

  if (!token) {
    return NextResponse.json(
      { error: "No autorizado: falta el token" },
      { status: 401 }
    )
  }

  try {
    const response = await fetch(`${EXTERNAL_API_BASE_URL}${endpoint}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      return NextResponse.json(error, { status: response.status })
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: "No se pudo conectar con el servidor externo" },
      { status: 500 }
    )
  }
}

export async function handleExternalPostRequest(
  request: NextRequest,
  endpoint: string
) {
  const token = getBearerTokenFromRequest(request)

  if (!token) {
    return NextResponse.json(
      { error: "No autorizado: falta el token" },
      { status: 401 }
    )
  }

  try {
    const body = await request.formData()

    const response = await fetch(`${EXTERNAL_API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: body,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      return NextResponse.json(error, { status: response.status })
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: "No se pudo conectar con el servidor externo" },
      { status: 500 }
    )
  }
}

export async function handleExternalPutRequest(
  request: NextRequest,
  endpoint: string
) {
  const token = getBearerTokenFromRequest(request)

  if (!token) {
    return NextResponse.json(
      { error: "No autorizado: falta el token" },
      { status: 401 }
    )
  }

  try {
    const body = await request.formData()

    const response = await fetch(`${EXTERNAL_API_BASE_URL}${endpoint}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: body,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      return NextResponse.json(error, { status: response.status })
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: "No se pudo conectar con el servidor externo" },
      { status: 500 }
    )
  }
}

export async function handleExternalDeleteRequest(
  request: NextRequest,
  endpoint: string
) {
  const token = getBearerTokenFromRequest(request)

  if (!token) {
    return NextResponse.json(
      { error: "No autorizado: falta el token" },
      { status: 401 }
    )
  }

  try {
    const response = await fetch(`${EXTERNAL_API_BASE_URL}${endpoint}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      return NextResponse.json(error, { status: response.status })
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: "No se pudo conectar con el servidor externo" },
      { status: 500 }
    )
  }
}
