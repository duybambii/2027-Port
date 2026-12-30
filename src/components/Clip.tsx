"use client";

/*
  A short silent video. It plays only while it is on screen, so several on one page stay light.
  Visitors can pause it, and it waits for a click if they prefer reduced motion.
*/
import { useEffect, useRef, useState } from "react";
import type { Media } from "@/content/projects";

export default function Clip({ media }: { media: Media }) {
  const video = useRef<HTMLVideoElement>(null);
  const wanted = useRef(true); // does the visitor want it playing?
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    wanted.current = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && wanted.current) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.35 }
    );
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);

  const toggle = () => {
    const el = video.current;
    if (!el) return;
    wanted.current = el.paused;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };

  return (
    <div className="relative">
      <video
        ref={video}
        src={media.src}
        poster={media.src.replace(".mp4", ".webp")}
        width={media.width}
        height={media.height}
        aria-label={media.alt}
        className="media"
        preload="none"
        muted
        loop
        playsInline
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        onClick={toggle}
        className="absolute right-3 bottom-3 min-h-11 rounded-full bg-ink px-5 font-medium text-white"
      >
        {playing ? "Pause" : "Play"}
      </button>
    </div>
  );
}
