import { useState } from "react";
import { trpc } from "../lib/trpc";

export function QuotesCard() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    clientId: "",
    description: "",
    amount: "",
    validityDays: "30",
  });

  const { data: quotes } = trpc.quotes.getQuotes.useQuery();
  const { data: stats } = trpc.quotes.getQuoteStats.useQuery();
  const createMutation = trpc.quotes.createQuote.useMutation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      clientId: parseInt(formData.clientId),
      description: formData.description,
      amount: parseFloat(formData.amount),
      validityDays: parseInt(formData.validityDays),
    });
    setFormData({
      clientId: "",
      description: "",
      amount: "",
      validityDays: "30",
    });
    setShowForm(false);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Orçamentos</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Novo Orçamento
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 p-4 bg-green-50 rounded">
          <div className="grid grid-cols-2 gap-4">
            <input
              type="number"
              placeholder="ID do Cliente"
              value={formData.clientId}
              onChange={(e) =>
                setFormData({ ...formData, clientId: e.target.value })
              }
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="text"
              placeholder="Descrição"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="number"
              placeholder="Valor"
              value={formData.amount}
              onChange={(e) =>
                setFormData({ ...formData, amount: e.target.value })
              }
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="number"
              placeholder="Dias de Validade"
              value={formData.validityDays}
              onChange={(e) =>
                setFormData({ ...formData, validityDays: e.target.value })
              }
              className="border rounded px-3 py-2"
            />
          </div>
          <div className="flex gap-2 mt-4">
            <button
              type="submit"
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            >
              Criar Orçamento
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-gray-600"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {stats && (
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="bg-blue-50 p-3 rounded">
            <p className="text-sm text-gray-600">Total</p>
            <p className="text-xl font-bold">
              R$ {stats.total.toLocaleString("pt-BR")}
            </p>
          </div>
          <div className="bg-yellow-50 p-3 rounded">
            <p className="text-sm text-gray-600">Pendentes</p>
            <p className="text-xl font-bold">{stats.pending}</p>
          </div>
          <div className="bg-green-50 p-3 rounded">
            <p className="text-sm text-gray-600">Taxa de Conversão</p>
            <p className="text-xl font-bold">{stats.conversionRate.toFixed(1)}%</p>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left">ID</th>
              <th className="px-4 py-2 text-left">Descrição</th>
              <th className="px-4 py-2 text-right">Valor</th>
              <th className="px-4 py-2 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {quotes?.map((quote) => (
              <tr key={quote.id} className="border-b hover:bg-green-50">
                <td className="px-4 py-2">{quote.id}</td>
                <td className="px-4 py-2">{quote.description}</td>
                <td className="px-4 py-2 text-right">
                  R$ {quote.amount?.toLocaleString("pt-BR")}
                </td>
                <td className="px-4 py-2">
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      quote.status === "pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {quote.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
