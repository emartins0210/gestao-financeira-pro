import axios from "axios";
import * as fs from "fs";
import * as path from "path";
import FormData from "form-data";

/**
 * Transcrever áudio usando OpenAI Whisper API
 */
export async function transcribeAudio(audioUrl: string): Promise<string> {
  try {
    // Baixar arquivo de áudio
    const audioBuffer = await downloadFile(audioUrl);

    // Criar FormData para enviar para Whisper
    const form = new FormData();
    form.append("file", audioBuffer, "audio.mp3");
    form.append("model", "whisper-1");
    form.append("language", "pt");

    // Enviar para OpenAI Whisper
    const response = await axios.post(
      "https://api.openai.com/v1/audio/transcriptions",
      form,
      {
        headers: {
          ...form.getHeaders(),
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
      }
    );

    return response.data.text;
  } catch (error) {
    console.error("Erro ao transcrever áudio:", error);
    throw new Error("Falha ao transcrever áudio");
  }
}

/**
 * Processar comando de áudio
 */
export function processAudioCommand(transcription: string): {
  command: string;
  parameters: Record<string, unknown>;
} {
  const lowerTranscription = transcription.toLowerCase();

  // Detectar comandos
  if (
    lowerTranscription.includes("relatório") ||
    lowerTranscription.includes("relatorio")
  ) {
    return {
      command: "generateReport",
      parameters: {
        format: "all",
      },
    };
  }

  if (
    lowerTranscription.includes("gasto") ||
    lowerTranscription.includes("despesa")
  ) {
    return {
      command: "getExpenses",
      parameters: {},
    };
  }

  if (
    lowerTranscription.includes("receita") ||
    lowerTranscription.includes("renda")
  ) {
    return {
      command: "getIncome",
      parameters: {},
    };
  }

  if (
    lowerTranscription.includes("categoria") ||
    lowerTranscription.includes("categorias")
  ) {
    return {
      command: "getCategories",
      parameters: {},
    };
  }

  if (
    lowerTranscription.includes("saldo") ||
    lowerTranscription.includes("balance")
  ) {
    return {
      command: "getBalance",
      parameters: {},
    };
  }

  return {
    command: "unknown",
    parameters: {},
  };
}

/**
 * Baixar arquivo de URL
 */
async function downloadFile(url: string): Promise<Buffer> {
  const response = await axios.get(url, {
    responseType: "arraybuffer",
  });
  return Buffer.from(response.data);
}

/**
 * Gerar resposta em áudio (text-to-speech)
 */
export async function generateAudioResponse(text: string): Promise<Buffer> {
  try {
    const response = await axios.post(
      "https://api.openai.com/v1/audio/speech",
      {
        model: "tts-1",
        input: text,
        voice: "nova",
        language: "pt",
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        responseType: "arraybuffer",
      }
    );

    return Buffer.from(response.data);
  } catch (error) {
    console.error("Erro ao gerar áudio:", error);
    throw new Error("Falha ao gerar áudio");
  }
}
