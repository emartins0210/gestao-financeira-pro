import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Download, Filter, TrendingUp, TrendingDown } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface ExtractedTransaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  source: "manual" | "ocr" | "boleto";
  confidence: number;
}

interface ExtractAnalysis {
  totalTransactions: number;
  totalIncome: number;
  totalExpense: number;
  transactions: ExtractedTransaction[];
  analysis: {
    topCategories: { category: string; amount: number }[];
    averageTransaction: number;
    trends: string;
  };
}

export default function BankStatementAnalysis() {
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [filterCategory, setFilterCategory] = useState("");
  const [selectedTransactions, setSelectedTransactions] = useState<string[]>([]);

  const getAnalysis = trpc.bankStatement.analyzeStatements.useQuery(
    { startDate: dateRange.start, endDate: dateRange.end },
    { enabled: !!dateRange.start && !!dateRange.end }
  );

  const importTransactions = trpc.bankStatement.importExtractedTransactions.useMutation();

  const handleImport = async () => {
    if (selectedTransactions.length === 0) {
      toast.error("Selecione pelo menos uma transação");
      return;
    }

    try {
      await importTransactions.mutateAsync({
        transactionIds: selectedTransactions,
      });
      toast.success(`${selectedTransactions.length} transações importadas!`);
      setSelectedTransactions([]);
      getAnalysis.refetch();
    } catch (error) {
      toast.error("Erro ao importar transações");
    }
  };

  const handleExport = async () => {
    if (!getAnalysis.data) return;
    
    try {
      const csv = generateCSV(getAnalysis.data.transactions);
      const blob = new Blob([csv], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `analise_extratos_${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      toast.success("Análise exportada com sucesso!");
    } catch (error) {
      toast.error("Erro ao exportar análise");
    }
  };

  const generateCSV = (transactions: ExtractedTransaction[]) => {
    const headers = ["Data", "Descrição", "Valor", "Tipo", "Categoria", "Confiança"];
    const rows = transactions.map((t) => [
      t.date,
      t.description,
      t.amount.toFixed(2),
      t.type === "income" ? "Receita" : "Despesa",
      t.category,
      `${(t.confidence * 100).toFixed(0)}%`,
    ]);

    return [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");
  };

  const filteredTransactions = getAnalysis.data?.transactions.filter((t) =>
    !filterCategory || t.category === filterCategory
  ) || [];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Análise de Extratos</h1>
          <p className="text-gray-600 mt-2">Analise e importe transações de extratos bancários</p>
        </div>

        {/* Filtros */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filtros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Data Inicial
                </label>
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Data Final
                </label>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Categoria
                </label>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Todas</option>
                  <option value="Alimentação">Alimentação</option>
                  <option value="Transporte">Transporte</option>
                  <option value="Saúde">Saúde</option>
                  <option value="Educação">Educação</option>
                  <option value="Outros">Outros</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Estatísticas */}
        {getAnalysis.data && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Total de Transações</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-gray-900">
                  {getAnalysis.data.totalTransactions}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  Receitas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-green-600">
                  R$ {getAnalysis.data.totalIncome.toFixed(2)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-red-600" />
                  Despesas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-red-600">
                  R$ {getAnalysis.data.totalExpense.toFixed(2)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Saldo</CardTitle>
              </CardHeader>
              <CardContent>
                <p className={`text-3xl font-bold ${
                  getAnalysis.data.totalIncome - getAnalysis.data.totalExpense >= 0
                    ? "text-green-600"
                    : "text-red-600"
                }`}>
                  R$ {(getAnalysis.data.totalIncome - getAnalysis.data.totalExpense).toFixed(2)}
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Transações */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Transações Extraídas</CardTitle>
                <CardDescription>
                  Selecione as transações para importar ao seu dashboard
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleExport}
                  disabled={!getAnalysis.data || getAnalysis.data.transactions.length === 0}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Exportar
                </Button>
                <Button
                  onClick={handleImport}
                  disabled={selectedTransactions.length === 0 || importTransactions.isPending}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {importTransactions.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Importando...
                    </>
                  ) : (
                    `Importar (${selectedTransactions.length})`
                  )}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {getAnalysis.isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-green-600" />
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>Nenhuma transação encontrada</p>
                <p className="text-sm mt-1">Selecione um período para analisar</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="px-4 py-3 text-left">
                        <input
                          type="checkbox"
                          checked={selectedTransactions.length === filteredTransactions.length}
                          onChange={(e) =>
                            setSelectedTransactions(
                              e.target.checked
                                ? filteredTransactions.map((t) => t.id)
                                : []
                            )
                          }
                          className="w-4 h-4"
                        />
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                        Data
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                        Descrição
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                        Categoria
                      </th>
                      <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                        Valor
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                        Confiança
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.map((transaction) => (
                      <tr
                        key={transaction.id}
                        className="border-b border-gray-100 hover:bg-gray-50"
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedTransactions.includes(transaction.id)}
                            onChange={(e) =>
                              setSelectedTransactions(
                                e.target.checked
                                  ? [...selectedTransactions, transaction.id]
                                  : selectedTransactions.filter((id) => id !== transaction.id)
                              )
                            }
                            className="w-4 h-4"
                          />
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">{transaction.date}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {transaction.description}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                            {transaction.category}
                          </span>
                        </td>
                        <td className={`px-4 py-3 text-sm font-semibold text-right ${
                          transaction.type === "income" ? "text-green-600" : "text-red-600"
                        }`}>
                          {transaction.type === "income" ? "+" : "-"}
                          R$ {Math.abs(transaction.amount).toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-green-600 h-2 rounded-full"
                                style={{ width: `${transaction.confidence * 100}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-600">
                              {(transaction.confidence * 100).toFixed(0)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
