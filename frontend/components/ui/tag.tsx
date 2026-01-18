"use client";

import { motion } from "framer-motion";

interface TagProps {
  children: React.ReactNode;
  variant?: "default" | "tipo_acao" | "threshold" | "status" | "badge";
  color?: string;
  onClick?: () => void;
  removable?: boolean;
  onRemove?: () => void;
}

const variantStyles: Record<string, string> = {
  default: "bg-accent/10 text-accent-light border-accent/20",
  tipo_acao: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  threshold: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  status: "bg-green-500/10 text-green-400 border-green-500/20",
  badge: "bg-purple-500/10 text-purple-400 border-purple-500/20",
};

const statusColors: Record<string, string> = {
  vivo: "bg-green-500/10 text-green-400 border-green-500/20",
  morto: "bg-red-500/10 text-red-400 border-red-500/20",
  desconhecido: "bg-gray-500/10 text-gray-400 border-gray-500/20",
};

const tipoAcaoColors: Record<string, string> = {
  interacao_social: "bg-pink-500/10 text-pink-400 border-pink-500/20",
  exploracao: "bg-green-500/10 text-green-400 border-green-500/20",
  arcanismo: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  investigacao: "bg-blue-500/10 text-blue-400 border-blue-500/20",
};

const thresholdColors: Record<string, string> = {
  simples: "bg-green-500/10 text-green-400 border-green-500/20",
  media: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  expertise: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  critica: "bg-red-500/10 text-red-400 border-red-500/20",
};

export function getStatusStyle(status: string): string {
  return statusColors?.[status?.toLowerCase?.()] ?? variantStyles.default;
}

export function getTipoAcaoStyle(tipo: string): string {
  return tipoAcaoColors?.[tipo?.toLowerCase?.()] ?? variantStyles.tipo_acao;
}

export function getThresholdStyle(threshold: string): string {
  return thresholdColors?.[threshold?.toLowerCase?.()] ?? variantStyles.threshold;
}

export default function Tag({
  children,
  variant = "default",
  color,
  onClick,
  removable = false,
  onRemove,
}: TagProps) {
  const baseStyle = color ? `bg-[${color}]/10 text-[${color}] border-[${color}]/20` : variantStyles?.[variant] ?? variantStyles.default;

  return (
    <motion.span
      whileHover={onClick ? { scale: 1.05 } : {}}
      whileTap={onClick ? { scale: 0.95 } : {}}
      onClick={onClick}
      className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-space rounded-full border transition-colors ${
        onClick ? "cursor-pointer hover:brightness-110" : ""
      } ${baseStyle}`}
    >
      {children}
      {removable && onRemove && (
        <button
          onClick={(e) => {
            e?.stopPropagation?.();
            onRemove?.();
          }}
          className="ml-1 hover:text-white"
        >
          ×
        </button>
      )}
    </motion.span>
  );
}
