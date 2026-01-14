import React, { useState } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from "recharts";

interface AnalyticsData {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
  projection: number;
}

const AdvancedAnalyticsDashboard: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<"3m" | "6m" | "12m">("6m");
  const [comparisonMode, setComparisonMode] = useState<"period" | "category">("period");

  // Dados mockados - em produção viriam do banco
  const analyticsData: AnalyticsData[] = [
    { month: "Jul 2025", revenue: 8500, expenses: 5200, profit: 3300, projection: 8800 },
    { month: "Ago 2025", revenue: 9200, expenses: 5800, profit: 3400, projection: 9100 },
    { month: "Set 2025", revenue: 8800, expenses: 5500, profit: 3300, projection: 9400 },
    { month: "Out 2025", revenue: 10200, expenses: 6200, profit: 4000, projection: 9700 },
    { month: "Nov 2025", revenue: 11500, expenses: 6800, profit: 4700, projection: 10200 },
    { month: "Dez 2025", revenue: 13200, expenses: 7500, profit: 5700, projection: 10800 },
    { month: "Jan 2026", revenue: 12800, expenses: 7200, profit: 5600, projection: 11500 },
  ];

  const projectionData = [
    { month: "Jan 2026", actual: 12800, projected: 11500 },
    { month: "Fev 2026", actual: null, projected: 12200 },
    { month: "Mar 2026", actual: null, projected: 12800 },
    { month: "Abr 2026", actual: null, projected: 13500 },
    { month: "Mai 2026", actual: null, projected: 14200 },
    { month: "Jun 2026", actual: null, projected: 15000 },
    { month: "Jul 2026", actual: null, projected: 15800 },
    { month: "Ago 2026", actual: null, projected: 16500 },
    { month: "Set 2026", actual: null, projected: 17200 },
    { month: "Out 2026", actual: null, projected: 18000 },
    { month: "Nov 2026", actual: null, projected: 18800 },
    { month: "Dez 2026", actual: null, projected: 19500 },
  ];

  const trendData = [
    { name: "Receita", trend: 12.5, previous: 8.2, change: "+4.3%" },
    { name: "Despesas", trend: 8.3, previous: 7.1, change: "+1.2%" },
    { name: "Lucro", trend: 4.2, previous: 1.1, change: "+3.1%" },
    { name: "Margem", trend: 32.8, previous: 28.5, change: "+4.3%" },
  ];

  const periodComparison = [
    { period: "Últimos 3 meses", revenue: 29500, expenses: 17500, profit: 12000, growth: "+8.5%" },
    { period: "3 meses anteriores", revenue: 27200, expenses: 16800, profit: 10400, growth: "+5.2%" },
  ];

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg">
      {/* Header com Filtros */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">📊 Análise Avançada</h2>
          <p className="text-gray-600 mt-1">Comparação de períodos, projeções e tendências</p>
        </div>
        <div className="flex gap-2">
          {(["3m", "6m", "12m"] as const).map((period) => (
            <button
              key={period}
              onClick={() => setSelectedPeriod(period)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                selectedPeriod === period
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              {period === "3m" ? "3 Meses" : period === "6m" ? "6 Meses" : "12 Meses"}
            </button>
          ))}
        </div>
      </div>

      {/* KPIs de Tendência */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {trendData.map((item) => (
          <div key={item.name} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <p className="text-gray-600 text-sm font-medium">{item.name}</p>
            <div className="mt-2 flex items-end justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">{item.trend}%</p>
                <p className="text-xs text-gray-500 mt-1">Anterior: {item.previous}%</p>
              </div>
              <span className={`text-sm font-semibold ${item.change.startsWith("+") ? "text-green-600" : "text-red-600"}`}>
                {item.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Gráfico de Evolução com Projeção */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📈 Evolução de Receita vs Despesas</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={analyticsData}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey="revenue" stroke="#10b981" fillOpacity={1} fill="url(#colorRevenue)" name="Receita" />
            <Area type="monotone" dataKey="expenses" stroke="#ef4444" fillOpacity={1} fill="url(#colorExpenses)" name="Despesas" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico de Projeção */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">🔮 Projeção de Receita (12 Meses)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={projectionData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="actual" stroke="#3b82f6" strokeWidth={2} name="Valor Real" connectNulls />
            <Line type="monotone" dataKey="projected" stroke="#8b5cf6" strokeWidth={2} strokeDasharray="5 5" name="Projeção" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Comparação de Períodos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de Comparação */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">📊 Comparação de Períodos</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={periodComparison}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="revenue" fill="#10b981" name="Receita" />
              <Bar dataKey="expenses" fill="#ef4444" name="Despesas" />
              <Bar dataKey="profit" fill="#3b82f6" name="Lucro" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tabela de Comparação */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">📋 Detalhes da Comparação</h3>
          <div className="space-y-3">
            {periodComparison.map((item, idx) => (
              <div key={idx} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <p className="font-medium text-gray-900">{item.period}</p>
                  <span className="text-green-600 font-semibold text-sm">{item.growth}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <p className="text-gray-600">Receita</p>
                    <p className="font-semibold text-gray-900">R$ {item.revenue.toLocaleString("pt-BR")}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Despesas</p>
                    <p className="font-semibold text-gray-900">R$ {item.expenses.toLocaleString("pt-BR")}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Lucro</p>
                    <p className="font-semibold text-gray-900">R$ {item.profit.toLocaleString("pt-BR")}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Insights e Recomendações */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-3">💡 Insights e Recomendações</h3>
        <ul className="space-y-2 text-sm">
          <li>✅ Receita cresceu 12.5% em relação ao período anterior</li>
          <li>⚠️ Despesas aumentaram 8.3% - considere revisar custos operacionais</li>
          <li>📈 Lucro cresceu 4.2% apesar do aumento de despesas</li>
          <li>🎯 Projeção indica crescimento de 17% para os próximos 6 meses</li>
        </ul>
      </div>
    </div>
  );
};

export default AdvancedAnalyticsDashboard;
