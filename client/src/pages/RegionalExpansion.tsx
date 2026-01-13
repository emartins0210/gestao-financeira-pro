import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { Users, TrendingUp, DollarSign, Globe, Award, Zap } from "lucide-react";

export default function RegionalExpansion() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-green-600 to-green-800 text-white py-16">
        <div className="container mx-auto px-4">
          <Link href="/">
            <Button variant="outline" size="sm" className="mb-4 bg-white text-green-600 hover:bg-gray-100">← Voltar</Button>
          </Link>
          <h1 className="text-5xl font-bold mb-4">Expanda com o Gestor Financeiro Pro</h1>
          <p className="text-xl opacity-90 max-w-2xl">
            Torne-se um Gestor Regional e lidere uma equipe de afiliados em sua região, ganhando comissões de segundo nível
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        {/* Benefits */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Por que ser um Gestor Regional?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <DollarSign className="w-8 h-8 text-green-600" />
                  <CardTitle>Comissões Variáveis</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Ganhe comissões de 0-100% sobre as vendas de sua equipe, com bônus por desempenho</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <Users className="w-8 h-8 text-green-600" />
                  <CardTitle>Liderança de Equipe</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Receba comissão de segundo nível sobre todas as vendas de seus afiliados</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <Globe className="w-8 h-8 text-green-600" />
                  <CardTitle>Autonomia Regional</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Gerencie sua região com total autonomia e customize estratégias de crescimento</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="w-8 h-8 text-green-600" />
                  <CardTitle>Crescimento Exponencial</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Escale seus ganhos conforme sua equipe cresce e gera mais vendas</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <Award className="w-8 h-8 text-green-600" />
                  <CardTitle>Suporte Dedicado</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Acesso a materiais de marketing, treinamento e suporte especializado</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <Zap className="w-8 h-8 text-green-600" />
                  <CardTitle>Painel em Tempo Real</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Acompanhe performance, vendas e comissões em tempo real via dashboard</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* How It Works */}
        <div className="mb-16 bg-white rounded-lg p-8 border border-gray-200">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Como Funciona</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">1</div>
              <h3 className="font-semibold mb-2">Inscrição</h3>
              <p className="text-gray-600 text-sm">Preencha o formulário e seja aprovado como Gestor Regional</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">2</div>
              <h3 className="font-semibold mb-2">Recrutamento</h3>
              <p className="text-gray-600 text-sm">Recrute afiliados em sua região usando nossas ferramentas</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">3</div>
              <h3 className="font-semibold mb-2">Crescimento</h3>
              <p className="text-gray-600 text-sm">Sua equipe gera vendas e você ganha comissões</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">4</div>
              <h3 className="font-semibold mb-2">Lucro</h3>
              <p className="text-gray-600 text-sm">Receba suas comissões mensalmente de forma automática</p>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Perguntas Frequentes</h2>
          <div className="space-y-4 max-w-3xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Qual é a comissão de um Gestor Regional?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">A comissão varia de 5% a 20% sobre as vendas de sua equipe, dependendo do desempenho e volume de vendas</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Preciso ter experiência em vendas?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Não é obrigatório, mas recomendamos que você tenha interesse em empreendedorismo e liderança de equipes</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Qual é o investimento inicial?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Não há investimento inicial. Você começa a ganhar conforme suas vendas e as de sua equipe crescem</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Como recebo minhas comissões?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">As comissões são calculadas automaticamente e transferidas mensalmente para sua conta bancária</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Posso ser Gestor Regional de mais de uma região?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Sim, você pode gerenciar múltiplas regiões, desde que atenda aos requisitos de desempenho</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* CTA */}
        <div className="bg-gradient-to-br from-green-600 to-green-800 text-white rounded-lg p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">Pronto para Expandir?</h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Inscreva-se agora como Gestor Regional e comece a ganhar comissões de segundo nível
          </p>
          <Button size="lg" className="bg-white text-green-600 hover:bg-gray-100 font-semibold">
            Inscrever-se Agora
          </Button>
        </div>
      </div>
    </div>
  );
}
