"use client";

import { useEffect, useRef, useState, type VideoHTMLAttributes } from "react";

type Props = Omit<VideoHTMLAttributes<HTMLVideoElement>, "src" | "autoPlay" | "preload"> & {
  src: string;
  /** Wait until the video is near the screen (below-the-fold videos). Otherwise it waits for page load. */
  whenVisible?: boolean;
};

/**
 * A muted, looping video that shows only its poster at first and downloads the video later,
 * so it never competes with the page's own files.
 * Visitors with "reduce motion" or data saver turned on get the poster only;
 * if the video has controls they can still press play.
 */
export default function LazyVideo({ src, whenVisible = false, controls, ...rest }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"waiting" | "play" | "manual">("waiting");

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (controls) setState("manual");
      return;
    }

    if (whenVisible) {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          setState("play");
        }
      }, { rootMargin: "200px" });
      observer.observe(video);
      return () => observer.disconnect();
    }

    // Start once the page and its images have finished loading
    const start = () => setState("play");
    if (document.readyState === "complete") {
      const id = window.setTimeout(start, 0);
      return () => window.clearTimeout(id);
    }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, [whenVisible, controls]);

  useEffect(() => {
    const video = ref.current;
    if (state !== "play" || !video) return;
    video.muted = true; // browsers only autoplay muted video
    video.play().catch(() => {
      /* Autoplay blocked (e.g. low-power mode): the poster stays and controls still work */
    });
  }, [state]);

  return (
    <video
      ref={ref}
      src={state === "waiting" ? undefined : src}
      preload="none"
      controls={controls}
      muted
      loop
      playsInline
      {...rest}
    />
  );
}
