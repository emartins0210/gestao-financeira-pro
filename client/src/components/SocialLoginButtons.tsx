import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Mail, MessageCircle } from "lucide-react";

interface SocialLoginButtonsProps {
  onGoogleSuccess?: (credentialResponse: any) => void;
  onGoogleError?: () => void;
  onWhatsAppClick?: () => void;
}

export function SocialLoginButtons({ 
  onGoogleSuccess, 
  onGoogleError,
  onWhatsAppClick 
}: SocialLoginButtonsProps) {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

  const handleWhatsAppClick = () => {
    if (onWhatsAppClick) {
      onWhatsAppClick();
    } else {
      toast.info("WhatsApp login em breve!");
    }
  };

  if (!googleClientId) {
    return (
      <div className="space-y-3">
        <Button 
          variant="outline" 
          className="w-full gap-2"
          disabled
        >
          <Mail className="w-4 h-4" />
          Google (não configurado)
        </Button>
        <Button 
          variant="outline" 
          className="w-full gap-2"
          disabled
        >
          <MessageCircle className="w-4 h-4" />
          WhatsApp (não configurado)
        </Button>
      </div>
    );
  }

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <div className="space-y-3">
        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={(credentialResponse: any) => {
              if (onGoogleSuccess) {
                onGoogleSuccess(credentialResponse);
              }
            }}
            onError={() => {
              if (onGoogleError) {
                onGoogleError();
              }
            }}
            theme="outline"
            size="large"
            text="signin_with"
          />
        </div>

        <Button 
          variant="outline" 
          className="w-full gap-2"
          onClick={handleWhatsAppClick}
        >
          <MessageCircle className="w-4 h-4" />
          Entrar com WhatsApp
        </Button>
      </div>
    </GoogleOAuthProvider>
  );
}
