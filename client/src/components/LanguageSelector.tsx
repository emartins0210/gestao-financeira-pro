import React, { useState } from "react";
import { Globe } from "lucide-react";

export type Language = "pt" | "en" | "es" | "fr";

interface LanguageSelectorProps {
  onSelect: (language: Language) => void;
  currentLanguage?: Language;
  showLabel?: boolean;
}

const languages: { code: Language; name: string; flag: string }[] = [
  { code: "pt", name: "Português", flag: "🇧🇷" },
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "es", name: "Español", flag: "🇪🇸" },
  { code: "fr", name: "Français", flag: "🇫🇷" },
];

export function LanguageSelector({
  onSelect,
  currentLanguage = "pt",
  showLabel = true,
}: LanguageSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative inline-block">
      {showLabel && (
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          <Globe className="w-4 h-4 inline mr-2" />
          Idioma / Language
        </label>
      )}

      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-green-600 rounded-lg hover:bg-green-50 transition-colors"
        >
          <span className="text-xl">
            {languages.find((l) => l.code === currentLanguage)?.flag}
          </span>
          <span className="text-sm font-semibold text-gray-900">
            {languages.find((l) => l.code === currentLanguage)?.name}
          </span>
          <svg
            className={`w-4 h-4 text-gray-600 transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 14l-7 7m0 0l-7-7m7 7V3"
            />
          </svg>
        </button>

        {isOpen && (
          <div className="absolute top-full left-0 mt-2 w-full bg-white border-2 border-green-600 rounded-lg shadow-lg z-50">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  onSelect(lang.code);
                  setIsOpen(false);
                }}
                className={`w-full px-4 py-3 text-left flex items-center gap-3 hover:bg-green-50 transition-colors ${
                  currentLanguage === lang.code ? "bg-green-100 border-l-4 border-green-600" : ""
                }`}
              >
                <span className="text-xl">{lang.flag}</span>
                <div>
                  <p className="font-semibold text-gray-900">{lang.name}</p>
                  <p className="text-xs text-gray-500">
                    {lang.code === "pt" && "Português Brasileiro"}
                    {lang.code === "en" && "American English"}
                    {lang.code === "es" && "Español Latinoamericano"}
                    {lang.code === "fr" && "Français Canadien"}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function LanguageSelectorCompact({
  onSelect,
  currentLanguage = "pt",
}: LanguageSelectorProps) {
  return (
    <div className="flex gap-2">
      {languages.map((lang) => (
        <button
          key={lang.code}
          onClick={() => onSelect(lang.code)}
          className={`px-3 py-1 rounded-lg text-sm font-semibold transition-all ${
            currentLanguage === lang.code
              ? "bg-green-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          {lang.flag} {lang.code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
