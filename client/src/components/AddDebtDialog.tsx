import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Plus } from "lucide-react";
import { toast } from "sonner";

export function AddDebtDialog() {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    creditor: "",
    originalAmount: "",
    remainingAmount: "",
    interestRate: "0",
    dueDate: new Date().toISOString().split("T")[0],
  });

  const createDebt = trpc.debts.createDebt.useMutation({
    onSuccess: () => {
      toast.success("Dívida registrada com sucesso!");
      setFormData({
        creditor: "",
        originalAmount: "",
        remainingAmount: "",
        interestRate: "0",
        dueDate: new Date().toISOString().split("T")[0],
      });
      setOpen(false);
      trpc.useUtils().debts.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao registrar dívida: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.creditor || !formData.originalAmount || !formData.remainingAmount) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    createDebt.mutate({
      creditor: formData.creditor,
      originalAmount: parseFloat(formData.originalAmount),
      remainingAmount: parseFloat(formData.remainingAmount),
      interestRate: parseFloat(formData.interestRate),
      dueDate: formData.dueDate,
    });
  };

  if (!open) {
    return (
      <Button 
        onClick={() => setOpen(true)} 
        className="bg-green-600 hover:bg-green-700"
      >
        <Plus className="w-4 h-4 mr-2" />
        Adicionar Dívida
      </Button>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Adicionar Dívida</CardTitle>
        <CardDescription>Registre uma nova dívida para acompanhar</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Credor</label>
            <input
              type="text"
              value={formData.creditor}
              onChange={(e) => setFormData({ ...formData, creditor: e.target.value })}
              placeholder="Ex: Banco, Loja, etc"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Valor Original (R$)</label>
            <input
              type="number"
              step="0.01"
              value={formData.originalAmount}
              onChange={(e) => setFormData({ ...formData, originalAmount: e.target.value })}
              placeholder="0.00"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Valor Restante (R$)</label>
            <input
              type="number"
              step="0.01"
              value={formData.remainingAmount}
              onChange={(e) => setFormData({ ...formData, remainingAmount: e.target.value })}
              placeholder="0.00"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Taxa de Juros (%)</label>
            <input
              type="number"
              step="0.01"
              value={formData.interestRate}
              onChange={(e) => setFormData({ ...formData, interestRate: e.target.value })}
              placeholder="0.00"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Data de Vencimento</label>
            <input
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="submit"
              disabled={createDebt.isPending}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              {createDebt.isPending ? "Salvando..." : "Salvar"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
