import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, TrendingUp, Users, DollarSign, Zap, ArrowRight, BarChart3, BookOpen } from "lucide-react";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useState, useEffect } from "react";
import { useTranslation, Language, getStoredLanguage } from "@/lib/i18n";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [language, setLanguage] = useState<Language>(getStoredLanguage());
  const { t } = useTranslation(language);

  useEffect(() => {
    const stored = getStoredLanguage();
    setLanguage(stored);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#f8f8f8" }}>
        <Loader2 className="animate-spin w-8 h-8" style={{ color: "#009c3b" }} />
      </div>
    );
  }

  const handleLanguageChange = (newLang: Language) => {
    setLanguage(newLang);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen" style={{ background: "linear-gradient(135deg, #22c55e 0%, #0ea5e9 100%)" }}>
        {/* Header com Bandeira do Brasil */}
        <div className="h-3 bg-gradient-to-r" style={{ backgroundImage: "linear-gradient(to right, #009c3b, #ffde00, #002776)" }}></div>
        
        {/* Header com Language Switcher */}
        <div className="container mx-auto px-4 py-4 flex justify-end">
          <LanguageSwitcher onLanguageChange={handleLanguageChange} />
        </div>
        
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-3xl mx-auto">
            {/* Hero Section */}
            <div className="text-center mb-16">
              <div className="flex items-center justify-center mb-6">
                <span className="text-6xl mr-4">🇧🇷</span>
              <h1 className="text-5xl md:text-6xl font-bold" style={{ color: "#009c3b" }}>
                {t('home.title')}
              </h1>
              </div>
              <p className="text-xl md:text-2xl mb-8 font-medium" style={{ color: "#1a1a1a" }}>
                {t('home.subtitle')}
              </p>
              <p className="mb-12 max-w-2xl mx-auto text-lg" style={{ color: "#666666" }}>
                {t('home.description')}
              </p>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
              {/* Feature 1 - Verde */}
              <div className="group bg-white rounded-xl p-8 hover:shadow-lg transition-all duration-300" style={{ borderWidth: "2px", borderColor: "#009c3b" }}>
                <div className="w-14 h-14 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform" style={{ backgroundColor: "#e8f5e9" }}>
                  <DollarSign className="w-8 h-8" style={{ color: "#009c3b" }} />
                </div>
                <h3 className="text-lg font-bold mb-2" style={{ color: "#1a1a1a" }}>{t('home.features.financial')}</h3>
                <p style={{ color: "#666666" }}>{t('home.features.financial.desc')}</p>
              </div>

              {/* Feature 2 - Azul */}
              <div className="group bg-white rounded-xl p-8 hover:shadow-lg transition-all duration-300" style={{ borderWidth: "2px", borderColor: "#002776" }}>
                <div className="w-14 h-14 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform" style={{ backgroundColor: "#e3f2fd" }}>
                  <TrendingUp className="w-8 h-8" style={{ color: "#002776" }} />
                </div>
                <h3 className="text-lg font-bold mb-2" style={{ color: "#1a1a1a" }}>{t('home.features.dashboard')}</h3>
                <p style={{ color: "#666666" }}>{t('home.features.dashboard.desc')}</p>
              </div>

              {/* Feature 3 - Amarelo */}
              <div className="group bg-white rounded-xl p-8 hover:shadow-lg transition-all duration-300" style={{ borderWidth: "2px", borderColor: "#ffde00" }}>
                <div className="w-14 h-14 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform" style={{ backgroundColor: "#fffde7" }}>
                  <Users className="w-8 h-8" style={{ color: "#ffde00" }} />
                </div>
                <h3 className="text-lg font-bold mb-2" style={{ color: "#1a1a1a" }}>{t('home.features.affiliates')}</h3>
                <p style={{ color: "#666666" }}>{t('home.features.affiliates.desc')}</p>
              </div>

              {/* Feature 4 - Verde */}
              <div className="group bg-white rounded-xl p-8 hover:shadow-lg transition-all duration-300" style={{ borderWidth: "2px", borderColor: "#009c3b" }}>
                <div className="w-14 h-14 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform" style={{ backgroundColor: "#e8f5e9" }}>
                  <Zap className="w-8 h-8" style={{ color: "#009c3b" }} />
                </div>
                <h3 className="text-lg font-bold mb-2" style={{ color: "#1a1a1a" }}>{t('home.features.master')}</h3>
                <p style={{ color: "#666666" }}>{t('home.features.master.desc')}</p>
              </div>
            </div>

            {/* CTA Button */}
            <div className="text-center mb-16">
              <a href={getLoginUrl()}>
                <Button size="lg" className="font-semibold px-8 py-6 text-lg rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 mx-auto text-white" style={{ backgroundColor: "#009c3b" }}>
                  {t('home.login')}
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </a>
            </div>

            {/* Stats Section */}
            <div className="grid grid-cols-3 gap-4 mb-12">
              <div className="bg-white rounded-lg p-6 text-center" style={{ borderWidth: "2px", borderColor: "#009c3b" }}>
                <p className="text-3xl font-bold" style={{ color: "#009c3b" }}>100%</p>
                <p className="text-sm mt-2" style={{ color: "#666666" }}>{t('home.stats.secure')}</p>
              </div>
              <div className="bg-white rounded-lg p-6 text-center" style={{ borderWidth: "2px", borderColor: "#002776" }}>
                <p className="text-3xl font-bold" style={{ color: "#002776" }}>24/7</p>
                <p className="text-sm mt-2" style={{ color: "#666666" }}>{t('home.stats.available')}</p>
              </div>
              <div className="bg-white rounded-lg p-6 text-center" style={{ borderWidth: "2px", borderColor: "#ffde00" }}>
                <p className="text-3xl font-bold" style={{ color: "#ffde00" }}>∞</p>
                <p className="text-sm mt-2" style={{ color: "#666666" }}>{t('home.stats.unlimited')}</p>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center text-sm" style={{ color: "#666666" }}>
              <p>{t('home.footer')}</p>
              <p className="mt-2">{t('home.footer.credit')}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(135deg, #22c55e 0%, #0ea5e9 100%)" }}>
      {/* Header com Bandeira do Brasil */}
      <div className="h-3 bg-gradient-to-r" style={{ backgroundImage: "linear-gradient(to right, #009c3b, #ffde00, #002776)" }}></div>

      <div className="container mx-auto px-4 py-12">
        {/* Welcome Section */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl">👋</span>
            <h1 className="text-4xl font-bold" style={{ color: "#1a1a1a" }}>{t('dashboard.welcome')}, {user?.name}!</h1>
          </div>
          <p className="mt-2 text-lg" style={{ color: "#666666" }}>{t('dashboard.manage')}</p>
        </div>

        {/* Quick Access Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* Dashboard Card - Verde */}
          <Link href="/financial">
            <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 h-full bg-white" style={{ borderWidth: "2px", borderColor: "#009c3b" }}>
              <CardHeader className="pb-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-2" style={{ backgroundColor: "#e8f5e9" }}>
                  <BarChart3 className="w-6 h-6" style={{ color: "#009c3b" }} />
                </div>
                <CardTitle className="text-base" style={{ color: "#1a1a1a" }}>{t('dashboard.financial')}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs mb-4" style={{ color: "#666666" }}>{t('dashboard.financial.desc')}</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="w-full"
                  style={{ borderColor: "#009c3b", color: "#009c3b" }}
                >
                  {t('dashboard.access')}
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Debts Card - Azul */}
          <Link href="/debts">
            <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 h-full bg-white" style={{ borderWidth: "2px", borderColor: "#002776" }}>
              <CardHeader className="pb-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-2" style={{ backgroundColor: "#e3f2fd" }}>
                  <DollarSign className="w-6 h-6" style={{ color: "#002776" }} />
                </div>
                <CardTitle className="text-base" style={{ color: "#1a1a1a" }}>{t('dashboard.debts')}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs mb-4" style={{ color: "#666666" }}>{t('dashboard.debts.desc')}</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="w-full"
                  style={{ borderColor: "#002776", color: "#002776" }}
                >
                  {t('dashboard.access')}
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Vehicles Card - Amarelo */}
          <Link href="/vehicles">
            <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 h-full bg-white" style={{ borderWidth: "2px", borderColor: "#ffde00" }}>
              <CardHeader className="pb-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-2" style={{ backgroundColor: "#fffde7" }}>
                  <Zap className="w-6 h-6" style={{ color: "#ffde00" }} />
                </div>
                <CardTitle className="text-base" style={{ color: "#1a1a1a" }}>{t('dashboard.vehicles')}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs mb-4" style={{ color: "#666666" }}>{t('dashboard.vehicles.desc')}</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="w-full"
                  style={{ borderColor: "#ffde00", color: "#ffde00" }}
                >
                  {t('dashboard.access')}
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Affiliates Card - Verde */}
          <Link href="/affiliates">
            <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 h-full bg-white" style={{ borderWidth: "2px", borderColor: "#009c3b" }}>
              <CardHeader className="pb-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-2" style={{ backgroundColor: "#e8f5e9" }}>
                  <Users className="w-6 h-6" style={{ color: "#009c3b" }} />
                </div>
                <CardTitle className="text-base" style={{ color: "#1a1a1a" }}>{t('dashboard.portal')}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs mb-4" style={{ color: "#666666" }}>{t('dashboard.portal.desc')}</p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="w-full"
                  style={{ borderColor: "#009c3b", color: "#009c3b" }}
                >
                  {t('dashboard.access')}
                </Button>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Getting Started Section */}
        <Card className="bg-white" style={{ borderWidth: "2px", borderColor: "#e0e0e0" }}>
          <CardHeader>
            <CardTitle className="text-2xl">🚀 {t('dashboard.getting_started')}</CardTitle>
            <CardDescription>{t('dashboard.getting_started.desc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link href="/financial">
                <Button variant="outline" className="w-full justify-start" style={{ borderColor: "#009c3b", color: "#009c3b" }}>
                  <BarChart3 className="w-4 h-4 mr-2" />
                  {t('dashboard.financial')}
                </Button>
              </Link>
              <Link href="/debts">
                <Button variant="outline" className="w-full justify-start" style={{ borderColor: "#002776", color: "#002776" }}>
                  <DollarSign className="w-4 h-4 mr-2" />
                  {t('dashboard.debts')}
                </Button>
              </Link>
              <Link href="/vehicles">
                <Button variant="outline" className="w-full justify-start" style={{ borderColor: "#ffde00", color: "#ffde00" }}>
                  <Zap className="w-4 h-4 mr-2" />
                  {t('dashboard.vehicles')}
                </Button>
              </Link>
              <Link href="/affiliates">
                <Button variant="outline" className="w-full justify-start" style={{ borderColor: "#009c3b", color: "#009c3b" }}>
                  <Users className="w-4 h-4 mr-2" />
                  {t('dashboard.portal')}
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
