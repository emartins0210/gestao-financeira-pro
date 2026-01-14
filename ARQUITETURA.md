# 🏗️ Arquitetura - Gestor Financeiro Pro

**Versão:** 1.0  
**Data:** Janeiro 2026  
**Autor:** Manus AI  
**Status:** Fase 1 Completa (100%)

---

## 📋 Índice

1. [Visão Geral](#visão-geral)
2. [Arquitetura de Sistema](#arquitetura-de-sistema)
3. [Modelo de Dados](#modelo-de-dados)
4. [Estrutura de Tabelas](#estrutura-de-tabelas)
5. [Fluxos de Dados](#fluxos-de-dados)
6. [Segurança e Criptografia](#segurança-e-criptografia)
7. [Roadmap de Fases](#roadmap-de-fases)

---

## Visão Geral

O **Gestor Financeiro Pro** é uma plataforma de gestão financeira completa para Pessoa Física (PF) e Pessoa Jurídica (PME), desenvolvida com foco em inteligência, automação e múltiplas funcionalidades integradas.

### Objetivos Principais

- **Pessoa Física:** Controle de transações, metas de gasto, débitos, veículos e afiliados
- **Pessoa Jurídica (PME):** Gestão de contas a pagar/receber, fluxo de caixa, DRE gerencial e gestão comercial
- **Integração:** WhatsApp para automação, Stripe para pagamentos, Open Banking para importação de extratos
- **Inteligência:** Classificação automática de transações com IA, análise de padrões de gasto

### Stack Tecnológico

| Camada | Tecnologia |
|--------|-----------|
| **Frontend** | React 18, TypeScript, Tailwind CSS, Chart.js |
| **Backend** | Node.js, TRPC, Express |
| **Banco de Dados** | MySQL (TiDB), Drizzle ORM |
| **Autenticação** | OAuth 2.0 (Manus) |
| **Pagamentos** | Stripe API |
| **Comunicação** | WhatsApp Business API |
| **Deploy** | Manus (Sandbox) |

---

## Arquitetura de Sistema

### Diagrama de Componentes

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND (React)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │  Dashboard   │  │  Transações  │  │   Metas      │       │
│  │  Financeiro  │  │  (CRUD)      │  │  de Gasto    │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │  PME (DRE)   │  │  Afiliados   │  │  Débitos     │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
└─────────────────────────────────────────────────────────────┘
                           ↓ TRPC
┌─────────────────────────────────────────────────────────────┐
│                      BACKEND (Node.js)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │  Auth Router │  │ Financial    │  │  PME Router  │       │
│  │              │  │  Router      │  │              │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │  Debts       │  │  Vehicles    │  │  Affiliates  │       │
│  │  Router      │  │  Router      │  │  Router      │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
└─────────────────────────────────────────────────────────────┘
                           ↓ Drizzle ORM
┌─────────────────────────────────────────────────────────────┐
│                    DATABASE (MySQL/TiDB)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │  Core Tables │  │  PME Tables  │  │  Payment     │       │
│  │ (Users, Txn) │  │ (Companies)  │  │  Tables      │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
└─────────────────────────────────────────────────────────────┘
```

### Fluxo de Autenticação

1. Usuário acessa `/` (página inicial)
2. Clica em "Acessar" → Redireciona para OAuth (Manus)
3. Manus valida credenciais e retorna token JWT
4. Frontend armazena token em cookie (persistente)
5. Todas as requisições TRPC incluem token no header
6. Backend valida token e retorna dados do usuário

---

## Modelo de Dados

### Estrutura de Usuários

Cada usuário pode ter dois perfis:

| Perfil | Descrição | Funcionalidades |
|--------|-----------|-----------------|
| **PF** | Pessoa Física | Transações, Débitos, Veículos, Metas, Afiliados |
| **PME** | Pessoa Jurídica | Empresas, Contas a Pagar/Receber, Gestão Comercial, DRE |

### Relacionamentos Principais

```
users (1) ──→ (N) transactions
users (1) ──→ (N) debts
users (1) ──→ (N) vehicles
users (1) ──→ (N) spendingGoals
users (1) ──→ (N) companies
users (1) ──→ (N) affiliates

companies (1) ──→ (N) accountsPayable
companies (1) ──→ (N) accountsReceivable
companies (1) ──→ (N) costCenters
companies (1) ──→ (N) clients
companies (1) ──→ (N) suppliers
companies (1) ──→ (N) orders
companies (1) ──→ (N) quotes
```

---

## Estrutura de Tabelas

### Core Tables (Fase 1-3)

#### 1. **users**
Tabela central de autenticação e perfil do usuário.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT | Chave primária |
| openId | VARCHAR(64) | ID único do OAuth |
| name | TEXT | Nome do usuário |
| email | VARCHAR(320) | Email |
| userType | ENUM(pf, pme) | Tipo de usuário |
| cpfCnpj | VARCHAR(20) | CPF/CNPJ (criptografado) |
| phone | VARCHAR(20) | Telefone (criptografado) |
| stripeCustomerId | VARCHAR(255) | ID do cliente Stripe |
| role | ENUM(user, admin, master_affiliate) | Papel do usuário |
| createdAt | TIMESTAMP | Data de criação |
| updatedAt | TIMESTAMP | Data de atualização |

#### 2. **transactions**
Registro de todas as transações financeiras (receitas, despesas, transferências).

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT | Chave primária |
| userId | INT | Referência ao usuário |
| type | ENUM(income, expense, transfer) | Tipo de transação |
| category | VARCHAR(100) | Categoria (Alimentação, Transporte, etc) |
| description | TEXT | Descrição |
| amount | DECIMAL(12,2) | Valor |
| date | TIMESTAMP | Data da transação |
| status | ENUM(pending, completed, cancelled) | Status |
| createdAt | TIMESTAMP | Data de criação |

#### 3. **debts**
Gestão de dívidas pessoais.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT | Chave primária |
| userId | INT | Referência ao usuário |
| creditorName | VARCHAR(255) | Nome do credor |
| amount | DECIMAL(12,2) | Valor total |
| paidAmount | DECIMAL(12,2) | Valor pago |
| dueDate | TIMESTAMP | Data de vencimento |
| status | ENUM(pending, partial_paid, paid) | Status |

#### 4. **vehicles**
Gestão de veículos e custos.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT | Chave primária |
| userId | INT | Referência ao usuário |
| vehicleName | VARCHAR(100) | Nome/Modelo |
| licensePlate | VARCHAR(10) | Placa (criptografado) |
| purchasePrice | DECIMAL(12,2) | Preço de compra |
| currentValue | DECIMAL(12,2) | Valor atual |
| fuelType | VARCHAR(50) | Tipo de combustível |

#### 5. **spendingGoals**
Metas de gasto por categoria.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT | Chave primária |
| userId | INT | Referência ao usuário |
| category | VARCHAR(100) | Categoria |
| monthlyLimit | DECIMAL(12,2) | Limite mensal |
| alertThreshold | INT | % para alerta |
| currentMonth | INT | Mês atual |
| currentYear | INT | Ano atual |
| spent | DECIMAL(12,2) | Gasto do mês |

#### 6. **spendingAlerts**
Alertas quando limite de gasto é atingido.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT | Chave primária |
| goalId | INT | Referência à meta |
| alertLevel | ENUM(warning, urgent, critical) | Nível do alerta |
| percentageUsed | INT | % do limite usado |
| createdAt | TIMESTAMP | Data do alerta |

### PME Tables (Fase 5-7)

#### 7. **companies**
Registro de empresas do usuário.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT | Chave primária |
| userId | INT | Referência ao usuário |
| companyName | VARCHAR(255) | Nome da empresa |
| cnpj | VARCHAR(20) | CNPJ (criptografado, único) |
| taxRegime | ENUM(simples, lucro_real, lucro_presumido) | Regime tributário |
| industry | VARCHAR(100) | Setor |
| isActive | BOOLEAN | Ativa ou não |

#### 8. **accountsPayable**
Contas a pagar da empresa.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT | Chave primária |
| companyId | INT | Referência à empresa |
| supplierName | VARCHAR(255) | Nome do fornecedor |
| invoiceNumber | VARCHAR(50) | Número da nota fiscal |
| amount | DECIMAL(12,2) | Valor |
| dueDate | TIMESTAMP | Data de vencimento |
| status | ENUM(pending, partial_paid, paid, overdue, cancelled) | Status |
| costCenterId | INT | Centro de custo |

#### 9. **accountsReceivable**
Contas a receber da empresa.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT | Chave primária |
| companyId | INT | Referência à empresa |
| clientName | VARCHAR(255) | Nome do cliente |
| invoiceNumber | VARCHAR(50) | Número da nota fiscal |
| amount | DECIMAL(12,2) | Valor |
| dueDate | TIMESTAMP | Data de vencimento |
| status | ENUM(pending, partial_paid, paid, overdue, cancelled) | Status |

#### 10. **costCenters**
Centros de custo para alocação de despesas.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT | Chave primária |
| companyId | INT | Referência à empresa |
| centerName | VARCHAR(100) | Nome do centro |
| centerCode | VARCHAR(50) | Código único |
| budget | DECIMAL(12,2) | Orçamento |
| manager | VARCHAR(100) | Gerente responsável |

### Pagamento Tables (Fase 1)

#### 11. **subscriptionPlans**
Planos de assinatura disponíveis.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT | Chave primária |
| planName | VARCHAR(100) | Nome do plano |
| planType | ENUM(pf, pme, pf_pme) | Tipo |
| monthlyPrice | DECIMAL(10,2) | Preço mensal |
| features | JSON | Features do plano |

#### 12. **userSubscriptions**
Assinatura ativa do usuário.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT | Chave primária |
| userId | INT | Referência ao usuário |
| planId | INT | Referência ao plano |
| stripeSubscriptionId | VARCHAR(255) | ID do Stripe |
| status | ENUM(active, canceled, past_due, unpaid) | Status |
| currentPeriodEnd | TIMESTAMP | Fim do período atual |

#### 13. **billingHistory**
Histórico de cobranças.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT | Chave primária |
| userId | INT | Referência ao usuário |
| amount | DECIMAL(10,2) | Valor cobrado |
| status | ENUM(pending, paid, failed, refunded) | Status |
| billingDate | TIMESTAMP | Data da cobrança |
| invoiceId | VARCHAR(255) | ID da fatura |

### Multimoeda Tables (Fase 9)

#### 14. **currencies**
Moedas suportadas pelo sistema.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT | Chave primária |
| code | VARCHAR(3) | Código (BRL, USD, EUR) |
| name | VARCHAR(100) | Nome |
| symbol | VARCHAR(10) | Símbolo (R$, $, €) |

#### 15. **exchangeRates**
Taxas de câmbio atualizadas.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT | Chave primária |
| fromCurrency | VARCHAR(3) | Moeda origem |
| toCurrency | VARCHAR(3) | Moeda destino |
| rate | DECIMAL(12,6) | Taxa de conversão |
| date | TIMESTAMP | Data da taxa |

---

## Fluxos de Dados

### Fluxo 1: Criar Transação

```
1. Usuário acessa Dashboard Financeiro
2. Clica em "Adicionar Transação"
3. Preenche: tipo, categoria, valor, data, descrição
4. Frontend valida dados com Zod
5. Envia para backend via TRPC (financial.createTransaction)
6. Backend valida autenticação
7. Insere em tabela `transactions` via Drizzle ORM
8. Retorna transação criada
9. Frontend atualiza lista de transações
10. Gráficos são recalculados automaticamente
```

### Fluxo 2: Criar Meta de Gasto

```
1. Usuário clica em "Nova Meta" na seção Metas de Gasto
2. Seleciona categoria (Alimentação, Transporte, etc)
3. Define limite mensal (ex: R$ 1.000)
4. Define alerta (ex: 80%)
5. Frontend envia para backend via TRPC (spendingGoals.createGoal)
6. Backend cria registro em `spendingGoals`
7. Sistema monitora transações da categoria
8. Quando atinge 80%, cria alerta em `spendingAlerts`
9. Alerta é exibido no Dashboard
```

### Fluxo 3: Gestão PME (Contas a Pagar)

```
1. Usuário acessa módulo PME
2. Clica em "Nova Conta a Pagar"
3. Preenche: fornecedor, valor, data de vencimento
4. Frontend envia para backend
5. Backend insere em `accountsPayable`
6. Sistema calcula dias até vencimento
7. Se vencimento próximo, gera alerta
8. Dashboard PME exibe contas vencidas em vermelho
9. Usuário marca como paga
10. Sistema atualiza `paidAmount` e status
```

---

## Segurança e Criptografia

### Dados Sensíveis Criptografados

Os seguintes campos são criptografados antes de serem salvos no banco:

- **cpfCnpj** - CPF ou CNPJ do usuário
- **phone** - Número de telefone
- **bankAccount** - Dados bancários
- **cardNumber** - Número do cartão de crédito
- **cvv** - Código de segurança do cartão
- **accountNumber** - Número da conta bancária
- **cnpjCpf** (suppliers/clients) - CNPJ/CPF de fornecedores e clientes
- **licensePlate** - Placa do veículo

### Implementação

```typescript
// Criptografia ao salvar
const encrypted = encrypt(sensitiveData, encryptionKey);
await db.insert(users).values({ cpfCnpj: encrypted });

// Descriptografia ao recuperar
const decrypted = decrypt(user.cpfCnpj, encryptionKey);
```

### Autenticação

- **OAuth 2.0** via Manus para login seguro
- **JWT Tokens** com expiração (24 horas)
- **HTTPS** em todas as comunicações
- **CORS** configurado para domínios autorizados

### Autorização

- Middleware TRPC valida token em cada requisição
- Usuários só podem acessar seus próprios dados
- Roles (user, admin, master_affiliate) controlam acesso a funcionalidades

---

## Roadmap de Fases

### ✅ Fase 1: Arquitetura e Modelo de Dados (COMPLETA)
- [x] Schema Drizzle com 32 tabelas
- [x] Identidade visual (cores Brasil)
- [x] Migrations criadas e aplicadas
- [x] Documentação de arquitetura

### ✅ Fase 2: Autenticação e Layout Base (COMPLETA)
- [x] OAuth 2.0 integrado
- [x] Layout responsivo
- [x] Navegação entre módulos
- [x] Proteção de rotas

### ✅ Fase 3: Módulo PF - Dashboard e Transações (COMPLETA)
- [x] Dashboard com gráficos
- [x] CRUD de transações
- [x] Metas de gasto
- [x] Alertas automáticos
- [x] 6 testes unitários (100% passando)

### ⏳ Fase 4: Cartões, Contas e Calendário (PRÓXIMA)
- [ ] Gestão de cartões de crédito
- [ ] Gestão de contas bancárias
- [ ] Calendário financeiro
- [ ] Agendamento de transações

### ⏳ Fase 5: Módulo PME - Estrutura Base (PRIORIDADE)
- [ ] Dashboard PME com DRE
- [ ] Gestão de empresas
- [ ] Contas a pagar/receber
- [ ] Centros de custo
- [ ] Fluxo de caixa

### ⏳ Fase 6-7: PME Avançado
- [ ] Gestão comercial (clientes, fornecedores, pedidos)
- [ ] Regime contábil (caixa vs competência)
- [ ] Relatórios por centro de custo

### ⏳ Fase 8: Inteligência - WhatsApp e IA
- [ ] Webhook do WhatsApp
- [ ] Processamento de áudio
- [ ] **Classificação automática PF/PJ** (conforme sua observação)
- [ ] Envio de gráficos e relatórios

### ⏳ Fase 9: Multimoedas
- [ ] Suporte a múltiplas moedas
- [ ] Conversão automática
- [ ] Taxas de câmbio em tempo real

### ⏳ Fase 10: Sistema de Afiliados (PARCIALMENTE PRONTO)
- [x] Geração de links de indicação
- [x] Painel de afiliados
- [x] Cálculo de comissões
- [ ] Integração Stripe para pagamento

### ⏳ Fase 11-12: Testes, Otimizações e Funcionalidades Adicionais
- [ ] Testes de performance
- [ ] Otimização de queries
- [ ] Integração Open Banking
- [ ] Análise de padrões com IA

---

## Conclusão

A **Fase 1 está 100% completa** com:

✅ **32 tabelas** criadas e validadas  
✅ **Schema expandido** para todas as 12 fases  
✅ **Migrations aplicadas** ao banco de dados  
✅ **Documentação detalhada** de arquitetura  
✅ **Segurança implementada** com criptografia  
✅ **Roadmap claro** para próximas fases  

O sistema está pronto para iniciar a **Fase 4** ou avançar diretamente para a **Fase 5 (PME)** conforme prioridade.

---

**Última atualização:** 13 de Janeiro de 2026  
**Próxima revisão:** Após conclusão da Fase 4
