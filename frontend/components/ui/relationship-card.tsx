"use client";

import { motion } from "framer-motion";
import { User, MapPin, Scroll, ImageIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

interface RelationshipCardProps {
  id: string;
  name: string;
  description?: string;
  type: "npc" | "local" | "pista";
  imageUrl?: string;
  onClick?: () => void;
  extra?: string;
}

const typeIcons = {
  npc: User,
  local: MapPin,
  pista: Scroll,
};

const typeColors = {
  npc: "border-pink-500/30 hover:border-pink-500/50",
  local: "border-green-500/30 hover:border-green-500/50",
  pista: "border-blue-500/30 hover:border-blue-500/50",
};

export default function RelationshipCard({
  id,
  name,
  description,
  type,
  imageUrl,
  onClick,
  extra,
}: RelationshipCardProps) {
  const [imageError, setImageError] = useState(false);
  const Icon = typeIcons?.[type] ?? Scroll;

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`flex items-center gap-3 p-3 bg-dark-100/50 rounded-xl border cursor-pointer transition-colors ${
        typeColors?.[type] ?? typeColors.pista
      }`}
    >
      {imageUrl && !imageError ? (
        <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
          <Image
            src={imageUrl}
            alt={name ?? ''}
            fill
            className="object-cover"
            onError={() => setImageError(true)}
          />
        </div>
      ) : (
        <div className="w-10 h-10 rounded-lg bg-dark-200 flex items-center justify-center flex-shrink-0">
          <Icon className="w-5 h-5 text-gray-400" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-white truncate">{name}</h4>
        {description && (
          <p className="text-xs text-gray-400 truncate">{description}</p>
        )}
        {extra && (
          <p className="text-xs text-accent-light italic mt-0.5">{extra}</p>
        )}
      </div>
    </motion.div>
  );
}
