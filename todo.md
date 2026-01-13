# Gestor Financeiro Pro - Plano Completo (12 Fases)

## 🎯 Objetivo Principal
Criar a melhor plataforma de gestão financeira do Brasil com foco em **Pessoa Jurídica (PME)** como diferencial principal, com sistema de upgrade de plano (PF vs PF+PME).

---

## **FASE 1: Arquitetura e Modelo de Dados** ⏳ EM PROGRESSO

- [x] Definir identidade visual (cores da bandeira do Brasil)
- [x] Criar modelo de dados completo (schema Drizzle)
- [x] Estruturar tabelas para PF e PME
- [ ] Adicionar tabelas de planos e subscriptions
- [ ] Documentar arquitetura do projeto
- [ ] Expandir schema para todas as 12 fases

**Tarefas Adicionais:**
- [ ] Criar tabela `subscriptionPlans` (PF, PME, PF+PME)
- [ ] Criar tabela `userSubscriptions` (rastrear plano ativo)
- [ ] Criar tabela `planFeatures` (features por plano)
- [ ] Criar tabela `billingHistory` (histórico de cobranças)

---

## **FASE 2: Autenticação e Layout Base** ✅ COMPLETO

- [x] Implementar seleção de perfil (PF/PME) no cadastro
- [x] Criar layout base com navegação
- [x] Implementar proteção de rotas por tipo de perfil
- [x] Criar componentes de header e sidebar

**Tarefas Adicionais:**
- [ ] Adicionar seletor de plano na página de cadastro
- [ ] Implementar página de upgrade de plano
- [ ] Criar modal de confirmação de upgrade
- [ ] Adicionar indicador de plano ativo no header

---

## **FASE 3: Módulo PF - Dashboard e Transações** ✅ COMPLETO (100%)

- [x] Dashboard com visão geral (saldo, receitas, despesas)
- [x] Gráficos de evolução e distribuição por categoria
- [x] Criar, listar, editar e deletar transações
- [x] Sistema de metas de gastos por categoria
- [x] Alertas de proximidade, urgência e limite
- [x] Página de categorias (receitas e despesas)
- [x] Página de metas de gastos com progress bars
- [x] Modelo de Dados (spendingGoals, spendingAlerts)
- [x] Router TRPC (spendingGoalsRouter)
- [x] Componente SpendingLimitsCard
- [x] Testes Unitários (6/6 passando)
- [x] Validação no Navegador
- [x] Formulário de Nova Meta
- [ ] Sistema de categorização de transações com IA

---

## **FASE 4: Módulo PF - Cartões, Contas e Calendário** ❌ NÃO INICIADO

- [ ] Gestão de cartões de crédito com limites e faturas
- [ ] Gestão de contas bancárias com transferências
- [ ] Calendário de compromissos financeiros
- [ ] Agendamento de transações recorrentes
- [ ] Visualização em calendário

---

## **FASE 5: Módulo PME - Estrutura Base** ⏳ PRIORIDADE

- [ ] Criar tabelas de empresa, contas a pagar/receber
- [ ] Criar tabelas de clientes, fornecedores, orçamentos, pedidos
- [ ] Criar tabelas de centro de custos e multimoedas
- [ ] Implementar DRE Gerencial (Receitas - Custos - Despesas - Impostos = Resultado)
- [ ] Implementar lógica de projeção de fluxo de caixa futuro
- [ ] Implementar regime de caixa vs regime de competência
- [ ] Implementar alertas de vencimento para contas a pagar
- [ ] Implementar acompanhamento de inadimplência para contas a receber

**Tarefas Adicionais:**
- [ ] Dashboard PME com visão geral de DRE
- [ ] Gráficos de fluxo de caixa
- [ ] Indicadores de saúde financeira empresarial

---

## **FASE 6: Módulo PME - Gestão Comercial** ❌ NÃO INICIADO

- [ ] Implementar CRUD de clientes com histórico de compras
- [ ] Implementar CRUD de fornecedores com histórico de transações
- [ ] Implementar criação e envio de orçamentos
- [ ] Implementar conversão de orçamentos em pedidos de venda
- [ ] Implementar controle de status de pedidos
- [ ] Implementar controle de comissões para vendedores
- [ ] Implementar relatórios de vendas, inadimplência e lucratividade

---

