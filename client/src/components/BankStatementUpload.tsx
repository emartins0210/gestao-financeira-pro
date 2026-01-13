import React, { useState, useRef } from "react";
import { Upload, FileText, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { trpc } from "../lib/trpc";

interface UploadStatus {
  fileName: string;
  status: "pending" | "uploading" | "success" | "error";
  message: string;
  progress: number;
}

export function BankStatementUpload() {
  const [dragActive, setDragActive] = useState(false);
  const [uploads, setUploads] = useState<UploadStatus[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadMutation = trpc.bankStatements.uploadStatement.useMutation();

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = async (files: FileList) => {
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileType = file.type.includes("pdf")
        ? "pdf"
        : file.type.includes("image")
          ? file.name.endsWith(".png")
            ? "png"
            : "jpg"
          : null;

      if (!fileType) {
        addUploadStatus(file.name, "error", "Tipo de arquivo não suportado");
        continue;
      }

      addUploadStatus(file.name, "uploading", "Processando...");

      try {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const base64 = (event.target?.result as string).split(",")[1];

          await uploadMutation.mutateAsync({
            fileName: file.name,
            fileData: base64,
            fileType: fileType as "pdf" | "jpg" | "png",
            bankName: "Banco Genérico",
            statementDate: new Date(),
          });

          updateUploadStatus(file.name, "success", "Extrato processado com sucesso!");
        };
        reader.readAsDataURL(file);
      } catch (error) {
        updateUploadStatus(
          file.name,
          "error",
          error instanceof Error ? error.message : "Erro ao processar arquivo"
        );
      }
    }
  };

  const addUploadStatus = (fileName: string, status: UploadStatus["status"], message: string) => {
    setUploads((prev) => [...prev, { fileName, status, message, progress: 0 }]);
  };

  const updateUploadStatus = (
    fileName: string,
    status: UploadStatus["status"],
    message: string
  ) => {
    setUploads((prev) =>
      prev.map((u) => (u.fileName === fileName ? { ...u, status, message, progress: 100 } : u))
    );
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-white border-2 border-green-200 rounded-xl shadow-lg p-6 mb-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-green-200 rounded-lg flex items-center justify-center">
          <Upload className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Upload de Extratos</h2>
          <p className="text-xs text-gray-600">Importe extratos bancários ou boletos</p>
        </div>
      </div>

      {/* Drag and Drop Area */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
          dragActive
            ? "border-green-600 bg-green-50"
            : "border-green-300 bg-gradient-to-br from-green-50 to-white hover:border-green-500"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={handleChange}
          className="hidden"
        />

        <Upload className="w-12 h-12 text-green-600 mx-auto mb-3" />
        <p className="text-lg font-semibold text-gray-900 mb-1">
          Arraste arquivos aqui ou clique para selecionar
        </p>
        <p className="text-sm text-gray-600">
          Suporta: PDF, JPG, PNG (máx. 10MB cada)
        </p>
      </div>

      {/* Upload Status List */}
      {uploads.length > 0 && (
        <div className="mt-6 space-y-3">
          <h3 className="text-sm font-semibold text-gray-900">Uploads Recentes</h3>
          {uploads.map((upload, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 p-3 bg-gradient-to-r from-green-50 to-white border border-green-200 rounded-lg"
            >
              <FileText className="w-5 h-5 text-green-600 flex-shrink-0" />

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{upload.fileName}</p>
                <p className="text-xs text-gray-600">{upload.message}</p>
                {upload.status === "uploading" && (
                  <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                    <div
                      className="bg-green-600 h-1 rounded-full transition-all"
                      style={{ width: `${upload.progress}%` }}
                    />
                  </div>
                )}
              </div>

              {upload.status === "uploading" && (
                <Loader2 className="w-5 h-5 text-green-600 animate-spin flex-shrink-0" />
              )}
              {upload.status === "success" && (
                <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
              )}
              {upload.status === "error" && (
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Info Box */}
      <div className="mt-6 bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 p-4 rounded-lg">
        <p className="text-sm text-gray-700">
          <strong>💡 Dica:</strong> Você pode fazer upload de múltiplos arquivos de uma vez. Cada
          extrato será processado automaticamente e as transações serão adicionadas ao seu
          histórico.
        </p>
      </div>
    </div>
  );
}
