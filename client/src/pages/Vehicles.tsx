import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";

export default function Vehicles() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <Link href="/">
          <Button variant="outline" size="sm" className="mb-4">← Voltar</Button>
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Gestão de Veículos</h1>
        <p className="text-gray-600 mt-2">Controle custos e manutenções dos seus veículos</p>
        
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Veículos</CardTitle>
            <CardDescription>Nenhum veículo registrado</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">Comece adicionando seus veículos para acompanhar custos e manutenções.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
