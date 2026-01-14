import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";
import { AddVehicleDialog } from "@/components/AddVehicleDialog";

export default function Vehicles() {
  const { user } = useAuth();
  const { data: vehicles, isLoading } = trpc.vehicles.getVehicles.useQuery();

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
        <h1 className="text-3xl font-bold text-gray-900">Gestão de Veículos</h1>
        <p className="text-gray-600 mt-2">Controle custos, manutenções e valor dos seus veículos</p>
        
        <div className="my-8">
          <AddVehicleDialog />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Veículos</CardTitle>
            <CardDescription>{vehicles?.length || 0} veículo(s) registrado(s)</CardDescription>
          </CardHeader>
          <CardContent>
            {vehicles && vehicles.length > 0 ? (
              <div className="space-y-4">
                {vehicles.map((vehicle) => (
                  <div key={vehicle.id} className="p-4 border rounded-lg hover:bg-green-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{vehicle.brand} {vehicle.model}</p>
                        <p className="text-sm text-gray-600">Placa: {vehicle.licensePlate} | Ano: {vehicle.year}</p>
                      </div>
                      <div className="text-right">
                        {vehicle.currentValue && (
                          <>
                            <p className="font-semibold text-green-700">R$ {vehicle.currentValue.toFixed(2)}</p>
                            <p className="text-xs text-gray-600">Valor atual</p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">Comece adicionando seus veículos para acompanhar custos e manutenções.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
