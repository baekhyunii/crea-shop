"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

interface SmartImageProps {
  src: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

/**
 * Renders an image with next/image when possible, but falls back to a plain
 * <img> for embedded data: URLs (used when Firebase Storage is unavailable and
 * images are stored directly in Firestore).
 */
export function SmartImage({
  src,
  alt,
  fill,
  width,
  height,
  className,
  sizes,
  priority,
}: SmartImageProps) {
  if (typeof src === "string" && src.startsWith("data:")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        className={cn(fill && "absolute inset-0 h-full w-full object-contain", className)}
      />
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      width={width}
      height={height}
      className={className}
      sizes={sizes}
      priority={priority}
    />
  );
}
