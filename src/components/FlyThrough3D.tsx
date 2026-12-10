import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

interface FlyThroughSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * 3D Z-axis fly-through entrance: content glides forward cleanly from depth.
 */
export function FlyThroughSection({
  children,
  className = '',
  delay = 0,
}: FlyThroughSectionProps) {
  return (
    <div style={{ perspective: '1200px' }} className={className}>
      <motion.div
        initial={{ opacity: 0, z: -85, y: 14, rotateX: 3 }}
        whileInView={{ opacity: 1, z: 0, y: 0, rotateX: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{
          duration: 0.5,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-linked 3D depth glide for hero showcase viewports.
 */
export function FlyThroughHeroStage({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const z = useTransform(scrollYProgress, [0, 0.3, 0.85, 1], [-40, 0, 0, 35]);
  const rotateX = useTransform(scrollYProgress, [0, 0.3, 0.85, 1], [3, 0, 0, -2]);
  const y = useTransform(scrollYProgress, [0, 0.3, 0.85, 1], [12, 0, 0, -10]);

  return (
    <div ref={ref} style={{ perspective: '1400px' }} className={className}>
      <motion.div style={{ z, rotateX, y, transformStyle: 'preserve-3d' }}>
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Top scroll indicator ribbon synchronized with page scroll.
 */
export function ScrollDepthBar() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: scrollYProgress, transformOrigin: '0% 50%' }}
      className="fixed top-0 right-0 left-0 z-50 h-0.5 bg-gradient-to-r from-[#165BFF] via-[#7C6BF2] to-[#E879F9]"
    />
  );
}
