import React, { useState, useEffect } from "react";
import { trpc } from "../lib/trpc";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#22c55e", "#0ea5e9", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [adminEmail, setAdminEmail] = useState("pr.eugeniomartins@gmail.com");
  const [secondaryEmails, setSecondaryEmails] = useState([
    "232emartins@gmail.com",
    "",
    "",
  ]);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Fetch metrics
  const platformMetrics = trpc.metrics.getPlatformMetrics.useQuery();
  const revenueMetrics = trpc.metrics.getRevenueMetrics.useQuery();
  const engagementMetrics = trpc.metrics.getEngagementMetrics.useQuery();
  const affiliateMetrics = trpc.metrics.getAffiliateMetrics.useQuery();
  const pmeMetrics = trpc.metrics.getPmeMetrics.useQuery();
  const recentActivities = trpc.metrics.getRecentActivities.useQuery({
    limit: 20,
  });

  // Preparar dados para gráficos
  const userTypesData = platformMetrics.data?.userTypes || [];
  const transactionTypesData = platformMetrics.data?.transactionTypes || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Painel Administrativo
        </h1>
        <p className="text-gray-600">
          Visualize as métricas em tempo real da plataforma Gestor Financeiro Pro
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-4 mb-8 border-b border-gray-200">
        {[
          { id: "overview", label: "Visão Geral" },
          { id: "revenue", label: "Receita" },
          { id: "engagement", label: "Engajamento" },
          { id: "affiliates", label: "Afiliados" },
          { id: "pme", label: "PME" },
          { id: "settings", label: "Configurações" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === tab.id
                ? "text-green-600 border-b-2 border-green-600"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-600">
              <p className="text-gray-600 text-sm font-medium">Total de Usuários</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {platformMetrics.data?.totalUsers || 0}
              </p>
              <p className="text-green-600 text-sm mt-2">
                {platformMetrics.data?.activeUsers || 0} ativos (7 dias)
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-600">
              <p className="text-gray-600 text-sm font-medium">Transações</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {platformMetrics.data?.totalTransactions || 0}
              </p>
              <p className="text-blue-600 text-sm mt-2">
                Total: R$ {Number(platformMetrics.data?.totalTransactionValue || 0).toLocaleString("pt-BR")}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-600">
              <p className="text-gray-600 text-sm font-medium">MRR</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                R$ {Number(revenueMetrics.data?.mrr || 0).toLocaleString("pt-BR")}
              </p>
              <p className={`text-sm mt-2 ${revenueMetrics.data?.mrrGrowth >= 0 ? "text-green-600" : "text-red-600"}`}>
                {revenueMetrics.data?.mrrGrowth}% vs mês anterior
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-600">
              <p className="text-gray-600 text-sm font-medium">ARR</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                R$ {Number(revenueMetrics.data?.arr || 0).toLocaleString("pt-BR")}
              </p>
              <p className="text-purple-600 text-sm mt-2">
                Churn: {revenueMetrics.data?.churnRate}%
              </p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* User Types */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Usuários por Tipo</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={userTypesData}
                    dataKey="count"
                    nameKey="type"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {userTypesData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Transaction Types */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Transações por Tipo</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={transactionTypesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="type" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#22c55e" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Revenue Tab */}
      {activeTab === "revenue" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium">MRR (Mês Atual)</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                R$ {Number(revenueMetrics.data?.mrr || 0).toLocaleString("pt-BR")}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium">ARR (Anual)</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                R$ {Number(revenueMetrics.data?.arr || 0).toLocaleString("pt-BR")}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium">Churn Rate</p>
              <p className="text-3xl font-bold text-red-600 mt-2">
                {revenueMetrics.data?.churnRate}%
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Engagement Tab */}
      {activeTab === "engagement" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium">Taxa de Retenção</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {engagementMetrics.data?.retentionRate}%
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium">Logins (7 dias)</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                {engagementMetrics.data?.loginsLastWeek}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Affiliates Tab */}
      {activeTab === "affiliates" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium">Total de Afiliados</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {affiliateMetrics.data?.totalAffiliates || 0}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium">Afiliados Ativos</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {affiliateMetrics.data?.activeAffiliates || 0}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium">Total de Vendas</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                R$ {Number(affiliateMetrics.data?.totalAffiliateSales || 0).toLocaleString("pt-BR")}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium">Comissões Pagas</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">
                R$ {Number(affiliateMetrics.data?.totalCommissions || 0).toLocaleString("pt-BR")}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* PME Tab */}
      {activeTab === "pme" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium">Total de Empresas</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {pmeMetrics.data?.totalCompanies || 0}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium">Total de Pedidos</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                {pmeMetrics.data?.totalOrders || 0}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-600 text-sm font-medium">Valor Total</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                R$ {Number(pmeMetrics.data?.totalOrderValue || 0).toLocaleString("pt-BR")}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === "settings" && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Gerenciamento de Administradores</h3>

            {/* Admin Master Email */}
            <div className="mb-6 pb-6 border-b border-gray-200">
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Email do Administrador Master
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
                />
                <button
                  onClick={() => setShowEmailModal(true)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Salvar
                </button>
              </div>
            </div>

            {/* Secondary Admin Emails */}
            <div className="mb-6 pb-6 border-b border-gray-200">
              <label className="block text-sm font-medium text-gray-900 mb-4">
                Emails de Administradores Secundários (até 3)
              </label>
              <div className="space-y-3">
                {secondaryEmails.map((email, index) => (
                  <input
                    key={index}
                    type="email"
                    value={email}
                    onChange={(e) => {
                      const newEmails = [...secondaryEmails];
                      newEmails[index] = e.target.value;
                      setSecondaryEmails(newEmails);
                    }}
                    placeholder={`Email secundário ${index + 1} (opcional)`}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
                  />
                ))}
              </div>
              <button className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                Salvar Emails Secundários
              </button>
            </div>

            {/* Change Password */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Alterar Senha do Administrador
              </label>
              <button
                onClick={() => setShowPasswordModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Mudar Senha
              </button>
            </div>
          </div>

          {/* Email Schedule Settings */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Configuração de Resumos por Email</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Horário da Manhã
                </label>
                <input
                  type="time"
                  defaultValue="08:00"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Horário da Noite
                </label>
                <input
                  type="time"
                  defaultValue="18:00"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
                />
              </div>
            </div>

            <button className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              Salvar Configurações de Email
            </button>
          </div>
        </div>
      )}

      {/* Recent Activities */}
      <div className="mt-8 bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Atividades Recentes</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200">
              <tr>
                <th className="text-left py-2 px-4 font-medium text-gray-900">Ação</th>
                <th className="text-left py-2 px-4 font-medium text-gray-900">Recurso</th>
                <th className="text-left py-2 px-4 font-medium text-gray-900">Data/Hora</th>
              </tr>
            </thead>
            <tbody>
              {recentActivities.data?.map((activity) => (
                <tr key={activity.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-gray-900">{activity.action}</td>
                  <td className="py-3 px-4 text-gray-600">{activity.resource}</td>
                  <td className="py-3 px-4 text-gray-600">
                    {new Date(activity.createdAt).toLocaleString("pt-BR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
