import React, { useState } from "react";
import { trpc } from "../lib/trpc";
import { Landmark, Plus, Trash2, Edit2 } from "lucide-react";

export function BankAccountsCard() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    accountName: "",
    bankName: "",
    accountNumber: "",
    accountType: "checking" as const,
    initialBalance: 0,
  });

  const { data: balanceData } = trpc.bankAccounts.getTotalBalance.useQuery();
  const createMutation = trpc.bankAccounts.createAccount.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMutation.mutateAsync(formData);
      setFormData({
        accountName: "",
        bankName: "",
        accountNumber: "",
        accountType: "checking",
        initialBalance: 0,
      });
      setShowForm(false);
    } catch (error) {
      console.error("Erro ao criar conta:", error);
    }
  };

  return (
    <div className="bg-white border-2 border-green-200 rounded-xl shadow-lg p-6 mb-6 hover:shadow-xl transition-shadow">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-green-200 rounded-lg flex items-center justify-center">
            <Landmark className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Contas Bancárias</h2>
            <p className="text-xs text-gray-600">Gerencie suas contas e saldos</p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-semibold transition-all shadow-md hover:shadow-lg"
        >
          <Plus className="w-4 h-4" />
          Nova Conta
        </button>
      </div>

      {balanceData && (
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 p-4 rounded-lg">
            <p className="text-sm font-medium text-gray-700">Saldo Total</p>
            <p className="text-3xl font-bold text-green-700 mt-1">
              R$ {balanceData.totalBalance.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 p-4 rounded-lg">
            <p className="text-sm font-medium text-gray-700">Número de Contas</p>
            <p className="text-3xl font-bold text-blue-700 mt-1">{balanceData.accountCount}</p>
          </div>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gradient-to-br from-green-50 to-white border-2 border-green-200 p-6 rounded-lg mb-6">
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Nome da Conta"
              value={formData.accountName}
              onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
              className="border-2 border-green-200 rounded px-3 py-2 focus:border-green-600 focus:ring-2 focus:ring-green-100 focus:outline-none"
              required
            />
            <input
              type="text"
              placeholder="Nome do Banco"
              value={formData.bankName}
              onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
              className="border-2 border-green-200 rounded px-3 py-2 focus:border-green-600 focus:ring-2 focus:ring-green-100 focus:outline-none"
              required
            />
            <input
              type="text"
              placeholder="Número da Conta"
              value={formData.accountNumber}
              onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
              className="border-2 border-green-200 rounded px-3 py-2 focus:border-green-600 focus:ring-2 focus:ring-green-100 focus:outline-none"
              required
            />
            <select
              value={formData.accountType}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  accountType: e.target.value as "checking" | "savings" | "investment",
                })
              }
              className="border-2 border-green-200 rounded px-3 py-2 focus:border-green-600 focus:ring-2 focus:ring-green-100 focus:outline-none"
            >
              <option value="checking">Conta Corrente</option>
              <option value="savings">Poupança</option>
              <option value="investment">Investimento</option>
            </select>
            <input
              type="number"
              placeholder="Saldo Inicial (R$)"
              value={formData.initialBalance}
              onChange={(e) => setFormData({ ...formData, initialBalance: parseFloat(e.target.value) })}
              className="border-2 border-green-200 rounded px-3 py-2 focus:border-green-600 focus:ring-2 focus:ring-green-100 focus:outline-none col-span-2"
            />
          </div>
          <div className="flex gap-2 mt-4">
            <button
              type="submit"
              className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-4 py-2 rounded-lg font-semibold transition-all"
            >
              Criar Conta
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg font-semibold transition-all"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {!balanceData || balanceData.accountCount === 0 ? (
        <div className="text-center py-12 bg-gradient-to-br from-green-50 to-white rounded-lg border-2 border-dashed border-green-200">
          <Landmark className="w-12 h-12 text-green-300 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">Nenhuma conta cadastrada</p>
          <p className="text-sm text-gray-500 mt-1">Clique em "Nova Conta" para adicionar uma conta bancária</p>
        </div>
      ) : (
        <div className="space-y-3">
          {balanceData.accounts.map((account) => (
            <div key={account.id} className="border-2 border-green-200 rounded-lg p-4 bg-gradient-to-r from-green-50 to-green-100 hover:shadow-md transition-all flex justify-between items-center">
              <div>
                <p className="font-semibold text-gray-900">{account.accountName}</p>
                <p className="text-sm text-gray-600">Saldo: <span className="font-bold text-green-700">R$ {account.balance.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span></p>
              </div>
              <div className="flex gap-2">
                <button className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 p-2 rounded transition-all">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button className="text-red-600 hover:text-red-800 hover:bg-red-50 p-2 rounded transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
