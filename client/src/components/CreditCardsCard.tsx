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
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <CreditCard className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-bold">Cartões de Crédito</h2>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Novo Cartão
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Total de Cartões</p>
            <p className="text-2xl font-bold text-blue-600">{stats.totalCards}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Cartões Ativos</p>
            <p className="text-2xl font-bold text-green-600">{stats.activeCards}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Limite Total</p>
            <p className="text-2xl font-bold text-purple-600">
              R$ {stats.totalLimit.toLocaleString("pt-BR")}
            </p>
          </div>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-50 p-4 rounded-lg mb-6">
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Nome do Cartão"
              value={formData.cardName}
              onChange={(e) => setFormData({ ...formData, cardName: e.target.value })}
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="text"
              placeholder="Número do Cartão"
              value={formData.cardNumber}
              onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })}
              className="border rounded px-3 py-2"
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
              className="border rounded px-3 py-2"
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
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="number"
              placeholder="Dia de Vencimento"
              min="1"
              max="31"
              value={formData.dueDay}
              onChange={(e) => setFormData({ ...formData, dueDay: parseInt(e.target.value) })}
              className="border rounded px-3 py-2"
            />
            <input
              type="number"
              placeholder="Dia de Fechamento"
              min="1"
              max="31"
              value={formData.closingDay}
              onChange={(e) => setFormData({ ...formData, closingDay: parseInt(e.target.value) })}
              className="border rounded px-3 py-2"
            />
          </div>
          <div className="flex gap-2 mt-4">
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            >
              Criar Cartão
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

      {cards.length === 0 ? (
        <p className="text-gray-500 text-center py-8">Nenhum cartão cadastrado</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((card) => (
            <div key={card.id} className="border rounded-lg p-4 bg-gradient-to-br from-blue-50 to-blue-100">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-semibold text-gray-800">{card.cardName}</p>
                  <p className="text-sm text-gray-600">{card.cardBrand.toUpperCase()}</p>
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
              <div className="space-y-2">
                <p className="text-sm">
                  <span className="text-gray-600">Número:</span> ****{card.cardNumber.slice(-4)}
                </p>
                <p className="text-sm">
                  <span className="text-gray-600">Limite:</span> R$ {card.limit.toLocaleString("pt-BR")}
                </p>
                <p className="text-sm">
                  <span className="text-gray-600">Vencimento:</span> Dia {card.dueDay}
                </p>
                <p className="text-sm">
                  <span className="text-gray-600">Fechamento:</span> Dia {card.closingDay}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
