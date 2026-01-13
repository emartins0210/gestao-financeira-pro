import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, TrendingUp, Users, DollarSign, Zap } from "lucide-react";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-600 to-green-800">
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-2xl mx-auto text-center text-white">
            <h1 className="text-5xl font-bold mb-6">Gestor Financeiro Pro</h1>
            <p className="text-xl mb-8 opacity-90">
              Gerencie suas finanças pessoais, empresariais e ganhe com nosso sistema de afiliados
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              <div className="bg-white/10 backdrop-blur p-6 rounded-lg border border-white/20">
                <DollarSign className="w-12 h-12 mb-4 mx-auto" />
                <h3 className="text-lg font-semibold mb-2">Gestão Financeira</h3>
                <p className="text-sm opacity-90">Controle completo de receitas, despesas e dívidas</p>
              </div>
              
              <div className="bg-white/10 backdrop-blur p-6 rounded-lg border border-white/20">
                <TrendingUp className="w-12 h-12 mb-4 mx-auto" />
                <h3 className="text-lg font-semibold mb-2">Dashboards em Tempo Real</h3>
                <p className="text-sm opacity-90">Visualize sua saúde financeira com gráficos dinâmicos</p>
              </div>
              
              <div className="bg-white/10 backdrop-blur p-6 rounded-lg border border-white/20">
                <Users className="w-12 h-12 mb-4 mx-auto" />
                <h3 className="text-lg font-semibold mb-2">Sistema de Afiliados</h3>
                <p className="text-sm opacity-90">Ganhe comissões variáveis de 0-100%</p>
              </div>
              
              <div className="bg-white/10 backdrop-blur p-6 rounded-lg border border-white/20">
                <Zap className="w-12 h-12 mb-4 mx-auto" />
                <h3 className="text-lg font-semibold mb-2">Master Afiliados</h3>
                <p className="text-sm opacity-90">Lidere uma equipe e ganhe comissões de segundo nível</p>
              </div>
            </div>
            
            <a href={getLoginUrl()}>
              <Button size="lg" className="bg-white text-green-600 hover:bg-gray-100 font-semibold">
                Entrar Agora
              </Button>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Bem-vindo, {user?.name}!</h1>
          <p className="text-gray-600 mt-2">Gerencie suas finanças e maximize seus ganhos</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Dashboard Financeiro</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-gray-600 mb-4">Controle suas finanças pessoais ou empresariais</p>
              <Link href="/financial">
                <Button 
                  variant="outline" 
                  size="sm"
                >
                  Acessar
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Gestão de Dívidas</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-gray-600 mb-4">Rastreie e organize suas dívidas</p>
              <Link href="/debts">
                <Button 
                  variant="outline" 
                  size="sm"
                >
                  Acessar
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Gestão de Veículos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-gray-600 mb-4">Controle custos e manutenções</p>
              <Link href="/vehicles">
                <Button 
                  variant="outline" 
                  size="sm"
                >
                  Acessar
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Portal de Afiliados</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-gray-600 mb-4">Ganhe comissões com afiliação</p>
              <Link href="/affiliates">
                <Button 
                  variant="outline" 
                  size="sm"
                >
                  Acessar
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Começar</CardTitle>
            <CardDescription>Escolha por onde começar a usar o Gestor Financeiro Pro</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link href="/financial">
                <div className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <h3 className="font-semibold mb-2">📊 Dashboard Financeiro</h3>
                  <p className="text-sm text-gray-600">Visualize sua saúde financeira em tempo real com gráficos e métricas</p>
                </div>
              </Link>
              
              <Link href="/affiliates">
                <div className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <h3 className="font-semibold mb-2">💰 Sistema de Afiliados</h3>
                  <p className="text-sm text-gray-600">Comece a ganhar comissões compartilhando seu código de afiliado</p>
                </div>
              </Link>
              
              <Link href="/debts">
                <div className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <h3 className="font-semibold mb-2">📋 Gestão de Dívidas</h3>
                  <p className="text-sm text-gray-600">Organize e acompanhe o pagamento de suas dívidas</p>
                </div>
              </Link>
              
              <Link href="/vehicles">
                <div className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <h3 className="font-semibold mb-2">🚗 Gestão de Veículos</h3>
                  <p className="text-sm text-gray-600">Controle custos, manutenções e valor dos seus veículos</p>
                </div>
              </Link>
              
              <Link href="/regional-expansion">
                <div className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <h3 className="font-semibold mb-2">🌍 Expansão Regional</h3>
                  <p className="text-sm text-gray-600">Torne-se um Gestor Regional e lidere sua região</p>
                </div>
              </Link>
              
              <Link href="/leadership">
                <div className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <h3 className="font-semibold mb-2">👑 Painel de Liderança</h3>
                  <p className="text-sm text-gray-600">Gerencie sua equipe e acompanhe desempenho</p>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
