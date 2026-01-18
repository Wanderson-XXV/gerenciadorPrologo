"use client";

import { motion } from "framer-motion";
import { useState, ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
  hasImage?: boolean;
}

export default function GlassCard({
  children,
  className = "",
  onClick,
  hoverable = true,
  hasImage = false,
}: GlassCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      className={`relative ${onClick ? "cursor-pointer" : ""}`}
      style={{ perspective: "1000px" }}
    >
      <motion.div
        animate={
          hoverable
            ? {
                rotateX: isHovered ? 2 : 0,
                rotateY: isHovered ? -2 : 0,
                scale: isHovered ? 1.02 : 1,
              }
            : {}
        }
        transition={{ duration: 0.3 }}
        className={`glass-card rounded-2xl overflow-hidden hover-glow transition-all duration-500 h-full flex flex-col ${className}`}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
