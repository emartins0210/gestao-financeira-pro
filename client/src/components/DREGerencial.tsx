import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface DREData {
  month: string;
  revenue: number;
  cogs: number;
  grossProfit: number;
  operatingExpenses: number;
  operatingIncome: number;
  financialExpenses: number;
  netIncome: number;
}

export function DREGerencial() {
  const [selectedPeriod, setSelectedPeriod] = useState("12months");

  // Dados simulados - em produção viriam do backend
  const dreData: DREData[] = [
    {
      month: "Jan",
      revenue: 50000,
      cogs: 20000,
      grossProfit: 30000,
      operatingExpenses: 15000,
      operatingIncome: 15000,
      financialExpenses: 2000,
      netIncome: 13000,
    },
    {
      month: "Fev",
      revenue: 55000,
      cogs: 22000,
      grossProfit: 33000,
      operatingExpenses: 16000,
      operatingIncome: 17000,
      financialExpenses: 2000,
      netIncome: 15000,
    },
    {
      month: "Mar",
      revenue: 60000,
      cogs: 24000,
      grossProfit: 36000,
      operatingExpenses: 17000,
      operatingIncome: 19000,
      financialExpenses: 2000,
      netIncome: 17000,
    },
    {
      month: "Abr",
      revenue: 58000,
      cogs: 23000,
      grossProfit: 35000,
      operatingExpenses: 16500,
      operatingIncome: 18500,
      financialExpenses: 2000,
      netIncome: 16500,
    },
    {
      month: "Mai",
      revenue: 62000,
      cogs: 25000,
      grossProfit: 37000,
      operatingExpenses: 17500,
      operatingIncome: 19500,
      financialExpenses: 2000,
      netIncome: 17500,
    },
    {
      month: "Jun",
      revenue: 65000,
      cogs: 26000,
      grossProfit: 39000,
      operatingExpenses: 18000,
      operatingIncome: 21000,
      financialExpenses: 2000,
      netIncome: 19000,
    },
  ];

  const latestMonth = dreData[dreData.length - 1];
  const previousMonth = dreData[dreData.length - 2];

  const revenueGrowth = ((latestMonth.revenue - previousMonth.revenue) / previousMonth.revenue * 100).toFixed(1);
  const profitMargin = ((latestMonth.netIncome / latestMonth.revenue) * 100).toFixed(1);
  const grossMargin = ((latestMonth.grossProfit / latestMonth.revenue) * 100).toFixed(1);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>DRE Gerencial</CardTitle>
              <CardDescription>Demonstração de Resultado do Exercício</CardDescription>
            </div>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-3 py-2 border rounded-lg"
            >
              <option value="3months">Últimos 3 meses</option>
              <option value="6months">Últimos 6 meses</option>
              <option value="12months">Últimos 12 meses</option>
            </select>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Receita Total</p>
              <p className="text-2xl font-bold text-blue-600">R$ {(latestMonth.revenue / 1000).toFixed(1)}k</p>
              <p className="text-xs text-green-600 mt-1">+{revenueGrowth}% vs mês anterior</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Lucro Líquido</p>
              <p className="text-2xl font-bold text-green-600">R$ {(latestMonth.netIncome / 1000).toFixed(1)}k</p>
              <p className="text-xs text-gray-600 mt-1">Margem: {profitMargin}%</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Margem Bruta</p>
              <p className="text-2xl font-bold text-purple-600">{grossMargin}%</p>
              <p className="text-xs text-gray-600 mt-1">R$ {(latestMonth.grossProfit / 1000).toFixed(1)}k</p>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Despesas Operacionais</p>
              <p className="text-2xl font-bold text-orange-600">R$ {(latestMonth.operatingExpenses / 1000).toFixed(1)}k</p>
              <p className="text-xs text-gray-600 mt-1">{((latestMonth.operatingExpenses / latestMonth.revenue) * 100).toFixed(1)}% da receita</p>
            </div>
          </div>

          {/* Gráfico de Evolução */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-4">Evolução da Receita vs Lucro Líquido</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dreData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => `R$ ${(value / 1000).toFixed(1)}k`} />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#3b82f6" name="Receita" strokeWidth={2} />
                <Line type="monotone" dataKey="netIncome" stroke="#10b981" name="Lucro Líquido" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Tabela DRE */}
          <div className="bg-gray-50 p-4 rounded-lg overflow-x-auto">
            <h3 className="font-semibold mb-4">Detalhamento Mensal</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-gray-300">
                  <th className="text-left py-2 px-2">Mês</th>
                  <th className="text-right py-2 px-2">Receita</th>
                  <th className="text-right py-2 px-2">CMV</th>
                  <th className="text-right py-2 px-2">Lucro Bruto</th>
                  <th className="text-right py-2 px-2">Desp. Oper.</th>
                  <th className="text-right py-2 px-2">Lucro Operacional</th>
                  <th className="text-right py-2 px-2">Desp. Financeiras</th>
                  <th className="text-right py-2 px-2 font-bold">Lucro Líquido</th>
                </tr>
              </thead>
              <tbody>
                {dreData.map((row, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-gray-100"}>
                    <td className="py-2 px-2">{row.month}</td>
                    <td className="text-right py-2 px-2">R$ {(row.revenue / 1000).toFixed(1)}k</td>
                    <td className="text-right py-2 px-2">R$ {(row.cogs / 1000).toFixed(1)}k</td>
                    <td className="text-right py-2 px-2 text-green-600">R$ {(row.grossProfit / 1000).toFixed(1)}k</td>
                    <td className="text-right py-2 px-2">R$ {(row.operatingExpenses / 1000).toFixed(1)}k</td>
                    <td className="text-right py-2 px-2">R$ {(row.operatingIncome / 1000).toFixed(1)}k</td>
                    <td className="text-right py-2 px-2">R$ {(row.financialExpenses / 1000).toFixed(1)}k</td>
                    <td className="text-right py-2 px-2 font-bold text-green-600">R$ {(row.netIncome / 1000).toFixed(1)}k</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Composição de Despesas */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-4">Composição de Despesas (Mês Atual)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={[{
                    name: "Despesas",
                    "CMV": latestMonth.cogs,
                    "Operacionais": latestMonth.operatingExpenses,
                    "Financeiras": latestMonth.financialExpenses,
                  }]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => `R$ ${(value / 1000).toFixed(1)}k`} />
                    <Legend />
                    <Bar dataKey="CMV" fill="#ef4444" />
                    <Bar dataKey="Operacionais" fill="#f97316" />
                    <Bar dataKey="Financeiras" fill="#eab308" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-white rounded border-l-4 border-red-500">
                  <span>Custo de Mercadoria Vendida</span>
                  <span className="font-semibold">R$ {(latestMonth.cogs / 1000).toFixed(1)}k</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white rounded border-l-4 border-orange-500">
                  <span>Despesas Operacionais</span>
                  <span className="font-semibold">R$ {(latestMonth.operatingExpenses / 1000).toFixed(1)}k</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white rounded border-l-4 border-yellow-500">
                  <span>Despesas Financeiras</span>
                  <span className="font-semibold">R$ {(latestMonth.financialExpenses / 1000).toFixed(1)}k</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-50 rounded border-l-4 border-green-500">
                  <span className="font-semibold">Total de Despesas</span>
                  <span className="font-bold text-green-600">R$ {((latestMonth.cogs + latestMonth.operatingExpenses + latestMonth.financialExpenses) / 1000).toFixed(1)}k</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
