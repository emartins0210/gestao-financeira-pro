import React, { useState, useEffect } from "react";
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

export const Reports: React.FC = () => {
  const [months, setMonths] = useState(12);
  const [revenueData, setRevenueData] = useState<any>(null);
  const [categoryData, setCategoryData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Dados simulados para demonstração
  const mockRevenueData = {
    labels: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"].slice(0, months),
    datasets: [
      {
        label: "Receita",
        data: [5000, 5500, 6000, 5800, 6200, 6500, 6800, 7000, 6900, 7200, 7500, 8000].slice(0, months),
        borderColor: "#16a34a",
        backgroundColor: "rgba(22, 163, 74, 0.1)",
        fill: true,
        tension: 0.4,
      },
      {
        label: "Despesa",
        data: [3000, 3200, 3500, 3300, 3600, 3400, 3700, 3800, 3600, 3900, 4000, 4200].slice(0, months),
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

  const handleGenerateReport = async () => {
    setLoading(true);
    try {
      // Simular chamada à API
      setRevenueData(mockRevenueData);
      setCategoryData(mockCategoryData);
    } catch (error) {
      console.error("Erro ao gerar relatório:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    // Implementar download de PDF
    alert("Funcionalidade de download em desenvolvimento");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Relatórios Financeiros</h1>
          <p className="text-gray-600">Visualize seus dados financeiros com gráficos e análises</p>
        </div>

        {/* Controles */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Período (meses)
              </label>
              <select
                value={months}
                onChange={(e) => setMonths(Number(e.target.value))}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={3}>Últimos 3 meses</option>
                <option value={6}>Últimos 6 meses</option>
                <option value={12}>Últimos 12 meses</option>
              </select>
            </div>

            <button
              onClick={handleGenerateReport}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
            >
              {loading ? "Gerando..." : "Gerar Relatório"}
            </button>

            <button
              onClick={handleDownloadPDF}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              Baixar PDF
            </button>
          </div>
        </div>

        {/* Gráficos */}
        {revenueData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Gráfico de Receita vs Despesa */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Receita vs Despesa</h2>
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
        )}

        {!revenueData && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-600 mb-4">Clique em "Gerar Relatório" para visualizar os gráficos</p>
          </div>
        )}
      </div>
    </div>
  );
};