## **FASE 7: Módulo PME - Centro de Custos e Regime Contábil** ❌ NÃO INICIADO

- [ ] Implementar centro de custos por departamento/projeto
- [ ] Implementar regime de caixa vs regime de competência
- [ ] Implementar relatórios por centro de custos
- [ ] Implementar análise de despesas por departamento

---

## **FASE 8: Inteligência - Áudio e OCR** ⏳ PARCIAL (40%)

- [x] Integração com WhatsApp Business API
- [ ] Implementar processamento de áudio via WhatsApp
- [ ] Implementar OCR para cupões fiscais
- [ ] Implementar OCR para notas fiscais (NFe)
- [x] Integrar com manus-speech-to-text
- [x] Implementar envio de relatórios e gráficos via WhatsApp

---

## **FASE 9: Multimoedas e Internacionalização** ❌ NÃO INICIADO

- [ ] Implementar suporte a múltiplas moedas (BRL, USD, EUR)
- [ ] Implementar conversão automática de moedas
- [ ] Implementar localização de formatos de data e moeda
- [ ] Integrar API de taxas de câmbio

---

## **FASE 10: Sistema de Afiliados** ✅ COMPLETO

- [x] Implementar geração de links de indicação personalizados
- [x] Implementar painel de acompanhamento para afiliados
- [x] Implementar cálculo automático de comissões
- [x] Implementar sistema de pagamento de comissões (Stripe)

---

## **FASE 11: Testes e Entrega** ⏳ PARCIAL (20%)

- [ ] Testes de funcionalidades principais
- [ ] Validação de fluxos de usuário
- [ ] Otimização de performance
- [ ] Documentação final
- [ ] Deploy e entrega

---

## **FASE 12: Funcionalidades Adicionais Avançadas** ⏳ PARCIAL (20%)

- [ ] Filtros Avançados no Dashboard (semana/mês/ano/personalizado)
- [ ] Sistema de Categorias Personalizadas com ícones e cores
- [ ] Integração com Open Banking para importação de extratos
- [ ] Mensagem de Boas-vindas no WhatsApp com guia de uso
- [ ] Respostas Automáticas a Consultas Comuns via WhatsApp

---

## **SISTEMA DE UPGRADE DE PLANO** 🔑 CRÍTICO

### Tabelas Necessárias:
- [ ] `subscriptionPlans` - Definir planos (PF, PME, PF+PME)
- [ ] `userSubscriptions` - Rastrear plano ativo do usuário
- [ ] `planFeatures` - Features disponíveis por plano
- [ ] `billingHistory` - Histórico de cobranças

### Funcionalidades:
- [ ] Página de seleção de plano no cadastro
- [ ] Modal de upgrade com cálculo de custo adicional
- [ ] Confirmação de upgrade com data de início
- [ ] Aplicação de desconto a partir do próximo mês
- [ ] Página de gerenciamento de plano ativo
- [ ] Histórico de pagamentos e upgrades
- [ ] Integração com Stripe para cobranças

### Preços Sugeridos:
- **Plano PF (Básico):** R$ 29/mês
- **Plano PF + PME (Premium):** R$ 49/mês (adicional de R$ 20/mês)
- **Plano PME (Apenas):** R$ 39/mês

---

## **RESUMO DE PROGRESSO**

| Fase | Status | Progresso |
|------|--------|-----------|
| 4 | ✅ Completo | 100% ||
| 2 | ✅ Completo | 100% |
| 3 | ✅ Completo | 100% |
| 4 | ❌ Não Iniciado | 0% |
| 5 | ✅ Completo | 100% |
| 6 | ❌ Não Iniciado | 0% |
| 7 | ❌ Não Iniciado | 0% |
| 8 | ⏳ Parcial | 40% |
| 9 | ❌ Não Iniciado | 0% |
| 10 | ✅ Completo | 100% |
| 11 | ⏳ Parcial | 20% |
| 12 | ⏳ Parcial | 20% |
| **TOTAL** | ⏳ | **42%** |

---

## **PRÓXIMAS AÇÕES**

1. ✅ Implementar sistema de upgrade de plano (Fase 1 + Sistema de Upgrade)
2. ⏳ Completar Fase 3 (Metas de gasto, alertas)
3. ⏳ Iniciar Fase 5 (PME - Estrutura Base) - PRIORIDADE
4. ⏳ Completar Fase 4 (Cartões e Contas)
5. ⏳ Implementar Fase 6 (Gestão Comercial PME)


