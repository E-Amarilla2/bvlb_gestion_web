export const urlConfig = {
  externalUrl: "https://www.bomberosdelaboca.org.ar/",
  intranetUrl: process.env.NEXT_PUBLIC_INTRANET_URL ?? "http://localhost:3210",
  homeUrl: "/",
} as const

/* 
Listado de variables de entorno
INTRANET_URL
*/
