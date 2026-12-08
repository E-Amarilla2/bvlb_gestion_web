import Image from "next/image"

export function LogoBVLB({ extraClass }: { extraClass?: string }) {
  return (
    <Image
      alt="BVLB Logo"
      src="/logo.png"
      width={165}
      height={236}
      className={`w-auto ${extraClass || ""}`}
      loading="eager"
    />
  )
}

export function LogoBVLBx({ extraClass }: { extraClass?: string }) {
  return (
    <Image
      alt="BVLBx"
      src="/logo.png"
      width={165}
      height={236}
      className={`w-auto ${extraClass || ""}`}
    />
  )
}

export function LogoBVLBInnovate({ extraClass }: { extraClass?: string }) {
  return (
    <Image
      alt="BVLB Logo"
      src="/logo.png"
      width={165}
      height={236}
      className={`w-auto ${extraClass || ""}`}
      loading="eager"
    />
  )
}
