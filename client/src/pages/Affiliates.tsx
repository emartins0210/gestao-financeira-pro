import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, Copy, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import { ActivateAffiliateDialog } from "@/components/ActivateAffiliateDialog";
import { WithdrawCommissionDialog } from "@/components/WithdrawCommissionDialog";

export default function Affiliates() {
  const { user } = useAuth();
  const { data: stats, isLoading } = trpc.affiliates.getStats.useQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Código copiado!");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <Link href="/">
          <Button variant="outline" size="sm" className="mb-4">← Voltar</Button>
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Portal de Afiliados</h1>
        <p className="text-gray-600 mt-2">Ganhe comissões compartilhando seus links de afiliado</p>

        {stats ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Código de Afiliado</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <code className="font-mono font-bold text-lg">{stats.affiliateCode}</code>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => copyToClipboard(stats.affiliateCode)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Taxa de Comissão</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-green-700">{stats.commissionRate}%</p>
                  <p className="text-xs text-gray-600 mt-1">Por venda</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Total de Cliques</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{stats.totalClicks}</p>
                  <p className="text-xs text-gray-600 mt-1">Últimos 90 dias</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Comissões Ganhas</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-green-700">R$ {(stats.totalCommission || 0).toFixed(2)}</p>
                  <p className="text-xs text-gray-600 mt-1">Total acumulado</p>
                </CardContent>
              </Card>
            </div>

            <div className="mt-8">
              <WithdrawCommissionDialog 
                totalCommission={stats.totalCommission || 0}
                affiliateCode={stats.affiliateCode}
              />
            </div>
          </>
        ) : (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Ativar Afiliação</CardTitle>
              <CardDescription>Comece a ganhar comissões agora</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">Você ainda não é um afiliado. Clique no botão abaixo para ativar sua afiliação.</p>
              <ActivateAffiliateDialog />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