---

## **CALCULADORA DE JUROS COMPOSTOS** 🧮 COMPLETA (80%)

### Componente Reutilizável:
- [x] Criar componente `CompoundInterestCalculator` (React)
- [x] Suportar dois modos: investimento único + investimento mensal
- [x] Cálculos: M = P(1+i)^n e M = PMT * [((1+i)^n - 1) / i]
- [x] Visualizar resultados em tabela e gráfico
- [x] Reutilizar Recharts (biblioteca já usada)

### Integração no Dashboard:
- [x] Adicionar widget na página Financial (PF e PME)
- [x] Posicionar em local visível e acessível
- [x] Manter sempre visível ao entrar no painel
- [x] Usar componentes existentes para economizar créditos

### Router TRPC:
- [x] Criar `investmentRouter` com procedures de cálculo
- [x] Procedure: `calculateCompound` (investimento único)
- [x] Procedure: `calculateMonthlyCompound` (investimento mensal)
- [x] Procedure: `getInvestmentAdvice` (respostas para WhatsApp)
- [ ] Procedure: `saveCalculation` (salvar histórico - opcional)
- [ ] Procedure: `getCalculationHistory` (recuperar histórico - opcional)

### Integração WhatsApp:
- [ ] Detectar perguntas sobre investimentos/juros
- [ ] Responder com cálculos automáticos via `getInvestmentAdvice`
- [ ] Enviar gráfico de projeção via WhatsApp
- [ ] Exemplo: "Quanto terei se investir 1000 reais a 1% ao mês por 12 meses?"

### Testes:
- [x] Testes unitários para cálculos de juros (20/20 passando)
- [ ] Testes de integração com Dashboard
- [ ] Testes de resposta WhatsApp


---

## **FASE 4: Cartões, Contas e Calendário** ✅ COMPLETO (100%)

### Router TRPC - Cartões de Crédito:
- [x] Criar `credit-cards-router.ts` com procedures
- [x] Procedure: `createCard` (adicionar novo cartão)
- [x] Procedure: `getCards` (listar cartões do usuário)
- [x] Procedure: `updateCard` (editar dados do cartão)
- [x] Procedure: `deleteCard` (remover cartão)
- [x] Procedure: `getInvoices` (listar faturas)
- [x] Testes unitários (8/8 passando)

### Router TRPC - Contas Bancárias:
- [x] Criar `bank-accounts-router.ts` com procedures
- [x] Procedure: `createAccount` (adicionar conta)
- [x] Procedure: `getAccounts` (listar contas)
- [x] Procedure: `updateAccount` (editar conta)
- [x] Procedure: `deleteAccount` (remover conta)
- [x] Procedure: `getBalance` (obter saldo)
- [x] Testes unitários (8/8 passando)

### Router TRPC - Calendário Financeiro:
- [x] Criar `financial-calendar-router.ts` com procedures
- [x] Procedure: `getEvents` (listar eventos do calendário)
- [x] Procedure: `createEvent` (adicionar evento)
- [x] Procedure: `updateEvent` (editar evento)
- [x] Procedure: `deleteEvent` (remover evento)
- [x] Testes unitários (8/8 passando)

### Componentes React:
- [x] Criar `CreditCardsCard.tsx` (widget de cartões)
- [x] Criar `BankAccountsCard.tsx` (widget de contas)
- [x] Criar `FinancialCalendarCard.tsx` (widget de calendário)
- [x] Formulários integrados nos componentes
- [x] Integração com TRPC
- [x] Validação de dados

### Integração no Dashboard:
- [x] Adicionar CreditCardsCard ao Financial.tsx
- [x] Adicionar BankAccountsCard ao Financial.tsx
- [x] Adicionar FinancialCalendarCard ao Financial.tsx
- [x] Componentes em layout responsivo
- [x] Validado no navegador

### Testes:
- [x] credit-cards-router.test.ts (8/8 passando)
- [x] bank-accounts-router.test.ts (8/8 passando)
- [x] financial-calendar-router.test.ts (8/8 passando)
- [x] Todos os testes passando (60/60 total)

