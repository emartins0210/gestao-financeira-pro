import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronDown, BookOpen, Video, HelpCircle, Zap } from "lucide-react";
import { Link } from "wouter";

export default function Help() {
  const [expandedSection, setExpandedSection] = useState<string | null>("getting-started");

  const sections = [
    {
      id: "getting-started",
      title: "🚀 Começando",
      description: "Primeiros passos para usar o Gestor Financeiro Pro",
      content: [
        {
          title: "Como criar sua primeira transação?",
          description: "Aprenda a registrar receitas e despesas em poucos cliques",
          steps: [
            "Acesse o Dashboard Financeiro",
            "Clique em 'Adicionar Transação'",
            "Escolha o tipo: Receita ou Despesa",
            "Preencha descrição, valor e categoria",
            "Clique em 'Salvar' - pronto!",
          ],
          tip: "💡 Dica: Use descrições claras para que a IA sugira a categoria correta automaticamente",
        },
        {
          title: "Como alternar entre PF e PME?",
          description: "Mude entre Pessoa Física e Pessoa Jurídica conforme necessário",
          steps: [
            "No Dashboard Financeiro, procure pelo botão 'Tipo de Usuário'",
            "Clique para alternar entre PF e PME",
            "O dashboard se adapta automaticamente",
            "Seus dados são mantidos separados e seguros",
          ],
          tip: "💡 Dica: PME oferece DRE, fluxo de caixa empresarial e relatórios contábeis",
        },
      ],
    },
    {
      id: "pme-features",
      title: "🏢 Funcionalidades PME",
      description: "Recursos avançados para gestão empresarial",
      content: [
        {
          title: "O que é o Dashboard PME?",
          description: "Visualização profissional com DRE e indicadores empresariais",
          steps: [
            "Acesse 'Dashboard PME' no menu principal",
            "Visualize receitas, despesas e resultado líquido",
            "Veja a margem de lucro da sua empresa",
            "Analise distribuição de despesas por categoria",
            "Acompanhe fluxo de caixa dos últimos 12 meses",
          ],
          tip: "💡 Dica: Use os gráficos para identificar oportunidades de redução de custos",
        },
        {
          title: "Como gerar relatórios PME?",
          description: "Crie relatórios profissionais em PDF ou Excel",
          steps: [
            "No Dashboard PME, clique em 'Gerar Relatório Completo'",
            "Escolha o formato: PDF ou Excel",
            "Selecione o período desejado",
            "Baixe e compartilhe com seu contador ou sócios",
          ],
          tip: "💡 Dica: Gere relatórios mensais para acompanhamento contábil",
        },
      ],
    },
    {
      id: "affiliates",
      title: "💰 Sistema de Afiliados",
      description: "Ganhe comissões compartilhando o Gestor Financeiro Pro",
      content: [
        {
          title: "Como se tornar um afiliado?",
          description: "Comece a ganhar comissões em 3 passos",
          steps: [
            "Acesse 'Portal de Afiliados'",
            "Clique em 'Ativar Afiliação'",
            "Receba seu código e link personalizados",
            "Compartilhe com amigos e ganhe 10-30% de comissão",
          ],
          tip: "💡 Dica: Compartilhe seu link em redes sociais e WhatsApp para maximizar ganhos",
        },
        {
          title: "Como se tornar um Master Afiliado?",
          description: "Lidere uma equipe e ganhe comissões de segundo nível",
          steps: [
            "Tenha pelo menos 5 afiliados ativos",
            "Gere R$ 5.000 em vendas no mês",
            "Solicite promoção para Master Afiliado",
            "Ganhe 5-15% de comissão de segundo nível",
            "Acesse Dashboard de Liderança exclusivo",
          ],
          tip: "💡 Dica: Recrute afiliados em sua região para maximizar comissões",
        },
      ],
    },
    {
      id: "best-practices",
      title: "⭐ Melhores Práticas",
      description: "Dicas para aproveitar ao máximo a plataforma",
      content: [
        {
          title: "Como manter as finanças organizadas?",
          description: "Boas práticas para gestão financeira eficiente",
          steps: [
            "Registre todas as transações no mesmo dia",
            "Use categorias consistentes",
            "Revise seu dashboard semanalmente",
            "Gere relatórios mensais",
            "Identifique padrões de gastos",
          ],
          tip: "💡 Dica: Use a IA para sugerir categorias - economiza tempo e mantém tudo organizado",
        },
        {
          title: "Como maximizar ganhos com afiliação?",
          description: "Estratégias para aumentar suas comissões",
          steps: [
            "Compartilhe seu link regularmente",
            "Explique os benefícios do Gestor Financeiro Pro",
            "Ofereça ajuda aos seus afiliados",
            "Acompanhe suas estatísticas diariamente",
            "Solicite feedback de seus afiliados",
          ],
          tip: "💡 Dica: Crie um grupo no WhatsApp com seus afiliados para compartilhar dicas",
        },
      ],
    },
    {
      id: "faq",
      title: "❓ Perguntas Frequentes",
      description: "Respostas para as dúvidas mais comuns",
      content: [
        {
          title: "Meus dados estão seguros?",
          description: "Segurança de dados",
          steps: [
            "Sim! Usamos criptografia AES-256 para dados sensíveis",
            "Suas transações são armazenadas em servidores seguros",
            "Você tem controle total sobre seus dados",
            "Pode deletar sua conta e dados a qualquer momento",
          ],
          tip: "🔒 Segurança: Nunca compartilhamos seus dados com terceiros",
        },
        {
          title: "Como faço para sacar minhas comissões?",
          description: "Processo de saque",
          steps: [
            "Acesse 'Portal de Afiliados'",
            "Clique em 'Sacar Comissões'",
            "Escolha o valor e método de pagamento",
            "Confirme os dados bancários",
            "Saque processado em 1-2 dias úteis",
          ],
          tip: "💳 Pagamento: Usamos Stripe para garantir segurança nas transações",
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Central de Ajuda</h1>
          <p className="text-xl text-gray-600">
            Aprenda como usar o Gestor Financeiro Pro e maximize seus ganhos
          </p>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <BookOpen className="w-8 h-8 text-green-600 mb-3" />
              <h3 className="font-semibold mb-2">Guias</h3>
              <p className="text-sm text-gray-600">Aprenda passo a passo</p>
            </CardContent>
          </Card>
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <Video className="w-8 h-8 text-blue-600 mb-3" />
              <h3 className="font-semibold mb-2">Vídeos</h3>
              <p className="text-sm text-gray-600">Tutoriais em vídeo</p>
            </CardContent>
          </Card>
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <HelpCircle className="w-8 h-8 text-yellow-600 mb-3" />
              <h3 className="font-semibold mb-2">FAQ</h3>
              <p className="text-sm text-gray-600">Dúvidas frequentes</p>
            </CardContent>
          </Card>
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <Zap className="w-8 h-8 text-red-600 mb-3" />
              <h3 className="font-semibold mb-2">Dicas</h3>
              <p className="text-sm text-gray-600">Melhores práticas</p>
            </CardContent>
          </Card>
        </div>

        {/* Expandable Sections */}
        <div className="space-y-4">
          {sections.map((section) => (
            <Card
              key={section.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() =>
                setExpandedSection(
                  expandedSection === section.id ? null : section.id
                )
              }
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{section.title}</CardTitle>
                    <CardDescription>{section.description}</CardDescription>
                  </div>
                  <ChevronDown
                    className={`w-6 h-6 transition-transform ${
                      expandedSection === section.id ? "rotate-180" : ""
                    }`}
                  />
                </div>
              </CardHeader>

              {expandedSection === section.id && (
                <CardContent className="space-y-6 border-t pt-6">
                  {section.content.map((item, idx) => (
                    <div key={idx} className="space-y-3">
                      <div>
                        <h4 className="font-semibold text-gray-900">
                          {item.title}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">
                          {item.description}
                        </p>
                      </div>

                      <ol className="list-decimal list-inside space-y-2 ml-2">
                        {item.steps.map((step, stepIdx) => (
                          <li key={stepIdx} className="text-gray-700">
                            {step}
                          </li>
                        ))}
                      </ol>

                      <div className="bg-green-50 border-l-4 border-green-600 p-3 rounded">
                        <p className="text-sm text-green-900">{item.tip}</p>
                      </div>

                      {idx < section.content.length - 1 && (
                        <div className="border-t pt-4" />
                      )}
                    </div>
                  ))}
                </CardContent>
              )}
            </Card>
          ))}
        </div>

        {/* Contact Support */}
        <Card className="mt-12 bg-gradient-to-r from-green-600 to-green-700 text-white border-0">
          <CardContent className="pt-6">
            <h3 className="text-2xl font-bold mb-4">Precisa de mais ajuda?</h3>
            <p className="mb-6 opacity-90">
              Entre em contato conosco via WhatsApp e receba suporte personalizado
            </p>
            <div className="flex gap-4">
              <Button className="bg-white text-green-600 hover:bg-gray-100">
                Enviar Mensagem WhatsApp
              </Button>
              <Link href="/financial">
                <Button variant="outline" className="text-white border-white hover:bg-white/10">
                  Voltar ao Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
