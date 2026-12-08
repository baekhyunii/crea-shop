"use client";

import { useState } from "react";
import Image from "next/image";

interface BrandMarkProps {
  className?: string;
  priority?: boolean;
}

export function BrandMark({ className = "", priority = false }: BrandMarkProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className={`font-extrabold leading-none tracking-tight text-foreground text-2xl ${className}`}>
        CREA<span className="text-accent">SHOP</span>
      </span>
    );
  }

  return (
    <Image
      src="/logo-mark.png"
      alt="CREA SHOP"
      width={310}
      height={226}
      quality={90}
      priority={priority}
      onError={() => setFailed(true)}
      className={`shrink-0 w-auto object-contain ${className}`}
    />
  );
}
