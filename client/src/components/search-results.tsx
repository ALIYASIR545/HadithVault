import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import type { Hadith } from "@/../../shared/schema";
import { Button } from "@/components/ui/button";
import { Search, ChevronDown, X } from "lucide-react";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import HadithCard from "@/components/hadith-card";
interface SearchResultsProps {
  query: string;
  collectionId?: string;
  onClear?: () => void;
}

export default function SearchResults({ query, collectionId, onClear }: SearchResultsProps) {
  const [displayCount, setDisplayCount] = useState(5);
  const [focusedIndex, setFocusedIndex] = useState(0);

  const { data: hadiths, isLoading, error } = useQuery<Hadith[]>({
    queryKey: ["/api/hadiths", { search: query, collectionId }],
    enabled: !!query,
  });

  const displayedHadiths = hadiths?.slice(0, displayCount) || [];
  const hasMore = hadiths && hadiths.length > displayCount;

  const handleLoadMore = () => {
    setDisplayCount(prev => prev + 5);
  };

  // Keyboard shortcuts for navigation - MUST be called before any returns
  useKeyboardShortcuts({
    enabled: !isLoading && !error && hadiths && hadiths.length > 0,
    shortcuts: [
      {
        key: 'j',
        callback: () => {
          if (displayedHadiths.length > 0 && focusedIndex < displayedHadiths.length - 1) {
            const newIndex = focusedIndex + 1;
            setFocusedIndex(newIndex);
            document.querySelector(`[data-hadith-index="${newIndex}"]`)?.scrollIntoView({
              behavior: 'smooth',
              block: 'center'
            });
          }
        },
        description: 'Next hadith',
      },
      {
        key: 'k',
        callback: () => {
          if (focusedIndex > 0) {
            const newIndex = focusedIndex - 1;
            setFocusedIndex(newIndex);
            document.querySelector(`[data-hadith-index="${newIndex}"]`)?.scrollIntoView({
              behavior: 'smooth',
              block: 'center'
            });
          }
        },
        description: 'Previous hadith',
      },
      {
        key: 'l',
        callback: () => {
          if (hasMore) {
            handleLoadMore();
          }
        },
        description: 'Load more results',
      },
    ],
  });

  if (isLoading) {
    return (
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-6">
          <Search className="h-5 w-5" />
          <h2 className="text-2xl font-bold">Searching...</h2>
        </div>
        <div className="grid gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-slate-200 rounded w-3/4 mb-4"></div>
                <div className="h-3 bg-slate-200 rounded w-full mb-2"></div>
                <div className="h-3 bg-slate-200 rounded w-5/6"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mb-8">
        <div className="flex items-center justify-between gap-2 mb-6">
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            <h2 className="text-2xl font-bold">Search Error</h2>
          </div>
          {onClear && (
            <Button variant="outline" size="sm" onClick={onClear}
              className="flex items-center gap-1 text-sm border-red-400/50 text-red-300 hover:bg-red-500/20">
              <X className="h-4 w-4" />Clear Results
            </Button>
          )}
        </div>
        <Card>
          <CardContent className="p-6">
            <p className="text-red-600">Error searching hadiths. Please try again.</p>
          </CardContent>
        </Card>
      </section>
    );
  }

  if (!hadiths || hadiths.length === 0) {
    return (
      <section className="mb-8">
        <div className="flex items-center justify-between gap-2 mb-6">
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            <h2 className="text-2xl font-bold">No Results Found</h2>
          </div>
          {onClear && (
            <Button variant="outline" size="sm" onClick={onClear}
              className="flex items-center gap-1 text-sm border-red-400/50 text-red-300 hover:bg-red-500/20">
              <X className="h-4 w-4" />Clear Results
            </Button>
          )}
        </div>
        <Card>
          <CardContent className="p-6">
            <p className="text-slate-600 dark:text-slate-300">
              No hadiths found for "{query}". Try searching with different keywords.
            </p>
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between gap-2 mb-6">
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          <h2 className="text-2xl font-bold">
            Search Results for "{query}" ({hadiths.length} found)
          </h2>
        </div>
        {onClear && (
          <Button
            variant="outline"
            size="sm"
            onClick={onClear}
            className="flex items-center gap-1 text-sm border-red-400/50 text-red-300 hover:bg-red-500/20 hover:text-red-200"
          >
            <X className="h-4 w-4" />
            Clear Results
          </Button>
        )}
      </div>

      <div className="grid gap-6">
        {displayedHadiths.map((hadith: Hadith) => (
          <HadithCard key={hadith.id} hadith={hadith} />
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center mt-8">
          <Button
            onClick={handleLoadMore}
            size="lg"
            className="bg-islamic-teal hover:bg-islamic-teal/90"
          >
            <ChevronDown className="h-5 w-5 mr-2" />
            See More ({hadiths.length - displayCount} remaining)
          </Button>
        </div>
      )}
    </section>
  );
}