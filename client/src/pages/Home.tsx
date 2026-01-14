import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { BarChart3, PieChart, TrendingUp, Users } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useState, useEffect } from "react";
import { Line, Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Home() {
  const { user, loading, error, isAuthenticated, logout } = useAuth();
  const [metrics, setMetrics] = useState<any>(null);

  // Dados simulados para demonstração
  const revenueData = {
    labels: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
    datasets: [
      {
        label: "Receita",
        data: [5000, 5500, 6000, 5800, 6200, 6500, 6800, 7000, 6900, 7200, 7500, 8000],
        borderColor: "#16a34a",
        backgroundColor: "rgba(22, 163, 74, 0.1)",
        fill: true,
        tension: 0.4,
      },
      {
        label: "Despesa",
        data: [3000, 3200, 3500, 3300, 3600, 3400, 3700, 3800, 3600, 3900, 4000, 4200],
        borderColor: "#dc2626",
        backgroundColor: "rgba(220, 38, 38, 0.1)",
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const categoryData = {
    labels: ["Alimentação", "Transporte", "Saúde", "Educação", "Lazer", "Outros"],
    datasets: [
      {
        data: [1200, 800, 600, 500, 400, 300],
        backgroundColor: [
          "#16a34a",
          "#2563eb",
          "#dc2626",
          "#f59e0b",
          "#8b5cf6",
          "#6b7280",
        ],
      },
    ],
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <BarChart3 className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Gestor Financeiro Pro</h1>
            <p className="text-gray-600 mt-2">Gerencie suas finanças com inteligência</p>
          </div>

          <div className="space-y-4 mb-6">
            <div className="flex items-center text-gray-700">
              <TrendingUp className="w-5 h-5 mr-3 text-green-600" />
              <span>Análise de receitas e despesas</span>
            </div>
            <div className="flex items-center text-gray-700">
              <PieChart className="w-5 h-5 mr-3 text-blue-600" />
              <span>Gráficos e relatórios avançados</span>
            </div>
            <div className="flex items-center text-gray-700">
              <Users className="w-5 h-5 mr-3 text-purple-600" />
              <span>Gestão de múltiplos usuários</span>
            </div>
          </div>

          <a href={getLoginUrl()}>
            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-semibold">
              Fazer Login
            </Button>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gestor Financeiro Pro</h1>
            <p className="text-gray-600">Bem-vindo, {user?.name || "Usuário"}!</p>
          </div>
          <Button onClick={logout} variant="outline">
            Sair
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Métricas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Receita Total</p>
                <p className="text-2xl font-bold text-green-600">R$ 75.000</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Despesa Total</p>
                <p className="text-2xl font-bold text-red-600">R$ 42.000</p>
              </div>
              <BarChart3 className="w-8 h-8 text-red-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Saldo</p>
                <p className="text-2xl font-bold text-blue-600">R$ 33.000</p>
              </div>
              <PieChart className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Transações</p>
                <p className="text-2xl font-bold text-purple-600">248</p>
              </div>
              <Users className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Gráfico de Receita vs Despesa */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Receita vs Despesa (12 meses)</h2>
            <div style={{ height: "300px" }}>
              <Line
                data={revenueData}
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
          </div>

          {/* Gráfico de Distribuição por Categoria */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Distribuição por Categoria</h2>
            <div style={{ height: "300px" }}>
              <Pie
                data={categoryData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: "right" as const,
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>

        {/* Ações Rápidas */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Ações Rápidas</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg">
              + Adicionar Transação
            </Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg">
              📊 Gerar Relatório
            </Button>
            <Button className="bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg">
              ⚙️ Configurações
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
