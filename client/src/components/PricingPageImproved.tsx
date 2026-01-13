import React, { useState } from "react";
import { Check, X, ChevronDown, ChevronUp, Star } from "lucide-react";

interface PricingPlan {
  id: string;
  name: string;
  price: number;
  badge?: string;
  description: string;
  features: { name: string; included: boolean }[];
  cta: string;
  popular?: boolean;
}

interface Testimonial {
  name: string;
  role: string;
  content: string;
  avatar: string;
  rating: number;
}

interface FAQ {
  question: string;
  answer: string;
}

const PricingPageImproved: React.FC = () => {
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");

  const plans: PricingPlan[] = [
    {
      id: "essential",
      name: "Essencial",
      price: 29.87,
      badge: "Iniciante",
      description: "Perfeito para começar",
      features: [
        { name: "Dashboard Financeiro", included: true },
        { name: "Gestão de Dívidas", included: true },
        { name: "Gestão de Veículos", included: true },
        { name: "WhatsApp com IA", included: true },
        { name: "Relatórios Básicos", included: true },
        { name: "Módulo PME", included: false },
        { name: "Suporte Prioritário", included: false },
      ],
      cta: "Começar Agora",
    },
    {
      id: "professional",
      name: "Profissional",
      price: 59.87,
      badge: "Popular",
      description: "Mais funcionalidades",
      popular: true,
      features: [
        { name: "Dashboard Financeiro", included: true },
        { name: "Gestão de Dívidas", included: true },
        { name: "Gestão de Veículos", included: true },
        { name: "WhatsApp com IA", included: true },
        { name: "Relatórios Avançados", included: true },
        { name: "Módulo PME", included: true },
        { name: "Suporte Prioritário", included: false },
      ],
      cta: "Escolher Plano",
    },
    {
      id: "premium",
      name: "Premium",
      price: 99.87,
      badge: "Completo",
      description: "Tudo incluído",
      features: [
        { name: "Dashboard Financeiro", included: true },
        { name: "Gestão de Dívidas", included: true },
        { name: "Gestão de Veículos", included: true },
        { name: "WhatsApp com IA", included: true },
        { name: "Relatórios Avançados", included: true },
        { name: "Módulo PME", included: true },
        { name: "Suporte Prioritário", included: true },
      ],
      cta: "Escolher Plano",
    },
  ];

  const testimonials: Testimonial[] = [
    {
      name: "Maria Silva",
      role: "Empreendedora",
      content: "O Gestor Financeiro Pro transformou meu negócio. Agora consigo controlar tudo pelo WhatsApp!",
      avatar: "👩‍💼",
      rating: 5,
    },
    {
      name: "João Santos",
      role: "Contador",
      content: "Ferramenta excelente para gerenciar finanças de clientes. Recomendo!",
      avatar: "👨‍💼",
      rating: 5,
    },
    {
      name: "Ana Costa",
      role: "Freelancer",
      content: "Simples, intuitivo e poderoso. Exatamente o que eu procurava.",
      avatar: "👩‍💻",
      rating: 5,
    },
  ];

  const faqs: FAQ[] = [
    {
      question: "Posso mudar de plano a qualquer momento?",
      answer: "Sim! Você pode fazer upgrade ou downgrade do seu plano a qualquer momento. A diferença será ajustada na próxima cobrança.",
    },
    {
      question: "Há período de teste gratuito?",
      answer: "Sim, oferecemos 7 dias de teste gratuito em qualquer plano. Sem necessidade de cartão de crédito.",
    },
    {
      question: "Como funciona o suporte prioritário?",
      answer: "Com o plano Premium, você tem acesso a suporte via WhatsApp, email e chat em tempo real, com resposta em até 1 hora.",
    },
    {
      question: "Posso usar em múltiplos dispositivos?",
      answer: "Sim! Sua conta funciona em desktop, tablet e mobile. Todos os seus dados sincronizam automaticamente.",
    },
    {
      question: "Meus dados são seguros?",
      answer: "Sim, usamos criptografia de ponta a ponta e conformidade com LGPD. Seus dados são seus.",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Planos Simples e Transparentes
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Escolha o plano perfeito para suas necessidades financeiras
        </p>

        {/* Billing Toggle */}
        <div className="flex justify-center items-center gap-4 mb-8">
          <span className={`text-sm font-medium ${billingCycle === "monthly" ? "text-gray-900" : "text-gray-500"}`}>
            Mensal
          </span>
          <button
            onClick={() => setBillingCycle(billingCycle === "monthly" ? "annual" : "monthly")}
            className="relative inline-flex h-8 w-14 items-center rounded-full bg-gray-300"
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white transition ${
                billingCycle === "annual" ? "translate-x-7" : "translate-x-1"
              }`}
            />
          </button>
          <span className={`text-sm font-medium ${billingCycle === "annual" ? "text-gray-900" : "text-gray-500"}`}>
            Anual
          </span>
          {billingCycle === "annual" && (
            <span className="ml-2 inline-block bg-green-100 text-green-800 text-xs font-semibold px-3 py-1 rounded-full">
              Economize 20%
            </span>
          )}
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8 mb-16">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`relative rounded-2xl transition-all duration-300 hover:shadow-2xl ${
              plan.popular
                ? "ring-2 ring-blue-500 shadow-xl scale-105 bg-white"
                : "bg-white shadow-lg hover:shadow-xl"
            }`}
          >
            {/* Badge */}
            {plan.badge && (
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className={`inline-block px-4 py-1 rounded-full text-sm font-semibold ${
                  plan.popular
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 text-gray-800"
                }`}>
                  {plan.badge}
                </span>
              </div>
            )}

            {/* Popular Badge */}
            {plan.popular && (
              <div className="absolute top-4 right-4">
                <Star className="w-6 h-6 text-yellow-400 fill-yellow-400" />
              </div>
            )}

            <div className="p-8">
              {/* Plan Name */}
              <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
              <p className="text-gray-600 text-sm mb-6">{plan.description}</p>

              {/* Price */}
              <div className="mb-6">
                <span className="text-5xl font-bold text-gray-900">
                  R$ {(plan.price * (billingCycle === "annual" ? 12 * 0.8 : 1)).toFixed(2)}
                </span>
                <span className="text-gray-600 ml-2">
                  {billingCycle === "monthly" ? "/mês" : "/ano"}
                </span>
              </div>

              {/* CTA Button */}
              <button
                className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-300 mb-8 ${
                  plan.popular
                    ? "bg-blue-500 text-white hover:bg-blue-600 shadow-lg hover:shadow-xl"
                    : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                }`}
              >
                {plan.cta}
              </button>

              {/* Features */}
              <div className="space-y-4">
                {plan.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    {feature.included ? (
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    ) : (
                      <X className="w-5 h-5 text-gray-300 flex-shrink-0" />
                    )}
                    <span className={feature.included ? "text-gray-900" : "text-gray-400"}>
                      {feature.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Testimonials */}
      <div className="max-w-7xl mx-auto mb-16">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          O que nossos clientes dizem
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, idx) => (
            <div key={idx} className="bg-white rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-4 mb-4">
                <span className="text-4xl">{testimonial.avatar}</span>
                <div>
                  <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                  <p className="text-sm text-gray-600">{testimonial.role}</p>
                </div>
              </div>
              <div className="flex gap-1 mb-4">
                {Array(testimonial.rating).fill(0).map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <p className="text-gray-700 italic">"{testimonial.content}"</p>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Perguntas Frequentes
        </h2>
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div key={idx} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <button
                onClick={() => setExpandedFAQ(expandedFAQ === idx.toString() ? null : idx.toString())}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <span className="font-semibold text-gray-900 text-left">{faq.question}</span>
                {expandedFAQ === idx.toString() ? (
                  <ChevronUp className="w-5 h-5 text-gray-500 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-500 flex-shrink-0" />
                )}
              </button>
              {expandedFAQ === idx.toString() && (
                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                  <p className="text-gray-700">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-4xl mx-auto mt-16 text-center">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-8 text-white">
          <h2 className="text-3xl font-bold mb-4">Pronto para começar?</h2>
          <p className="text-lg mb-6 opacity-90">
            Teste grátis por 7 dias. Sem cartão de crédito necessário.
          </p>
          <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
            Iniciar Teste Gratuito
          </button>
        </div>
      </div>
    </div>
  );
};

export default PricingPageImproved;
