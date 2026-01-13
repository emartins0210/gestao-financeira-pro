import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export function RegisterMasterAffiliateDialog() {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    region: "",
    overridingCommissionRate: "10",
  });

  const registerMaster = trpc.masterAffiliates.createMasterAffiliate.useMutation({
    onSuccess: () => {
      toast.success("Inscrição enviada com sucesso!");
      setFormData({
        region: "",
        overridingCommissionRate: "10",
      });
      setOpen(false);
      trpc.useUtils().masterAffiliates.invalidate();
    },
    onError: (error: any) => {
      toast.error(`Erro ao enviar inscrição: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.region || !formData.overridingCommissionRate) {
      toast.error("Preencha todos os campos");
      return;
    }

    registerMaster.mutate({
      region: formData.region,
      overridingCommissionRate: parseFloat(formData.overridingCommissionRate),
    });
  };

  if (!open) {
    return (
      <Button 
        onClick={() => setOpen(true)} 
        className="bg-green-600 hover:bg-green-700"
      >
        Inscrever-se Agora
      </Button>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Inscrição - Gestor Regional</CardTitle>
        <CardDescription>Torne-se um Gestor Regional e lidere sua região</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Região</label>
            <input
              type="text"
              value={formData.region}
              onChange={(e) => setFormData({ ...formData, region: e.target.value })}
              placeholder="Ex: São Paulo, Rio de Janeiro, etc"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Taxa de Comissão de Segundo Nível (%)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={formData.overridingCommissionRate}
              onChange={(e) => setFormData({ ...formData, overridingCommissionRate: e.target.value })}
              placeholder="10"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
            />
            <p className="text-xs text-gray-600 mt-1">Comissão que você receberá sobre as vendas de sua equipe</p>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="submit"
              disabled={registerMaster.isPending}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              {registerMaster.isPending ? "Enviando..." : "Enviar Inscrição"}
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
