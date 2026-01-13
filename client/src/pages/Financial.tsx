import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { Link } from "wouter";
import React, { useEffect, useRef, useState } from "react";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend } from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import { AddTransactionDialog } from "@/components/AddTransactionDialog";
import { UserTypeToggle } from "@/components/UserTypeToggle";
import { SpendingLimitsCard } from "@/components/SpendingLimitsCard";
import { CompoundInterestCalculator } from "@/components/CompoundInterestCalculator";
import { CreditCardsCard } from "@/components/CreditCardsCard";
import { BankAccountsCard } from "@/components/BankAccountsCard";
import { FinancialCalendarCard } from "@/components/FinancialCalendarCard";
import { CompaniesCard } from "@/components/CompaniesCard";
import { ClientsCard } from "@/components/ClientsCard";
import { SuppliersCard } from "@/components/SuppliersCard";
import { AccountsPayableCard } from "@/components/AccountsPayableCard";
import { AccountsReceivableCard } from "@/components/AccountsReceivableCard";
import { DREGerencial } from "@/components/DREGerencial";
import { QuotesCard } from "@/components/QuotesCard";
import { OrdersCard } from "@/components/OrdersCard";
import { CommissionsCard } from "@/components/CommissionsCard";
import CommercialAnalysisDashboard from "@/components/CommercialAnalysisDashboard";
import AdvancedAnalyticsDashboard from "@/components/AdvancedAnalyticsDashboard";
import { CostCentersCard } from "@/components/CostCentersCard";
import { ManualBankAccounts } from "@/components/ManualBankAccounts";
import { BankStatementUpload } from "@/components/BankStatementUpload";
import { MobileLayout } from "@/components/MobileLayout";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend);

