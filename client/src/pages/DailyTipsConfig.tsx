import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const DailyTipsConfigSchema = z.object({
  phoneNumber: z.string().min(10, "Número de telefone inválido"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Formato deve ser HH:MM"),
  enabled: z.boolean().default(true),
  frequency: z.enum(["daily", "weekdays", "weekends"]).default("daily"),
  categories: z.array(z.string()).default(["Mordomia", "Trabalho", "Generosidade"]),
});

type DailyTipsConfigInput = z.infer<typeof DailyTipsConfigSchema>;

export const DailyTipsConfig: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<DailyTipsConfigInput>({
    resolver: zodResolver(DailyTipsConfigSchema),
    defaultValues: {
      phoneNumber: "",
      time: "08:00",
      enabled: true,
      frequency: "daily",
      categories: ["Mordomia", "Trabalho", "Generosidade"],
    },
  });

  const enabled = watch("enabled");

  const onSubmit = async (data: DailyTipsConfigInput) => {
    setLoading(true);
    try {
      // Aqui você faria a chamada para o backend
      console.log("Configuração de Dicas:", data);
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
    } catch (error) {
      console.error("Erro ao salvar configuração:", error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    "Mordomia",
    "Dívida",
    "Trabalho",
    "Planejamento",
    "Generosidade",
    "Contentamento",
    "Prosperidade",
    "Justiça",
    "Dependência",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-green-900 mb-2">⏰ Dica do Dia</h1>
          <p className="text-gray-600">Configure quando e como receber suas dicas financeiras e versos bíblicos</p>
        </div>

        {/* Success Message */}
        {submitted && (
          <div className="mb-6 p-4 bg-green-100 border-l-4 border-green-600 rounded">
            <p className="text-green-800 font-semibold">✅ Configuração salva com sucesso!</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow-lg p-8 space-y-6">
          {/* Enable/Disable */}
          <div className="flex items-center space-x-4">
            <input
              type="checkbox"
              id="enabled"
              {...register("enabled")}
              className="w-5 h-5 text-green-600 rounded focus:ring-2 focus:ring-green-500"
            />
            <label htmlFor="enabled" className="text-lg font-semibold text-gray-800">
              Receber Dicas do Dia via WhatsApp
            </label>
          </div>

          {enabled && (
            <>
              {/* Phone Number */}
              <div>
                <label htmlFor="phoneNumber" className="block text-sm font-semibold text-gray-700 mb-2">
                  📱 Número de WhatsApp
                </label>
                <input
                  type="tel"
                  id="phoneNumber"
                  placeholder="(11) 99999-9999"
                  {...register("phoneNumber")}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-green-500"
                />
                {errors.phoneNumber && <p className="text-red-600 text-sm mt-1">{errors.phoneNumber.message}</p>}
              </div>

              {/* Time */}
              <div>
                <label htmlFor="time" className="block text-sm font-semibold text-gray-700 mb-2">
                  🕐 Horário de Envio
                </label>
                <input
                  type="time"
                  id="time"
                  {...register("time")}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-green-500"
                />
                {errors.time && <p className="text-red-600 text-sm mt-1">{errors.time.message}</p>}
              </div>

              {/* Frequency */}
              <div>
                <label htmlFor="frequency" className="block text-sm font-semibold text-gray-700 mb-2">
                  📅 Frequência
                </label>
                <select
                  id="frequency"
                  {...register("frequency")}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-green-500"
                >
                  <option value="daily">Todos os dias</option>
                  <option value="weekdays">Dias úteis (seg-sex)</option>
                  <option value="weekends">Fins de semana (sab-dom)</option>
                </select>
              </div>

              {/* Categories */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  📚 Categorias de Interesse
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {categories.map((category) => (
                    <label key={category} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        value={category}
                        {...register("categories")}
                        className="w-4 h-4 text-green-600 rounded focus:ring-2 focus:ring-green-500"
                      />
                      <span className="text-gray-700">{category}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Info Box */}
              <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded">
                <p className="text-blue-900 text-sm">
                  <strong>📌 Nota:</strong> Você receberá dicas financeiras de segunda a sexta e versos bíblicos aos sábados.
                  Aos domingos, uma mensagem especial de reflexão.
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white font-bold py-3 rounded-lg hover:from-green-700 hover:to-green-800 transition-all duration-200 disabled:opacity-50"
              >
                {loading ? "Salvando..." : "💾 Salvar Configuração"}
              </button>
            </>
          )}

          {!enabled && (
            <div className="bg-gray-50 border-l-4 border-gray-400 p-4 rounded">
              <p className="text-gray-700 text-sm">
                Você desativou as dicas. Ative a opção acima para começar a receber mensagens no WhatsApp.
              </p>
            </div>
          )}
        </form>

        {/* Preview Section */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">📬 Prévia de Mensagens</h2>

          {/* Financial Tip Preview */}
          <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-600 rounded">
            <p className="text-sm text-gray-600 mb-2">Segunda a Sexta:</p>
            <p className="font-semibold text-gray-800 mb-2">💡 Princípio da Mordomia</p>
            <p className="text-gray-700 text-sm mb-3">
              Lembre-se: você não é dono do dinheiro, você é um administrador. Tudo que você tem vem de Deus. Essa mudança
              de mentalidade vai transformar suas decisões financeiras.
            </p>
            <p className="text-sm text-gray-600 italic">
              "Do Senhor é a terra e a sua plenitude, o mundo e os que nele habitam." - Salmos 24:1
            </p>
          </div>

          {/* Biblical Verse Preview */}
          <div className="p-4 bg-blue-50 border-l-4 border-blue-600 rounded">
            <p className="text-sm text-gray-600 mb-2">Sábados:</p>
            <p className="font-semibold text-gray-800 mb-2">📖 Mordomia: Você é Administrador de Deus</p>
            <p className="text-gray-700 text-sm mb-3">
              Tudo que você tem é um presente de Deus. Você não é dono, você é administrador. Como você está usando os
              recursos que Deus te confiou?
            </p>
            <p className="text-sm text-gray-600 italic">
              "Do Senhor é a terra e a sua plenitude, o mundo e os que nele habitam." - Salmos 24:1
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyTipsConfig;
