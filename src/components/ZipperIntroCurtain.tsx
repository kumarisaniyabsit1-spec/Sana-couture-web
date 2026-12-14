import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface ZipperIntroCurtainProps {
  visible: boolean;
  onComplete: () => void;
}

export default function ZipperIntroCurtain({
  visible,
  onComplete,
}: ZipperIntroCurtainProps) {
  const [progress, setProgress] = useState(0);
  const [unzipping, setUnzipping] = useState(false);
  const draggingRef = useRef(false);
  const startYRef = useRef(0);

  useEffect(() => {
    if (!visible) {
      setProgress(0);
      setUnzipping(false);
    }
  }, [visible]);

  const triggerUnzip = () => {
    if (unzipping) return;
    setUnzipping(true);
    let current = progress;
    const step = () => {
      current = Math.min(100, current + 4.5);
      setProgress(Math.round(current));
      if (current < 100) {
        window.requestAnimationFrame(step);
      } else {
        window.setTimeout(onComplete, 420);
      }
    };
    window.requestAnimationFrame(step);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    draggingRef.current = true;
    startYRef.current = e.clientY;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current || unzipping) return;
    const delta = Math.max(0, e.clientY - startYRef.current);
    const pct = Math.min(100, Math.round((delta / (window.innerHeight * 0.45)) * 100));
    setProgress(pct);
    if (pct >= 32) {
      draggingRef.current = false;
      triggerUnzip();
    }
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (progress < 32 && !unzipping) {
      triggerUnzip();
    }
  };

  // V-split geometry angle based on unzip progress
  const splitRatio = progress / 100;
  const topOpenPct = splitRatio * 55;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Sana Couture Atelier Entrance"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 overflow-hidden select-none"
        >
          {/* Left Burgundy Curtain Panel */}
          <div
            style={{
              clipPath: `polygon(0 0, ${50 - topOpenPct}% 0, 50% ${splitRatio * 100}%, 50% 100%, 0 100%)`,
              transition: unzipping ? 'none' : 'clip-path 120ms ease-out',
            }}
            className="absolute inset-0 bg-[#6B233F]"
          />

          {/* Right Burgundy Curtain Panel */}
          <div
            style={{
              clipPath: `polygon(${50 + topOpenPct}% 0, 100% 0, 100% 100%, 50% 100%, 50% ${splitRatio * 100}%)`,
              transition: unzipping ? 'none' : 'clip-path 120ms ease-out',
            }}
            className="absolute inset-0 bg-[#5E1E37]"
          />

          {/* Left Editorial Brand Mark */}
          <motion.div
            animate={{ opacity: 1 - splitRatio * 0.85, x: -splitRatio * 40 }}
            className="pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 sm:left-14"
          >
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#E9DFF2]/75 uppercase">
              Maison Lahore
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-semibold tracking-wide text-[#FAF7F4] sm:text-6xl">
              Sana Couture
            </h2>
            <p className="mt-2 text-xs text-[#E9DFF2]/80">
              Bridal · Party Wear · Formal · Casual
            </p>
          </motion.div>

          {/* Center Metallic Gold Zipper Track & Pull Tab */}
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 flex flex-col items-center">
            {/* Remaining zipped teeth below pull */}
            <div
              style={{
                top: `${splitRatio * 100}%`,
              }}
              className="absolute bottom-0 w-4 -translate-x-1/2 left-1/2 flex flex-col items-center overflow-hidden opacity-90"
            >
              <svg
                width="18"
                height="100%"
                aria-hidden="true"
                className="h-full w-4 text-[#B89B6A]"
              >
                <defs>
                  <pattern
                    id="zipper-teeth"
                    width="18"
                    height="12"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect x="2" y="1" width="6" height="4" rx="1" fill="#D4B886" />
                    <rect x="10" y="6" width="6" height="4" rx="1" fill="#B89B6A" />
                  </pattern>
                </defs>
                <rect width="18" height="100%" fill="url(#zipper-teeth)" />
              </svg>
            </div>

            {/* Interactive Zipper Pull Slider */}
            <button
              type="button"
              onClick={triggerUnzip}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              aria-label="Unzip to enter Sana Couture"
              style={{
                top: `calc(${Math.min(86, splitRatio * 90)}% + 28px)`,
              }}
              className="group relative z-20 flex flex-col items-center cursor-grab active:cursor-grabbing focus-visible:outline-none"
            >
              <div className="flex h-16 w-10 flex-col items-center justify-center rounded-sm border border-[#E6CFA5] bg-gradient-to-b from-[#DFC597] to-[#A6844E] shadow-xl transition-transform group-hover:scale-105">
                <div className="h-2.5 w-4 rounded-full bg-[#6B233F]" />
                <ChevronDown className="mt-1.5 h-4 w-4 text-[#29232B]" aria-hidden="true" />
              </div>
              {!unzipping && progress === 0 && (
                <span className="mt-3 rounded-sm bg-[#FAF7F4] px-3.5 py-1 text-[11px] font-semibold tracking-wider text-[#6B233F] uppercase shadow-md whitespace-nowrap">
                  Enter Atelier
                </span>
              )}
            </button>
          </div>

          {/* Skip Intro Action */}
          <button
            type="button"
            onClick={onComplete}
            className="absolute right-5 top-5 z-30 rounded-sm border border-[#FAF7F4]/30 px-3.5 py-1.5 text-xs font-medium text-[#FAF7F4] transition-colors hover:bg-[#FAF7F4] hover:text-[#6B233F] cursor-pointer"
          >
            Skip Intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
