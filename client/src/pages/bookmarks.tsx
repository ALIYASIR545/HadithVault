import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, Bookmark } from "lucide-react";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageTransition from "@/components/page-transition";
import HadithCard from "@/components/hadith-card";
import type { Hadith } from "@shared/schema";

export default function BookmarksPage() {
  const [, navigate] = useLocation();

  const { data: bookmarks, isLoading } = useQuery<Hadith[]>({
    queryKey: ["/api/bookmarks"],
  });

  return (
    <div className="min-h-screen bg-[hsl(215,28%,22%)]">
      <Header onOpenPreferences={() => {}} />

      <PageTransition>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-4 text-white hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>

          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Bookmark className="h-8 w-8 text-islamic-gold" />
              <h1 className="text-4xl font-bold text-white">My Bookmarks</h1>
            </div>
            <p className="text-slate-300">
              Your saved hadiths for easy reference
            </p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-islamic-teal" />
            </div>
          ) : bookmarks && bookmarks.length > 0 ? (
            <div className="space-y-6">
              {bookmarks.map((hadith) => (
                <HadithCard key={hadith.id} hadith={hadith} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white/5 rounded-lg border border-white/10">
              <Bookmark className="h-16 w-16 text-slate-500 mx-auto mb-4" />
              <p className="text-slate-400 text-lg mb-2">
                No bookmarks yet
              </p>
              <p className="text-slate-500 text-sm mb-6">
                Start bookmarking hadiths to save them for later
              </p>
              <Button
                className="bg-islamic-teal hover:bg-islamic-teal/90"
                onClick={() => navigate("/")}
              >
                Go to Home
              </Button>
            </div>
          )}
        </main>
      </PageTransition>

      <Footer />
    </div>
  );
}
