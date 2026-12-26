"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function OngletMonde({ href, large, children }: { href: string; large?: boolean; children: ReactNode }) {
  const ici = usePathname();
  return (
    <Link prefetch={false} href={href} className={large ? "vx-large" : undefined} aria-current={ici === href ? "page" : ici.startsWith(`${href}/`) ? "true" : undefined}>
      {children}
    </Link>
  );
}
