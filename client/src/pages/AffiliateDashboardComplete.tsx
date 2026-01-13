import React, { useState, useEffect } from "react";
import { Copy, Download, Share2, TrendingUp, Users, DollarSign, Eye } from "lucide-react";
import { Button } from "../components/UI/Button";
import { useToast } from "../components/UI/Toast";

interface AffiliateStats {
  totalClicks: number;
  totalSales: number;
  totalCommission: number;
  pendingCommission: number;
  conversionRate: number;
}

interface Material {
  id: string;
  name: string;
  description: string;
  type: "banner" | "text" | "video";
  url: string;
  size?: string;
}

const AffiliateDashboardComplete: React.FC = () => {
  const [stats, setStats] = useState<AffiliateStats | null>(null);
  const [affiliateLink, setAffiliateLink] = useState("");
  const [indicationLink, setIndicationLink] = useState("");
  const [materials, setMaterials] = useState<Material[]>([
    {
      id: "banner1",
      name: "Banner 728x90",
      description: "Banner horizontal para sites",
      type: "banner",
      url: "/banners/728x90.png",
      size: "728x90px",
    },
    {
      id: "banner2",
      name: "Banner 300x250",
      description: "Banner quadrado para sidebar",
      type: "banner",
      url: "/banners/300x250.png",
      size: "300x250px",
    },
    {
      id: "text1",
      name: "Texto de Divulgação",
      description: "Texto pronto para redes sociais",
      type: "text",
      url: "#",
    },
    {
      id: "video1",
      name: "Vídeo de Apresentação",
      description: "Vídeo de 30 segundos apresentando a plataforma",
      type: "video",
      url: "/videos/presentation.mp4",
    },
  ]);

  const { success, error } = useToast();

  useEffect(() => {
    // Simular carregamento de dados
    setStats({
      totalClicks: 1250,
      totalSales: 45,
      totalCommission: 1350.75,
      pendingCommission: 450.25,
      conversionRate: 3.6,
    });

    setAffiliateLink("https://gestorfin.com.br?aff=ABC123XYZ");
    setIndicationLink("https://gestorfin.com.br?ref=ABC123XYZ");
  }, []);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    success(`${label} copiado!`);
  };

  const downloadMaterial = (material: Material) => {
    // Simular download
    success(`${material.name} baixado com sucesso!`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Dashboard do Afiliado
          </h1>
          <p className="text-gray-600">
            Ganhe comissões vendendo o Gestor Financeiro Pro
          </p>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Cliques</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {stats.totalClicks.toLocaleString()}
                  </p>
                </div>
                <Eye className="w-10 h-10 text-blue-500 opacity-20" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Vendas</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {stats.totalSales}
                  </p>
                </div>
                <TrendingUp className="w-10 h-10 text-green-500 opacity-20" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Comissão Total</p>
                  <p className="text-3xl font-bold text-gray-900">
                    R$ {stats.totalCommission.toFixed(2)}
                  </p>
                </div>
                <DollarSign className="w-10 h-10 text-yellow-500 opacity-20" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Taxa de Conversão</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {stats.conversionRate.toFixed(1)}%
                  </p>
                </div>
                <Users className="w-10 h-10 text-purple-500 opacity-20" />
              </div>
            </div>
          </div>
        )}

        {/* Links Section */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Affiliate Link */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Link de Afiliado
            </h2>
            <p className="text-gray-600 text-sm mb-4">
              Compartilhe este link para ganhar 30-40% de comissão em cada venda
            </p>
            <div className="bg-gray-50 rounded-lg p-4 flex items-center justify-between mb-4">
              <code className="text-sm text-gray-700 break-all">{affiliateLink}</code>
              <button
                onClick={() => copyToClipboard(affiliateLink, "Link de afiliado")}
                className="ml-2 p-2 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <Copy className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            <Button fullWidth variant="default">
              <Share2 className="w-4 h-4 mr-2" />
              Compartilhar
            </Button>
          </div>

          {/* Indication Link */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Link de Indicação
            </h2>
            <p className="text-gray-600 text-sm mb-4">
              Indique amigos e ganhe 10% de desconto por indicação ativa
            </p>
            <div className="bg-gray-50 rounded-lg p-4 flex items-center justify-between mb-4">
              <code className="text-sm text-gray-700 break-all">{indicationLink}</code>
              <button
                onClick={() => copyToClipboard(indicationLink, "Link de indicação")}
                className="ml-2 p-2 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <Copy className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            <Button fullWidth variant="secondary">
              <Share2 className="w-4 h-4 mr-2" />
              Compartilhar
            </Button>
          </div>
        </div>

        {/* Materials Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Materiais de Divulgação
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            {materials.map((material) => (
              <div
                key={material.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {material.name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {material.description}
                    </p>
                    {material.size && (
                      <p className="text-xs text-gray-500 mt-1">
                        Tamanho: {material.size}
                      </p>
                    )}
                  </div>
                  <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded">
                    {material.type}
                  </span>
                </div>

                {material.type === "text" ? (
                  <div className="bg-gray-50 rounded p-3 mb-3 max-h-24 overflow-y-auto">
                    <p className="text-sm text-gray-700">
                      "Descubra como organizar suas finanças com o Gestor
                      Financeiro Pro. Controle suas dívidas, gerencie seus
                      gastos e alcance a liberdade financeira. Comece agora!"
                    </p>
                  </div>
                ) : (
                  <div className="bg-gray-100 rounded h-24 flex items-center justify-center mb-3">
                    <p className="text-gray-500 text-sm">
                      {material.type === "banner" ? "Visualizar Banner" : "Visualizar Vídeo"}
                    </p>
                  </div>
                )}

                <Button
                  fullWidth
                  variant="outline"
                  size="sm"
                  onClick={() => downloadMaterial(material)}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Baixar
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Commission Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-bold text-blue-900 mb-3">
            Como funciona a comissão?
          </h3>
          <ul className="text-blue-800 space-y-2 text-sm">
            <li>
              ✓ Você ganha 30-40% de comissão em cada venda realizada através
              do seu link
            </li>
            <li>
              ✓ A comissão é paga mensalmente, com saque mínimo de R$ 50
            </li>
            <li>
              ✓ Você pode indicar amigos e ganhar 10% de desconto por indicação
              ativa
            </li>
            <li>
              ✓ Máximo de 49% de comissão total (incluindo indicações)
            </li>
            <li>
              ✓ Acompanhe seus ganhos em tempo real neste dashboard
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AffiliateDashboardComplete;
