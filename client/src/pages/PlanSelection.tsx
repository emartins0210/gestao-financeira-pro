import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check } from "lucide-react";

export default function PlanSelection() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const plans = [
    {
      id: "pf",
      name: "PF - Básico",
      price: "R$ 29",
      period: "/mês",
      description: "Gestão Financeira Pessoal",
      features: [
        "Dashboard PF",
        "Transações",
        "Gráficos",
        "Metas de Gastos",
        "Suporte Básico",
      ],
      color: "border-green-500",
      bgColor: "bg-green-50",
    },
    {
      id: "pf-pme",
      name: "PF + PME - Premium",
      price: "R$ 49",
      period: "/mês",
      description: "Gestão Pessoal + Empresarial",
      features: [
        "Tudo do Plano PF",
        "Dashboard PME",
        "DRE Gerencial",
        "Fluxo de Caixa",
        "Gestão Comercial",
        "Suporte Premium",
      ],
      color: "border-yellow-500",
      bgColor: "bg-yellow-50",
      recommended: true,
    },
    {
      id: "pme",
      name: "PME - Empresarial",
      price: "R$ 39",
      period: "/mês",
      description: "Gestão Financeira Empresarial",
      features: [
        "Dashboard PME",
        "DRE Gerencial",
        "Fluxo de Caixa",
        "Gestão Comercial",
        "Suporte Padrão",
      ],
      color: "border-blue-500",
      bgColor: "bg-blue-50",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-green-900 mb-4">
            Escolha seu Plano
          </h1>
          <p className="text-xl text-gray-600">
            Selecione o plano que melhor se adequa às suas necessidades
          </p>
        </div>

        {/* Plans Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className={`relative border-2 ${plan.color} ${plan.bgColor} p-8 cursor-pointer transition-all hover:shadow-lg ${
                selectedPlan === plan.id ? "ring-2 ring-green-500" : ""
              }`}
              onClick={() => setSelectedPlan(plan.id)}
            >
              {plan.recommended && (
                <div className="absolute top-0 right-0 bg-yellow-500 text-white px-4 py-1 rounded-bl-lg text-sm font-bold">
                  RECOMENDADO
                </div>
              )}

              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {plan.name}
              </h3>
              <p className="text-gray-600 mb-4">{plan.description}</p>

              <div className="mb-6">
                <span className="text-4xl font-bold text-green-600">
                  {plan.price}
                </span>
                <span className="text-gray-600">{plan.period}</span>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <Check className="w-5 h-5 text-green-600" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                className={`w-full ${
                  selectedPlan === plan.id
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-gray-400 hover:bg-gray-500"
                }`}
              >
                {selectedPlan === plan.id ? "Selecionado" : "Selecionar"}
              </Button>
            </Card>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center gap-4">
          <Link href="/">
            <Button variant="outline" className="px-8">
              Voltar
            </Button>
          </Link>
          <Button
            disabled={!selectedPlan}
            className="bg-green-600 hover:bg-green-700 px-8"
          >
            Continuar com {selectedPlan ? plans.find((p) => p.id === selectedPlan)?.name : "Plano"}
          </Button>
        </div>
      </div>
    </div>
  );
}
