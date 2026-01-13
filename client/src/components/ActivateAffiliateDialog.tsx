import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export function ActivateAffiliateDialog() {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    commissionRate: "10",
  });

  const createAffiliate = trpc.affiliates.createAffiliate.useMutation({
    onSuccess: () => {
      toast.success("Afiliação ativada com sucesso!");
      setFormData({ commissionRate: "10" });
      setOpen(false);
      trpc.useUtils().affiliates.invalidate();
    },
    onError: (error: any) => {
      toast.error(`Erro ao ativar afiliação: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.commissionRate) {
      toast.error("Preencha a taxa de comissão");
      return;
    }

    createAffiliate.mutate({
      commissionRate: parseFloat(formData.commissionRate),
    });
  };

  if (!open) {
    return (
      <Button 
        onClick={() => setOpen(true)} 
        className="bg-green-600 hover:bg-green-700"
      >
        Ativar Afiliação
      </Button>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Ativar Afiliação</CardTitle>
        <CardDescription>Comece a ganhar comissões compartilhando seus links</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Taxa de Comissão (%)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={formData.commissionRate}
              onChange={(e) => setFormData({ ...formData, commissionRate: e.target.value })}
              placeholder="10"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
            />
            <p className="text-xs text-gray-600 mt-1">Você receberá esta porcentagem sobre cada venda</p>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="submit"
              disabled={createAffiliate.isPending}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              {createAffiliate.isPending ? "Ativando..." : "Ativar"}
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
