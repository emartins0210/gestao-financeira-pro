import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { Link } from "wouter";

export default function Financial() {
  const { user } = useAuth();
  const { data: summary, isLoading } = trpc.financial.getSummary.useQuery();
  const { data: transactions } = trpc.financial.getTransactions.useQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  const healthScore = summary ? Math.min(100, Math.max(0, 50 + (summary.balance / 1000))) : 0;
  const healthColor = healthScore >= 70 ? "text-green-600" : healthScore >= 40 ? "text-yellow-600" : "text-red-600";

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/">
            <Button variant="outline" size="sm" className="mb-4">← Voltar</Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Financeiro</h1>
          <p className="text-gray-600 mt-2">Gerencie suas finanças pessoais ou empresariais</p>
        </div>

        {/* Health Score */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Saúde Financeira</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                <div className={`text-3xl font-bold ${healthColor}`}>{Math.round(healthScore)}%</div>
                  <p className="text-xs text-gray-600 mt-1">Termômetro de saúde</p>
                </div>
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                  <DollarSign className="w-8 h-8 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Receitas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-green-700">R$ {(summary?.totalIncome || 0).toFixed(2)}</p>
                  <p className="text-xs text-gray-600 mt-1">Total de receitas</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-700" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Despesas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-red-600">R$ {(summary?.totalExpense || 0).toFixed(2)}</p>
                  <p className="text-xs text-gray-600 mt-1">Total de despesas</p>
                </div>
                <TrendingDown className="w-8 h-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Balance */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Saldo</CardTitle>
            <CardDescription>Diferença entre receitas e despesas</CardDescription>
          </CardHeader>
          <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-4xl font-bold ${summary && summary.balance >= 0 ? "text-green-700" : "text-red-600"}`}>
                  R$ {(summary?.balance || 0).toFixed(2)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Receitas: <span className="font-semibold text-green-700">R$ {(summary?.totalIncome || 0).toFixed(2)}</span></p>
                <p className="text-sm text-gray-600">Despesas: <span className="font-semibold text-red-600">R$ {(summary?.totalExpense || 0).toFixed(2)}</span></p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Transactions */}
        <Card>
          <CardHeader>
            <CardTitle>Últimas Transações</CardTitle>
            <CardDescription>Histórico de movimentações financeiras</CardDescription>
          </CardHeader>
          <CardContent>
            {transactions && transactions.length > 0 ? (
              <div className="space-y-4">
                {transactions.slice(0, 10).map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-green-50">
                    <div>
                      <p className="font-medium">{transaction.category}</p>
                      <p className="text-sm text-gray-600">{transaction.description}</p>
                    </div>
                    <div className="text-right">
                      <p className={`font-semibold ${transaction.type === "income" ? "text-green-700" : "text-red-600"}`}>
                        {transaction.type === "income" ? "+" : "-"} R$ {transaction.amount.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-600">{new Date(transaction.date).toLocaleDateString("pt-BR")}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 text-center py-8">Nenhuma transação registrada</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
