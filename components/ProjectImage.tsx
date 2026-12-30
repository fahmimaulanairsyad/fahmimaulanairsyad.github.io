"use client";

import { useEffect, useRef, useState } from "react";

export interface ProjectImageProps {
  src: string;
  alt: string;
  aspectClass?: string;
  radiusClass?: string;
  imgClassName?: string;
  priority?: boolean;
  hoverZoom?: boolean;
}

export default function ProjectImage({
  src,
  alt,
  aspectClass = "aspect-[16/10]",
  radiusClass = "rounded-xl",
  imgClassName = "object-cover object-top",
  priority = false,
  hoverZoom = false,
}: ProjectImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete) {
      setStatus(img.naturalWidth > 0 ? "loaded" : "error");
    } else {
      setStatus("loading");
    }
  }, [src]);

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#13121A] border border-[rgba(244,243,247,0.12)] ${aspectClass} ${radiusClass}`}
    >
      {status === "loading" && (
        <div
          aria-hidden="true"
          className="absolute inset-0 skeleton-surface z-10 pointer-events-none"
        />
      )}
      {status === "error" ? (
        <div
          role="img"
          aria-label={alt}
          className="absolute inset-0 flex items-center justify-center bg-[#1B1926] px-4 text-center text-sm font-medium text-[#A9A5B8]"
        >
          Gambar gagal dimuat
        </div>
      ) : (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
          className={`w-full h-full block transition-transform duration-300 ease-out ${imgClassName} ${
            hoverZoom ? "group-hover:scale-[1.02]" : ""
          }`}
        />
      )}
    </div>
  );
}