export default function Financial() {
  const [userType, setUserType] = useState<"pf" | "pme">("pme");
  const { data: summary, isLoading } = trpc.financial.getSummary.useQuery();
  const { data: transactions } = trpc.financial.getTransactions.useQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  const healthScore = summary ? Math.min(100, Math.max(0, 50 + (summary.balance / 1000))) : 0;
  const healthColor = healthScore >= 70 ? "text-green-600" : healthScore >= 40 ? "text-yellow-600" : "text-red-600";

  return (
    <MobileLayout currentPage="dashboard">
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <Link href="/">
              <Button variant="outline" size="sm" className="mb-4">← Voltar</Button>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard Financeiro</h1>
            <p className="text-gray-600 mt-2">Gerencie suas finanças pessoais ou empresariais</p>
          </div>

          {/* Health Score */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Saúde Financeira</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <div className={`text-3xl font-bold ${healthColor}`}>{Math.round(healthScore)}%</div>
                    <p className="text-xs text-gray-600 mt-1">Termômetro de saúde</p>
                  </div>
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                    <DollarSign className="w-8 h-8 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Receitas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-3xl font-bold text-green-700">R$ {(summary?.totalIncome || 0).toFixed(2)}</p>
                    <p className="text-xs text-gray-600 mt-1">Total de receitas</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-700" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Despesas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-3xl font-bold text-red-600">R$ {(summary?.totalExpense || 0).toFixed(2)}</p>
                    <p className="text-xs text-gray-600 mt-1">Total de despesas</p>
                  </div>
                  <TrendingDown className="w-8 h-8 text-red-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Balance */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Saldo</CardTitle>
              <CardDescription>Diferença entre receitas e despesas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-4xl font-bold ${summary && summary.balance >= 0 ? "text-green-700" : "text-red-600"}`}>
                    R$ {(summary?.balance || 0).toFixed(2)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Receitas: <span className="font-semibold text-green-700">R$ {(summary?.totalIncome || 0).toFixed(2)}</span></p>
                  <p className="text-sm text-gray-600">Despesas: <span className="font-semibold text-red-600">R$ {(summary?.totalExpense || 0).toFixed(2)}</span></p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* User Type Toggle */}
          <UserTypeToggle onTypeChange={setUserType} defaultType="pme" />

          {/* Add Transaction Button */}
          <div className="mb-8">
            <AddTransactionDialog />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Receitas vs Despesas</CardTitle>
                <CardDescription>Últimos 6 meses</CardDescription>
              </CardHeader>
              <CardContent>
                <div style={{ height: "300px", position: "relative" }}>
                  <Bar
                    data={{
                      labels: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"],
                      datasets: [
                        {
                          label: "Receitas",
                          data: [5000, 6000, 5500, 7000, 6500, 8000],
                          backgroundColor: "rgb(34, 197, 94)",
                          borderColor: "rgb(22, 163, 74)",
                          borderWidth: 1,
                        },
                        {
                          label: "Despesas",
                          data: [3000, 3500, 3200, 4000, 3800, 4500],
                          backgroundColor: "rgb(239, 68, 68)",
                          borderColor: "rgb(220, 38, 38)",
                          borderWidth: 1,
                        },
                      ],
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: "top" as const,
                        },
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                        },
                      },
                    }}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Distribuição de Categorias</CardTitle>
                <CardDescription>Proporção de despesas</CardDescription>
              </CardHeader>
              <CardContent>
                <div style={{ height: "300px", position: "relative" }}>
                  <Doughnut
                    data={{
                      labels: ["Alimentação", "Transporte", "Moradia", "Saúde", "Outros"],
                      datasets: [
                        {
                          data: [25, 20, 35, 12, 8],
                          backgroundColor: [
                            "rgb(34, 197, 94)",
                            "rgb(59, 130, 246)",
                            "rgb(251, 191, 36)",
                            "rgb(168, 85, 247)",
                            "rgb(107, 114, 128)",
                          ],
                          borderColor: [
                            "rgb(22, 163, 74)",
                            "rgb(37, 99, 235)",
                            "rgb(217, 119, 6)",
                            "rgb(126, 34, 206)",
                            "rgb(75, 85, 99)",
                          ],
                          borderWidth: 2,
                        },
                      ],
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: "bottom" as const,
                        },
                      },
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Spending Limits */}
          <div className="mb-8">
            <SpendingLimitsCard />
          </div>

          {/* Compound Interest Calculator */}
          <div className="mb-8">
            <CompoundInterestCalculator />
          </div>

          {/* Fase 4 - Cartões, Contas e Calendário */}
          <div className="mb-8">
            <CreditCardsCard />
          </div>

          <div className="mb-8">
            <BankAccountsCard />
          </div>

          {/* Gestão Manual de Contas Bancárias */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Gestão Manual de Contas</h2>
            <ManualBankAccounts />
          </div>

          {/* Upload de Extratos Bancários */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Upload de Extratos e Boletos</h2>
            <BankStatementUpload />
          </div>

          <div className="mb-8">
            <FinancialCalendarCard />
          </div>

          {/* Fase 5 - PME Components */}
          {userType === "pme" && (
            <>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 mt-8">Módulo PME</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="mb-8">
                  <CompaniesCard />
                </div>
                <div className="mb-8">
                  <ClientsCard />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="mb-8">
                  <SuppliersCard />
                </div>
                <div className="mb-8">
                  <AccountsPayableCard />
                </div>
              </div>
              <div className="mb-8">
                <AccountsReceivableCard />
              </div>

              {/* DRE Gerencial */}
              <div className="mb-8">
                <DREGerencial />
              </div>

              {/* Análise Comercial */}
              <div className="mb-8">
                <CommercialAnalysisDashboard />
              </div>

              {/* Análise Avançada - Projeções e Tendências */}
              <div className="mb-8">
                <AdvancedAnalyticsDashboard />
              </div>

              {/* Centro de Custos - Fase 7 */}
              <div className="mb-8">
                <CostCentersCard />
              </div>

              {/* Gestão Comercial - Fase 6 */}
              <h2 className="text-2xl font-bold mt-8 mb-4">Gestão Comercial</h2>
              <div className="grid grid-cols-1 gap-6 mb-8">
                <QuotesCard />
              </div>
              <div className="grid grid-cols-1 gap-6 mb-8">
                <OrdersCard />
              </div>
              <div className="grid grid-cols-1 gap-6 mb-8">
                <CommissionsCard />
              </div>
            </>
          )}

          {/* Transactions */}
          <Card>
            <CardHeader>
              <CardTitle>Últimas Transações</CardTitle>
              <CardDescription>Histórico de movimentações financeiras</CardDescription>
            </CardHeader>
            <CardContent>
              {transactions && transactions.length > 0 ? (
                <div className="space-y-4">
                  {transactions.slice(0, 10).map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-green-50">
                      <div>
                        <p className="font-medium">{transaction.category}</p>
                        <p className="text-sm text-gray-600">{transaction.description}</p>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${transaction.type === "income" ? "text-green-700" : "text-red-600"}`}>
                          {transaction.type === "income" ? "+" : "-"} R$ {transaction.amount.toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-600">{new Date(transaction.date).toLocaleDateString("pt-BR")}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 text-center py-8">Nenhuma transação registrada</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </MobileLayout>
  );
}
