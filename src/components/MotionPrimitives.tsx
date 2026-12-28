import { useRef, type ReactNode } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from 'framer-motion';

export const VIP_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-[#E11D2E] via-[#F5B700] to-[#E11D2E] pointer-events-none"
      style={{ scaleX }}
    />
  );
}

type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'scale' | 'none';

interface RevealProps {
  children: ReactNode;
  direction?: RevealDirection;
  delay?: number;
  duration?: number;
  distance?: number;
  className?: string;
}

export function Reveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.65,
  distance = 28,
  className,
}: RevealProps) {
  const initialOffset = (() => {
    switch (direction) {
      case 'up':
        return { y: distance, x: 0, scale: 1 };
      case 'down':
        return { y: -distance, x: 0, scale: 1 };
      case 'left':
        return { x: distance, y: 0, scale: 1 };
      case 'right':
        return { x: -distance, y: 0, scale: 1 };
      case 'scale':
        return { x: 0, y: 14, scale: 0.96 };
      case 'none':
      default:
        return { x: 0, y: 0, scale: 1 };
    }
  })();

  return (
    <motion.div
      initial={{ opacity: 0, ...initialOffset }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration, delay, ease: VIP_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const staggerContainerVariants: Variants = {
  hidden: {},
  visible: (stagger: number = 0.08) => ({
    transition: {
      staggerChildren: stagger,
      delayChildren: 0.04,
    },
  }),
};

const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.55,
      ease: VIP_EASE,
    },
  },
};

interface StaggerGridProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
}

export function StaggerGrid({
  children,
  className,
  stagger = 0.08,
}: StaggerGridProps) {
  return (
    <motion.div
      variants={staggerContainerVariants}
      custom={stagger}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 'some' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div variants={staggerItemVariants} className={className}>
      {children}
    </motion.div>
  );
}

interface ParallaxFrameProps {
  children: ReactNode;
  className?: string;
  offset?: number;
}

export function ParallaxFrame({
  children,
  className,
  offset = 24,
}: ParallaxFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="w-full h-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

interface BrandTickerProps {
  items: string[];
}

export function BrandTicker({ items }: BrandTickerProps) {
  return (
    <div
      className="relative overflow-hidden border-y border-white/[0.08] bg-[#0B0B0F] py-3.5 select-none"
      aria-label="VIP GYM highlights"
    >
      <div className="pointer-events-none absolute inset-y-0 start-0 w-16 sm:w-28 bg-gradient-to-r from-[#0B0B0F] to-transparent z-10 rtl:bg-gradient-to-l" />
      <div className="pointer-events-none absolute inset-y-0 end-0 w-16 sm:w-28 bg-gradient-to-l from-[#0B0B0F] to-transparent z-10 rtl:bg-gradient-to-r" />
      <div className="vip-marquee-track flex w-max items-center gap-8 sm:gap-12" dir="ltr">
        {[...items, ...items].map((item, idx) => (
          <div
            key={`${item}-${idx}`}
            className="flex items-center gap-8 sm:gap-12 shrink-0"
          >
            <span className="font-display text-sm sm:text-base font-bold tracking-wide text-[#D8D8DE]/90 whitespace-nowrap">
              {item}
            </span>
            <span
              className="w-1.5 h-1.5 rounded-full bg-[#E11D2E] shrink-0"
              aria-hidden="true"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
