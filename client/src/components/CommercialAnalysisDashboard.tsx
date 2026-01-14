import { useMemo } from "react";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import { trpc } from "../lib/trpc";

export default function CommercialAnalysisDashboard() {
  const { data: quotes } = trpc.quotes.getQuotes.useQuery();
  const { data: orders } = trpc.orders.getOrders.useQuery();
  const { data: commissions } = trpc.commissions.getCommissions.useQuery();

  // Calcular estatísticas de pipeline
  const pipelineStats = useMemo(() => {
    if (!quotes) return { pending: 0, approved: 0, rejected: 0, total: 0 };
    
    const stats = {
      pending: quotes.filter(q => q.status === "pending").length,
      approved: quotes.filter(q => q.status === "approved").length,
      rejected: quotes.filter(q => q.status === "rejected").length,
      total: quotes.length,
    };
    return stats;
  }, [quotes]);

  // Calcular taxa de conversão
  const conversionRate = useMemo(() => {
    if (!quotes || quotes.length === 0) return 0;
    const approved = quotes.filter(q => q.status === "approved").length;
    return ((approved / quotes.length) * 100).toFixed(2);
  }, [quotes]);

  // Calcular comissões por vendedor
  const commissionsByVendor = useMemo(() => {
    if (!commissions) return {};
    
    const grouped: Record<number, { total: number; count: number }> = {};
    commissions.forEach(c => {
      if (!grouped[c.vendorId]) {
        grouped[c.vendorId] = { total: 0, count: 0 };
      }
      grouped[c.vendorId].total += c.amount || 0;
      grouped[c.vendorId].count += 1;
    });
    return grouped;
  }, [commissions]);

  // Dados para gráfico de pipeline
  const pipelineChartData = {
    labels: ["Pendentes", "Aprovados", "Rejeitados"],
    datasets: [
      {
        label: "Orçamentos",
        data: [pipelineStats.pending, pipelineStats.approved, pipelineStats.rejected],
        backgroundColor: ["#FCD34D", "#10B981", "#EF4444"],
        borderColor: ["#F59E0B", "#059669", "#DC2626"],
        borderWidth: 2,
      },
    ],
  };

  // Dados para gráfico de comissões
  const commissionsChartData = {
    labels: Object.keys(commissionsByVendor).map(v => `Vendedor ${v}`),
    datasets: [
      {
        label: "Comissões (R$)",
        data: Object.values(commissionsByVendor).map(v => v.total),
        backgroundColor: "#3B82F6",
        borderColor: "#1E40AF",
        borderWidth: 2,
      },
    ],
  };

  // Dados para gráfico de receita
  const revenueChartData = {
    labels: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"],
    datasets: [
      {
        label: "Receita de Vendas (R$)",
        data: [12000, 15000, 18000, 16000, 20000, 22000],
        borderColor: "#10B981",
        backgroundColor: "rgba(16, 185, 129, 0.1)",
        borderWidth: 2,
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-6">Análise Comercial</h2>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="bg-blue-50 p-4 rounded">
          <p className="text-sm text-gray-600">Total de Orçamentos</p>
          <p className="text-2xl font-bold text-blue-600">{pipelineStats.total}</p>
        </div>
        <div className="bg-yellow-50 p-4 rounded">
          <p className="text-sm text-gray-600">Pendentes</p>
          <p className="text-2xl font-bold text-yellow-600">{pipelineStats.pending}</p>
        </div>
        <div className="bg-green-50 p-4 rounded">
          <p className="text-sm text-gray-600">Taxa de Conversão</p>
          <p className="text-2xl font-bold text-green-600">{conversionRate}%</p>
        </div>
        <div className="bg-purple-50 p-4 rounded">
          <p className="text-sm text-gray-600">Total de Pedidos</p>
          <p className="text-2xl font-bold text-purple-600">{orders?.length || 0}</p>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        {/* Pipeline */}
        <div className="bg-gray-50 p-4 rounded">
          <h3 className="font-bold mb-4">Pipeline de Orçamentos</h3>
          <div style={{ height: "300px" }}>
            <Doughnut data={pipelineChartData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>

        {/* Comissões por Vendedor */}
        <div className="bg-gray-50 p-4 rounded">
          <h3 className="font-bold mb-4">Comissões por Vendedor</h3>
          <div style={{ height: "300px" }}>
            <Bar data={commissionsChartData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>

        {/* Evolução de Receita */}
        <div className="bg-gray-50 p-4 rounded">
          <h3 className="font-bold mb-4">Evolução de Receita</h3>
          <div style={{ height: "300px" }}>
            <Line data={revenueChartData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>
      </div>

      {/* Tabela de Comissões */}
      <div className="bg-gray-50 p-4 rounded">
        <h3 className="font-bold mb-4">Ranking de Comissões</h3>
        <table className="w-full text-sm">
          <thead className="bg-gray-200">
            <tr>
              <th className="px-4 py-2 text-left">Vendedor</th>
              <th className="px-4 py-2 text-right">Comissões</th>
              <th className="px-4 py-2 text-right">Quantidade</th>
              <th className="px-4 py-2 text-right">Média</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(commissionsByVendor).map(([vendorId, data]) => (
              <tr key={vendorId} className="border-b hover:bg-gray-100">
                <td className="px-4 py-2">Vendedor {vendorId}</td>
                <td className="px-4 py-2 text-right font-bold">
                  R$ {data.total.toLocaleString("pt-BR")}
                </td>
                <td className="px-4 py-2 text-right">{data.count}</td>
                <td className="px-4 py-2 text-right">
                  R$ {(data.total / data.count).toLocaleString("pt-BR")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
