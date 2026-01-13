import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { DollarSign } from "lucide-react";

interface WithdrawCommissionDialogProps {
  totalCommission: number;
  affiliateCode: string;
}

export function WithdrawCommissionDialog({ totalCommission, affiliateCode }: WithdrawCommissionDialogProps) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(totalCommission.toString());

  const createCheckout = trpc.stripe.createCheckoutSession.useMutation({
    onSuccess: (data: any) => {
      if (data.checkoutUrl) {
        window.open(data.checkoutUrl, "_blank");
        toast.success("Redirecionando para checkout...");
        setOpen(false);
      }
    },
    onError: (error: any) => {
      toast.error(`Erro ao criar sessão de pagamento: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const withdrawAmount = parseFloat(amount);

    if (!withdrawAmount || withdrawAmount <= 0) {
      toast.error("Digite um valor válido");
      return;
    }

    if (withdrawAmount > totalCommission) {
      toast.error("Valor não pode ser maior que o saldo disponível");
      return;
    }

    createCheckout.mutate({
      amount: withdrawAmount,
      affiliateCode,
    });
  };

  if (!open) {
    return (
      <Button 
        onClick={() => setOpen(true)} 
        className="bg-green-600 hover:bg-green-700 gap-2"
        disabled={totalCommission <= 0}
      >
        <DollarSign className="w-4 h-4" />
        Sacar Comissões
      </Button>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Sacar Comissões</CardTitle>
        <CardDescription>Saque suas comissões ganhas</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Saldo Disponível</label>
            <p className="text-2xl font-bold text-green-700">R$ {totalCommission.toFixed(2)}</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Valor a Sacar</label>
            <input
              type="number"
              step="0.01"
              min="0"
              max={totalCommission}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
            />
            <p className="text-xs text-gray-600 mt-1">Valor em reais</p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-800">
              ℹ️ Você será redirecionado para a página de pagamento segura do Stripe.
            </p>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="submit"
              disabled={createCheckout.isPending}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              {createCheckout.isPending ? "Processando..." : "Continuar para Pagamento"}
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
