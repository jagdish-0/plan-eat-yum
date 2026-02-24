"use client";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
} from "framer-motion";
import React from "react";

export default function AnimatedBackground({
  coverHeader = true,
  coverHeightClass = "h-80 md:h-[60vh]",
}) {
  const { scrollY } = useScroll();
  const mouseX = useMotionValue(-1000);
  const mouseY = useMotionValue(-1000);
  const mx = useSpring(mouseX, { stiffness: 120, damping: 20, mass: 0.4 });
  const my = useSpring(mouseY, { stiffness: 120, damping: 20, mass: 0.4 });

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    // Initialize to center so glow is visible before first move
    mouseX.set(window.innerWidth / 2);
    mouseY.set(window.innerHeight / 2);
    const handleMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, [mouseX, mouseY]);

  // Parallax transforms for different layers (vertical + horizontal + rotation)
  const ySlow = useTransform(scrollY, [0, 1200], [0, 160]);
  const yMed = useTransform(scrollY, [0, 1200], [0, 280]);
  const yFast = useTransform(scrollY, [0, 1200], [0, 420]);
  const xSlow = useTransform(scrollY, [0, 1200], [0, -60]);
  const xMed = useTransform(scrollY, [0, 1200], [0, 80]);
  const xFast = useTransform(scrollY, [0, 1200], [0, -120]);
  const rotSlow = useTransform(scrollY, [0, 1200], [0, 6]);
  const rotMed = useTransform(scrollY, [0, 1200], [0, -10]);

  return (
    <>
      <div
        className="fixed inset-0 -z-20 overflow-hidden pointer-events-none"
        onMouseMove={(e) => {
          // Fallback for environments where window listener might not trigger
          mx.set(e.clientX);
          my.set(e.clientY);
        }}
      >
        {/* Soft base gradient (visible behind content, not header) */}
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-50 via-rose-50 to-amber-50" />

        {/* Radial accents to avoid empty feel */}
        <div className="absolute left-1/4 top-[35vh] w-[60rem] h-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-3xl bg-[radial-gradient(circle_at_center,theme(colors.pink.300),transparent_60%)]" />
        <div className="absolute right-0 top-[80vh] w-[50rem] h-[50rem] translate-x-1/3 -translate-y-1/3 rounded-full opacity-25 blur-3xl bg-[radial-gradient(circle_at_center,theme(colors.indigo.300),transparent_60%)]" />

        {/* Floating gradient blobs with parallax */}
        <motion.div
          style={{ y: ySlow, x: xSlow, rotate: rotSlow }}
          className="absolute -top-24 -left-24 w-[38rem] h-[38rem] rounded-full blur-3xl opacity-60"
        >
          <div className="w-full h-full rounded-full bg-gradient-to-br from-purple-400 via-fuchsia-400 to-pink-400" />
        </motion.div>

        <motion.div
          style={{ y: yMed, x: xMed, rotate: rotMed }}
          className="absolute top-40 -right-40 w-[42rem] h-[42rem] rounded-full blur-3xl opacity-50"
        >
          <div className="w-full h-full rounded-full bg-gradient-to-br from-sky-400 via-cyan-400 to-teal-400" />
        </motion.div>

        <motion.div
          style={{ y: yFast, x: xFast }}
          className="absolute bottom-[-12rem] left-1/3 w-[36rem] h-[36rem] rounded-full blur-3xl opacity-45"
        >
          <div className="w-full h-full rounded-full bg-gradient-to-br from-amber-300 via-orange-400 to-rose-400" />
        </motion.div>

        {/* Subtle animated dots grid */}
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          className="absolute inset-0 w-[160%] h-[160%] -top-1/3 -left-1/4 text-indigo-200"
          initial={{ opacity: 0.35 }}
          animate={{ rotate: 360 }}
          transition={{ duration: 240, repeat: Infinity, ease: "linear" }}
        >
          <defs>
            <pattern
              id="dots"
              x="0"
              y="0"
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="1" cy="1" r="1" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dots)" />
        </motion.svg>

        {/* Small floating pills for extra motion */}
        <motion.div
          style={{ y: yMed, x: xMed }}
          className="absolute left-20 top-1/3 w-32 h-32 rotate-12 opacity-60"
          animate={{ rotate: [0, 6, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="w-full h-full rounded-2xl bg-gradient-to-br from-violet-400 to-indigo-300 blur-xl" />
        </motion.div>

        <motion.div
          style={{ y: ySlow, x: xSlow }}
          className="absolute right-24 top-1/2 w-24 h-24 -rotate-12 opacity-60"
          animate={{ rotate: [0, -8, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="w-full h-full rounded-2xl bg-gradient-to-br from-emerald-300 to-teal-300 blur-xl" />
        </motion.div>

        {/* Cursor-follow glow */}
        <motion.div
          style={{ x: mx, y: my }}
          className="fixed top-0 left-0 w-80 h-80 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        >
          <div className="w-full h-full rounded-full blur-3xl opacity-40 bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.22),rgba(236,72,153,0.18)_45%,rgba(236,72,153,0)_70%)]" />
        </motion.div>
      </div>
      {coverHeader && (
        <div
          className="fixed top-0 left-0 right-0 pointer-events-none"
          style={{ zIndex: -5 }}
        >
          <div className={`${coverHeightClass} bg-white`} />
        </div>
      )}
    </>
  );
}
