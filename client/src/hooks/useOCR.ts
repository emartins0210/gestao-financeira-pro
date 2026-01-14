import { useState, useCallback } from "react";
import Tesseract from "tesseract.js";

interface OCRResult {
  text: string;
  confidence: number;
  status: "idle" | "processing" | "success" | "error";
  error?: string;
}

/**
 * Hook para extrair texto de imagens usando OCR (Tesseract.js)
 * Otimizado para velocidade e precisão
 */
export function useOCR() {
  const [result, setResult] = useState<OCRResult>({
    text: "",
    confidence: 0,
    status: "idle",
  });
  const [progress, setProgress] = useState(0);

  const processImage = useCallback(async (imageFile: File | string): Promise<OCRResult> => {
    try {
      setResult({ text: "", confidence: 0, status: "processing" });
      setProgress(0);

      // Usar worker para não bloquear a UI
      const worker = await Tesseract.createWorker({
        logger: (m) => {
          if (m.status === "recognizing") {
            setProgress(Math.round(m.progress * 100));
          }
        },
      });

      // Reconhecer texto da imagem
      const { data } = await worker.recognize(imageFile, "por+eng");

      await worker.terminate();

      const ocrResult: OCRResult = {
        text: data.text,
        confidence: data.confidence,
        status: "success",
      };

      setResult(ocrResult);
      setProgress(100);

      return ocrResult;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Erro ao processar imagem";
      const errorResult: OCRResult = {
        text: "",
        confidence: 0,
        status: "error",
        error: errorMessage,
      };

      setResult(errorResult);
      return errorResult;
    }
  }, []);

  /**
   * Extrair dados de boleto da imagem
   * Procura por padrões específicos de boleto
   */
  const extractBoletoData = useCallback(
    async (imageFile: File | string) => {
      const ocrResult = await processImage(imageFile);

      if (ocrResult.status !== "success") {
        return null;
      }

      // Procurar por padrões de boleto
      const boletoCodeMatch = ocrResult.text.match(/\d{47}/);
      const amountMatch = ocrResult.text.match(/R\$\s*([\d.,]+)/);
      const dateMatch = ocrResult.text.match(/(\d{2}\/\d{2}\/\d{4})/);

      return {
        boletoCode: boletoCodeMatch?.[0] || "",
        amount: amountMatch ? parseFloat(amountMatch[1].replace(/\./g, "").replace(",", ".")) : 0,
        dueDate: dateMatch?.[0] || "",
        rawText: ocrResult.text,
        confidence: ocrResult.confidence,
      };
    },
    [processImage]
  );

  /**
   * Extrair dados de extrato bancário
   * Procura por transações e saldos
   */
  const extractStatementData = useCallback(
    async (imageFile: File | string) => {
      const ocrResult = await processImage(imageFile);

      if (ocrResult.status !== "success") {
        return null;
      }

      // Procurar por padrões de transação
      const transactions = [];
      const transactionPattern =
        /(\d{2}\/\d{2})\s+(.+?)\s+([\d.,]+)\s+([\d.,]+)?/g;
      let match;

      while ((match = transactionPattern.exec(ocrResult.text)) !== null) {
        transactions.push({
          date: match[1],
          description: match[2].trim(),
          amount: parseFloat(match[3].replace(/\./g, "").replace(",", ".")),
          balance: match[4]
            ? parseFloat(match[4].replace(/\./g, "").replace(",", "."))
            : null,
        });
      }

      return {
        transactions,
        rawText: ocrResult.text,
        confidence: ocrResult.confidence,
      };
    },
    [processImage]
  );

  return {
    result,
    progress,
    processImage,
    extractBoletoData,
    extractStatementData,
  };
}
