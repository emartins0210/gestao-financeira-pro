import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Mail, MessageCircle, LogIn } from "lucide-react";
import { SocialLoginButtons } from "@/components/SocialLoginButtons";
import { LanguageSelectorCompact } from "@/components/LanguageSelector";
import type { Language } from "@/components/LanguageSelector";

export default function Login() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [language, setLanguage] = useState<Language>("pt");
  const [loading, setLoading] = useState(false);

  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
      setLoading(true);
      const token = credentialResponse.credential;
      
      // TODO: Implement Google login mutation
      toast.success("Login com Google em breve!");
      // setLocation("/");
    } catch (error: any) {
      toast.error(`Erro ao fazer login: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    toast.error("Erro ao fazer login com Google");
  };

  const handleWhatsAppClick = () => {
    toast.info("Login com WhatsApp em breve!");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-yellow-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Language Selector - Top Left */}
      <div className="absolute top-8 left-8 z-20">
        <LanguageSelectorCompact onSelect={setLanguage} currentLanguage={language} />
      </div>

      {/* Brazilian Flag SVG - Top Right Corner */}
      <div className="absolute top-8 right-8 opacity-20 hover:opacity-40 transition-opacity">
        <svg width="120" height="80" viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
          {/* Green background */}
          <rect width="900" height="600" fill="#009B3A"/>
          
          {/* Yellow diamond */}
          <polygon points="450,100 750,300 450,500 150,300" fill="#FFCC00"/>
          
          {/* Blue ellipse */}
          <ellipse cx="450" cy="300" rx="180" ry="120" fill="#002776"/>
          
          {/* White band with text */}
          <rect x="200" y="270" width="500" height="60" fill="white"/>
          <text x="450" y="310" fontFamily="Arial" fontSize="24" textAnchor="middle" fill="#002776" fontWeight="bold">
            BRASIL
          </text>
        </svg>
      </div>

      {/* Background decorative elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-green-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
      <div className="absolute -bottom-8 left-20 w-96 h-96 bg-yellow-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>

      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-600 to-green-700 rounded-full mb-4 shadow-lg">
            <LogIn className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Gestor Financeiro Pro</h1>
          <p className="text-gray-600">Gerencie suas finanças e maximize seus ganhos</p>
        </div>

        {/* Login Card */}
        <Card className="border-0 shadow-2xl">
          <CardHeader className="bg-gradient-to-r from-green-600 to-green-700 text-white rounded-t-lg">
            <CardTitle>Bem-vindo de volta!</CardTitle>
            <CardDescription className="text-green-100">
              Faça login para acessar sua conta
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-8">
            {/* Social Login Buttons */}
            <div className="mb-6">
              <p className="text-sm text-gray-600 text-center mb-4 font-medium">
                Faça login com sua conta
              </p>
              <SocialLoginButtons
                onGoogleSuccess={handleGoogleSuccess}
                onGoogleError={handleGoogleError}
                onWhatsAppClick={handleWhatsAppClick}
              />
            </div>

            {/* Divider */}
            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">ou continue com email</span>
              </div>
            </div>

            {/* Email Login */}
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent"
                />
              </div>

              <Button
                type="button"
                disabled={loading || !email}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold py-2 rounded-lg transition-all"
              >
                {loading ? "Enviando link..." : "Enviar link de login"}
              </Button>
            </form>

            {/* Features */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <p className="text-xs text-gray-600 text-center mb-4 font-medium">
                Recursos disponíveis
              </p>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-2">
                    <span className="text-green-600 font-bold">📊</span>
                  </div>
                  <p className="text-xs text-gray-600">Dashboard</p>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-2">
                    <span className="text-blue-600 font-bold">💰</span>
                  </div>
                  <p className="text-xs text-gray-600">Afiliados</p>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center mb-2">
                    <span className="text-yellow-600 font-bold">🎯</span>
                  </div>
                  <p className="text-xs text-gray-600">Comissões</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center space-y-2 mt-6">
          <p className="text-sm text-gray-600">
            Não tem conta?{" "}
            <a href="/register" className="text-green-600 hover:text-green-700 font-semibold">
              Registre-se
            </a>
          </p>
          <p className="text-center text-xs text-gray-600">
            Ao fazer login, você concorda com nossos{" "}
            <a href="#" className="text-green-600 hover:text-green-700 font-medium">
              Termos de Serviço
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
