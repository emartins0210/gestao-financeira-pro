import { useState } from "react";
import { trpc } from "../lib/trpc";

export function CompaniesCard() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    companyName: "",
    cnpj: "",
    email: "",
  });

  const createCompany = trpc.companies.createCompany.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCompany.mutateAsync(formData);
      setFormData({ companyName: "", cnpj: "", email: "" });
      setShowForm(false);
    } catch (error) {
      console.error("Erro ao criar empresa:", error);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Empresas</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Nova Empresa
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 p-4 bg-green-50 rounded">
          <input
            type="text"
            placeholder="Nome da Empresa"
            value={formData.companyName}
            onChange={(e) =>
              setFormData({ ...formData, companyName: e.target.value })
            }
            className="w-full mb-2 p-2 border rounded"
            required
          />
          <input
            type="text"
            placeholder="CNPJ"
            value={formData.cnpj}
            onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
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

      <div className="text-gray-500">Nenhuma empresa cadastrada</div>
    </div>
  );
}
