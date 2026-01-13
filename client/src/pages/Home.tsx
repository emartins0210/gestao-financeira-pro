import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, TrendingUp, Users, DollarSign, Zap, ArrowRight, BarChart3, BookOpen } from "lucide-react";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { LanguageSelectorCompact } from "@/components/LanguageSelector";
import { useState } from "react";
import type { Language } from "@/components/LanguageSelector";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [language, setLanguage] = useState<Language>("pt");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
        <Loader2 className="animate-spin w-8 h-8 text-green-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
        {/* Header com Bandeira */}
        <div className="bg-gradient-to-r from-green-600 via-yellow-400 to-blue-600 h-1"></div>
        
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-end mb-4">
            <LanguageSelectorCompact onSelect={setLanguage} currentLanguage={language} />
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-3xl mx-auto">
            {/* Hero Section */}
            <div className="text-center mb-16">
              <div className="flex items-center justify-center mb-6">
                <span className="text-5xl mr-3">🇧🇷</span>
                <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-green-600 via-yellow-500 to-blue-600 bg-clip-text text-transparent">
                  Gestor Financeiro Pro
                </h1>
              </div>
              <p className="text-xl md:text-2xl text-gray-700 mb-8 font-medium">
                Gerencie suas finanças pessoais, empresariais e ganhe com nosso sistema de afiliados
              </p>
              <p className="text-gray-600 mb-12 max-w-2xl mx-auto">
                A plataforma completa para transformar sua vida financeira com dashboards em tempo real, análises avançadas e oportunidades de renda extra.
              </p>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              {/* Feature 1 */}
              <div className="group bg-white border-2 border-green-200 rounded-xl p-8 hover:border-green-500 hover:shadow-lg transition-all duration-300">
                <div className="w-14 h-14 bg-gradient-to-br from-green-100 to-green-200 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <DollarSign className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Gestão Financeira</h3>
                <p className="text-gray-600">Controle completo de receitas, despesas, dívidas e patrimônio com categorização automática</p>
              </div>

              {/* Feature 2 */}
              <div className="group bg-white border-2 border-blue-200 rounded-xl p-8 hover:border-blue-500 hover:shadow-lg transition-all duration-300">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <TrendingUp className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Dashboards em Tempo Real</h3>
                <p className="text-gray-600">Visualize sua saúde financeira com gráficos dinâmicos e projeções de 12 meses</p>
              </div>

              {/* Feature 3 */}
              <div className="group bg-white border-2 border-yellow-200 rounded-xl p-8 hover:border-yellow-500 hover:shadow-lg transition-all duration-300">
                <div className="w-14 h-14 bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Users className="w-8 h-8 text-yellow-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Sistema de Afiliados</h3>
                <p className="text-gray-600">Ganhe comissões variáveis de 0-100% compartilhando sua rede de contatos</p>
              </div>

              {/* Feature 4 */}
              <div className="group bg-white border-2 border-green-200 rounded-xl p-8 hover:border-green-500 hover:shadow-lg transition-all duration-300">
                <div className="w-14 h-14 bg-gradient-to-br from-green-100 to-green-200 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Zap className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Master Afiliados</h3>
                <p className="text-gray-600">Lidere uma equipe e ganhe comissões de segundo nível com bônus especiais</p>
              </div>
            </div>

            {/* CTA Button */}
            <div className="text-center mb-16">
              <a href={getLoginUrl()}>
                <Button size="lg" className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold px-8 py-6 text-lg rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 mx-auto">
                  Entrar Agora
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </a>
            </div>

            {/* Stats Section */}
            <div className="grid grid-cols-3 gap-4 mb-16 py-8">
              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-8 border-2 border-green-200 text-center hover:shadow-lg transition-all duration-300">
                <p className="text-4xl font-bold text-green-700">100%</p>
                <p className="text-sm text-gray-700 mt-3 font-medium">Seguro e Criptografado</p>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-8 border-2 border-blue-200 text-center hover:shadow-lg transition-all duration-300">
                <p className="text-4xl font-bold text-blue-700">24/7</p>
                <p className="text-sm text-gray-700 mt-3 font-medium">Disponível Sempre</p>
              </div>
              <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-8 border-2 border-yellow-200 text-center hover:shadow-lg transition-all duration-300">
                <p className="text-4xl font-bold text-yellow-700">∞</p>
                <p className="text-sm text-gray-700 mt-3 font-medium">Ganhos Ilimitados</p>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center text-gray-600 text-sm">
              <p>Comece sua jornada financeira hoje mesmo</p>
              <p className="mt-2">Desenvolvido com ❤️ para o Brasil</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* Header com Bandeira */}
      <div className="bg-gradient-to-r from-green-600 via-yellow-400 to-blue-600 h-1"></div>

      <div className="container mx-auto px-4 py-12">
        {/* Welcome Section */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl">👋</span>
            <h1 className="text-4xl font-bold text-gray-900">Bem-vindo, {user?.name}!</h1>
          </div>
          <p className="text-gray-600 mt-2 text-lg">Gerencie suas finanças e maximize seus ganhos</p>
        </div>

        {/* Quick Access Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16 py-8">
          {/* Dashboard Card */}
          <Link href="/financial">
            <Card className="group cursor-pointer border-2 border-green-200 hover:border-green-500 hover:shadow-lg transition-all duration-300 h-full">
              <CardHeader className="pb-3">
                <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-green-200 rounded-lg flex items-center justify-center mb-2">
                  <BarChart3 className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle className="text-base text-gray-900">Dashboard Financeiro</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-gray-600 mb-4">Controle suas finanças pessoais ou empresariais</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="border-green-200 text-green-600 hover:bg-green-50 w-full"
                >
                  Acessar
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Debts Card */}
          <Link href="/debts">
            <Card className="group cursor-pointer border-2 border-blue-200 hover:border-blue-500 hover:shadow-lg transition-all duration-300 h-full">
              <CardHeader className="pb-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center mb-2">
                  <DollarSign className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle className="text-base text-gray-900">Gestão de Dívidas</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-gray-600 mb-4">Rastreie e organize suas dívidas</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="border-blue-200 text-blue-600 hover:bg-blue-50 w-full"
                >
                  Acessar
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Vehicles Card */}
          <Link href="/vehicles">
            <Card className="group cursor-pointer border-2 border-yellow-200 hover:border-yellow-500 hover:shadow-lg transition-all duration-300 h-full">
              <CardHeader className="pb-3">
                <div className="w-10 h-10 bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-lg flex items-center justify-center mb-2">
                  <Zap className="w-6 h-6 text-yellow-600" />
                </div>
                <CardTitle className="text-base text-gray-900">Gestão de Veículos</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-gray-600 mb-4">Controle custos e manutenções</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="border-yellow-200 text-yellow-600 hover:bg-yellow-50 w-full"
                >
                  Acessar
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Affiliates Card */}
          <Link href="/affiliates">
            <Card className="group cursor-pointer border-2 border-green-200 hover:border-green-500 hover:shadow-lg transition-all duration-300 h-full">
              <CardHeader className="pb-3">
                <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-green-200 rounded-lg flex items-center justify-center mb-2">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle className="text-base text-gray-900">Portal de Afiliados</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-gray-600 mb-4">Ganhe comissões com afiliação</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="border-green-200 text-green-600 hover:bg-green-50 w-full"
                >
                  Acessar
                </Button>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Getting Started Section */}
        <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-white">
          <CardHeader>
            <CardTitle className="text-2xl text-gray-900">🚀 Começar</CardTitle>
            <CardDescription className="text-gray-700 text-base">Escolha por onde começar a usar o Gestor Financeiro Pro</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link href="/financial">
                <div className="p-6 border-2 border-green-200 rounded-lg hover:bg-green-50 hover:border-green-500 cursor-pointer transition-all duration-300">
                  <h3 className="font-bold text-lg text-gray-900 mb-2">📊 Dashboard Financeiro</h3>
                  <p className="text-sm text-gray-600">Visualize sua saúde financeira em tempo real com gráficos e métricas</p>
                </div>
              </Link>

              <Link href="/affiliates">
                <div className="p-6 border-2 border-yellow-200 rounded-lg hover:bg-yellow-50 hover:border-yellow-500 cursor-pointer transition-all duration-300">
                  <h3 className="font-bold text-lg text-gray-900 mb-2">💰 Sistema de Afiliados</h3>
                  <p className="text-sm text-gray-600">Comece a ganhar comissões compartilhando seu código de afiliado</p>
                </div>
              </Link>

              <Link href="/debts">
                <div className="p-6 border-2 border-blue-200 rounded-lg hover:bg-blue-50 hover:border-blue-500 cursor-pointer transition-all duration-300">
                  <h3 className="font-bold text-lg text-gray-900 mb-2">📋 Gestão de Dívidas</h3>
                  <p className="text-sm text-gray-600">Organize e acompanhe o pagamento de suas dívidas</p>
                </div>
              </Link>

              <Link href="/vehicles">
                <div className="p-6 border-2 border-green-200 rounded-lg hover:bg-green-50 hover:border-green-500 cursor-pointer transition-all duration-300">
                  <h3 className="font-bold text-lg text-gray-900 mb-2">🚗 Gestão de Veículos</h3>
                  <p className="text-sm text-gray-600">Controle custos, manutenções e valor dos seus veículos</p>
                </div>
              </Link>

              <Link href="/regional-expansion">
                <div className="p-6 border-2 border-yellow-200 rounded-lg hover:bg-yellow-50 hover:border-yellow-500 cursor-pointer transition-all duration-300">
                  <h3 className="font-bold text-lg text-gray-900 mb-2">🌍 Expansão Regional</h3>
                  <p className="text-sm text-gray-600">Torne-se um Gestor Regional e lidere sua região</p>
                </div>
              </Link>

              <Link href="/leadership">
                <div className="p-6 border-2 border-blue-200 rounded-lg hover:bg-blue-50 hover:border-blue-500 cursor-pointer transition-all duration-300">
                  <h3 className="font-bold text-lg text-gray-900 mb-2">👑 Painel de Liderança</h3>
                  <p className="text-sm text-gray-600">Gerencie sua equipe e acompanhe desempenho</p>
                </div>
              </Link>

              <Link href="/learning-center">
                <div className="p-6 border-2 border-green-200 rounded-lg hover:bg-green-50 hover:border-green-500 cursor-pointer transition-all duration-300">
                  <h3 className="font-bold text-lg text-gray-900 mb-2">📚 Central de Aprendizado</h3>
                  <p className="text-sm text-gray-600">Acesse tutoriais, guias e dicas para maximizar seus ganhos</p>
                </div>
              </Link>

              <Link href="/help">
                <div className="p-6 border-2 border-blue-200 rounded-lg hover:bg-blue-50 hover:border-blue-500 cursor-pointer transition-all duration-300">
                  <h3 className="font-bold text-lg text-gray-900 mb-2">❓ Ajuda e Suporte</h3>
                  <p className="text-sm text-gray-600">Encontre respostas para suas dúvidas e problemas</p>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
