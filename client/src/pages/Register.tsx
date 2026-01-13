import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Mail, Lock, User, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import { LanguageSelectorCompact } from "@/components/LanguageSelector";
import type { Language } from "@/components/LanguageSelector";

export default function Register() {
  const [, setLocation] = useLocation();
  const [language, setLanguage] = useState<Language>("pt");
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
      icon: "👤",
      borderColor: "border-2",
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
      icon: "🏢",
      borderColor: "border-2",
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
      icon: "⭐",
      borderColor: "border-2",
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
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center p-4">
        {/* Language Selector - Top Left */}
        <div className="absolute top-8 left-8 z-20">
          <LanguageSelectorCompact onSelect={setLanguage} currentLanguage={language} />
        </div>

        {/* Header com Bandeira */}
        <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-green-600 via-yellow-400 to-blue-600 h-1"></div>

        <div className="w-full max-w-5xl">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-6">
              <span className="text-5xl mr-3">🇧🇷</span>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 via-yellow-500 to-blue-600 bg-clip-text text-transparent">
                Escolha seu Plano
              </h1>
            </div>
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
                    ? `${plan.color} ${plan.borderColor} shadow-xl scale-105`
                    : `${plan.color} ${plan.borderColor} hover:shadow-lg`
                } ${plan.bgColor}`}
                onClick={() => setSelectedPlan(plan.id)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between mb-4">
                    <span className="text-4xl">{plan.icon}</span>
                    {plan.badge && (
                      <span className="bg-gradient-to-r from-green-600 to-green-700 text-white text-xs font-bold px-3 py-1 rounded-full">
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <CardTitle className="text-2xl text-gray-900">{plan.name}</CardTitle>
                  <CardDescription className="text-gray-600">{plan.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-4xl font-bold text-gray-900">
                    {plan.price}
                    <span className="text-sm text-gray-600 font-normal">/mês</span>
                  </div>

                  <ul className="space-y-3">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  {selectedPlan === plan.id && (
                    <div className="pt-4 border-t-2 border-gray-300 bg-green-50 -mx-6 px-6 py-4 rounded-b-lg">
                      <div className="flex items-center gap-2 text-green-700 font-semibold">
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
              className="border-gray-300 text-gray-700 hover:bg-gray-50 px-8"
            >
              Voltar
            </Button>
            <Button
              onClick={handleSelectPlan}
              disabled={!selectedPlan || loading}
              className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold px-8 flex items-center gap-2"
            >
              {loading ? "Processando..." : "Confirmar Plano"}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Header com Bandeira */}
      <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-green-600 via-yellow-400 to-blue-600 h-1"></div>

      {/* Background decorative elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-green-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
      <div className="absolute -bottom-8 left-20 w-96 h-96 bg-yellow-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>

      <Card className="w-full max-w-md border-0 shadow-2xl relative z-10">
        <CardHeader className="bg-gradient-to-r from-green-600 to-green-700 text-white rounded-t-lg">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">🇧🇷</span>
            <CardTitle className="text-2xl">Criar Conta</CardTitle>
          </div>
          <CardDescription className="text-green-100">
            Registre-se para começar a gerenciar suas finanças
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-8">
          <form onSubmit={handleRegister} className="space-y-4">
            {/* Name Field */}
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">
                Nome Completo
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-5 h-5 text-green-600" />
                <Input
                  type="text"
                  placeholder="Seu nome completo"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="pl-10 border-2 border-gray-200 focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  required
                />
              </div>
            </div>

            {/* Email Field */}
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-green-600" />
                <Input
                  type="email"
                  placeholder="seu@email.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="pl-10 border-2 border-gray-200 focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">
                Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-green-600" />
                <Input
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="pl-10 border-2 border-gray-200 focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  required
                />
              </div>
            </div>

            {/* Confirm Password Field */}
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">
                Confirmar Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-green-600" />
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
                  className="pl-10 border-2 border-gray-200 focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold py-2 rounded-lg transition-all flex items-center justify-center gap-2 mt-6"
            >
              {loading ? "Criando conta..." : "Criar Conta"}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </Button>
          </form>

          {/* Features */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-600 text-center mb-4 font-semibold">
              Recursos Disponíveis
            </p>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-green-200 rounded-lg flex items-center justify-center mb-2">
                  <span className="text-lg">📊</span>
                </div>
                <p className="text-xs text-gray-600 font-medium">Dashboard</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center mb-2">
                  <span className="text-lg">💰</span>
                </div>
                <p className="text-xs text-gray-600 font-medium">Afiliados</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-lg flex items-center justify-center mb-2">
                  <span className="text-lg">🎯</span>
                </div>
                <p className="text-xs text-gray-600 font-medium">Comissões</p>
              </div>
            </div>
          </div>

          {/* Login Link */}
          <div className="mt-6 text-center text-sm text-gray-600">
            Já tem conta?{" "}
            <a href="/login" className="text-green-600 hover:text-green-700 font-semibold transition-colors">
              Faça login
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
