import React, { useState } from "react";
import { Edit2, Trash2, Plus, DollarSign, TrendingUp, Users } from "lucide-react";
import { Button } from "../components/UI/Button";
import { CommissionDistributionChart } from "../components/CommissionDistributionChart";

interface Affiliate {
  id: number;
  name: string;
  email: string;
  commissionRate: number;
  totalSales: number;
  totalCommission: number;
  status: "active" | "inactive";
  createdAt: string;
}

const AdminAffiliateManagement: React.FC = () => {
  const [affiliates, setAffiliates] = useState<Affiliate[]>([
    {
      id: 1,
      name: "João Silva",
      email: "joao@example.com",
      commissionRate: 30,
      totalSales: 45,
      totalCommission: 1350.75,
      status: "active",
      createdAt: "2024-01-15",
    },
    {
      id: 2,
      name: "Maria Santos",
      email: "maria@example.com",
      commissionRate: 35,
      totalSales: 28,
      totalCommission: 980.50,
      status: "active",
      createdAt: "2024-02-20",
    },
  ]);

  const [selectedAffiliate, setSelectedAffiliate] = useState<Affiliate | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    commissionRate: 30,
  });

  const handleAddAffiliate = () => {
    setEditingId(null);
    setFormData({ name: "", email: "", commissionRate: 30 });
    setShowForm(true);
  };

  const handleEditAffiliate = (affiliate: Affiliate) => {
    setEditingId(affiliate.id);
    setFormData({
      name: affiliate.name,
      email: affiliate.email,
      commissionRate: affiliate.commissionRate,
    });
    setShowForm(true);
  };

  const handleSaveAffiliate = () => {
    if (editingId) {
      setAffiliates(
        affiliates.map((a) =>
          a.id === editingId
            ? {
                ...a,
                name: formData.name,
                email: formData.email,
                commissionRate: formData.commissionRate,
              }
            : a
        )
      );
    } else {
      const newAffiliate: Affiliate = {
        id: Math.max(...affiliates.map((a) => a.id), 0) + 1,
        name: formData.name,
        email: formData.email,
        commissionRate: formData.commissionRate,
        totalSales: 0,
        totalCommission: 0,
        status: "active",
        createdAt: new Date().toISOString().split("T")[0],
      };
      setAffiliates([...affiliates, newAffiliate]);
    }
    setShowForm(false);
  };

  const handleDeleteAffiliate = (id: number) => {
    setAffiliates(affiliates.filter((a) => a.id !== id));
  };

  const totalCommissions = affiliates.reduce((sum, a) => sum + a.totalCommission, 0);
  const totalSales = affiliates.reduce((sum, a) => sum + a.totalSales, 0);
  const averageCommissionRate =
    affiliates.length > 0
      ? (affiliates.reduce((sum, a) => sum + a.commissionRate, 0) / affiliates.length).toFixed(1)
      : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Gerenciamento de Afiliados
          </h1>
          <p className="text-gray-600">
            Gerencie comissões, vendas e afiliados da plataforma
          </p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total de Afiliados</p>
                <p className="text-3xl font-bold text-gray-900">{affiliates.length}</p>
              </div>
              <Users className="w-10 h-10 text-blue-500 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total de Vendas</p>
                <p className="text-3xl font-bold text-gray-900">{totalSales}</p>
              </div>
              <TrendingUp className="w-10 h-10 text-green-500 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total de Comissões</p>
                <p className="text-3xl font-bold text-gray-900">
                  R$ {totalCommissions.toFixed(2)}
                </p>
              </div>
              <DollarSign className="w-10 h-10 text-yellow-500 opacity-20" />
            </div>
          </div>
        </div>

        {/* Commission Distribution Chart */}
        {selectedAffiliate && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Distribuição de Comissão - {selectedAffiliate.name}
            </h2>
            <CommissionDistributionChart
              affiliateCommission={selectedAffiliate.commissionRate}
              maxCommission={49}
            />
          </div>
        )}

        {/* Add Affiliate Button */}
        <div className="mb-8">
          <Button onClick={handleAddAffiliate} variant="default">
            <Plus className="w-4 h-4 mr-2" />
            Adicionar Afiliado
          </Button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editingId ? "Editar Afiliado" : "Novo Afiliado"}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Nome do afiliado"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="email@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Taxa de Comissão: {formData.commissionRate}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="49"
                  value={formData.commissionRate}
                  onChange={(e) =>
                    setFormData({ ...formData, commissionRate: parseInt(e.target.value) })
                  }
                  className="w-full"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Máximo: 49% (limite de comissão total)
                </p>
              </div>

              <div className="flex gap-4">
                <Button onClick={handleSaveAffiliate} variant="default">
                  Salvar
                </Button>
                <Button onClick={() => setShowForm(false)} variant="outline">
                  Cancelar
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Affiliates Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Nome
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Comissão
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Vendas
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {affiliates.map((affiliate) => (
                <tr key={affiliate.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900">{affiliate.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{affiliate.email}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-blue-600">
                    {affiliate.commissionRate}%
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{affiliate.totalSales}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                    R$ {affiliate.totalCommission.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        affiliate.status === "active"
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {affiliate.status === "active" ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedAffiliate(affiliate);
                          handleEditAffiliate(affiliate);
                        }}
                        className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4 text-blue-600" />
                      </button>
                      <button
                        onClick={() => handleDeleteAffiliate(affiliate.id)}
                        className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminAffiliateManagement;
