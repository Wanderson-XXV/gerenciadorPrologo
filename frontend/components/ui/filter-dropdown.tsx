"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check } from "lucide-react";

interface Option {
  value: string;
  label: string;
}

interface FilterDropdownProps {
  label: string;
  options: Option[];
  selected: string[];
  onChange: (selected: string[]) => void;
  multiple?: boolean;
  placeholder?: string;
}

export default function FilterDropdown({
  label,
  options,
  selected,
  onChange,
  multiple = true,
  placeholder = "Selecionar...",
}: FilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef?.current && !dropdownRef?.current?.contains?.(event?.target as Node)) {
        setIsOpen(false);
      }
    };
    document?.addEventListener?.("mousedown", handleClickOutside);
    return () => document?.removeEventListener?.("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (value: string) => {
    if (multiple) {
      if (selected?.includes?.(value)) {
        onChange?.(selected?.filter?.((v) => v !== value) ?? []);
      } else {
        onChange?.([...(selected ?? []), value]);
      }
    } else {
      onChange?.([value]);
      setIsOpen(false);
    }
  };

  const displayValue = () => {
    if (!selected?.length) return placeholder;
    if (selected?.length === 1) {
      return options?.find?.((o) => o?.value === selected?.[0])?.label ?? selected?.[0];
    }
    return `${selected?.length} selecionados`;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="block text-xs font-medium text-gray-400 mb-1.5">{label}</label>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-dark-100 border border-gray-700 rounded-lg text-sm text-white hover:border-gray-600 transition-colors"
      >
        <span className={selected?.length ? "text-white" : "text-gray-500"}>
          {displayValue()}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 w-full mt-2 bg-dark-100 border border-gray-700 rounded-lg shadow-xl overflow-hidden"
          >
            <div className="max-h-60 overflow-y-auto">
              {options?.map?.((option) => (
                <button
                  key={option?.value}
                  onClick={() => handleSelect(option?.value ?? '')}
                  className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-left hover:bg-accent/10 transition-colors"
                >
                  <span className="text-gray-300">{option?.label}</span>
                  {selected?.includes?.(option?.value ?? '') && (
                    <Check className="w-4 h-4 text-accent" />
                  )}
                </button>
              )) ?? null}
            </div>
            {multiple && selected?.length > 0 && (
              <div className="border-t border-gray-700 p-2">
                <button
                  onClick={() => onChange?.([])}
                  className="w-full px-3 py-1.5 text-xs text-gray-400 hover:text-white transition-colors"
                >
                  Limpar seleção
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
