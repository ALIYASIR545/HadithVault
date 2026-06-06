import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Bookmark, Play, Copy, CheckCircle2, Pause, Quote, Printer, FileDown, StickyNote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import ShareDialog from "@/components/share-dialog";
import AuthenticityInfo from "@/components/authenticity-info";
import CopyFormatDialog from "@/components/copy-format-dialog";
import CitationGenerator from "@/components/citation-generator";
import PDFExportDialog from "@/components/pdf-export-dialog";
import HadithNotes, { useHadithNotes } from "@/components/hadith-notes";
import { useReadingProgress } from "@/contexts/ReadingProgressContext";
import { useTextToSpeech } from "@/hooks/useTextToSpeech";
import type { Hadith } from "@shared/schema";

interface HadithCardProps {
  hadith: Hadith;
}

export default function HadithCard({ hadith }: HadithCardProps) {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isCopyDialogOpen, setIsCopyDialogOpen] = useState(false);
  const [isCitationOpen, setIsCitationOpen] = useState(false);
  const [isPDFExportOpen, setIsPDFExportOpen] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const { toast } = useToast();
  const { isRead, markAsRead } = useReadingProgress();
  const hadithIsRead = isRead(hadith.id);
  const hasNote = useHadithNotes(hadith.id);
  const { isPlaying, isPaused, toggle } = useTextToSpeech({ lang: 'ar-SA', rate: 0.85 });

  // Check if hadith is already bookmarked on mount
  useEffect(() => {
    const checkBookmark = async () => {
      try {
        const response = await fetch("/api/bookmarks");
        if (response.ok) {
          const bookmarks = await response.json();
          const isInBookmarks = bookmarks.some((b: any) => b.id === hadith.id);
          setIsBookmarked(isInBookmarks);
        }
      } catch (error) {
        console.error('Failed to check bookmark status:', error);
      }
    };
    checkBookmark();
  }, [hadith.id]);

  // Auto-mark as read after viewing AND add to recent hadiths
  // SIMPLIFIED: Track per hadith using a Set in a ref
  const processedHadithsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Skip if already processed this specific hadith
    if (processedHadithsRef.current.has(hadith.id)) {
      console.log('✓ Hadith already processed, skipping:', hadith.id);
      return;
    }

    console.log('🔍 NEW hadith mounted:', hadith.id, 'Starting timer...');
    const startTime = Date.now();

    const timer = setTimeout(() => {
      const elapsed = Date.now() - startTime;
      console.log('⏰ Timer fired after', elapsed, 'ms for hadith:', hadith.id);

      // Mark this hadith as processed
      processedHadithsRef.current.add(hadith.id);

      // Mark as read in context
      if (!hadithIsRead) {
        try {
          console.log('📝 Calling markAsRead...');
          markAsRead(hadith.id);
          console.log('✅ Successfully called markAsRead');
        } catch (error) {
          console.error('❌ Error calling markAsRead:', error);
        }
      }

      // Add to recent hadiths with timestamp (ALWAYS, even if already read)
      try {
        const RECENT_HADITHS_KEY = 'hadith-recent-hadiths';
        console.log('💾 Attempting to save to localStorage key:', RECENT_HADITHS_KEY);

        const saved = localStorage.getItem(RECENT_HADITHS_KEY);
        console.log('📖 Existing data:', saved);

        const recentHadiths = saved ? JSON.parse(saved) : [];
        console.log('📋 Parsed recent hadiths:', recentHadiths);

        // Add new hadith with timestamp
        const newEntry = {
          id: hadith.id,
          timestamp: Date.now()
        };
        console.log('➕ Creating new entry:', newEntry);

        // Remove if already exists and add to beginning
        const filtered = recentHadiths.filter((h: any) => h.id !== hadith.id);
        const updated = [newEntry, ...filtered].slice(0, 10); // Keep max 10
        console.log('🔄 Updated list (max 10):', updated);

        localStorage.setItem(RECENT_HADITHS_KEY, JSON.stringify(updated));
        console.log('✅ Successfully saved to localStorage!');

        // Verify it was saved
        const verification = localStorage.getItem(RECENT_HADITHS_KEY);
        console.log('✔️ Verification read:', verification);
      } catch (error) {
        console.error('❌ Failed to save recent hadith:', error);
        console.error('Error details:', error);
      }
    }, 1000);

    // DON'T clear timer on cleanup - let it complete
    return () => {
      const elapsed = Date.now() - startTime;
      console.log('🧹 Component cleanup for', hadith.id, 'after', elapsed, 'ms - NOT clearing timer');
    };
  }, [hadith.id]); // Only depend on hadith.id, not hadithIsRead

  const getCollectionName = (collectionId: string) => {
    switch (collectionId) {
      case "bukhari": return "Sahih al-Bukhari";
      case "muslim": return "Sahih Muslim";
      case "abudawud": return "Sunan Abu Dawood";
      default: return "Hadith Collection";
    }
  };

  const handleBookmark = async () => {
    console.log('🔖 Bookmark button clicked for hadith:', hadith.id, 'Current state:', isBookmarked);
    try {
      if (isBookmarked) {
        // Remove bookmark logic
        console.log('🗑️ Attempting to DELETE bookmark...');
        const response = await fetch(`/api/bookmarks/${hadith.id}`, {
          method: "DELETE",
        });
        console.log('🗑️ DELETE response status:', response.status, response.ok);
        if (response.ok) {
          setIsBookmarked(false);
          console.log('✅ Bookmark removed successfully');
          toast({ title: "Bookmark removed" });
        } else {
          const errorText = await response.text();
          console.error('❌ DELETE failed:', errorText);
        }
      } else {
        // Add bookmark logic
        console.log('➕ Attempting to POST bookmark...');
        const response = await fetch("/api/bookmarks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ hadithId: hadith.id }),
        });
        console.log('➕ POST response status:', response.status, response.ok);
        if (response.ok) {
          const responseData = await response.json();
          console.log('➕ POST response data:', responseData);
          setIsBookmarked(true);
          console.log('✅ Bookmark added successfully');
          toast({ title: "Hadith bookmarked" });
        } else {
          const errorText = await response.text();
          console.error('❌ POST failed:', errorText);
        }
      }
    } catch (error) {
      console.error('❌ Bookmark error:', error);
      toast({ title: "Failed to update bookmark", variant: "destructive" });
    }
  };


  const handleCopyReference = () => {
    // Open copy format dialog instead of quick copy
    setIsCopyDialogOpen(true);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.01 }}
    >
      <Card className={`hadith-card islamic-gradient text-white transition-shadow hover:shadow-xl ${hadithIsRead ? 'opacity-90' : ''}`} data-testid={`card-hadith-${hadith.id}`} data-print="keep-together">
        <CardContent className="p-6 print-hadith-container">
        {/* Print-only header */}
        <div className="print-header" style={{ display: 'none' }}>
          <h1>HadithVault - Hadith 360</h1>
          <p>Authentic Islamic Hadith Literature</p>
        </div>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <span
              className="hadith-reference text-sm font-medium text-white bg-white/20 px-3 py-1 rounded-full"
              data-testid={`text-collection-${hadith.id}`}
            >
              {getCollectionName(hadith.collectionId)}
            </span>
            <span
              className="text-sm text-white/80"
              data-testid={`text-number-${hadith.id}`}
            >
              Hadith {hadith.hadithNumber}
            </span>
            {hadithIsRead && (
              <span className="flex items-center text-xs text-green-300">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Read
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2 no-print">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsPDFExportOpen(true)}
              title="Export to PDF"
              className="text-white hover:bg-white/20"
            >
              <FileDown className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePrint}
              title="Print hadith"
              className="text-white hover:bg-white/20"
            >
              <Printer className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBookmark}
              data-testid={`button-bookmark-${hadith.id}`}
              className="text-white hover:bg-white/20"
            >
              <Bookmark
                className={`h-4 w-4 ${isBookmarked ? 'fill-islamic-gold text-islamic-gold' : 'text-white'}`}
              />
            </Button>
            <ShareDialog
              title={`${getCollectionName(hadith.collectionId)} - Hadith ${hadith.hadithNumber}`}
              text={`${hadith.englishTranslation}\n\nArabic: ${hadith.arabicText}`}
              buttonVariant="ghost"
              buttonSize="icon"
              buttonClassName="text-white hover:bg-white/20"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="text-right" dir="rtl">
            <p
              className="arabic-text font-arabic text-lg leading-relaxed text-white"
              data-testid={`text-arabic-${hadith.id}`}
            >
              {hadith.arabicText}
            </p>
          </div>

          <div className="border-t border-white/20 pt-4">
            <p
              className="english-text text-white leading-relaxed"
              data-testid={`text-english-${hadith.id}`}
            >
              {hadith.englishTranslation}
            </p>
          </div>

          <div className="hadith-metadata flex items-center justify-between text-sm text-white/70 pt-2 border-t border-white/20">
            <div className="flex items-center space-x-4">
              {hadith.book && (
                <span data-testid={`text-book-${hadith.id}`}>{hadith.book}</span>
              )}
              {hadith.chapter && (
                <span data-testid={`text-chapter-${hadith.id}`}>{hadith.chapter}</span>
              )}
            </div>
            <div className="flex items-center space-x-3 no-print">
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-white hover:bg-white/20"
                onClick={() => toggle(hadith.arabicText, hadith.englishTranslation)}
                data-testid={`button-play-${hadith.id}`}
              >
                {isPlaying && !isPaused ? (
                  <>
                    <Pause className="mr-1 h-3 w-3" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="mr-1 h-3 w-3" />
                    {isPaused ? 'Resume' : 'Play'}
                  </>
                )}
              </Button>
              <AuthenticityInfo
                hadithId={hadith.id}
                collectionId={hadith.collectionId}
              />
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-white hover:bg-white/20"
                onClick={handleCopyReference}
                data-testid={`button-copy-${hadith.id}`}
              >
                <Copy className="mr-1 h-3 w-3" />
                Copy
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-white hover:bg-white/20"
                onClick={() => setIsCitationOpen(true)}
                data-testid={`button-cite-${hadith.id}`}
              >
                <Quote className="mr-1 h-3 w-3" />
                Cite
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className={`text-xs text-white hover:bg-white/20 ${hasNote ? 'text-yellow-300' : ''}`}
                onClick={() => setIsNotesOpen(true)}
                data-testid={`button-notes-${hadith.id}`}
              >
                <StickyNote className="mr-1 h-3 w-3" />
                {hasNote ? 'Edit Note' : 'Add Note'}
              </Button>
            </div>
          </div>
        </div>
        </CardContent>
      </Card>

      <CopyFormatDialog
        isOpen={isCopyDialogOpen}
        onClose={() => setIsCopyDialogOpen(false)}
        hadith={hadith}
      />

      <CitationGenerator
        isOpen={isCitationOpen}
        onClose={() => setIsCitationOpen(false)}
        hadith={hadith}
      />

      <PDFExportDialog
        isOpen={isPDFExportOpen}
        onClose={() => setIsPDFExportOpen(false)}
        hadith={hadith}
      />

      <HadithNotes
        isOpen={isNotesOpen}
        onClose={() => setIsNotesOpen(false)}
        hadith={hadith}
      />
    </motion.div>
  );
}
