import { useState, useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface CalculationResult {
  month: number;
  balance: number;
  interest: number;
  contribution: number;
}

export function CompoundInterestCalculator() {
  const [mode, setMode] = useState<"single" | "monthly">("single");
  const [initialAmount, setInitialAmount] = useState(1000);
  const [monthlyAmount, setMonthlyAmount] = useState(100);
  const [interestRate, setInterestRate] = useState(1); // % ao mês
  const [months, setMonths] = useState(12);

  // Cálculo de juros compostos - investimento único
  const calculateSingleInvestment = (): CalculationResult[] => {
    const results: CalculationResult[] = [];
    const monthlyRate = interestRate / 100;

    for (let i = 0; i <= months; i++) {
      const balance = initialAmount * Math.pow(1 + monthlyRate, i);
      const interest = balance - initialAmount;
      results.push({
        month: i,
        balance: Math.round(balance * 100) / 100,
        interest: Math.round(interest * 100) / 100,
        contribution: initialAmount,
      });
    }

    return results;
  };

  // Cálculo de juros compostos - investimento mensal
  const calculateMonthlyInvestment = (): CalculationResult[] => {
    const results: CalculationResult[] = [];
    const monthlyRate = interestRate / 100;
    let totalBalance = 0;

    for (let i = 0; i <= months; i++) {
      if (i === 0) {
        results.push({
          month: 0,
          balance: 0,
          interest: 0,
          contribution: 0,
        });
      } else {
        // Fórmula: M = PMT * [((1 + i)^n - 1) / i]
        const balance = monthlyAmount * (Math.pow(1 + monthlyRate, i) - 1) / monthlyRate;
        const totalContribution = monthlyAmount * i;
        const interest = balance - totalContribution;

        results.push({
          month: i,
          balance: Math.round(balance * 100) / 100,
          interest: Math.round(interest * 100) / 100,
          contribution: totalContribution,
        });
      }
    }

    return results;
  };

  const data = useMemo(() => {
    return mode === "single" ? calculateSingleInvestment() : calculateMonthlyInvestment();
  }, [mode, initialAmount, monthlyAmount, interestRate, months]);

  const finalResult = data[data.length - 1];

  return (
    <div className="w-full bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">💰 Calculadora de Juros Compostos</h2>
        <p className="text-gray-600">Simule seus investimentos e veja quanto você terá no futuro</p>
      </div>

      {/* Mode Selector */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setMode("single")}
          className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
            mode === "single"
              ? "bg-blue-600 text-white shadow-md"
              : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
          }`}
        >
          💵 Investimento Único
        </button>
        <button
          onClick={() => setMode("monthly")}
          className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
            mode === "monthly"
              ? "bg-blue-600 text-white shadow-md"
              : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
          }`}
        >
          📅 Investimento Mensal
        </button>
      </div>

      {/* Input Fields */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {mode === "single" ? (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Valor Inicial (R$)
            </label>
            <input
              type="number"
              value={initialAmount}
              onChange={(e) => setInitialAmount(parseFloat(e.target.value) || 0)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              min="0"
              step="100"
            />
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Investimento Mensal (R$)
            </label>
            <input
              type="number"
              value={monthlyAmount}
              onChange={(e) => setMonthlyAmount(parseFloat(e.target.value) || 0)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              min="0"
              step="50"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Taxa de Juros (% ao mês)
          </label>
          <input
            type="number"
            value={interestRate}
            onChange={(e) => setInterestRate(parseFloat(e.target.value) || 0)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            min="0"
            step="0.1"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Período (meses)
          </label>
          <input
            type="number"
            value={months}
            onChange={(e) => setMonths(parseInt(e.target.value) || 0)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            min="1"
            step="1"
          />
        </div>
      </div>

      {/* Results Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500">
          <p className="text-sm text-gray-600 mb-1">Valor Total Investido</p>
          <p className="text-2xl font-bold text-blue-600">
            R$ {(mode === "single" ? initialAmount : monthlyAmount * months).toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
        </div>

        <div className="bg-white rounded-lg p-4 border-l-4 border-green-500">
          <p className="text-sm text-gray-600 mb-1">Juros Ganhos</p>
          <p className="text-2xl font-bold text-green-600">
            R$ {finalResult.interest.toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
        </div>

        <div className="bg-white rounded-lg p-4 border-l-4 border-purple-500">
          <p className="text-sm text-gray-600 mb-1">Saldo Final</p>
          <p className="text-2xl font-bold text-purple-600">
            R$ {finalResult.balance.toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-lg p-4 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">📊 Projeção de Crescimento</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              label={{ value: "Meses", position: "insideBottomRight", offset: -5 }}
            />
            <YAxis
              label={{ value: "Valor (R$)", angle: -90, position: "insideLeft" }}
            />
            <Tooltip
              formatter={(value: number) =>
                `R$ ${value.toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`
              }
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="balance"
              stroke="#3b82f6"
              name="Saldo Total"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="contribution"
              stroke="#9ca3af"
              name="Investimento Total"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Detailed Table */}
      <div className="bg-white rounded-lg p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">📋 Detalhamento Mês a Mês</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 border-b-2 border-gray-300">
              <tr>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Mês</th>
                <th className="px-4 py-2 text-right font-semibold text-gray-700">Investimento</th>
                <th className="px-4 py-2 text-right font-semibold text-gray-700">Juros</th>
                <th className="px-4 py-2 text-right font-semibold text-gray-700">Saldo</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, idx) => (
                <tr key={idx} className={idx % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                  <td className="px-4 py-2 font-medium text-gray-800">{row.month}</td>
                  <td className="px-4 py-2 text-right text-gray-700">
                    R$ {row.contribution.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="px-4 py-2 text-right text-green-600 font-semibold">
                    R$ {row.interest.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="px-4 py-2 text-right text-blue-600 font-semibold">
                    R$ {row.balance.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
