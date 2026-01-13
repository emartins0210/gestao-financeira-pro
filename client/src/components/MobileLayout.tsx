import React, { useState } from "react";
import { Menu, X, Home, Settings, LogOut, BarChart3, Users, BookOpen } from "lucide-react";
import { useAuth } from "@/lib/auth";

interface MobileLayoutProps {
  children: React.ReactNode;
  currentPage?: string;
}

export function MobileLayout({ children, currentPage }: MobileLayoutProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { logout } = useAuth();

  const menuItems = [
    { label: "Home", icon: Home, href: "/", id: "home" },
    { label: "Dashboard", icon: BarChart3, href: "/financial", id: "dashboard" },
    { label: "Gestão", icon: Users, href: "/pme", id: "pme" },
    { label: "Aprender", icon: BookOpen, href: "/learning-center", id: "learning" },
    { label: "Configurações", icon: Settings, href: "/settings", id: "settings" },
  ];

  const handleLogout = async () => {
    await logout();
    setIsMenuOpen(false);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden bg-gradient-to-r from-green-600 to-blue-600 text-white p-4 flex items-center justify-between shadow-lg sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🇧🇷</span>
          <h1 className="text-xl font-bold">Gestor Pro</h1>
        </div>
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-all duration-200"
          title="Abrir menu"
        >
          {isMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>
      </header>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <nav className="md:hidden bg-white border-b border-gray-200 shadow-lg animate-slideInDown">
          <div className="flex flex-col">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 border-b border-gray-100 transition-all duration-200 ${
                    isActive
                      ? "bg-green-50 text-green-600 border-l-4 border-green-600"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </a>
              );
            })}
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 transition-all duration-200 border-t border-gray-200"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Sair</span>
            </button>
          </div>
        </nav>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        <div className="w-full h-full">{children}</div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-2xl">
        <div className="flex justify-around items-center">
          {menuItems.slice(0, 4).map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`flex flex-col items-center justify-center flex-1 py-3 transition-all duration-200 ${
                  isActive
                    ? "text-green-600 bg-green-50 border-t-2 border-green-600"
                    : "text-gray-600 hover:text-green-600"
                }`}
                title={item.label}
              >
                <Icon className="w-6 h-6" />
                <span className="text-xs font-semibold mt-1">{item.label}</span>
              </a>
            );
          })}
        </div>
      </nav>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <span className="text-3xl">🇧🇷</span>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              Gestor Pro
            </h1>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? "bg-green-100 text-green-700 font-semibold shadow-md"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 font-medium"
          >
            <LogOut className="w-5 h-5" />
            <span>Sair</span>
          </button>
        </div>
      </aside>
    </div>
  );
}

/**
 * Hook para detectar se está em mobile
 */
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return isMobile;
}
