import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion, type PanInfo } from 'framer-motion';
import { Check, Plus, Trash2 } from 'lucide-react';
import { formatINR } from '../../lib/format';

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function PageTransition({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.2, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerList({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : 'hidden'}
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: reduced ? 0 : 0.035,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      variants={{
        hidden: reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: reduced ? 0 : 0.18, ease: EASE_OUT },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function CountUpINR({
  paise,
  showPlus = false,
  className = '',
}: {
  paise: number;
  showPlus?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [displayPaise, setDisplayPaise] = useState<number>(reduced ? paise : 0);
  const prevRef = useRef<number>(reduced ? paise : 0);

  useEffect(() => {
    if (reduced) {
      prevRef.current = paise;
      return;
    }

    const from = prevRef.current;
    const to = paise;
    if (from === to) {
      return;
    }

    const durationMs = 240;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (to - from) * eased);
      setDisplayPaise(current);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        prevRef.current = to;
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [paise, reduced]);

  const shownPaise = reduced ? paise : displayPaise;

  return (
    <span className={`tabular-nums ${className}`}>
      {formatINR(shownPaise, { showPlus })}
    </span>
  );
}

export function SkeletonBlock({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-base skeleton-shimmer rounded-[var(--radius-control)] ${className}`}
    />
  );
}

export function FloatingAddButton({ onClick }: { onClick: () => void }) {
  const reduced = useReducedMotion();
  return (
    <motion.button
      type="button"
      aria-label="Add expense"
      onClick={onClick}
      initial={reduced ? false : { opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      whileTap={reduced ? undefined : { scale: 0.94 }}
      transition={{ duration: reduced ? 0 : 0.22, ease: EASE_OUT }}
      className="theme-focus fixed bottom-[76px] right-4 z-30 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent-bg)] text-[var(--accent-fg)] shadow-lg lg:hidden"
    >
      <Plus className="h-6 w-6 stroke-[2.5]" aria-hidden="true" />
    </motion.button>
  );
}

const CONFETTI_PARTICLES = [
  { x: -64, y: -44, rot: -25, color: '#4ADE80' },
  { x: -42, y: -62, rot: 35, color: '#7DD3FC' },
  { x: -18, y: -68, rot: -15, color: '#FFB86B' },
  { x: 18, y: -70, rot: 22, color: '#C4B5FD' },
  { x: 46, y: -58, rot: -38, color: '#4ADE80' },
  { x: 68, y: -38, rot: 45, color: '#FF8A8A' },
  { x: -72, y: 12, rot: -40, color: '#C4B5FD' },
  { x: 72, y: 16, rot: 30, color: '#7DD3FC' },
  { x: -46, y: 48, rot: 18, color: '#FFB86B' },
  { x: 46, y: 50, rot: -22, color: '#4ADE80' },
];

export function SettleCelebration({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  const reduced = useReducedMotion();

  return (
    <div
      role="status"
      aria-live="polite"
      className="relative overflow-hidden rounded-[var(--radius-hero)] border border-[var(--border-strong)] bg-[var(--positive-soft-bg)] p-5 text-center"
    >
      <div className="relative mx-auto flex h-14 w-14 items-center justify-center">
        {!reduced &&
          CONFETTI_PARTICLES.map((particle, index) => (
            <motion.span
              key={index}
              aria-hidden="true"
              initial={{ opacity: 0.95, x: 0, y: 0, scale: 0.4, rotate: 0 }}
              animate={{
                opacity: [0.95, 1, 0],
                x: particle.x,
                y: particle.y,
                scale: [0.4, 1, 0.7],
                rotate: particle.rot,
              }}
              transition={{ duration: 0.65, ease: EASE_OUT }}
              style={{ backgroundColor: particle.color }}
              className="pointer-events-none absolute h-2 w-2 rounded-full"
            />
          ))}

        <motion.div
          initial={reduced ? false : { scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: reduced ? 0 : 0.24, ease: EASE_OUT }}
          className="relative z-10 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent-bg)] text-[var(--accent-fg)]"
        >
          <Check className="h-7 w-7 stroke-[2.75]" aria-hidden="true" />
        </motion.div>
      </div>

      <h2 className="mt-3 font-display text-lg font-bold text-[var(--positive-soft-fg)]">
        {title}
      </h2>
      <p className="mt-1 text-xs font-medium text-[var(--positive-soft-fg)]">
        {subtitle}
      </p>
    </div>
  );
}

export function SwipeToDeleteRow({
  label,
  onDelete,
  children,
}: {
  label: string;
  onDelete: () => void;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();

  function handleDragEnd(_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (info.offset.x < -88) {
      onDelete();
    }
  }

  return (
    <div className="relative overflow-hidden rounded-[var(--radius-card)]">
      {/* Revealed swipe background */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 flex w-28 items-center justify-end bg-[var(--negative-soft-bg)] px-5 text-[var(--negative-soft-fg)]"
      >
        <div className="flex items-center gap-1 text-xs font-bold">
          <Trash2 className="h-4 w-4" />
          <span>Delete</span>
        </div>
      </div>

      <motion.div
        drag={reduced ? false : 'x'}
        dragDirectionLock
        dragConstraints={{ left: -104, right: 0 }}
        dragElastic={0.12}
        dragSnapToOrigin
        onDragEnd={handleDragEnd}
        aria-label={label}
        className="relative z-10"
      >
        {children}
      </motion.div>
    </div>
  );
}
