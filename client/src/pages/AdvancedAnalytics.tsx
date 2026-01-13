import React, { useState, useMemo } from "react";
import { Line, Bar, Pie, Doughnut } from "react-chartjs-2";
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

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

export const AdvancedAnalytics: React.FC = () => {
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth() - 6, 1),
    end: new Date(),
  });

  // Dados simulados para demonstração
  const mockTrendData = {
    labels: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"],
    datasets: [
      {
        label: "Receita",
        data: [5000, 5500, 6000, 5800, 6200, 6500],
        borderColor: "#16a34a",
        backgroundColor: "rgba(22, 163, 74, 0.1)",
        fill: true,
        tension: 0.4,
      },
      {
        label: "Despesa",
        data: [3000, 3200, 3500, 3300, 3600, 3400],
        borderColor: "#dc2626",
        backgroundColor: "rgba(220, 38, 38, 0.1)",
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const mockCategoryData = {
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

  const mockPredictionData = {
    labels: ["Jul", "Ago", "Set"],
    datasets: [
      {
        label: "Receita Prevista",
        data: [6700, 6900, 7100],
        borderColor: "#16a34a",
        backgroundColor: "rgba(22, 163, 74, 0.1)",
        borderDash: [5, 5],
      },
      {
        label: "Despesa Prevista",
        data: [3500, 3600, 3700],
        borderColor: "#dc2626",
        backgroundColor: "rgba(220, 38, 38, 0.1)",
        borderDash: [5, 5],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-green-900 mb-2">📊 Análise Avançada</h1>
          <p className="text-gray-600">Visualize tendências, compare períodos e receba previsões</p>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">🗓️ Período</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Data Inicial</label>
              <input
                type="date"
                value={dateRange.start.toISOString().split("T")[0]}
                onChange={(e) => setDateRange({ ...dateRange, start: new Date(e.target.value) })}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Data Final</label>
              <input
                type="date"
                value={dateRange.end.toISOString().split("T")[0]}
                onChange={(e) => setDateRange({ ...dateRange, end: new Date(e.target.value) })}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-green-500"
              />
            </div>
          </div>
        </div>

        {/* Estatísticas Gerais */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-green-600">
            <p className="text-gray-600 text-sm font-semibold mb-2">💰 Receita Total</p>
            <p className="text-3xl font-bold text-green-600">R$ 31.000</p>
            <p className="text-green-600 text-xs mt-2">+5% vs período anterior</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-red-600">
            <p className="text-gray-600 text-sm font-semibold mb-2">💸 Despesa Total</p>
            <p className="text-3xl font-bold text-red-600">R$ 18.400</p>
            <p className="text-red-600 text-xs mt-2">+3% vs período anterior</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-blue-600">
            <p className="text-gray-600 text-sm font-semibold mb-2">📈 Saldo</p>
            <p className="text-3xl font-bold text-blue-600">R$ 12.600</p>
            <p className="text-blue-600 text-xs mt-2">+7% vs período anterior</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-yellow-600">
            <p className="text-gray-600 text-sm font-semibold mb-2">📊 Transações</p>
            <p className="text-3xl font-bold text-yellow-600">127</p>
            <p className="text-yellow-600 text-xs mt-2">+12 vs período anterior</p>
          </div>
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Tendências */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">📈 Tendências (6 Meses)</h2>
            <div style={{ height: "300px" }}>
              <Line
                data={mockTrendData}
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

          {/* Análise por Categoria */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">🏷️ Despesas por Categoria</h2>
            <div style={{ height: "300px" }}>
              <Doughnut
                data={mockCategoryData}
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

        {/* Previsão */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">🔮 Previsão (Próximos 3 Meses)</h2>
          <div style={{ height: "300px" }}>
            <Line
              data={mockPredictionData}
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

        {/* Comparação de Períodos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">📊 Comparação de Períodos</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-4 border-b">
                <span className="text-gray-700">Receita</span>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-green-600">+5%</span>
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">↑</span>
                </div>
              </div>
              <div className="flex justify-between items-center pb-4 border-b">
                <span className="text-gray-700">Despesa</span>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-red-600">+3%</span>
                  <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">↑</span>
                </div>
              </div>
              <div className="flex justify-between items-center pb-4 border-b">
                <span className="text-gray-700">Saldo</span>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-blue-600">+7%</span>
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">↑</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recomendações */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">💡 Recomendações</h2>
            <div className="space-y-3">
              <div className="p-3 bg-green-50 border-l-4 border-green-600 rounded">
                <p className="text-sm text-green-800">
                  <strong>Ótimo!</strong> Sua receita cresceu 5% este mês. Mantenha o ritmo!
                </p>
              </div>
              <div className="p-3 bg-yellow-50 border-l-4 border-yellow-600 rounded">
                <p className="text-sm text-yellow-800">
                  <strong>Atenção:</strong> Despesas com alimentação aumentaram 15%. Considere revisar.
                </p>
              </div>
              <div className="p-3 bg-blue-50 border-l-4 border-blue-600 rounded">
                <p className="text-sm text-blue-800">
                  <strong>Sugestão:</strong> Você tem espaço para investir R$ 2.000 este mês.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Botões de Ação */}
        <div className="flex flex-col md:flex-row gap-4">
          <button className="flex-1 bg-gradient-to-r from-green-600 to-green-700 text-white font-bold py-3 rounded-lg hover:from-green-700 hover:to-green-800 transition-all duration-200">
            📥 Exportar PDF
          </button>
          <button className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-3 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200">
            📊 Exportar Excel
          </button>
          <button className="flex-1 bg-gradient-to-r from-yellow-600 to-yellow-700 text-white font-bold py-3 rounded-lg hover:from-yellow-700 hover:to-yellow-800 transition-all duration-200">
            📧 Enviar Relatório
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdvancedAnalytics;
