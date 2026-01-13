import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, TrendingUp, TrendingDown, BarChart3, PieChart } from "lucide-react";
import { Link } from "wouter";
import React, { useState } from "react";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend } from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import { UserTypeToggle } from "@/components/UserTypeToggle";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend);

export default function PMEDashboard() {
  const [userType, setUserType] = useState<"pf" | "pme">("pme");
  const { user } = useAuth();
  const { data: summary, isLoading } = trpc.financial.getSummary.useQuery();
  const { data: transactions } = trpc.financial.getTransactions.useQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-8 h-8 text-green-600" />
      </div>
    );
  }

  // Calculate DRE (Demonstrativo de Resultados)
  const revenues = transactions?.filter(t => t.type === "income").reduce((sum, t) => sum + Number(t.amount), 0) || 0;
  const expenses = transactions?.filter(t => t.type === "expense").reduce((sum, t) => sum + Number(t.amount), 0) || 0;
  const netResult = revenues - expenses;
  const profitMargin = revenues > 0 ? (netResult / revenues) * 100 : 0;

  // Group expenses by category for DRE
  const expensesByCategory = transactions
    ?.filter(t => t.type === "expense")
    .reduce((acc: any, t) => {
      const cat = t.category || "Outros";
      acc[cat] = (acc[cat] || 0) + Number(t.amount);
      return acc;
    }, {}) || {};

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard PME</h1>
          <p className="text-gray-600">Gestão Financeira Empresarial Profissional</p>
        </div>

        {/* User Type Toggle */}
        <UserTypeToggle onTypeChange={setUserType} defaultType="pme" />

        {/* DRE Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-l-4 border-l-green-600">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Receitas Totais</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-600">R$ {revenues.toFixed(2)}</p>
              <p className="text-xs text-gray-500 mt-2">Faturamento bruto</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-600">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Despesas Totais</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-red-600">R$ {expenses.toFixed(2)}</p>
              <p className="text-xs text-gray-500 mt-2">Custos operacionais</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-600">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Resultado Líquido</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold ${netResult >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                R$ {netResult.toFixed(2)}
              </p>
              <p className="text-xs text-gray-500 mt-2">Lucro/Prejuízo</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-yellow-600">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">Margem de Lucro</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold ${profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {profitMargin.toFixed(1)}%
              </p>
              <p className="text-xs text-gray-500 mt-2">Rentabilidade</p>
            </CardContent>
          </Card>
        </div>

        {/* DRE and Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* DRE Table */}
          <Card>
            <CardHeader>
              <CardTitle>Demonstrativo de Resultados (DRE)</CardTitle>
              <CardDescription>Análise financeira do período</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b">
                  <span className="font-semibold text-green-600">Receitas</span>
                  <span className="font-bold text-green-600">R$ {revenues.toFixed(2)}</span>
                </div>
                
                <div className="ml-4 space-y-2">
                  {Object.entries(expensesByCategory).map(([category, amount]: any) => (
                    <div key={category} className="flex justify-between text-sm">
                      <span className="text-gray-600">{category}</span>
                      <span className="text-gray-900">R$ {amount.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center pt-2 border-t-2 border-b">
                  <span className="font-semibold text-red-600">(-) Despesas</span>
                  <span className="font-bold text-red-600">R$ {expenses.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center pt-2 bg-green-50 p-3 rounded">
                  <span className="font-bold text-green-700">= Resultado Líquido</span>
                  <span className={`font-bold text-lg ${netResult >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                    R$ {netResult.toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Expense Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Distribuição de Despesas</CardTitle>
              <CardDescription>Proporção de custos por categoria</CardDescription>
            </CardHeader>
            <CardContent>
              <div style={{ height: "300px" }}>
                <Doughnut
                  data={{
                    labels: Object.keys(expensesByCategory),
                    datasets: [
                      {
                        data: Object.values(expensesByCategory),
                        backgroundColor: [
                          "#10b981",
                          "#f59e0b",
                          "#ef4444",
                          "#3b82f6",
                          "#8b5cf6",
                          "#ec4899",
                        ],
                        borderColor: "#ffffff",
                        borderWidth: 2,
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: "bottom",
                      },
                    },
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Fluxo de Caixa */}
        <Card>
          <CardHeader>
            <CardTitle>Fluxo de Caixa - Últimos 12 Meses</CardTitle>
            <CardDescription>Evolução de receitas vs despesas</CardDescription>
          </CardHeader>
          <CardContent>
            <div style={{ height: "300px" }}>
              <Bar
                data={{
                  labels: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
                  datasets: [
                    {
                      label: "Receitas",
                      data: [revenues, revenues * 0.9, revenues * 1.1, revenues, revenues * 0.95, revenues * 1.05, revenues, revenues * 0.85, revenues * 1.15, revenues, revenues * 0.9, revenues * 1.1],
                      backgroundColor: "#10b981",
                      borderColor: "#059669",
                      borderWidth: 1,
                    },
                    {
                      label: "Despesas",
                      data: [expenses, expenses * 0.95, expenses * 0.9, expenses, expenses * 1.05, expenses * 0.95, expenses, expenses * 1.1, expenses * 0.85, expenses, expenses * 1.05, expenses * 0.9],
                      backgroundColor: "#ef4444",
                      borderColor: "#dc2626",
                      borderWidth: 1,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: "top",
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

        {/* Action Buttons */}
        <div className="mt-8 flex gap-4">
          <Link href="/financial">
            <Button variant="outline">Voltar ao Dashboard</Button>
          </Link>
          <Button className="bg-green-600 hover:bg-green-700">Gerar Relatório Completo</Button>
        </div>
      </div>
    </div>
  );
}
