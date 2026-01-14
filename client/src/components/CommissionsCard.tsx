import { useState } from "react";
import { trpc } from "../lib/trpc";

export function CommissionsCard() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    orderId: "",
    vendorId: "",
    percentage: "",
  });

  const { data: commissions } = trpc.commissions.getCommissions.useQuery();
  const { data: stats } = trpc.commissions.getCommissionStats.useQuery();
  const createMutation = trpc.commissions.createCommission.useMutation();
  const markAsPaidMutation = trpc.commissions.markAsPaid.useMutation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      orderId: parseInt(formData.orderId),
      vendorId: parseInt(formData.vendorId),
      percentage: parseFloat(formData.percentage),
    });
    setFormData({
      orderId: "",
      vendorId: "",
      percentage: "",
    });
    setShowForm(false);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Comissões de Venda</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Nova Comissão
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 p-4 bg-green-50 rounded">
          <div className="grid grid-cols-3 gap-4">
            <input
              type="number"
              placeholder="ID do Pedido"
              value={formData.orderId}
              onChange={(e) =>
                setFormData({ ...formData, orderId: e.target.value })
              }
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="number"
              placeholder="ID do Vendedor"
              value={formData.vendorId}
              onChange={(e) =>
                setFormData({ ...formData, vendorId: e.target.value })
              }
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="number"
              placeholder="Percentual (%)"
              value={formData.percentage}
              onChange={(e) =>
                setFormData({ ...formData, percentage: e.target.value })
              }
              className="border rounded px-3 py-2"
              required
            />
          </div>
          <div className="flex gap-2 mt-4">
            <button
              type="submit"
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            >
              Criar Comissão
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
        <div className="grid grid-cols-4 gap-4 mb-4">
          <div className="bg-blue-50 p-3 rounded">
            <p className="text-sm text-gray-600">Total</p>
            <p className="text-xl font-bold">
              R$ {stats.total.toLocaleString("pt-BR")}
            </p>
          </div>
          <div className="bg-yellow-50 p-3 rounded">
            <p className="text-sm text-gray-600">Pendentes</p>
            <p className="text-xl font-bold">
              R$ {stats.pending.toLocaleString("pt-BR")}
            </p>
          </div>
          <div className="bg-green-50 p-3 rounded">
            <p className="text-sm text-gray-600">Pagas</p>
            <p className="text-xl font-bold">
              R$ {stats.paid.toLocaleString("pt-BR")}
            </p>
          </div>
          <div className="bg-purple-50 p-3 rounded">
            <p className="text-sm text-gray-600">Média</p>
            <p className="text-xl font-bold">
              R$ {stats.averageCommission.toLocaleString("pt-BR")}
            </p>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left">ID</th>
              <th className="px-4 py-2 text-left">Pedido</th>
              <th className="px-4 py-2 text-left">Vendedor</th>
              <th className="px-4 py-2 text-right">Valor</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-center">Ação</th>
            </tr>
          </thead>
          <tbody>
            {commissions?.map((commission) => (
              <tr key={commission.id} className="border-b hover:bg-green-50">
                <td className="px-4 py-2">{commission.id}</td>
                <td className="px-4 py-2">{commission.orderId}</td>
                <td className="px-4 py-2">{commission.vendorId}</td>
                <td className="px-4 py-2 text-right">
                  R$ {commission.amount?.toLocaleString("pt-BR")}
                </td>
                <td className="px-4 py-2">
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      commission.status === "pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {commission.status}
                  </span>
                </td>
                <td className="px-4 py-2 text-center">
                  {commission.status === "pending" && (
                    <button
                      onClick={() =>
                        markAsPaidMutation.mutate({ id: commission.id })
                      }
                      className="text-blue-500 hover:text-blue-700 text-xs"
                    >
                      Marcar como Paga
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
