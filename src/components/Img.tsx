import type { ImgHTMLAttributes } from "react";
import manifest from "../generated/image-manifest.json";

type Entry = { width: number; height: number; src: string; srcSet: string };
const images = manifest as Record<string, Entry>;

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> & {
  src: string;
  /** How wide the image shows on screen, so the browser picks the smallest copy that is sharp enough. */
  sizes?: string;
  /** Above-the-fold images: load right away and ahead of other images. */
  priority?: boolean;
};

/**
 * A plain <img> that serves the resized WebP copies made by scripts/optimize-images.mjs.
 * Lazy-loads by default and sets width/height so the page doesn't jump while images load.
 * Images not in the manifest (e.g. an external URL) render unchanged.
 */
export default function Img({ src, sizes = "100vw", priority = false, loading, alt = "", ...rest }: Props) {
  const entry = images[src];
  return (
    <img
      alt={alt}
      decoding="async"
      loading={loading ?? (priority ? "eager" : "lazy")}
      fetchPriority={priority ? "high" : undefined}
      {...(entry
        ? { src: entry.src, srcSet: entry.srcSet, sizes, width: entry.width, height: entry.height }
        : { src })}
      {...rest}
    />
  );
}
