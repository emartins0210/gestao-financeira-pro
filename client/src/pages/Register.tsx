import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Mail, Lock, User, CheckCircle2, AlertCircle } from "lucide-react";

export default function Register() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<"register" | "plan-selection">("register");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [selectedPlan, setSelectedPlan] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const createUserMutation = trpc.auth.createUser.useMutation();
  const createSubscriptionMutation = trpc.plans.createSubscription.useMutation();

  const plans = [
    {
      id: 1,
      name: "Pessoa Física (PF)",
      price: "R$ 29",
      description: "Gestão de finanças pessoais",
      features: ["Dashboard PF", "Transações", "Metas de gasto", "Relatórios"],
      color: "border-blue-500",
      bgColor: "bg-blue-50",
    },
    {
      id: 3,
      name: "Pessoa Jurídica (PME)",
      price: "R$ 39",
      description: "Gestão empresarial completa",
      features: ["Dashboard PME", "DRE", "Fluxo de caixa", "Gestão comercial"],
      color: "border-green-600",
      bgColor: "bg-green-50",
      badge: "RECOMENDADO",
    },
    {
      id: 2,
      name: "PF + PME",
      price: "R$ 49",
      description: "Tudo em um único plano",
      features: ["Tudo de PF", "Tudo de PME", "Prioridade", "Suporte"],
      color: "border-yellow-500",
      bgColor: "bg-yellow-50",
      badge: "MELHOR VALOR",
    },
  ];

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error("As senhas não conferem");
      return;
    }

    if (formData.password.length < 6) {
      toast.error("A senha deve ter pelo menos 6 caracteres");
      return;
    }

    setLoading(true);
    try {
      await createUserMutation.mutateAsync({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });
      toast.success("Conta criada com sucesso!");
      setStep("plan-selection");
    } catch (error: any) {
      toast.error(`Erro ao criar conta: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlan = async () => {
    if (!selectedPlan) {
      toast.error("Selecione um plano");
      return;
    }

    setLoading(true);
    try {
      await createSubscriptionMutation.mutateAsync({
        planId: selectedPlan,
      });
      toast.success("Plano selecionado com sucesso!");
      setLocation("/financial");
    } catch (error: any) {
      toast.error(`Erro ao selecionar plano: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (step === "plan-selection") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-yellow-50 flex items-center justify-center p-4">
        <div className="w-full max-w-5xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Escolha seu Plano
            </h1>
            <p className="text-gray-600 text-lg">
              Selecione o plano que melhor se adequa às suas necessidades
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {plans.map((plan) => (
              <Card
                key={plan.id}
                className={`cursor-pointer transition-all ${
                  selectedPlan === plan.id
                    ? `${plan.color} border-2 shadow-lg scale-105`
                    : `${plan.color} border-2 hover:shadow-md`
                } ${plan.bgColor}`}
                onClick={() => setSelectedPlan(plan.id)}
              >
                <CardHeader>
                  {plan.badge && (
                    <div className="mb-2 inline-block">
                      <span className="bg-green-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                        {plan.badge}
                      </span>
                    </div>
                  )}
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-3xl font-bold text-gray-900">
                    {plan.price}
                    <span className="text-sm text-gray-600">/mês</span>
                  </div>

                  <ul className="space-y-2">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  {selectedPlan === plan.id && (
                    <div className="pt-4 border-t-2 border-gray-300">
                      <div className="flex items-center gap-2 text-green-600 font-semibold">
                        <CheckCircle2 className="w-5 h-5" />
                        Plano selecionado
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex gap-4 justify-center">
            <Button
              variant="outline"
              onClick={() => setStep("register")}
              disabled={loading}
            >
              Voltar
            </Button>
            <Button
              onClick={handleSelectPlan}
              disabled={!selectedPlan || loading}
              className="bg-green-600 hover:bg-green-700 px-8"
            >
              {loading ? "Processando..." : "Confirmar Plano"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-yellow-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Criar Conta</CardTitle>
          <CardDescription>
            Registre-se para começar a gerenciar suas finanças
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">
                Nome Completo
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Seu nome"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  type="email"
                  placeholder="seu@email.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">
                Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">
                Confirmar Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  type="password"
                  placeholder="Confirme sua senha"
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      confirmPassword: e.target.value,
                    })
                  }
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              {loading ? "Criando conta..." : "Criar Conta"}
            </Button>
          </form>

          <div className="mt-4 text-center text-sm text-gray-600">
            Já tem conta?{" "}
            <a href="/login" className="text-green-600 hover:underline font-semibold">
              Faça login
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