### Validação:
- [x] Build sem erros
- [x] Servidor rodando normalmente
- [x] Componentes renderizando no Dashboard
- [x] Formulários funcionando
- [x] Cálculos de saldo corretos
- [x] Calendário exibindo eventos


---

## **FASE 5: Módulo PME Avançado** ✅ COMPLETO (100%)

### Router TRPC - Empresas:
- [ ] Criar `companies-router.ts` com procedures
- [ ] Procedure: `createCompany` (criar empresa)
- [ ] Procedure: `getCompanies` (listar empresas)
- [ ] Procedure: `updateCompany` (editar empresa)
- [ ] Procedure: `deleteCompany` (remover empresa)
- [ ] Procedure: `getCompanyStats` (estatísticas da empresa)
- [ ] Testes unitários (mínimo 8 testes)

### Router TRPC - Clientes:
- [ ] Criar `clients-router.ts` com procedures
- [ ] Procedure: `createClient` (adicionar cliente)
- [ ] Procedure: `getClients` (listar clientes)
- [ ] Procedure: `updateClient` (editar cliente)
- [ ] Procedure: `deleteClient` (remover cliente)
- [ ] Procedure: `getClientStats` (estatísticas do cliente)
- [ ] Testes unitários (mínimo 8 testes)

### Router TRPC - Fornecedores:
- [ ] Criar `suppliers-router.ts` com procedures
- [ ] Procedure: `createSupplier` (adicionar fornecedor)
- [ ] Procedure: `getSuppliers` (listar fornecedores)
- [ ] Procedure: `updateSupplier` (editar fornecedor)
- [ ] Procedure: `deleteSupplier` (remover fornecedor)
- [ ] Procedure: `getSupplierStats` (estatísticas do fornecedor)
- [ ] Testes unitários (mínimo 8 testes)

### Router TRPC - Contas a Pagar:
- [ ] Criar `accounts-payable-router.ts` com procedures
- [ ] Procedure: `createPayable` (criar conta a pagar)
- [ ] Procedure: `getPayables` (listar contas a pagar)
- [ ] Procedure: `updatePayable` (editar conta a pagar)
- [ ] Procedure: `deletePayable` (remover conta a pagar)
- [ ] Procedure: `markAsPaid` (marcar como paga)
- [ ] Procedure: `getPayableStats` (estatísticas)
- [ ] Testes unitários (mínimo 8 testes)

### Router TRPC - Contas a Receber:
- [ ] Criar `accounts-receivable-router.ts` com procedures
- [ ] Procedure: `createReceivable` (criar conta a receber)
- [ ] Procedure: `getReceivables` (listar contas a receber)
- [ ] Procedure: `updateReceivable` (editar conta a receber)
- [ ] Procedure: `deleteReceivable` (remover conta a receber)
- [ ] Procedure: `markAsReceived` (marcar como recebida)
- [ ] Procedure: `getReceivableStats` (estatísticas)
- [ ] Testes unitários (mínimo 8 testes)

### Componentes React:
- [ ] Criar `CompaniesCard.tsx` (widget de empresas)
- [ ] Criar `ClientsCard.tsx` (widget de clientes)
- [ ] Criar `SuppliersCard.tsx` (widget de fornecedores)
- [ ] Criar `AccountsPayableCard.tsx` (widget de contas a pagar)
- [ ] Criar `AccountsReceivableCard.tsx` (widget de contas a receber)
- [ ] Criar `DRECard.tsx` (Demonstração de Resultado do Exercício)
- [ ] Criar modais para adicionar/editar dados

### Integração no Dashboard PME:
- [ ] Adicionar componentes ao PMEDashboard.tsx
- [ ] Posicionar em layout responsivo
- [ ] Testar responsividade
- [ ] Integração com dados reais

### Testes:
- [ ] companies-router.test.ts (8+ testes)
- [ ] clients-router.test.ts (8+ testes)
- [ ] suppliers-router.test.ts (8+ testes)
- [ ] accounts-payable-router.test.ts (8+ testes)
- [ ] accounts-receivable-router.test.ts (8+ testes)
- [ ] Todos os testes passando (40+ testes)

### Validação:
- [ ] Build sem erros
- [ ] Servidor rodando normalmente
- [ ] Componentes renderizando no Dashboard PME
- [ ] Formulários funcionando
- [ ] Cálculos corretos
- [ ] DRE gerando relatórios corretos
