"use client";

import { useState, useRef, useEffect } from "react";
import { X, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface TagInputProps {
  label: string;
  tags: string[];
  onChange: (tags: string[]) => void;
  suggestions?: string[];
  placeholder?: string;
}

export default function TagInput({
  label,
  tags,
  onChange,
  suggestions = [],
  placeholder = "Adicionar tag...",
}: TagInputProps) {
  const [inputValue, setInputValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const safeTags = tags ?? [];
  const safeSuggestions = suggestions ?? [];

  const filteredSuggestions = safeSuggestions?.filter?.(
    (s) =>
      s?.toLowerCase?.()?.includes?.(inputValue?.toLowerCase?.() ?? '') &&
      !safeTags?.includes?.(s)
  ) ?? [];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef?.current && !containerRef?.current?.contains?.(event?.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document?.addEventListener?.("mousedown", handleClickOutside);
    return () => document?.removeEventListener?.("mousedown", handleClickOutside);
  }, []);

  const addTag = (tag: string) => {
    const trimmedTag = tag?.trim?.() ?? '';
    if (trimmedTag && !safeTags?.includes?.(trimmedTag)) {
      onChange?.([...safeTags, trimmedTag]);
    }
    setInputValue("");
    setShowSuggestions(false);
    inputRef?.current?.focus?.();
  };

  const removeTag = (tagToRemove: string) => {
    onChange?.(safeTags?.filter?.((t) => t !== tagToRemove) ?? []);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e?.key === "Enter") {
      e?.preventDefault?.();
      if (inputValue?.trim?.()) {
        addTag(inputValue);
      }
    } else if (e?.key === "Backspace" && !inputValue && safeTags?.length > 0) {
      removeTag(safeTags?.[safeTags?.length - 1] ?? '');
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-sm font-medium text-gray-300 mb-2">
        {label}
      </label>
      <div className="flex flex-wrap gap-2 p-3 bg-dark-100 border border-gray-700 rounded-lg min-h-[50px] focus-within:ring-2 focus-within:ring-accent focus-within:border-transparent">
        {safeTags?.map?.((tag) => (
          <motion.span
            key={tag}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="inline-flex items-center gap-1 px-2 py-1 bg-accent/20 text-accent-light text-xs rounded-full"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="hover:text-white"
            >
              <X className="w-3 h-3" />
            </button>
          </motion.span>
        )) ?? null}
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e?.target?.value ?? '');
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={handleKeyDown}
          placeholder={safeTags?.length === 0 ? placeholder : ""}
          className="flex-1 min-w-[120px] bg-transparent outline-none text-white placeholder-gray-500 text-sm"
        />
      </div>

      {/* Suggestions Dropdown */}
      <AnimatePresence>
        {showSuggestions && filteredSuggestions?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 w-full mt-2 bg-dark-100 border border-gray-700 rounded-lg shadow-xl overflow-hidden"
          >
            <div className="max-h-40 overflow-y-auto">
              {filteredSuggestions?.map?.((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => addTag(suggestion)}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-left text-gray-300 hover:bg-accent/10 transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  {suggestion}
                </button>
              )) ?? null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
