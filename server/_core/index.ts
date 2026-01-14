import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import axios from "axios";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);
  
  // WhatsApp Webhook
  app.get("/api/whatsapp/webhook", (req, res) => {
    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || "gestor_financeiro_pro_123";
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];
    
    if (mode && token) {
      if (mode === "subscribe" && token === verifyToken) {
        console.log("[WhatsApp] Webhook verified successfully");
        res.status(200).send(challenge);
      } else {
        console.log("[WhatsApp] Webhook verification failed");
        res.sendStatus(403);
      }
    } else {
      res.sendStatus(400);
    }
  });
  
  app.post("/api/whatsapp/webhook", express.json(), async (req, res) => {
    try {
      const body = req.body;
      
      // Verificar se é um evento de mensagem
      if (body.entry && body.entry[0].changes && body.entry[0].changes[0].value.messages) {
        const message = body.entry[0].changes[0].value.messages[0];
        const from = message.from;
        const text = message.text?.body || "";
        
        console.log(`[WhatsApp] Message from ${from}: ${text}`);
        
        // Gerar resposta com OpenAI
        try {
          const openaiResponse = await axios.post(
            "https://api.openai.com/v1/chat/completions",
            {
              model: "gpt-4o-mini",
              messages: [
                {
                  role: "system",
                  content: "Você é um assistente de gestão financeira inteligente. Responda em português de forma concisa e útil. Forneça dicas financeiras, análises e recomendações personalizadas."
                },
                {
                  role: "user",
                  content: text
                }
              ],
              max_tokens: 500,
              temperature: 0.7
            },
            {
              headers: {
                "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
                "Content-Type": "application/json"
              }
            }
          );
          
          const aiResponse = openaiResponse.data.choices[0].message.content;
          console.log(`[WhatsApp] AI Response for ${from}: ${aiResponse}`);
        } catch (aiError) {
          console.error("[WhatsApp] OpenAI Error:", aiError);
        }
      }
      
      res.status(200).send("EVENT_RECEIVED");
    } catch (error) {
      console.error("[WhatsApp] Error processing webhook:", error);
      res.status(200).send("EVENT_RECEIVED");
    }
  });
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
