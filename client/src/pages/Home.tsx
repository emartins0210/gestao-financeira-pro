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
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="animate-spin w-8 h-8 text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header com Bandeira do Brasil */}
        <div className="h-2 bg-gradient-to-r from-[#009c3b] via-[#ffde00] to-[#002776]"></div>
        
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-3xl mx-auto">
            {/* Hero Section */}
            <div className="text-center mb-16">
              <div className="flex items-center justify-center mb-6">
                <span className="text-5xl mr-3">🇧🇷</span>
                <h1 className="text-5xl md:text-6xl font-bold text-primary">
                  Gestor Financeiro Pro
                </h1>
              </div>
              <p className="text-xl md:text-2xl text-foreground mb-8 font-medium">
                Gerencie suas finanças pessoais, empresariais e ganhe com nosso sistema de afiliados
              </p>
              <p className="text-foreground/70 mb-12 max-w-2xl mx-auto">
                A plataforma completa para transformar sua vida financeira com dashboards em tempo real, análises avançadas e oportunidades de renda extra.
              </p>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              {/* Feature 1 - Verde */}
              <div className="group bg-card border-2 border-primary rounded-xl p-8 hover:border-primary hover:shadow-lg transition-all duration-300">
                <div className="w-14 h-14 bg-primary/10 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <DollarSign className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Gestão Financeira</h3>
                <p className="text-foreground/70">Controle completo de receitas, despesas, dívidas e patrimônio com categorização automática</p>
              </div>

              {/* Feature 2 - Azul */}
              <div className="group bg-card border-2 border-secondary rounded-xl p-8 hover:border-secondary hover:shadow-lg transition-all duration-300">
                <div className="w-14 h-14 bg-secondary/10 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <TrendingUp className="w-8 h-8 text-secondary" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Dashboards em Tempo Real</h3>
                <p className="text-foreground/70">Visualize sua saúde financeira com gráficos dinâmicos e projeções de 12 meses</p>
              </div>

              {/* Feature 3 - Amarelo */}
              <div className="group bg-card border-2 border-accent rounded-xl p-8 hover:border-accent hover:shadow-lg transition-all duration-300">
                <div className="w-14 h-14 bg-accent/10 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Users className="w-8 h-8 text-accent" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Sistema de Afiliados</h3>
                <p className="text-foreground/70">Ganhe comissões variáveis de 0-100% compartilhando sua rede de contatos</p>
              </div>

              {/* Feature 4 - Verde */}
              <div className="group bg-card border-2 border-primary rounded-xl p-8 hover:border-primary hover:shadow-lg transition-all duration-300">
                <div className="w-14 h-14 bg-primary/10 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Zap className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Master Afiliados</h3>
                <p className="text-foreground/70">Lidere uma equipe e ganhe comissões de segundo nível com bônus especiais</p>
              </div>
            </div>

            {/* CTA Button */}
            <div className="text-center mb-16">
              <a href={getLoginUrl()}>
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 py-6 text-lg rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 mx-auto">
                  Entrar Agora
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </a>
            </div>

            {/* Stats Section */}
            <div className="grid grid-cols-3 gap-4 mb-12">
              <div className="bg-card rounded-lg p-6 border border-primary/20 text-center">
                <p className="text-3xl font-bold text-primary">100%</p>
                <p className="text-sm text-foreground/70 mt-2">Seguro e Criptografado</p>
              </div>
              <div className="bg-card rounded-lg p-6 border border-secondary/20 text-center">
                <p className="text-3xl font-bold text-secondary">24/7</p>
                <p className="text-sm text-foreground/70 mt-2">Disponível Sempre</p>
              </div>
              <div className="bg-card rounded-lg p-6 border border-accent/20 text-center">
                <p className="text-3xl font-bold text-accent">∞</p>
                <p className="text-sm text-foreground/70 mt-2">Ganhos Ilimitados</p>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center text-foreground/70 text-sm">
              <p>Comece sua jornada financeira hoje mesmo</p>
              <p className="mt-2">Desenvolvido com ❤️ para o Brasil</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header com Bandeira do Brasil */}
      <div className="h-2 bg-gradient-to-r from-[#009c3b] via-[#ffde00] to-[#002776]"></div>

      <div className="container mx-auto px-4 py-12">
        {/* Welcome Section */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl">👋</span>
            <h1 className="text-4xl font-bold text-foreground">Bem-vindo, {user?.name}!</h1>
          </div>
          <p className="text-foreground/70 mt-2 text-lg">Gerencie suas finanças e maximize seus ganhos</p>
        </div>

        {/* Quick Access Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* Dashboard Card - Verde */}
          <Link href="/financial">
            <Card className="group cursor-pointer border-2 border-primary hover:border-primary hover:shadow-lg transition-all duration-300 h-full">
              <CardHeader className="pb-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-2">
                  <BarChart3 className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-base text-foreground">Dashboard Financeiro</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-foreground/70 mb-4">Controle suas finanças pessoais ou empresariais</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="border-primary text-primary hover:bg-primary/5 w-full"
                >
                  Acessar
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Debts Card - Azul */}
          <Link href="/debts">
            <Card className="group cursor-pointer border-2 border-secondary hover:border-secondary hover:shadow-lg transition-all duration-300 h-full">
              <CardHeader className="pb-3">
                <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center mb-2">
                  <DollarSign className="w-6 h-6 text-secondary" />
                </div>
                <CardTitle className="text-base text-foreground">Gestão de Dívidas</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-foreground/70 mb-4">Rastreie e organize suas dívidas</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="border-secondary text-secondary hover:bg-secondary/5 w-full"
                >
                  Acessar
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Vehicles Card - Amarelo */}
          <Link href="/vehicles">
            <Card className="group cursor-pointer border-2 border-accent hover:border-accent hover:shadow-lg transition-all duration-300 h-full">
              <CardHeader className="pb-3">
                <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center mb-2">
                  <Zap className="w-6 h-6 text-accent" />
                </div>
                <CardTitle className="text-base text-foreground">Gestão de Veículos</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-foreground/70 mb-4">Controle custos e manutenções</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="border-accent text-accent hover:bg-accent/5 w-full"
                >
                  Acessar
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Affiliates Card - Verde */}
          <Link href="/affiliates">
            <Card className="group cursor-pointer border-2 border-primary hover:border-primary hover:shadow-lg transition-all duration-300 h-full">
              <CardHeader className="pb-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-2">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-base text-foreground">Portal de Afiliados</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-foreground/70 mb-4">Ganhe comissões com afiliação</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="border-primary text-primary hover:bg-primary/5 w-full"
                >
                  Acessar
                </Button>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Getting Started Section */}
        <Card className="border-2 border-primary/20">
          <CardHeader>
            <CardTitle className="text-2xl">🚀 Começar</CardTitle>
            <CardDescription>Escolha por onde começar a usar o Gestor Financeiro Pro</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link href="/financial">
                <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary/5 justify-start">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Dashboard Financeiro
                </Button>
              </Link>
              <Link href="/debts">
                <Button variant="outline" className="w-full border-secondary text-secondary hover:bg-secondary/5 justify-start">
                  <DollarSign className="w-4 h-4 mr-2" />
                  Gestão de Dívidas
                </Button>
              </Link>
              <Link href="/vehicles">
                <Button variant="outline" className="w-full border-accent text-accent hover:bg-accent/5 justify-start">
                  <Zap className="w-4 h-4 mr-2" />
                  Gestão de Veículos
                </Button>
              </Link>
              <Link href="/affiliates">
                <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary/5 justify-start">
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
