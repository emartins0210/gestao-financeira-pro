import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Edit2, DollarSign, TrendingUp, TrendingDown } from "lucide-react";

interface BankAccount {
  id: string;
  bankName: string;
  accountType: string;
  accountNumber: string;
  balance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  lastUpdated: string;
}

export function ManualBankAccounts() {
  const [accounts, setAccounts] = useState<BankAccount[]>([
    {
      id: "1",
      bankName: "Banco do Brasil",
      accountType: "Corrente",
      accountNumber: "****1234",
      balance: 5000,
      monthlyIncome: 8000,
      monthlyExpense: 3500,
      lastUpdated: "Hoje",
    },
    {
      id: "2",
      bankName: "Itaú",
      accountType: "Poupança",
      accountNumber: "****5678",
      balance: 12000,
      monthlyIncome: 0,
      monthlyExpense: 0,
      lastUpdated: "Ontem",
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    bankName: "",
    accountType: "Corrente",
    accountNumber: "",
    balance: 0,
    monthlyIncome: 0,
    monthlyExpense: 0,
  });

  const handleAddAccount = () => {
    if (editingId) {
      // Editar conta existente
      setAccounts(
        accounts.map((acc) =>
          acc.id === editingId
            ? {
                ...acc,
                ...formData,
                lastUpdated: "Agora",
              }
            : acc
        )
      );
      setEditingId(null);
    } else {
      // Adicionar nova conta
      const newAccount: BankAccount = {
        id: Date.now().toString(),
        ...formData,
        lastUpdated: "Agora",
      };
      setAccounts([...accounts, newAccount]);
    }

    // Limpar formulário
    setFormData({
      bankName: "",
      accountType: "Corrente",
      accountNumber: "",
      balance: 0,
      monthlyIncome: 0,
      monthlyExpense: 0,
    });
    setShowForm(false);
  };

  const handleEditAccount = (account: BankAccount) => {
    setFormData({
      bankName: account.bankName,
      accountType: account.accountType,
      accountNumber: account.accountNumber,
      balance: account.balance,
      monthlyIncome: account.monthlyIncome,
      monthlyExpense: account.monthlyExpense,
    });
    setEditingId(account.id);
    setShowForm(true);
  };

  const handleDeleteAccount = (id: string) => {
    setAccounts(accounts.filter((acc) => acc.id !== id));
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
  const totalIncome = accounts.reduce((sum, acc) => sum + acc.monthlyIncome, 0);
  const totalExpense = accounts.reduce((sum, acc) => sum + acc.monthlyExpense, 0);

  return (
    <div className="space-y-6">
      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Saldo Total</p>
                <p className="text-2xl font-bold text-gray-900">
                  R$ {totalBalance.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Receita Mensal</p>
                <p className="text-2xl font-bold text-green-600">
                  R$ {totalIncome.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Despesa Mensal</p>
                <p className="text-2xl font-bold text-red-600">
                  R$ {totalExpense.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </p>
              </div>
              <TrendingDown className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Formulário */}
      {showForm && (
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle>{editingId ? "Editar Conta" : "Adicionar Nova Conta"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Nome do Banco"
                value={formData.bankName}
                onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={formData.accountType}
                onChange={(e) => setFormData({ ...formData, accountType: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option>Corrente</option>
                <option>Poupança</option>
                <option>Investimento</option>
              </select>
              <input
                type="text"
                placeholder="Número da Conta (últimos 4 dígitos)"
                value={formData.accountNumber}
                onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Saldo Atual (R$)"
                value={formData.balance}
                onChange={(e) => setFormData({ ...formData, balance: parseFloat(e.target.value) })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Receita Mensal (R$)"
                value={formData.monthlyIncome}
                onChange={(e) => setFormData({ ...formData, monthlyIncome: parseFloat(e.target.value) })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Despesa Mensal (R$)"
                value={formData.monthlyExpense}
                onChange={(e) => setFormData({ ...formData, monthlyExpense: parseFloat(e.target.value) })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-2 mt-4">
              <button
                onClick={handleAddAccount}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                {editingId ? "Atualizar" : "Adicionar"}
              </button>
              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setFormData({
                    bankName: "",
                    accountType: "Corrente",
                    accountNumber: "",
                    balance: 0,
                    monthlyIncome: 0,
                    monthlyExpense: 0,
                  });
                }}
                className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Botão Adicionar */}
      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Adicionar Nova Conta
        </button>
      )}

      {/* Lista de Contas */}
      <div className="space-y-4">
        {accounts.map((account) => (
          <Card key={account.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-900">{account.bankName}</h3>
                  <p className="text-sm text-gray-600">
                    {account.accountType} • {account.accountNumber}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditAccount(account)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4 text-blue-600" />
                  </button>
                  <button
                    onClick={() => handleDeleteAccount(account.id)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
                <div>
                  <p className="text-xs text-gray-600">Saldo</p>
                  <p className="text-lg font-bold text-gray-900">
                    R$ {account.balance.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Receita/Mês</p>
                  <p className="text-lg font-bold text-green-600">
                    R$ {account.monthlyIncome.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Despesa/Mês</p>
                  <p className="text-lg font-bold text-red-600">
                    R$ {account.monthlyExpense.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </p>
                </div>
              </div>

              <p className="text-xs text-gray-500 mt-4">Atualizado: {account.lastUpdated}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
