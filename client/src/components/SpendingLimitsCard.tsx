import React, { useState, useEffect } from "react";
import { AlertCircle, TrendingUp, Plus } from "lucide-react";
import { trpc } from "../lib/trpc";
import { toast } from "sonner";

interface SpendingGoal {
  id: number;
  category: string;
  monthlyLimit: number;
  currentSpent: number;
  percentageUsed: number;
  remainingBudget: number;
  status: "ok" | "warning" | "exceeded";
  alertThreshold: number;
}

interface SpendingStats {
  totalBudget: number;
  totalSpent: number;
  remainingBudget: number;
  percentageUsed: number;
  categoriesCount: number;
  categories: SpendingGoal[];
}

const DEFAULT_CATEGORIES = [
  "Alimentação",
  "Transporte",
  "Educação",
  "Saúde",
  "Moradia",
  "Mercado",
  "Lazer",
  "Utilidades",
  "Vestuário",
  "Outros"
];

export function SpendingLimitsCard() {
  const [goals, setGoals] = useState<SpendingGoal[]>([]);
  const [stats, setStats] = useState<SpendingStats | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    category: "",
    monthlyLimit: "",
    alertThreshold: 80,
  });

  const getMonthlyGoals = trpc.spendingGoals.getMonthlyGoals.useQuery();
  const getStats = trpc.spendingGoals.getStats.useQuery();
  const createGoal = trpc.spendingGoals.createGoal.useMutation();

  useEffect(() => {
    if (getMonthlyGoals.data) {
      setGoals(getMonthlyGoals.data);
    }
  }, [getMonthlyGoals.data]);

  useEffect(() => {
    if (getStats.data) {
      setStats(getStats.data);
    }
  }, [getStats.data]);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.category || !formData.monthlyLimit) {
      toast.error("Preencha todos os campos");
      return;
    }

    try {
      await createGoal.mutateAsync({
        category: formData.category,
        monthlyLimit: parseFloat(formData.monthlyLimit),
        alertThreshold: formData.alertThreshold,
      });

      toast.success("Meta de gasto criada com sucesso!");
      setFormData({ category: "", monthlyLimit: "", alertThreshold: 80 });
      setShowForm(false);
      getMonthlyGoals.refetch();
      getStats.refetch();
    } catch (error) {
      toast.error("Erro ao criar meta de gasto");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "exceeded":
        return "bg-red-100 border-red-300";
      case "warning":
        return "bg-yellow-100 border-yellow-300";
      default:
        return "bg-green-100 border-green-300";
    }
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return "bg-red-500";
    if (percentage >= 80) return "bg-yellow-500";
    return "bg-green-500";
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-600">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            Metas de Gasto
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Controle seus gastos por categoria
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
        >
          <Plus className="w-4 h-4" />
          Nova Meta
        </button>
      </div>

      {/* Estatísticas Gerais */}
      {stats && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg">
            <p className="text-xs text-gray-600 font-semibold">Orçamento Total</p>
            <p className="text-2xl font-bold text-green-700">
              R$ {stats.totalBudget.toFixed(2)}
            </p>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
            <p className="text-xs text-gray-600 font-semibold">Gasto Atual</p>
            <p className="text-2xl font-bold text-blue-700">
              R$ {stats.totalSpent.toFixed(2)}
            </p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg">
            <p className="text-xs text-gray-600 font-semibold">Disponível</p>
            <p className="text-2xl font-bold text-purple-700">
              R$ {stats.remainingBudget.toFixed(2)}
            </p>
          </div>
        </div>
      )}

      {/* Barra de Progresso Geral */}
      {stats && (
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold text-gray-700">
              Progresso Geral
            </span>
            <span className={`text-sm font-bold ${
              stats.percentageUsed >= 100 ? "text-red-600" :
              stats.percentageUsed >= 80 ? "text-yellow-600" :
              "text-green-600"
            }`}>
              {stats.percentageUsed}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className={`h-full ${getProgressColor(stats.percentageUsed)} transition-all duration-300`}
              style={{ width: `${Math.min(stats.percentageUsed, 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Formulário de Nova Meta */}
      {showForm && (
        <form onSubmit={handleCreateGoal} className="bg-gray-50 p-4 rounded-lg mb-6 border border-gray-200">
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Categoria
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">Selecione uma categoria</option>
                {DEFAULT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Limite Mensal (R$)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.monthlyLimit}
                onChange={(e) => setFormData({ ...formData, monthlyLimit: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Alerta em (%)
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={formData.alertThreshold}
                onChange={(e) => setFormData({ ...formData, alertThreshold: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={createGoal.isPending}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50"
            >
              {createGoal.isPending ? "Criando..." : "Criar Meta"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Lista de Metas */}
      <div className="space-y-3">
        {goals.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>Nenhuma meta de gasto criada ainda</p>
            <p className="text-sm mt-1">Clique em "Nova Meta" para começar</p>
          </div>
        ) : (
          goals.map((goal) => (
            <div
              key={goal.id}
              className={`p-4 rounded-lg border-l-4 transition ${getStatusColor(goal.status)}`}
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-semibold text-gray-800">{goal.category}</h4>
                  <p className="text-xs text-gray-600 mt-1">
                    R$ {goal.currentSpent.toFixed(2)} de R$ {goal.monthlyLimit.toFixed(2)}
                  </p>
                </div>
                <span className={`text-sm font-bold px-2 py-1 rounded ${
                  goal.status === "exceeded" ? "bg-red-200 text-red-800" :
                  goal.status === "warning" ? "bg-yellow-200 text-yellow-800" :
                  "bg-green-200 text-green-800"
                }`}>
                  {goal.percentageUsed}%
                </span>
              </div>
              <div className="w-full bg-gray-300 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full ${getProgressColor(goal.percentageUsed)} transition-all duration-300`}
                  style={{ width: `${Math.min(goal.percentageUsed, 100)}%` }}
                />
              </div>
              {goal.status !== "ok" && (
                <p className="text-xs text-gray-600 mt-2 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {goal.status === "warning" 
                    ? `Atingiu ${goal.alertThreshold}% do limite`
                    : "Limite excedido!"}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
