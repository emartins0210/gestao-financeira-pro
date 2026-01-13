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

  useEffect(() => {
    const saved = localStorage.getItem("userType") as "pf" | "pme" | null;
    if (saved) {
      setUserType(saved);
      onTypeChange(saved);
    }
  }, []);

  const handleTypeChange = (type: "pf" | "pme") => {
    setUserType(type);
    localStorage.setItem("userType", type);
    onTypeChange(type);
  };

  return (
    <Card className="p-4 mb-6 border-2 border-green-600 bg-gradient-to-r from-green-50 to-yellow-50">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-1">Tipo de Usuário</h3>
          <p className="text-xs text-gray-600">
            {userType === "pme" 
              ? "Você está no modo PME (Pessoa Jurídica) - Nosso diferencial!" 
              : "Você está no modo PF (Pessoa Física)"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={userType === "pf" ? "default" : "outline"}
            size="sm"
            onClick={() => handleTypeChange("pf")}
            className={userType === "pf" ? "bg-blue-600 hover:bg-blue-700" : ""}
          >
            <User className="w-4 h-4 mr-2" />
            PF
          </Button>
          <Button
            variant={userType === "pme" ? "default" : "outline"}
            size="sm"
            onClick={() => handleTypeChange("pme")}
            className={userType === "pme" ? "bg-green-600 hover:bg-green-700" : ""}
          >
            <Building2 className="w-4 h-4 mr-2" />
            PME
          </Button>
        </div>
      </div>
    </Card>
  );
}
