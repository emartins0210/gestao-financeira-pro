import { useState } from "react";
import { trpc } from "../lib/trpc";

export function AccountsReceivableCard() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    description: "",
    amount: 0,
    dueDate: new Date().toISOString().split("T")[0],
  });

  const createReceivable = trpc.accountsReceivable.createReceivable.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createReceivable.mutateAsync({
        ...formData,
        amount: Number(formData.amount),
        dueDate: new Date(formData.dueDate),
      });
      setFormData({
        description: "",
        amount: 0,
        dueDate: new Date().toISOString().split("T")[0],
      });
      setShowForm(false);
    } catch (error) {
      console.error("Erro ao criar conta a receber:", error);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Contas a Receber</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Nova Conta
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 p-4 bg-green-50 rounded">
          <input
            type="text"
            placeholder="Descrição"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            className="w-full mb-2 p-2 border rounded"
            required
          />
          <input
            type="number"
            placeholder="Valor"
            value={formData.amount}
            onChange={(e) =>
              setFormData({ ...formData, amount: Number(e.target.value) })
            }
            className="w-full mb-2 p-2 border rounded"
            required
          />
          <input
            type="date"
            value={formData.dueDate}
            onChange={(e) =>
              setFormData({ ...formData, dueDate: e.target.value })
            }
            className="w-full mb-2 p-2 border rounded"
            required
          />
          <button
            type="submit"
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 mr-2"
          >
            Criar
          </button>
          <button
            type="button"
            onClick={() => setShowForm(false)}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-gray-600"
          >
            Cancelar
          </button>
        </form>
      )}

      <div className="text-gray-500">Nenhuma conta a receber cadastrada</div>
    </div>
  );
}
