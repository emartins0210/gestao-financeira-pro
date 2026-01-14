import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { User, Building2 } from "lucide-react";

interface UserTypeToggleProps {
  onTypeChange: (type: "pf" | "pme") => void;
  defaultType?: "pf" | "pme";
}

export function UserTypeToggle({ onTypeChange, defaultType = "pme" }: UserTypeToggleProps) {
  const [userType, setUserType] = useState<"pf" | "pme">(defaultType);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("userType") as "pf" | "pme" | null;
    if (saved) {
      setUserType(saved);
      onTypeChange(saved);
    }
  }, []);

  const handleTypeChange = (type: "pf" | "pme") => {
    setIsAnimating(true);
    setUserType(type);
    localStorage.setItem("userType", type);
    onTypeChange(type);
    setTimeout(() => setIsAnimating(false), 300);
  };

  const isPF = userType === "pf";

  return (
    <Card className="p-4 mb-6 border-2 border-green-600 bg-gradient-to-r from-green-50 via-white to-blue-50 shadow-lg hover:shadow-xl transition-shadow duration-300">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-gray-900 mb-1 flex items-center gap-2">
            <span className="text-lg">🇧🇷</span>
            Tipo de Usuário
          </h3>
          <p className="text-xs text-gray-600 font-medium">
            {userType === "pme" 
              ? "🏢 Modo PME (Pessoa Jurídica) - Gestão Empresarial" 
              : "👤 Modo PF (Pessoa Física) - Finanças Pessoais"}
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant={userType === "pf" ? "default" : "outline"}
            size="sm"
            onClick={() => handleTypeChange("pf")}
            className={`
              transition-all duration-300 font-bold
              ${userType === "pf" 
                ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md" 
                : "border-2 border-blue-300 text-blue-600 hover:bg-blue-50"}
              ${isAnimating && userType === "pf" ? "scale-110" : "scale-100"}
            `}
            title="Clique para modo Pessoa Física"
          >
            <User className="w-4 h-4 mr-2" />
            PF
          </Button>
          <Button
            variant={userType === "pme" ? "default" : "outline"}
            size="sm"
            onClick={() => handleTypeChange("pme")}
            className={`
              transition-all duration-300 font-bold
              ${userType === "pme" 
                ? "bg-green-600 hover:bg-green-700 text-white shadow-md" 
                : "border-2 border-green-300 text-green-600 hover:bg-green-50"}
              ${isAnimating && userType === "pme" ? "scale-110" : "scale-100"}
            `}
            title="Clique para modo PME"
          >
            <Building2 className="w-4 h-4 mr-2" />
            PME
          </Button>
        </div>
        <div className={`w-3 h-3 rounded-full animate-pulse ${isPF ? "bg-blue-600" : "bg-green-600"}`}></div>
      </div>
    </Card>
  );
}
