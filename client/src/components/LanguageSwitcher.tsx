import { useState, useEffect } from 'react';
import { Language, getStoredLanguage, setStoredLanguage } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';

interface LanguageSwitcherProps {
  onLanguageChange?: (language: Language) => void;
}

export function LanguageSwitcher({ onLanguageChange }: LanguageSwitcherProps) {
  const [language, setLanguage] = useState<Language>('pt');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const stored = getStoredLanguage();
    setLanguage(stored);
  }, []);

  const languages: { code: Language; name: string; flag: string }[] = [
    { code: 'pt', name: 'Português', flag: '🇧🇷' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
  ];

  const handleLanguageChange = (newLanguage: Language) => {
    setLanguage(newLanguage);
    setStoredLanguage(newLanguage);
    setIsOpen(false);
    onLanguageChange?.(newLanguage);
    // Reload page to apply new language
    window.location.reload();
  };

  const currentLanguage = languages.find(l => l.code === language);

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2"
        style={{ borderColor: '#009c3b', color: '#009c3b' }}
      >
        <span className="text-lg">{currentLanguage?.flag}</span>
        <span className="hidden sm:inline text-sm">{currentLanguage?.name}</span>
        <ChevronDown className="w-4 h-4" />
      </Button>

      {isOpen && (
        <div 
          className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border z-50"
          style={{ borderColor: '#009c3b' }}
        >
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-3 first:rounded-t-lg last:rounded-b-lg transition-colors"
              style={{
                backgroundColor: language === lang.code ? '#e8f5e9' : 'transparent',
                color: language === lang.code ? '#009c3b' : '#1a1a1a',
              }}
            >
              <span className="text-lg">{lang.flag}</span>
              <span className="text-sm font-medium">{lang.name}</span>
              {language === lang.code && (
                <span className="ml-auto text-lg">✓</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
