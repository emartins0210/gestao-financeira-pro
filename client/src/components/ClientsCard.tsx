import { useState } from "react";
import { trpc } from "../lib/trpc";

export function ClientsCard() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    clientName: "",
    email: "",
  });

  const createClient = trpc.clients.createClient.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createClient.mutateAsync(formData);
      setFormData({ clientName: "", email: "" });
      setShowForm(false);
    } catch (error) {
      console.error("Erro ao criar cliente:", error);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Clientes</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Novo Cliente
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 p-4 bg-green-50 rounded">
          <input
            type="text"
            placeholder="Nome do Cliente"
            value={formData.clientName}
            onChange={(e) =>
              setFormData({ ...formData, clientName: e.target.value })
            }
            className="w-full mb-2 p-2 border rounded"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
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

      <div className="text-gray-500">Nenhum cliente cadastrado</div>
    </div>
  );
}
