import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, Play, Download, BookOpen, HelpCircle, Award } from "lucide-react";
import { Link } from "wouter";

export default function LearningCenter() {
  const [activeTab, setActiveTab] = useState<"tutorials" | "downloads" | "faq">("tutorials");
  const [selectedCategory, setSelectedCategory] = useState<string>("pf");

  const { data: tutorials, isLoading: tutorialsLoading } = trpc.tutorials.getTutorials.useQuery({
    category: selectedCategory as any,
  });

  const { data: downloads, isLoading: downloadsLoading } = trpc.tutorials.getDownloads.useQuery();
  const { data: faq, isLoading: faqLoading } = trpc.tutorials.getFAQ.useQuery();
  const { data: progress } = trpc.tutorials.getTutorialProgress.useQuery();

  const recordDownload = trpc.tutorials.recordDownload.useMutation();

  const handleDownload = (downloadId: number, fileName: string) => {
    recordDownload.mutate({ downloadId, fileName });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/">
            <a className="text-blue-600 hover:text-blue-800 mb-4 inline-block">← Voltar</a>
          </Link>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Central de Aprendizado</h1>
          <p className="text-gray-600">Aprenda a usar o Gestor Financeiro Pro com tutoriais, guias e FAQs</p>
        </div>

        {/* Progress Bar */}
        {progress && (
          <Card className="mb-8 bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Seu Progresso</span>
                <span className="text-sm font-bold text-blue-600">{progress.progressPercentage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress.progressPercentage}%` }}
                />
              </div>
              <p className="text-xs text-gray-600 mt-2">
                {progress.watchedTutorials} de {progress.totalTutorials} tutoriais assistidos
              </p>
            </CardContent>
          </Card>
        )}

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("tutorials")}
            className={`pb-4 px-4 font-medium transition-colors ${
              activeTab === "tutorials"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <Play className="inline mr-2 w-4 h-4" />
            Tutoriais
          </button>
          <button
            onClick={() => setActiveTab("downloads")}
            className={`pb-4 px-4 font-medium transition-colors ${
              activeTab === "downloads"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <Download className="inline mr-2 w-4 h-4" />
            Downloads
          </button>
          <button
            onClick={() => setActiveTab("faq")}
            className={`pb-4 px-4 font-medium transition-colors ${
              activeTab === "faq"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <HelpCircle className="inline mr-2 w-4 h-4" />
            FAQ
          </button>
        </div>

        {/* Tutoriais */}
        {activeTab === "tutorials" && (
          <div>
            {/* Filtro de Categoria */}
            <div className="mb-6 flex gap-2">
              {["pf", "pme", "general"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    selectedCategory === cat
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  {cat === "pf" ? "Pessoa Física" : cat === "pme" ? "PME" : "Geral"}
                </button>
              ))}
            </div>

            {tutorialsLoading ? (
              <div className="flex justify-center">
                <Loader2 className="animate-spin w-8 h-8" />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tutorials?.map((tutorial: any) => (
                  <Card key={tutorial.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="aspect-video bg-gray-200 rounded-lg mb-4 flex items-center justify-center">
                        <Play className="w-12 h-12 text-gray-400" />
                      </div>
                      <CardTitle className="text-lg">{tutorial.title}</CardTitle>
                      <CardDescription>{tutorial.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex justify-between items-center text-sm text-gray-600 mb-4">
                        <span>⏱️ {tutorial.duration}</span>
                        {tutorial.watched && <span className="text-green-600">✓ Assistido</span>}
                      </div>
                      <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                        <Play className="w-4 h-4" />
                        Assistir
                      </button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Downloads */}
        {activeTab === "downloads" && (
          <div>
            {downloadsLoading ? (
              <div className="flex justify-center">
                <Loader2 className="animate-spin w-8 h-8" />
              </div>
            ) : (
              <div className="space-y-4">
                {/* Livro do Áleff */}
                <Card className="hover:shadow-lg transition-shadow border-2 border-green-500 bg-gradient-to-r from-green-50 to-white">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                          <BookOpen className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">7 Princípios Bíblicos para Finanças</h3>
                          <p className="text-sm text-gray-600">Livro de Áleff Martins sobre gestão financeira com base em princípios bíblicos</p>
                          <div className="flex gap-4 mt-2 text-xs text-gray-500">
                            <span>PDF</span>
                            <span>2.5 MB</span>
                            <span className="bg-green-100 px-2 py-1 rounded text-green-700 font-semibold">Recomendado</span>
                          </div>
                        </div>
                      </div>
                      <a
                        href="/downloads/7_Principios_Biblicos_Financas_Eugenio_Martins_Final_V5.pdf"
                        download
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                      >
                        <Download className="w-4 h-4" />
                        Download
                      </a>
                    </div>
                  </CardContent>
                </Card>
                {downloads?.map((download: any) => (
                  <Card key={download.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-blue-100 rounded-lg">
                            <BookOpen className="w-6 h-6 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{download.title}</h3>
                            <p className="text-sm text-gray-600">{download.description}</p>
                            <div className="flex gap-4 mt-2 text-xs text-gray-500">
                              <span>{download.format}</span>
                              <span>{download.size}</span>
                              <span className="bg-gray-100 px-2 py-1 rounded">{download.category}</span>
                            </div>
                          </div>
                        </div>
                        <a
                          href={`/downloads/${download.fileName || download.title.toLowerCase().replace(/\s+/g, '-')}.pdf`}
                          download
                          onClick={() => handleDownload(download.id, download.title)}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </a>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* FAQ */}
        {activeTab === "faq" && (
          <div>
            {faqLoading ? (
              <div className="flex justify-center">
                <Loader2 className="animate-spin w-8 h-8" />
              </div>
            ) : (
              <div className="space-y-4">
                {faq?.map((item: any) => (
                  <Card key={item.id}>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <HelpCircle className="w-5 h-5 text-blue-600" />
                        {item.question}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600">{item.answer}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
