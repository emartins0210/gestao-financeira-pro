import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, TrendingUp, Users, Award, Target } from "lucide-react";
import { Link } from "wouter";
import { Bar, Line } from "react-chartjs-2";

export default function LeadershipDashboard() {
  const { user } = useAuth();
  const { data: teamStats, isLoading } = trpc.masterAffiliates.getTeamStats.useQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  if (!teamStats) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <Link href="/">
            <Button variant="outline" size="sm" className="mb-4">← Voltar</Button>
          </Link>
          <Card>
            <CardHeader>
              <CardTitle>Painel de Liderança</CardTitle>
              <CardDescription>Você não é um Master Afiliado</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Para acessar o painel de liderança, você precisa ser um Master Afiliado.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <Link href="/">
          <Button variant="outline" size="sm" className="mb-4">← Voltar</Button>
        </Link>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Painel de Liderança</h1>
        <p className="text-gray-600 mb-8">Gerencie sua equipe de afiliados e acompanhe o desempenho em tempo real</p>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Região</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-700">{teamStats.region}</p>
              <p className="text-xs text-gray-600 mt-1">Sua região de atuação</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Tamanho da Equipe</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-bold text-green-700">{teamStats.teamSize}</p>
                <Users className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-xs text-gray-600 mt-1">Afiliados na sua equipe</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Vendas da Equipe</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-green-700">R$ {(teamStats.totalTeamSales || 0).toFixed(2)}</p>
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-xs text-gray-600 mt-1">Total acumulado</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Comissões Ganhas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-green-700">R$ {(teamStats.totalOverridingCommission || 0).toFixed(2)}</p>
                <Award className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-xs text-gray-600 mt-1">Comissões de segundo nível</p>
            </CardContent>
          </Card>
        </div>

        {/* Commission Rate */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Taxa de Comissão de Segundo Nível</CardTitle>
            <CardDescription>Percentual que você ganha sobre as vendas de sua equipe</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <p className="text-5xl font-bold text-green-700">{teamStats.overridingCommissionRate}%</p>
              <p className="text-gray-600">sobre cada venda realizada por seus afiliados</p>
            </div>
          </CardContent>
        </Card>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Desempenho Mensal da Equipe</CardTitle>
              <CardDescription>Últimos 6 meses</CardDescription>
            </CardHeader>
            <CardContent>
              <div style={{ height: "300px", position: "relative" }}>
                <Line
                  data={{
                    labels: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"],
                    datasets: [
                      {
                        label: "Vendas da Equipe",
                        data: [15000, 18000, 22000, 25000, 28000, 32000],
                        borderColor: "rgb(34, 197, 94)",
                        backgroundColor: "rgba(34, 197, 94, 0.1)",
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4,
                      },
                      {
                        label: "Suas Comissões",
                        data: [1500, 1800, 2200, 2500, 2800, 3200],
                        borderColor: "rgb(251, 191, 36)",
                        backgroundColor: "rgba(251, 191, 36, 0.1)",
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4,
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: "top" as const,
                      },
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                      },
                    },
                  }}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ranking de Afiliados</CardTitle>
              <CardDescription>Top 5 afiliados por vendas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { name: "Áleff Silva", sales: 45000, commission: 4500 },
                  { name: "Maria Santos", sales: 38000, commission: 3800 },
                  { name: "João Oliveira", sales: 32000, commission: 3200 },
                  { name: "Ana Costa", sales: 28000, commission: 2800 },
                  { name: "Carlos Ferreira", sales: 22000, commission: 2200 },
                ].map((affiliate, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-green-50">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold">{affiliate.name}</p>
                        <p className="text-xs text-gray-600">R$ {affiliate.sales.toFixed(2)} em vendas</p>
                      </div>
                    </div>
                    <p className="font-semibold text-green-700">R$ {affiliate.commission.toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Team Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Estatísticas da Equipe</CardTitle>
            <CardDescription>Informações gerais sobre o desempenho</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-4 border rounded-lg">
                <p className="text-sm text-gray-600 mb-2">Ticket Médio</p>
                <p className="text-2xl font-bold text-green-700">R$ 1.250</p>
              </div>
              <div className="p-4 border rounded-lg">
                <p className="text-sm text-gray-600 mb-2">Taxa de Conversão</p>
                <p className="text-2xl font-bold text-green-700">8.5%</p>
              </div>
              <div className="p-4 border rounded-lg">
                <p className="text-sm text-gray-600 mb-2">Crescimento Mensal</p>
                <p className="text-2xl font-bold text-green-700">+14.3%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
