import { useState } from "react";
import { trpc } from "../lib/trpc";

export function CostCentersCard() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    department: "",
    budget: 0,
  });

  const { data: costCenters } = trpc.costCenters.getCostCenters.useQuery();
  const { data: analysis } = trpc.costCenters.getRentabilityAnalysis.useQuery();
  const createMutation = trpc.costCenters.createCostCenter.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMutation.mutateAsync({
        name: formData.name,
        description: formData.description,
        department: formData.department,
        budget: formData.budget,
      });
      setFormData({ name: "", description: "", department: "", budget: 0 });
      setShowForm(false);
    } catch (error) {
      console.error("Erro ao criar centro de custos:", error);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold">Centros de Custos</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {showForm ? "Cancelar" : "Novo Centro"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-green-50 rounded">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <input
              type="text"
              placeholder="Nome do Centro"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="text"
              placeholder="Departamento"
              value={formData.department}
              onChange={(e) =>
                setFormData({ ...formData, department: e.target.value })
              }
              className="border rounded px-3 py-2"
              required
            />
          </div>
          <div className="mb-4">
            <textarea
              placeholder="Descrição"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="border rounded px-3 py-2 w-full"
              rows={2}
            />
          </div>
          <div className="mb-4">
            <input
              type="number"
              placeholder="Orçamento"
              value={formData.budget}
              onChange={(e) =>
                setFormData({ ...formData, budget: parseFloat(e.target.value) })
              }
              className="border rounded px-3 py-2 w-full"
              required
            />
          </div>
          <button
            type="submit"
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 w-full"
          >
            Criar Centro
          </button>
        </form>
      )}

      {/* Análise de Rentabilidade */}
      {analysis && analysis.length > 0 && (
        <div className="mb-6">
          <h4 className="font-bold mb-4">Análise de Rentabilidade</h4>
          <div className="grid grid-cols-1 gap-4">
            {analysis.map((center) => (
              <div key={center.id} className="border rounded p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-bold">{center.name}</p>
                    <p className="text-sm text-gray-600">{center.department}</p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded text-xs font-bold ${
                      center.status === "exceeded"
                        ? "bg-red-100 text-red-800"
                        : center.status === "warning"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-green-100 text-green-800"
                    }`}
                  >
                    {center.status === "exceeded"
                      ? "Excedido"
                      : center.status === "warning"
                        ? "Atenção"
                        : "OK"}
                  </span>
                </div>

                <div className="mb-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Utilização: {center.utilization}%</span>
                    <span>
                      R$ {center.spent.toLocaleString("pt-BR")} / R${" "}
                      {center.budget.toLocaleString("pt-BR")}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        parseFloat(center.utilization) > 100
                          ? "bg-red-600"
                          : parseFloat(center.utilization) > 80
                            ? "bg-yellow-600"
                            : "bg-green-600"
                      }`}
                      style={{
                        width: `${Math.min(parseFloat(center.utilization), 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="text-sm text-gray-600">
                  Restante: R$ {center.remaining.toLocaleString("pt-BR")}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lista de Centros */}
      {costCenters && costCenters.length > 0 ? (
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left">Nome</th>
              <th className="px-4 py-2 text-left">Departamento</th>
              <th className="px-4 py-2 text-right">Orçamento</th>
              <th className="px-4 py-2 text-right">Gasto</th>
            </tr>
          </thead>
          <tbody>
            {costCenters.map((center) => (
              <tr key={center.id} className="border-b hover:bg-green-50">
                <td className="px-4 py-2">{center.name}</td>
                <td className="px-4 py-2">{center.department}</td>
                <td className="px-4 py-2 text-right">
                  R$ {center.budget.toLocaleString("pt-BR")}
                </td>
                <td className="px-4 py-2 text-right">
                  R$ {center.spent.toLocaleString("pt-BR")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-gray-500 text-center py-4">
          Nenhum centro de custos criado ainda
        </p>
      )}
    </div>
  );
}
