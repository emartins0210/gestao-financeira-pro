import { useState } from "react";
import { trpc } from "../lib/trpc";

export function SuppliersCard() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    companyId: 1,
    supplierName: "",
    email: "",
  });

  const createSupplier = trpc.suppliers.createSupplier.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createSupplier.mutateAsync(formData);
      setFormData({ companyId: 1, supplierName: "", email: "" });
      setShowForm(false);
    } catch (error) {
      console.error("Erro ao criar fornecedor:", error);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Fornecedores</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Novo Fornecedor
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 p-4 bg-green-50 rounded">
          <input
            type="text"
            placeholder="Nome do Fornecedor"
            value={formData.supplierName}
            onChange={(e) =>
              setFormData({ ...formData, supplierName: e.target.value })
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

      <div className="text-gray-500">Nenhum fornecedor cadastrado</div>
    </div>
  );
}
