import React, { useState } from "react";
import { trpc } from "../lib/trpc";
import { Calendar, Plus, Trash2, Edit2 } from "lucide-react";

export function FinancialCalendarCard() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    eventDate: new Date().toISOString().split("T")[0],
    eventType: "payment" as const,
    amount: 0,
    status: "pending" as const,
  });

  const { data: upcomingEvents = [] } = trpc.financialCalendar.getUpcomingEvents.useQuery({ days: 30 });
  const { data: stats } = trpc.financialCalendar.getEventStats.useQuery();
  const createMutation = trpc.financialCalendar.createEvent.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMutation.mutateAsync({
        ...formData,
        eventDate: new Date(formData.eventDate),
      });
      setFormData({
        title: "",
        description: "",
        eventDate: new Date().toISOString().split("T")[0],
        eventType: "payment",
        amount: 0,
        status: "pending",
      });
      setShowForm(false);
    } catch (error) {
      console.error("Erro ao criar evento:", error);
    }
  };

  const eventTypeColors: Record<string, string> = {
    payment: "bg-red-100 text-red-800",
    invoice: "bg-orange-100 text-orange-800",
    salary: "bg-green-100 text-green-800",
    investment: "bg-blue-100 text-blue-800",
    expense: "bg-yellow-100 text-yellow-800",
    reminder: "bg-purple-100 text-purple-800",
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-6 h-6 text-purple-600" />
          <h2 className="text-xl font-bold">Calendário Financeiro</h2>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-purple-700"
        >
          <Plus className="w-4 h-4" />
          Novo Evento
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-yellow-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Eventos Pendentes</p>
            <p className="text-2xl font-bold text-yellow-600">{stats.pendingEvents}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Eventos Concluídos</p>
            <p className="text-2xl font-bold text-green-600">{stats.completedEvents}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Valor Total</p>
            <p className="text-2xl font-bold text-purple-600">
              R$ {stats.totalAmount.toLocaleString("pt-BR")}
            </p>
          </div>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-green-50 p-4 rounded-lg mb-6">
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Título do Evento"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="border rounded px-3 py-2 col-span-2"
              required
            />
            <input
              type="text"
              placeholder="Descrição"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="border rounded px-3 py-2 col-span-2"
            />
            <input
              type="date"
              value={formData.eventDate}
              onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
              className="border rounded px-3 py-2"
              required
            />
            <select
              value={formData.eventType}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  eventType: e.target.value as "payment" | "invoice" | "salary" | "investment" | "expense" | "reminder",
                })
              }
              className="border rounded px-3 py-2"
            >
              <option value="payment">Pagamento</option>
              <option value="invoice">Fatura</option>
              <option value="salary">Salário</option>
              <option value="investment">Investimento</option>
              <option value="expense">Despesa</option>
              <option value="reminder">Lembrete</option>
            </select>
            <input
              type="number"
              placeholder="Valor (R$)"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
              className="border rounded px-3 py-2"
            />
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  status: e.target.value as "pending" | "completed" | "cancelled",
                })
              }
              className="border rounded px-3 py-2"
            >
              <option value="pending">Pendente</option>
              <option value="completed">Concluído</option>
              <option value="cancelled">Cancelado</option>
            </select>
          </div>
          <div className="flex gap-2 mt-4">
            <button
              type="submit"
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
            >
              Criar Evento
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-green-500"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {upcomingEvents.length === 0 ? (
        <p className="text-gray-500 text-center py-8">Nenhum evento nos próximos 30 dias</p>
      ) : (
        <div className="space-y-3">
          {upcomingEvents.map((event) => (
            <div key={event.id} className="border rounded-lg p-4 bg-green-50 flex justify-between items-center">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${eventTypeColors[event.eventType]}`}>
                    {event.eventType}
                  </span>
                  <p className="font-semibold text-gray-800">{event.title}</p>
                </div>
                <p className="text-sm text-gray-600">
                  {new Date(event.eventDate).toLocaleDateString("pt-BR")}
                  {event.amount && ` • R$ ${event.amount.toLocaleString("pt-BR")}`}
                </p>
              </div>
              <div className="flex gap-2">
                <button className="text-blue-600 hover:text-blue-800">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button className="text-red-600 hover:text-red-800">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
