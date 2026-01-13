import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MessageCircle, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface SendWhatsAppButtonProps {
  phoneNumber: string;
  reportType: "summary" | "affiliate";
  label?: string;
}

export function SendWhatsAppButton({ phoneNumber, reportType, label = "Enviar via WhatsApp" }: SendWhatsAppButtonProps) {
  const [loading, setLoading] = useState(false);
  const sendReport = trpc.whatsapp.sendFinancialReport.useMutation();

  const handleSend = async () => {
    try {
      setLoading(true);
      await sendReport.mutateAsync({
        phoneNumber,
        reportType,
      });
      toast.success("Relatório enviado via WhatsApp!");
    } catch (error: any) {
      toast.error(`Erro ao enviar: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={handleSend}
      disabled={loading}
      className="bg-green-600 hover:bg-green-700 text-white"
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Enviando...
        </>
      ) : (
        <>
          <MessageCircle className="w-4 h-4 mr-2" />
          {label}
        </>
      )}
    </Button>
  );
}
