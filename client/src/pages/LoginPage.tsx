import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Eye, EyeOff, Globe } from "lucide-react";

type Language = "pt-BR" | "en" | "es";

const translations = {
  "pt-BR": {
    title: "Entrar",
    subtitle: "Acesse sua conta para gerenciar suas finanças",
    email: "Email",
    emailPlaceholder: "seu@email.com",
    password: "Senha",
    passwordPlaceholder: "Sua senha",
    enterButton: "Entrar",
    forgotPassword: "Esqueceu sua senha?",
    noAccount: "Não tem uma conta?",
    signup: "Cadastre-se",
  },
  en: {
    title: "Sign In",
    subtitle: "Access your account to manage your finances",
    email: "Email",
    emailPlaceholder: "your@email.com",
    password: "Password",
    passwordPlaceholder: "Your password",
    enterButton: "Sign In",
    forgotPassword: "Forgot your password?",
    noAccount: "Don't have an account?",
    signup: "Sign up",
  },
  es: {
    title: "Iniciar Sesión",
    subtitle: "Accede a tu cuenta para gestionar tus finanzas",
    email: "Correo Electrónico",
    emailPlaceholder: "tu@email.com",
    password: "Contraseña",
    passwordPlaceholder: "Tu contraseña",
    enterButton: "Iniciar Sesión",
    forgotPassword: "¿Olvidaste tu contraseña?",
    noAccount: "¿No tienes una cuenta?",
    signup: "Regístrate",
  },
};

export function LoginPage() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState<Language>("pt-BR");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const t = translations[language];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simular delay de login
    setTimeout(() => {
      navigate("/dashboard");
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center px-4">
      {/* Language Selector */}
      <div className="absolute top-6 right-6">
        <div className="flex items-center gap-2 bg-white rounded-lg shadow-sm p-2">
          <Globe className="w-4 h-4 text-slate-600" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="bg-transparent text-sm font-medium text-slate-900 cursor-pointer outline-none"
          >
            <option value="pt-BR">Português</option>
            <option value="en">English</option>
            <option value="es">Español</option>
          </select>
        </div>
      </div>

      {/* Login Card */}
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-green-500 to-blue-600 rounded-2xl flex items-center justify-center">
            <span className="text-2xl font-bold text-white">GF</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Gestor Financeiro Pro
          </h1>
          <p className="text-slate-600 text-sm">
            {language === "pt-BR"
              ? "Controle suas finanças com IA"
              : language === "en"
              ? "Control your finances with AI"
              : "Controla tus finanzas con IA"}
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">{t.title}</h2>
          <p className="text-slate-600 text-sm mb-6">{t.subtitle}</p>

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email Input */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                {t.email}
              </label>
              <Input
                type="email"
                placeholder={t.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                {t.password}
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder={t.passwordPlaceholder}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-900"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Sign In Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg mt-6"
            >
              {loading ? "Entrando..." : t.enterButton}
            </Button>
          </form>

          {/* Links */}
          <div className="mt-6 space-y-3 text-center text-sm">
            <div>
              <a
                href="#"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                {t.forgotPassword}
              </a>
            </div>
            <div className="text-slate-600">
              {t.noAccount}{" "}
              <a
                href="#"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                {t.signup}
              </a>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-xs text-slate-500">
          <p>
            {language === "pt-BR"
              ? "© 2024 Gestor Financeiro Pro. Todos os direitos reservados."
              : language === "en"
              ? "© 2024 Financial Manager Pro. All rights reserved."
              : "© 2024 Gestor Financiero Pro. Todos los derechos reservados."}
          </p>
        </div>
      </div>
    </div>
  );
}
