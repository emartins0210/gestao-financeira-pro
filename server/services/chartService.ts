import { ChartConfiguration } from "chart.js";
import * as fs from "fs";
import * as path from "path";

export interface ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
  }>;
}

export interface PieChartData {
  labels: string[];
  data: number[];
  colors: string[];
}

export interface BarChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor: string;
  }>;
}

export interface LineChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    borderColor: string;
    backgroundColor: string;
  }>;
}

/**
 * Gerar gráfico de pizza (distribuição de gastos por categoria)
 */
export function generatePieChart(data: PieChartData): string {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
      <style>
        body { margin: 0; padding: 20px; background: white; }
        canvas { max-width: 600px; }
      </style>
    </head>
    <body>
      <canvas id="pieChart"></canvas>
      <script>
        const ctx = document.getElementById('pieChart').getContext('2d');
        new Chart(ctx, {
          type: 'pie',
          data: {
            labels: ${JSON.stringify(data.labels)},
            datasets: [{
              data: ${JSON.stringify(data.data)},
              backgroundColor: ${JSON.stringify(data.colors)},
              borderColor: '#fff',
              borderWidth: 2
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
              legend: {
                position: 'bottom',
                labels: {
                  font: { size: 12 },
                  padding: 15
                }
              },
              tooltip: {
                callbacks: {
                  label: function(context) {
                    const label = context.label || '';
                    const value = context.parsed || 0;
                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                    const percentage = ((value / total) * 100).toFixed(1);
                    return label + ': R\$ ' + value.toFixed(2) + ' (' + percentage + '%)';
                  }
                }
              }
            }
          }
        });
      </script>
    </body>
    </html>
  `;
  return html;
}

/**
 * Gerar gráfico de barras (gastos por categoria)
 */
export function generateBarChart(data: BarChartData): string {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
      <style>
        body { margin: 0; padding: 20px; background: white; }
        canvas { max-width: 800px; }
      </style>
    </head>
    <body>
      <canvas id="barChart"></canvas>
      <script>
        const ctx = document.getElementById('barChart').getContext('2d');
        new Chart(ctx, {
          type: 'bar',
          data: {
            labels: ${JSON.stringify(data.labels)},
            datasets: ${JSON.stringify(data.datasets)}
          },
          options: {
            responsive: true,
            maintainAspectRatio: true,
            indexAxis: 'y',
            plugins: {
              legend: {
                labels: {
                  font: { size: 12 }
                }
              },
              tooltip: {
                callbacks: {
                  label: function(context) {
                    return context.dataset.label + ': R\$ ' + context.parsed.x.toFixed(2);
                  }
                }
              }
            },
            scales: {
              x: {
                beginAtZero: true,
                ticks: {
                  callback: function(value) {
                    return 'R\$ ' + value.toFixed(0);
                  }
                }
              }
            }
          }
        });
      </script>
    </body>
    </html>
  `;
  return html;
}

/**
 * Gerar gráfico de linha (evolução mensal)
 */
export function generateLineChart(data: LineChartData): string {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
      <style>
        body { margin: 0; padding: 20px; background: white; }
        canvas { max-width: 800px; }
      </style>
    </head>
    <body>
      <canvas id="lineChart"></canvas>
      <script>
        const ctx = document.getElementById('lineChart').getContext('2d');
        new Chart(ctx, {
          type: 'line',
          data: {
            labels: ${JSON.stringify(data.labels)},
            datasets: ${JSON.stringify(data.datasets)}
          },
          options: {
            responsive: true,
            maintainAspectRatio: true,
            interaction: {
              mode: 'index',
              intersect: false
            },
            plugins: {
              legend: {
                labels: {
                  font: { size: 12 }
                }
              },
              tooltip: {
                callbacks: {
                  label: function(context) {
                    return context.dataset.label + ': R\$ ' + context.parsed.y.toFixed(2);
                  }
                }
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  callback: function(value) {
                    return 'R\$ ' + value.toFixed(0);
                  }
                }
              }
            }
          }
        });
      </script>
    </body>
    </html>
  `;
  return html;
}

/**
 * Gerar resumo de gastos em texto
 */
export function generateTextSummary(
  totalIncome: number,
  totalExpense: number,
  categories: Array<{ name: string; amount: number }>
): string {
  const balance = totalIncome - totalExpense;
  const savingsRate = ((balance / totalIncome) * 100).toFixed(1);

  let summary = `📊 RESUMO FINANCEIRO\n\n`;
  summary += `💰 Receita Total: R$ ${totalIncome.toFixed(2)}\n`;
  summary += `💸 Despesa Total: R$ ${totalExpense.toFixed(2)}\n`;
  summary += `📈 Saldo: R$ ${balance.toFixed(2)}\n`;
  summary += `📌 Taxa de Poupança: ${savingsRate}%\n\n`;

  summary += `📂 DESPESAS POR CATEGORIA:\n`;
  categories.forEach((cat) => {
    const percentage = ((cat.amount / totalExpense) * 100).toFixed(1);
    summary += `• ${cat.name}: R$ ${cat.amount.toFixed(2)} (${percentage}%)\n`;
  });

  return summary;
}

/**
 * Gerar recomendações baseadas em gastos
 */
export function generateRecommendations(
  categories: Array<{ name: string; amount: number }>,
  totalExpense: number
): string {
  let recommendations = `\n💡 RECOMENDAÇÕES:\n\n`;

  // Encontrar categoria com maior gasto
  const maxCategory = categories.reduce((prev, current) =>
    prev.amount > current.amount ? prev : current
  );
  const maxPercentage = ((maxCategory.amount / totalExpense) * 100).toFixed(1);

  if (parseFloat(maxPercentage) > 40) {
    recommendations += `⚠️ Sua maior despesa é ${maxCategory.name} (${maxPercentage}%). Considere revisar este orçamento.\n\n`;
  }

  // Verificar se há economia
  recommendations += `✅ Continue monitorando seus gastos regularmente para manter o controle financeiro.\n`;
  recommendations += `✅ Use o WhatsApp para enviar fotos de extratos e receber análises automáticas.\n`;

  return recommendations;
}
