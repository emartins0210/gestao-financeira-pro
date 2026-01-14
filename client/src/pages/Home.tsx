import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, TrendingUp, Users, DollarSign, Zap, ArrowRight, BarChart3, BookOpen } from "lucide-react";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#f8f8f8" }}>
        <Loader2 className="animate-spin w-8 h-8" style={{ color: "#009c3b" }} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: "#f8f8f8" }}>
        {/* Header com Bandeira do Brasil */}
        <div className="h-3 bg-gradient-to-r" style={{ backgroundImage: "linear-to-right, #009c3b, #ffde00, #002776" }}></div>
        
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-3xl mx-auto">
            {/* Hero Section */}
            <div className="text-center mb-16">
              <div className="flex items-center justify-center mb-6">
                <span className="text-6xl mr-4">🇧🇷</span>
                <h1 className="text-5xl md:text-6xl font-bold" style={{ color: "#009c3b" }}>
                  Gestor Financeiro Pro
                </h1>
              </div>
              <p className="text-xl md:text-2xl mb-8 font-medium" style={{ color: "#1a1a1a" }}>
                Gerencie suas finanças pessoais, empresariais e ganhe com nosso sistema de afiliados
              </p>
              <p className="mb-12 max-w-2xl mx-auto text-lg" style={{ color: "#666666" }}>
                A plataforma completa para transformar sua vida financeira com dashboards em tempo real, análises avançadas e oportunidades de renda extra.
              </p>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
              {/* Feature 1 - Verde */}
              <div className="group bg-white rounded-xl p-8 hover:shadow-lg transition-all duration-300" style={{ borderWidth: "2px", borderColor: "#009c3b" }}>
                <div className="w-14 h-14 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform" style={{ backgroundColor: "#e8f5e9" }}>
                  <DollarSign className="w-8 h-8" style={{ color: "#009c3b" }} />
                </div>
                <h3 className="text-lg font-bold mb-2" style={{ color: "#1a1a1a" }}>Gestão Financeira</h3>
                <p style={{ color: "#666666" }}>Controle completo de receitas, despesas, dívidas e patrimônio com categorização automática</p>
              </div>

              {/* Feature 2 - Azul */}
              <div className="group bg-white rounded-xl p-8 hover:shadow-lg transition-all duration-300" style={{ borderWidth: "2px", borderColor: "#002776" }}>
                <div className="w-14 h-14 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform" style={{ backgroundColor: "#e3f2fd" }}>
                  <TrendingUp className="w-8 h-8" style={{ color: "#002776" }} />
                </div>
                <h3 className="text-lg font-bold mb-2" style={{ color: "#1a1a1a" }}>Dashboards em Tempo Real</h3>
                <p style={{ color: "#666666" }}>Visualize sua saúde financeira com gráficos dinâmicos e projeções de 12 meses</p>
              </div>

              {/* Feature 3 - Amarelo */}
              <div className="group bg-white rounded-xl p-8 hover:shadow-lg transition-all duration-300" style={{ borderWidth: "2px", borderColor: "#ffde00" }}>
                <div className="w-14 h-14 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform" style={{ backgroundColor: "#fffde7" }}>
                  <Users className="w-8 h-8" style={{ color: "#ffde00" }} />
                </div>
                <h3 className="text-lg font-bold mb-2" style={{ color: "#1a1a1a" }}>Sistema de Afiliados</h3>
                <p style={{ color: "#666666" }}>Ganhe comissões variáveis de 0-100% compartilhando sua rede de contatos</p>
              </div>

              {/* Feature 4 - Verde */}
              <div className="group bg-white rounded-xl p-8 hover:shadow-lg transition-all duration-300" style={{ borderWidth: "2px", borderColor: "#009c3b" }}>
                <div className="w-14 h-14 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform" style={{ backgroundColor: "#e8f5e9" }}>
                  <Zap className="w-8 h-8" style={{ color: "#009c3b" }} />
                </div>
                <h3 className="text-lg font-bold mb-2" style={{ color: "#1a1a1a" }}>Master Afiliados</h3>
                <p style={{ color: "#666666" }}>Lidere uma equipe e ganhe comissões de segundo nível com bônus especiais</p>
              </div>
            </div>

            {/* CTA Button */}
            <div className="text-center mb-16">
              <a href={getLoginUrl()}>
                <Button size="lg" className="font-semibold px-8 py-6 text-lg rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 mx-auto text-white" style={{ backgroundColor: "#009c3b" }}>
                  Entrar Agora
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </a>
            </div>

            {/* Stats Section */}
            <div className="grid grid-cols-3 gap-4 mb-12">
              <div className="bg-white rounded-lg p-6 text-center" style={{ borderWidth: "2px", borderColor: "#009c3b" }}>
                <p className="text-3xl font-bold" style={{ color: "#009c3b" }}>100%</p>
                <p className="text-sm mt-2" style={{ color: "#666666" }}>Seguro e Criptografado</p>
              </div>
              <div className="bg-white rounded-lg p-6 text-center" style={{ borderWidth: "2px", borderColor: "#002776" }}>
                <p className="text-3xl font-bold" style={{ color: "#002776" }}>24/7</p>
                <p className="text-sm mt-2" style={{ color: "#666666" }}>Disponível Sempre</p>
              </div>
              <div className="bg-white rounded-lg p-6 text-center" style={{ borderWidth: "2px", borderColor: "#ffde00" }}>
                <p className="text-3xl font-bold" style={{ color: "#ffde00" }}>∞</p>
                <p className="text-sm mt-2" style={{ color: "#666666" }}>Ganhos Ilimitados</p>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center text-sm" style={{ color: "#666666" }}>
              <p>Comece sua jornada financeira hoje mesmo</p>
              <p className="mt-2">Desenvolvido com ❤️ para o Brasil</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#f8f8f8" }}>
      {/* Header com Bandeira do Brasil */}
      <div className="h-3 bg-gradient-to-r" style={{ backgroundImage: "linear-gradient(to right, #009c3b, #ffde00, #002776)" }}></div>

      <div className="container mx-auto px-4 py-12">
        {/* Welcome Section */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl">👋</span>
            <h1 className="text-4xl font-bold" style={{ color: "#1a1a1a" }}>Bem-vindo, {user?.name}!</h1>
          </div>
          <p className="mt-2 text-lg" style={{ color: "#666666" }}>Gerencie suas finanças e maximize seus ganhos</p>
        </div>

        {/* Quick Access Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* Dashboard Card - Verde */}
          <Link href="/financial">
            <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 h-full bg-white" style={{ borderWidth: "2px", borderColor: "#009c3b" }}>
              <CardHeader className="pb-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-2" style={{ backgroundColor: "#e8f5e9" }}>
                  <BarChart3 className="w-6 h-6" style={{ color: "#009c3b" }} />
                </div>
                <CardTitle className="text-base" style={{ color: "#1a1a1a" }}>Dashboard Financeiro</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs mb-4" style={{ color: "#666666" }}>Controle suas finanças pessoais ou empresariais</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="w-full"
                  style={{ borderColor: "#009c3b", color: "#009c3b" }}
                >
                  Acessar
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Debts Card - Azul */}
          <Link href="/debts">
            <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 h-full bg-white" style={{ borderWidth: "2px", borderColor: "#002776" }}>
              <CardHeader className="pb-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-2" style={{ backgroundColor: "#e3f2fd" }}>
                  <DollarSign className="w-6 h-6" style={{ color: "#002776" }} />
                </div>
                <CardTitle className="text-base" style={{ color: "#1a1a1a" }}>Gestão de Dívidas</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs mb-4" style={{ color: "#666666" }}>Rastreie e organize suas dívidas</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="w-full"
                  style={{ borderColor: "#002776", color: "#002776" }}
                >
                  Acessar
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Vehicles Card - Amarelo */}
          <Link href="/vehicles">
            <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 h-full bg-white" style={{ borderWidth: "2px", borderColor: "#ffde00" }}>
              <CardHeader className="pb-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-2" style={{ backgroundColor: "#fffde7" }}>
                  <Zap className="w-6 h-6" style={{ color: "#ffde00" }} />
                </div>
                <CardTitle className="text-base" style={{ color: "#1a1a1a" }}>Gestão de Veículos</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs mb-4" style={{ color: "#666666" }}>Controle custos e manutenções</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="w-full"
                  style={{ borderColor: "#ffde00", color: "#ffde00" }}
                >
                  Acessar
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Affiliates Card - Verde */}
          <Link href="/affiliates">
            <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 h-full bg-white" style={{ borderWidth: "2px", borderColor: "#009c3b" }}>
              <CardHeader className="pb-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-2" style={{ backgroundColor: "#e8f5e9" }}>
                  <Users className="w-6 h-6" style={{ color: "#009c3b" }} />
                </div>
                <CardTitle className="text-base" style={{ color: "#1a1a1a" }}>Portal de Afiliados</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs mb-4" style={{ color: "#666666" }}>Ganhe comissões com afiliação</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="w-full"
                  style={{ borderColor: "#009c3b", color: "#009c3b" }}
                >
                  Acessar
                </Button>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Getting Started Section */}
        <Card className="bg-white" style={{ borderWidth: "2px", borderColor: "#e0e0e0" }}>
          <CardHeader>
            <CardTitle className="text-2xl">🚀 Começar</CardTitle>
            <CardDescription>Escolha por onde começar a usar o Gestor Financeiro Pro</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link href="/financial">
                <Button variant="outline" className="w-full justify-start" style={{ borderColor: "#009c3b", color: "#009c3b" }}>
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Dashboard Financeiro
                </Button>
              </Link>
              <Link href="/debts">
                <Button variant="outline" className="w-full justify-start" style={{ borderColor: "#002776", color: "#002776" }}>
                  <DollarSign className="w-4 h-4 mr-2" />
                  Gestão de Dívidas
                </Button>
              </Link>
              <Link href="/vehicles">
                <Button variant="outline" className="w-full justify-start" style={{ borderColor: "#ffde00", color: "#ffde00" }}>
                  <Zap className="w-4 h-4 mr-2" />
                  Gestão de Veículos
                </Button>
              </Link>
              <Link href="/affiliates">
                <Button variant="outline" className="w-full justify-start" style={{ borderColor: "#009c3b", color: "#009c3b" }}>
                  <Users className="w-4 h-4 mr-2" />
                  Portal de Afiliados
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
