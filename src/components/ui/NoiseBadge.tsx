"use client";

import Image from "next/image";
import { motion } from "framer-motion";

interface NoiseBadgeProps {
  text?: string;
  className?: string;
  dark?: boolean;
}

export function NoiseBadge({
  text = "NOISE WITH INTENT • ALL BIRDS MEDIA • 2026 • ",
  className = "",
  dark = false,
}: NoiseBadgeProps) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {/* Rotating Ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 18, ease: "linear" }}
        className="w-28 h-28 sm:w-32 sm:h-32"
      >
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
          <path
            id="circlePath"
            d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
            fill="none"
          />
          <text
            className={`text-[8.1px] uppercase font-mono font-bold tracking-[0.18em] ${
              dark ? "fill-white/80" : "fill-[#080808]"
            }`}
          >
            <textPath href="#circlePath" startOffset="0%">
              {text}
            </textPath>
          </text>
        </svg>
      </motion.div>

      {/* Center Bird Symbol Badge (dark-bg version, unedited, 28px tall) */}
      <div
        className={`absolute w-12 h-12 rounded-full flex items-center justify-center transition-transform duration-300 hover:scale-110 shadow-lg bg-[#080808] ${
          dark ? "border border-[#FFAD32]/50" : ""
        }`}
      >
        <Image
          src="/brand/all-birds-media/cropped/all-birds-media-symbol-dark-bg.png"
          alt="All Birds Media"
          width={20}
          height={28}
          className="h-7 w-auto object-contain"
        />
      </div>
    </div>
  );
}
