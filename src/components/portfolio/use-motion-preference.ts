"use client";

import { useLayoutEffect, useState } from "react";

const motionKey = "portfolio-motion";

function readMotion() {
  // Only an explicit choice on this site turns motion off.
  try {
    return localStorage.getItem(motionKey) !== "quiet";
  } catch {
    return true;
  }
}

export function useMotionPreference() {
  const [motion, setMotion] = useState<boolean | null>(null);

  useLayoutEffect(() => {
    const refresh = () => setMotion(readMotion());
    refresh();
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  function toggle() {
    const next = !motion;
    setMotion(next);
    try {
      localStorage.setItem(motionKey, next ? "full" : "quiet");
    } catch {
      // The switch still works for this visit if storage is unavailable.
    }
  }

  return { motion, toggle };
}
