import type { ReactNode } from 'react';
import { motion, type Variants } from 'motion/react';

export const modalStaggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.04,
    },
  },
};

export const modalStaggerItem: Variants = {
  hidden: { opacity: 0, y: 12, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.22,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

interface ModalMotionGroupProps {
  children: ReactNode;
  className?: string;
}

export function ModalMotionGroup({ children, className = '' }: ModalMotionGroupProps) {
  return (
    <motion.div
      variants={modalStaggerContainer}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ModalMotionBlockProps {
  children: ReactNode;
  className?: string;
}

export function ModalMotionBlock({ children, className = '' }: ModalMotionBlockProps) {
  return (
    <motion.div variants={modalStaggerItem} className={className}>
      {children}
    </motion.div>
  );
}
