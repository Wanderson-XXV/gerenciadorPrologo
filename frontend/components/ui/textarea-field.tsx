"use client";

interface TextareaFieldProps {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  rows?: number;
  error?: string;
  helperText?: string;
}

export default function TextareaField({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  rows = 4,
  error,
  helperText,
}: TextareaFieldProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-2">
        {label}
        {required && <span className="text-red-400 ml-1">*</span>}
      </label>
      <textarea
        name={name}
        value={value ?? ''}
        onChange={(e) => onChange?.(e?.target?.value ?? '')}
        className={`w-full px-4 py-3 bg-dark-100 border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all text-white placeholder-gray-500 resize-none ${
          error ? "border-red-500" : "border-gray-700"
        } ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        }`}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        rows={rows}
      />
      {helperText && !error && (
        <p className="text-gray-500 text-xs mt-1">{helperText}</p>
      )}
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  );
}
