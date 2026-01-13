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
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Landmark className="w-6 h-6 text-green-600" />
          <h2 className="text-xl font-bold">Contas Bancárias</h2>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700"
        >
          <Plus className="w-4 h-4" />
          Nova Conta
        </button>
      </div>

      {balanceData && (
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Saldo Total</p>
            <p className="text-2xl font-bold text-green-600">
              R$ {balanceData.totalBalance.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Número de Contas</p>
            <p className="text-2xl font-bold text-blue-600">{balanceData.accountCount}</p>
          </div>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-50 p-4 rounded-lg mb-6">
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Nome da Conta"
              value={formData.accountName}
              onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="text"
              placeholder="Nome do Banco"
              value={formData.bankName}
              onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="text"
              placeholder="Número da Conta"
              value={formData.accountNumber}
              onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
              className="border rounded px-3 py-2"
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
              className="border rounded px-3 py-2"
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
              className="border rounded px-3 py-2 col-span-2"
            />
          </div>
          <div className="flex gap-2 mt-4">
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            >
              Criar Conta
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {!balanceData || balanceData.accountCount === 0 ? (
        <p className="text-gray-500 text-center py-8">Nenhuma conta cadastrada</p>
      ) : (
        <div className="space-y-3">
          {balanceData.accounts.map((account) => (
            <div key={account.id} className="border rounded-lg p-4 bg-gradient-to-r from-green-50 to-blue-50 flex justify-between items-center">
              <div>
                <p className="font-semibold text-gray-800">{account.accountName}</p>
                <p className="text-sm text-gray-600">Saldo: R$ {account.balance.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="flex gap-2">
                <button className="text-blue-600 hover:text-blue-800">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button className="text-red-600 hover:text-red-800">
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
