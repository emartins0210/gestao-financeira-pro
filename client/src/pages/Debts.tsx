import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";
import { AddDebtDialog } from "@/components/AddDebtDialog";

export default function Debts() {
  const { user } = useAuth();
  const { data: debts, isLoading } = trpc.debts.getDebts.useQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <Link href="/">
          <Button variant="outline" size="sm" className="mb-4">← Voltar</Button>
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Gestão de Dívidas</h1>
        <p className="text-gray-600 mt-2">Rastreie e organize suas dívidas</p>
        
        <div className="my-8">
          <AddDebtDialog />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Dívidas</CardTitle>
            <CardDescription>{debts?.length || 0} dívida(s) registrada(s)</CardDescription>
          </CardHeader>
          <CardContent>
            {debts && debts.length > 0 ? (
              <div className="space-y-4">
                {debts.map((debt) => (
                  <div key={debt.id} className="p-4 border rounded-lg hover:bg-green-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{debt.creditor}</p>
                        <p className="text-sm text-gray-600">Vencimento: {new Date(debt.dueDate).toLocaleDateString('pt-BR')}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-red-600">R$ {debt.remainingAmount.toFixed(2)}</p>
                        <p className="text-xs text-gray-600">Restante</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">Comece adicionando suas dívidas para acompanhar o pagamento.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
