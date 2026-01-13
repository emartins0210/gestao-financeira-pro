import React, { useState } from "react";
import { trpc } from "../lib/trpc";
import { CreditCard, Plus, Trash2, Edit2 } from "lucide-react";

export function CreditCardsCard() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    cardName: "",
    cardNumber: "",
    cardBrand: "visa" as const,
    limit: 0,
    dueDay: 15,
    closingDay: 10,
  });

  const { data: cards = [] } = trpc.creditCards.getCards.useQuery();
  const { data: stats } = trpc.creditCards.getCardStats.useQuery();
  const createMutation = trpc.creditCards.createCard.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMutation.mutateAsync(formData);
      setFormData({
        cardName: "",
        cardNumber: "",
        cardBrand: "visa",
        limit: 0,
        dueDay: 15,
        closingDay: 10,
      });
      setShowForm(false);
    } catch (error) {
      console.error("Erro ao criar cartão:", error);
    }
  };

  return (
    <div className="bg-white border-2 border-blue-200 rounded-xl shadow-lg p-6 mb-6 hover:shadow-xl transition-shadow">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center">
            <CreditCard className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Cartões de Crédito</h2>
            <p className="text-xs text-gray-600">Gerencie seus cartões e limites</p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-semibold transition-all shadow-md hover:shadow-lg"
        >
          <Plus className="w-4 h-4" />
          Novo Cartão
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 p-4 rounded-lg">
            <p className="text-sm font-medium text-gray-700">Total de Cartões</p>
            <p className="text-3xl font-bold text-blue-700 mt-1">{stats.totalCards}</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 p-4 rounded-lg">
            <p className="text-sm font-medium text-gray-700">Cartões Ativos</p>
            <p className="text-3xl font-bold text-green-700 mt-1">{stats.activeCards}</p>
          </div>
          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200 p-4 rounded-lg">
            <p className="text-sm font-medium text-gray-700">Limite Total</p>
            <p className="text-3xl font-bold text-yellow-700 mt-1">
              R$ {stats.totalLimit.toLocaleString("pt-BR")}
            </p>
          </div>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gradient-to-br from-blue-50 to-white border-2 border-blue-200 p-6 rounded-lg mb-6">
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Nome do Cartão"
              value={formData.cardName}
              onChange={(e) => setFormData({ ...formData, cardName: e.target.value })}
              className="border-2 border-blue-200 rounded px-3 py-2 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none"
              required
            />
            <input
              type="text"
              placeholder="Número do Cartão"
              value={formData.cardNumber}
              onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })}
              className="border-2 border-blue-200 rounded px-3 py-2 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none"
              required
            />
            <select
              value={formData.cardBrand}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  cardBrand: e.target.value as "visa" | "mastercard" | "elo" | "amex" | "other",
                })
              }
              className="border-2 border-blue-200 rounded px-3 py-2 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none"
            >
              <option value="visa">Visa</option>
              <option value="mastercard">Mastercard</option>
              <option value="elo">Elo</option>
              <option value="amex">American Express</option>
              <option value="other">Outro</option>
            </select>
            <input
              type="number"
              placeholder="Limite (R$)"
              value={formData.limit}
              onChange={(e) => setFormData({ ...formData, limit: parseFloat(e.target.value) })}
              className="border-2 border-blue-200 rounded px-3 py-2 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none"
              required
            />
            <input
              type="number"
              placeholder="Dia de Vencimento"
              min="1"
              max="31"
              value={formData.dueDay}
              onChange={(e) => setFormData({ ...formData, dueDay: parseInt(e.target.value) })}
              className="border-2 border-blue-200 rounded px-3 py-2 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none"
            />
            <input
              type="number"
              placeholder="Dia de Fechamento"
              min="1"
              max="31"
              value={formData.closingDay}
              onChange={(e) => setFormData({ ...formData, closingDay: parseInt(e.target.value) })}
              className="border-2 border-blue-200 rounded px-3 py-2 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none"
            />
          </div>
          <div className="flex gap-2 mt-4">
            <button
              type="submit"
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-2 rounded-lg font-semibold transition-all"
            >
              Criar Cartão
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

      {cards.length === 0 ? (
        <div className="text-center py-12 bg-gradient-to-br from-blue-50 to-white rounded-lg border-2 border-dashed border-blue-200">
          <CreditCard className="w-12 h-12 text-blue-300 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">Nenhum cartão cadastrado</p>
          <p className="text-sm text-gray-500 mt-1">Clique em "Novo Cartão" para adicionar um cartão de crédito</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((card) => (
            <div key={card.id} className="border-2 border-blue-200 rounded-lg p-4 bg-gradient-to-br from-blue-50 to-blue-100 hover:shadow-md transition-all">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-semibold text-gray-900">{card.cardName}</p>
                  <p className="text-sm text-gray-600 font-medium">{card.cardBrand.toUpperCase()}</p>
                </div>
                <div className="flex gap-2">
                  <button className="text-blue-600 hover:text-blue-800 hover:bg-blue-200 p-2 rounded transition-all">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button className="text-red-600 hover:text-red-800 hover:bg-red-100 p-2 rounded transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="space-y-2 bg-white bg-opacity-50 p-3 rounded">
                <p className="text-sm">
                  <span className="text-gray-600 font-medium">Número:</span> <span className="font-mono">****{card.cardNumber.slice(-4)}</span>
                </p>
                <p className="text-sm">
                  <span className="text-gray-600 font-medium">Limite:</span> <span className="font-bold text-blue-700">R$ {card.limit.toLocaleString("pt-BR")}</span>
                </p>
                <p className="text-sm">
                  <span className="text-gray-600 font-medium">Vencimento:</span> Dia {card.dueDay}
                </p>
                <p className="text-sm">
                  <span className="text-gray-600 font-medium">Fechamento:</span> Dia {card.closingDay}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
