import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AlertCircle, TrendingUp } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface UpgradePlanModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentPlan: any;
  newPlan: any;
}

export function UpgradePlanModal({
  open,
  onOpenChange,
  currentPlan,
  newPlan,
}: UpgradePlanModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const upgradeMutation = trpc.plans.upgradePlan.useMutation();

  const currentPrice = parseFloat(currentPlan?.monthlyPrice || 0);
  const newPrice = parseFloat(newPlan?.monthlyPrice || 0);
  const priceDifference = newPrice - currentPrice;
  const percentageIncrease = ((priceDifference / currentPrice) * 100).toFixed(0);

  const handleUpgrade = async () => {
    setIsLoading(true);
    try {
      await upgradeMutation.mutateAsync({
        newPlanId: newPlan.id,
      });
      onOpenChange(false);
    } catch (error) {
      console.error("Erro ao fazer upgrade:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            Fazer Upgrade de Plano
          </DialogTitle>
          <DialogDescription>
            Atualize seu plano para acessar mais funcionalidades
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Card className="p-4 bg-gray-50">
            <p className="text-sm text-gray-600 mb-2">Plano Atual</p>
            <p className="text-lg font-bold text-gray-900">{currentPlan?.name}</p>
            <p className="text-2xl font-bold text-green-600 mt-2">
              R$ {parseFloat(currentPlan?.monthlyPrice || 0).toFixed(2)}/mês
            </p>
          </Card>

          <div className="flex justify-center">
            <div className="w-1 h-8 bg-gradient-to-b from-gray-300 to-green-500"></div>
          </div>

          <Card className="p-4 border-2 border-green-500 bg-green-50">
            <p className="text-sm text-gray-600 mb-2">Novo Plano</p>
            <p className="text-lg font-bold text-gray-900">{newPlan?.name}</p>
            <p className="text-2xl font-bold text-green-600 mt-2">
              R$ {parseFloat(newPlan?.monthlyPrice || 0).toFixed(2)}/mês
            </p>
          </Card>

          <Card className="p-4 bg-yellow-50 border-yellow-200">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-yellow-900">
                  Custo Adicional
                </p>
                <p className="text-2xl font-bold text-yellow-600 mt-1">
                  +R$ {priceDifference.toFixed(2)}/mês
                </p>
                <p className="text-xs text-yellow-700 mt-1">
                  Aumento de {percentageIncrease}% no seu plano
                </p>
                <p className="text-xs text-yellow-700 mt-2">
                  A cobrança adicional será aplicada a partir do próximo ciclo de faturamento
                </p>
              </div>
            </div>
          </Card>

          <div>
            <p className="text-sm font-semibold text-gray-900 mb-2">
              Você terá acesso a:
            </p>
            <ul className="space-y-1">
              {newPlan?.features?.slice(0, 3).map((feature: any, idx: number) => (
                <li key={idx} className="text-sm text-gray-700 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-green-600 rounded-full"></span>
                  {feature.featureName}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleUpgrade}
              disabled={isLoading}
              className="bg-green-600 hover:bg-green-700 flex-1"
            >
              {isLoading ? "Processando..." : "Confirmar Upgrade"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
