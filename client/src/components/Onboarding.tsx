import React, { useState, useEffect } from "react";
import { X, ChevronRight, ChevronLeft } from "lucide-react";

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  target?: string;
  icon: string;
  action?: string;
}

const onboardingSteps: OnboardingStep[] = [
  {
    id: "welcome",
    title: "🇧🇷 Bem-vindo ao Gestor Financeiro Pro!",
    description:
      "Sua plataforma completa para gerenciar finanças pessoais e empresariais. Vamos fazer um tour rápido para você conhecer as principais funcionalidades.",
    icon: "👋",
    action: "Começar",
  },
  {
    id: "dashboard",
    title: "📊 Dashboard Financeiro",
    description:
      "Visualize sua saúde financeira em tempo real com gráficos de receitas, despesas e metas. Todos os seus dados em um único lugar.",
    target: "dashboard",
    icon: "📈",
    action: "Próximo",
  },
  {
    id: "transactions",
    title: "💰 Registre Transações",
    description:
      "Adicione receitas, despesas e transferências facilmente. Use a IA para categorizar automaticamente ou registre via WhatsApp com áudio.",
    target: "transactions",
    icon: "💳",
    action: "Próximo",
  },
  {
    id: "goals",
    title: "🎯 Defina Metas Financeiras",
    description:
      "Estabeleça metas de gasto por categoria e receba alertas quando estiver próximo do limite. Controle seu orçamento com precisão.",
    target: "goals",
    icon: "🎪",
    action: "Próximo",
  },
  {
    id: "pme",
    title: "🏢 Módulo PME (Pessoa Jurídica)",
    description:
      "Gerencie sua empresa com funcionalidades avançadas: clientes, fornecedores, contas a pagar/receber, DRE gerencial e muito mais.",
    target: "pme",
    icon: "🏢",
    action: "Próximo",
  },
  {
    id: "whatsapp",
    title: "📱 Integração com WhatsApp",
    description:
      "Registre transações via WhatsApp com áudio. Basta enviar uma mensagem e a IA faz o resto. Suporte a PF e PME automaticamente.",
    target: "whatsapp",
    icon: "💬",
    action: "Próximo",
  },
  {
    id: "learning",
    title: "📚 Central de Aprendizado",
    description:
      "Acesse tutoriais, guias e FAQ para aprender a usar a plataforma. Progresso de aprendizado rastreado.",
    target: "learning",
    icon: "📖",
    action: "Próximo",
  },
  {
    id: "notifications",
    title: "🔔 Notificações Inteligentes",
    description:
      "Receba alertas sobre gastos, metas atingidas e recomendações financeiras personalizadas. Nunca perca uma oportunidade.",
    target: "notifications",
    icon: "🔔",
    action: "Próximo",
  },
  {
    id: "complete",
    title: "🎉 Pronto para começar!",
    description:
      "Você já conhece as principais funcionalidades. Explore a plataforma e aproveite ao máximo. Boa sorte com suas finanças!",
    icon: "🚀",
    action: "Finalizar",
  },
];

interface OnboardingProps {
  onComplete?: () => void;
  isOpen?: boolean;
}

export function Onboarding({ onComplete, isOpen = true }: OnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(isOpen);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);

  useEffect(() => {
    const seen = localStorage.getItem("onboarding-completed");
    if (seen) {
      setHasSeenOnboarding(true);
      setIsVisible(false);
    }
  }, []);

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem("onboarding-completed", "true");
    setIsVisible(false);
    onComplete?.();
  };

  const handleSkip = () => {
    localStorage.setItem("onboarding-completed", "true");
    setIsVisible(false);
  };

  if (!isVisible || hasSeenOnboarding) {
    return null;
  }

  const step = onboardingSteps[currentStep];
  const progress = ((currentStep + 1) / onboardingSteps.length) * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4 animate-fadeIn">
      {/* Modal */}
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-slideInUp overflow-hidden">
        {/* Header com gradiente brasileiro */}
        <div className="bg-gradient-to-r from-green-500 via-blue-500 to-yellow-500 p-6 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-20 h-20 bg-white rounded-full -mr-10 -mt-10"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white rounded-full -ml-16 -mb-16"></div>
          </div>

          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{step.icon}</span>
              <div>
                <h2 className="text-2xl font-bold text-white">{step.title}</h2>
              </div>
            </div>
            <button
              onClick={handleSkip}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-all duration-200"
              title="Pular onboarding"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-gray-700 text-lg leading-relaxed mb-6">
            {step.description}
          </p>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-semibold text-gray-600">
                Passo {currentStep + 1} de {onboardingSteps.length}
              </span>
              <span className="text-sm font-semibold text-green-600">
                {Math.round(progress)}%
              </span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-500 to-blue-500 transition-all duration-500"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          {/* Dots Indicator */}
          <div className="flex justify-center gap-2 mb-6">
            {onboardingSteps.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentStep(index)}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  index === currentStep
                    ? "bg-green-600 w-8"
                    : "bg-gray-300 hover:bg-gray-400"
                }`}
                title={`Ir para passo ${index + 1}`}
              ></button>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-semibold transition-all duration-200 ${
                currentStep === 0
                  ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              Anterior
            </button>

            <button
              onClick={handleNext}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-semibold bg-gradient-to-r from-green-500 to-blue-500 text-white hover:shadow-lg transition-all duration-200 hover:scale-105"
            >
              {step.action}
              {currentStep < onboardingSteps.length - 1 && (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Skip Link */}
          <div className="text-center mt-4">
            <button
              onClick={handleSkip}
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors duration-200"
            >
              Pular tour
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Hook para gerenciar onboarding
 */
export function useOnboarding() {
  const [hasCompleted, setHasCompleted] = useState(false);

  useEffect(() => {
    const completed = localStorage.getItem("onboarding-completed");
    setHasCompleted(!!completed);
  }, []);

  const resetOnboarding = () => {
    localStorage.removeItem("onboarding-completed");
    setHasCompleted(false);
  };

  return { hasCompleted, resetOnboarding };
}
