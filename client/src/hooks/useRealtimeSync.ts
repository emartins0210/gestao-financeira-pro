import { useEffect, useRef, useCallback, useState } from "react";

interface RealtimeMessage {
  type: "alert" | "transaction" | "notification" | "update";
  data: any;
  timestamp: number;
}

/**
 * Hook para sincronização em tempo real via WebSocket
 * Otimizado para notificações de alertas, transações e atualizações
 */
export function useRealtimeSync(userId?: number) {
  const wsRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<RealtimeMessage | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  /**
   * Conectar ao WebSocket
   */
  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    try {
      // Usar WSS em produção, WS em desenvolvimento
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;

      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log("✅ WebSocket conectado");
        setIsConnected(true);
        reconnectAttempts.current = 0;

        // Enviar mensagem de autenticação
        if (userId) {
          wsRef.current?.send(
            JSON.stringify({
              type: "auth",
              userId,
              timestamp: Date.now(),
            })
          );
        }
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message: RealtimeMessage = JSON.parse(event.data);
          setLastMessage(message);

          // Processar diferentes tipos de mensagens
          switch (message.type) {
            case "alert":
              handleAlert(message);
              break;
            case "transaction":
              handleTransaction(message);
              break;
            case "notification":
              handleNotification(message);
              break;
            case "update":
              handleUpdate(message);
              break;
          }
        } catch (error) {
          console.error("Erro ao processar mensagem WebSocket:", error);
        }
      };

      wsRef.current.onerror = (error) => {
        console.error("❌ Erro WebSocket:", error);
        setIsConnected(false);
      };

      wsRef.current.onclose = () => {
        console.log("⚠️ WebSocket desconectado");
        setIsConnected(false);

        // Reconectar com backoff exponencial
        if (reconnectAttempts.current < maxReconnectAttempts) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
          reconnectAttempts.current++;
          setTimeout(connect, delay);
        }
      };
    } catch (error) {
      console.error("Erro ao conectar WebSocket:", error);
    }
  }, [userId]);

  /**
   * Desconectar do WebSocket
   */
  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
      setIsConnected(false);
    }
  }, []);

  /**
   * Enviar mensagem via WebSocket
   */
  const send = useCallback((message: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    } else {
      console.warn("WebSocket não está conectado");
    }
  }, []);

  /**
   * Processar alerta de pagamento
   */
  const handleAlert = (message: RealtimeMessage) => {
    const { amount, description, dueDate } = message.data;
    console.log(`🔔 Alerta: ${description} - R$ ${amount} vence em ${dueDate}`);

    // Mostrar notificação do navegador
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Alerta Financeiro", {
        body: `${description} - R$ ${amount}`,
        icon: "🔔",
      });
    }
  };

  /**
   * Processar nova transação
   */
  const handleTransaction = (message: RealtimeMessage) => {
    const { description, amount, type } = message.data;
    console.log(`💰 Transação: ${description} - R$ ${amount} (${type})`);
  };

  /**
   * Processar notificação geral
   */
  const handleNotification = (message: RealtimeMessage) => {
    const { title, body } = message.data;
    console.log(`📢 Notificação: ${title} - ${body}`);

    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body, icon: "📢" });
    }
  };

  /**
   * Processar atualização de dados
   */
  const handleUpdate = (message: RealtimeMessage) => {
    const { resource, action, data } = message.data;
    console.log(`🔄 Atualização: ${resource} - ${action}`);
  };

  /**
   * Solicitar permissão de notificação
   */
  const requestNotificationPermission = useCallback(async () => {
    if ("Notification" in window && Notification.permission === "default") {
      const permission = await Notification.requestPermission();
      return permission === "granted";
    }
    return Notification.permission === "granted";
  }, []);

  // Conectar ao montar, desconectar ao desmontar
  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return {
    isConnected,
    lastMessage,
    send,
    requestNotificationPermission,
  };
}

/**
 * Hook para enviar alerta de pagamento via WebSocket
 */
export function useSendPaymentAlert(userId?: number) {
  const { send, isConnected } = useRealtimeSync(userId);

  const sendAlert = useCallback(
    (amount: number, description: string, dueDate: Date) => {
      if (!isConnected) {
        console.warn("WebSocket não conectado");
        return;
      }

      send({
        type: "alert",
        data: {
          amount,
          description,
          dueDate: dueDate.toISOString(),
          timestamp: Date.now(),
        },
      });
    },
    [send, isConnected]
  );

  return { sendAlert, isConnected };
}
