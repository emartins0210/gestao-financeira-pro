import React from "react";

interface ResponsiveCardProps {
  title: string;
  description?: string;
  icon?: string;
  color?: "verde" | "azul" | "amarelo" | "neutro";
  children?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

const colorClasses = {
  verde: "bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:border-green-400 hover:shadow-green",
  azul: "bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:border-blue-400 hover:shadow-blue",
  amarelo: "bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200 hover:border-yellow-400 hover:shadow-yellow",
  neutro: "bg-white border-gray-200 hover:border-gray-400 hover:shadow-md",
};

const titleColorClasses = {
  verde: "text-green-700",
  azul: "text-blue-700",
  amarelo: "text-yellow-700",
  neutro: "text-gray-900",
};

export function ResponsiveCard({
  title,
  description,
  icon,
  color = "neutro",
  children,
  onClick,
  className = "",
}: ResponsiveCardProps) {
  return (
    <div
      onClick={onClick}
      className={`
        p-4 md:p-6 rounded-lg md:rounded-xl
        border-2 transition-all duration-300
        ${colorClasses[color]}
        ${onClick ? "cursor-pointer hover:scale-105" : ""}
        ${className}
      `}
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-3 md:mb-4">
        {icon && <span className="text-2xl md:text-3xl flex-shrink-0">{icon}</span>}
        <div className="flex-1">
          <h3 className={`text-lg md:text-xl font-bold ${titleColorClasses[color]}`}>
            {title}
          </h3>
          {description && (
            <p className="text-sm md:text-base text-gray-600 mt-1">{description}</p>
          )}
        </div>
      </div>

      {/* Content */}
      {children && <div className="mt-4 md:mt-6">{children}</div>}
    </div>
  );
}

/**
 * Componente de Card para formulários responsivo
 */
interface FormCardProps {
  title: string;
  children: React.ReactNode;
  onSubmit?: (e: React.FormEvent) => void;
  submitText?: string;
  cancelText?: string;
  onCancel?: () => void;
}

export function FormCard({
  title,
  children,
  onSubmit,
  submitText = "Salvar",
  cancelText = "Cancelar",
  onCancel,
}: FormCardProps) {
  return (
    <div className="bg-white rounded-lg md:rounded-xl p-4 md:p-8 border-2 border-gray-200 shadow-md">
      <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6 md:mb-8">
        {title}
      </h2>

      <form onSubmit={onSubmit} className="space-y-4 md:space-y-6">
        {children}

        {/* Actions */}
        <div className="flex gap-3 pt-6 md:pt-8 border-t border-gray-200">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-2 md:py-3 px-4 rounded-lg border-2 border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition-all duration-200"
            >
              {cancelText}
            </button>
          )}
          <button
            type="submit"
            className="flex-1 py-2 md:py-3 px-4 rounded-lg bg-gradient-to-r from-green-500 to-blue-500 text-white font-semibold hover:shadow-lg transition-all duration-200 hover:scale-105"
          >
            {submitText}
          </button>
        </div>
      </form>
    </div>
  );
}

/**
 * Componente de Card para estatísticas responsivo
 */
interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
}

export function StatCard({
  label,
  value,
  unit,
  icon,
  trend,
  trendValue,
}: StatCardProps) {
  const trendColor = {
    up: "text-green-600",
    down: "text-red-600",
    neutral: "text-gray-600",
  };

  const trendIcon = {
    up: "📈",
    down: "📉",
    neutral: "➡️",
  };

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-lg md:rounded-xl p-4 md:p-6 border-2 border-gray-200 hover:border-green-400 transition-all duration-300">
      <div className="flex items-start justify-between mb-3 md:mb-4">
        <span className="text-2xl md:text-3xl">{icon || "📊"}</span>
        {trend && (
          <span className={`text-lg ${trendColor[trend]}`}>
            {trendIcon[trend]}
          </span>
        )}
      </div>

      <p className="text-sm md:text-base text-gray-600 font-medium mb-2">
        {label}
      </p>

      <div className="flex items-baseline gap-2">
        <span className="text-2xl md:text-3xl font-bold text-gray-900">
          {value}
        </span>
        {unit && <span className="text-sm md:text-base text-gray-500">{unit}</span>}
      </div>

      {trendValue && (
        <p className={`text-xs md:text-sm mt-2 ${trendColor[trend || "neutral"]}`}>
          {trendValue}
        </p>
      )}
    </div>
  );
}
