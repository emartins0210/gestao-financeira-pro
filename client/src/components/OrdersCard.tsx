import { useState } from "react";
import { trpc } from "../lib/trpc";

export function OrdersCard() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    clientId: "",
    description: "",
    amount: "",
    status: "pending",
  });

  const { data: orders } = trpc.orders.getOrders.useQuery();
  const { data: stats } = trpc.orders.getOrderStats.useQuery();
  const createMutation = trpc.orders.createOrder.useMutation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      clientId: parseInt(formData.clientId),
      description: formData.description,
      amount: parseFloat(formData.amount),
      status: formData.status,
    });
    setFormData({
      clientId: "",
      description: "",
      amount: "",
      status: "pending",
    });
    setShowForm(false);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Pedidos de Venda</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Novo Pedido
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
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value })
              }
              className="border rounded px-3 py-2"
            >
              <option value="pending">Pendente</option>
              <option value="completed">Completo</option>
              <option value="cancelled">Cancelado</option>
            </select>
          </div>
          <div className="flex gap-2 mt-4">
            <button
              type="submit"
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
            >
              Criar Pedido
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
            <p className="text-xl font-bold">{stats.pending}</p>
          </div>
          <div className="bg-green-50 p-3 rounded">
            <p className="text-sm text-gray-600">Completos</p>
            <p className="text-xl font-bold">{stats.completed}</p>
          </div>
          <div className="bg-red-50 p-3 rounded">
            <p className="text-sm text-gray-600">Taxa de Conclusão</p>
            <p className="text-xl font-bold">{stats.completionRate.toFixed(1)}%</p>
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
            {orders?.map((order) => (
              <tr key={order.id} className="border-b hover:bg-green-50">
                <td className="px-4 py-2">{order.id}</td>
                <td className="px-4 py-2">{order.description}</td>
                <td className="px-4 py-2 text-right">
                  R$ {order.amount?.toLocaleString("pt-BR")}
                </td>
                <td className="px-4 py-2">
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      order.status === "pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : order.status === "completed"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                    }`}
                  >
                    {order.status}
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
