import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, BookOpen, Globe, Heart, Shield, Users } from "lucide-react";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageTransition from "@/components/page-transition";

export default function AboutPage() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-[hsl(215,28%,22%)]">
      <Header onOpenPreferences={() => {}} />

      <PageTransition>
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-4 text-white hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>

          {/* Header */}
          <div className="text-center mb-12">
            <div className="w-16 h-16 islamic-gradient rounded-lg flex items-center justify-center mx-auto mb-4">
              <BookOpen className="text-white w-8 h-8" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-3">Hadith 360</h1>
            <p className="text-xl text-slate-300">
              Every Hadith. Every Language. Every Reference.
            </p>
          </div>

          {/* Mission */}
          <Card className="mb-6 bg-white/10 border-white/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Heart className="h-5 w-5 text-islamic-gold" />
                Our Mission
              </CardTitle>
            </CardHeader>
            <CardContent className="text-slate-200">
              <p className="leading-relaxed">
                HadithVault (Hadith 360) is dedicated to making authentic Islamic hadith literature
                accessible to everyone, everywhere. We provide a comprehensive digital library of
                authenticated hadiths with accurate translations and references, helping Muslims
                worldwide strengthen their understanding of Islamic teachings.
              </p>
            </CardContent>
          </Card>

          {/* Features */}
          <Card className="mb-6 bg-white/10 border-white/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Globe className="h-5 w-5 text-islamic-teal" />
                What We Offer
              </CardTitle>
            </CardHeader>
            <CardContent className="text-slate-200">
              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <span className="text-islamic-gold mt-1">•</span>
                  <span><strong>34,000+ Authentic Hadiths</strong> from the six major collections (Kutub al-Sittah)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-islamic-gold mt-1">•</span>
                  <span><strong>Multiple Languages</strong> including Arabic, English, Urdu, and Roman Urdu</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-islamic-gold mt-1">•</span>
                  <span><strong>Advanced Search</strong> with filters by collection, narrator, authenticity grade</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-islamic-gold mt-1">•</span>
                  <span><strong>Study Tools</strong> including bookmarks, notes, citations, and PDF export</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-islamic-gold mt-1">•</span>
                  <span><strong>Islamic Features</strong> with prayer times and Islamic calendar</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Collections */}
          <Card className="mb-6 bg-white/10 border-white/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-islamic-teal" />
                Our Collections
              </CardTitle>
            </CardHeader>
            <CardContent className="text-slate-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <strong className="text-white">Sahih al-Bukhari</strong>
                  <p className="text-sm text-slate-300">7,563 hadiths</p>
                </div>
                <div>
                  <strong className="text-white">Sahih Muslim</strong>
                  <p className="text-sm text-slate-300">7,190 hadiths</p>
                </div>
                <div>
                  <strong className="text-white">Sunan Abu Dawood</strong>
                  <p className="text-sm text-slate-300">5,274 hadiths</p>
                </div>
                <div>
                  <strong className="text-white">Jami' at-Tirmidhi</strong>
                  <p className="text-sm text-slate-300">3,956 hadiths</p>
                </div>
                <div>
                  <strong className="text-white">Sunan Ibn Majah</strong>
                  <p className="text-sm text-slate-300">4,341 hadiths</p>
                </div>
                <div>
                  <strong className="text-white">Sunan an-Nasa'i</strong>
                  <p className="text-sm text-slate-300">5,761 hadiths</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Authenticity */}
          <Card className="mb-6 bg-white/10 border-white/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Shield className="h-5 w-5 text-islamic-gold" />
                Authenticity & Accuracy
              </CardTitle>
            </CardHeader>
            <CardContent className="text-slate-200">
              <p className="leading-relaxed mb-3">
                All hadiths in our database are sourced from authentic collections verified by
                Islamic scholars throughout history. We include authenticity grades and complete
                chains of narration (isnad) where available.
              </p>
              <p className="text-sm text-slate-300 italic">
                Note: While we strive for accuracy, we encourage users to verify with qualified
                scholars for matters of religious guidance and jurisprudence.
              </p>
            </CardContent>
          </Card>

          {/* Community */}
          <Card className="mb-6 bg-white/10 border-white/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Users className="h-5 w-5 text-islamic-teal" />
                For Students & Scholars
              </CardTitle>
            </CardHeader>
            <CardContent className="text-slate-200">
              <p className="leading-relaxed">
                Whether you're a student beginning your Islamic studies journey, a scholar
                conducting research, or simply someone seeking to deepen their faith, HadithVault
                provides the tools and resources you need. Our citation generator supports academic
                formats (APA, MLA, Chicago) for scholarly work.
              </p>
            </CardContent>
          </Card>

          {/* Footer */}
          <div className="text-center mt-12 text-slate-300">
            <p className="mb-2">
              Built with dedication to serve the Muslim Ummah
            </p>
            <p className="text-sm text-slate-400">
              May Allah accept this effort and make it beneficial for all
            </p>
            <p className="text-xs text-slate-500 mt-4">
              © 2024 HadithVault. All rights reserved.
            </p>
          </div>
        </main>
      </PageTransition>

      <Footer />
    </div>
  );
}
