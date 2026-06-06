import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Copy, Check, BookMarked } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Hadith } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CitationGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  hadith: Hadith;
}

type CitationStyle = "apa" | "mla" | "chicago" | "harvard" | "islamic";

export default function CitationGenerator({ isOpen, onClose, hadith }: CitationGeneratorProps) {
  const { toast } = useToast();
  const [style, setStyle] = useState<CitationStyle>("islamic");
  const [copied, setCopied] = useState(false);

  const getCollectionName = (collectionId: string) => {
    const collections: Record<string, string> = {
      bukhari: "Sahih al-Bukhari",
      muslim: "Sahih Muslim",
      abudawud: "Sunan Abu Dawood",
      tirmidhi: "Jami' at-Tirmidhi",
      ibnmajah: "Sunan Ibn Majah",
      nasai: "Sunan an-Nasa'i",
    };
    return collections[collectionId] || "Hadith Collection";
  };

  const getCompiler = (collectionId: string) => {
    const compilers: Record<string, string> = {
      bukhari: "al-Bukhari, Muhammad ibn Ismail",
      muslim: "Muslim ibn al-Hajjaj",
      abudawud: "Abu Dawood, Sulayman ibn al-Ash'ath",
      tirmidhi: "at-Tirmidhi, Muhammad ibn Isa",
      ibnmajah: "Ibn Majah, Muhammad ibn Yazid",
      nasai: "an-Nasa'i, Ahmad ibn Shu'ayb",
    };
    return compilers[collectionId] || "Unknown";
  };

  const getCurrentYear = () => new Date().getFullYear();

  const generateCitation = (): string => {
    const collection = getCollectionName(hadith.collectionId);
    const compiler = getCompiler(hadith.collectionId);
    const hadithNum = hadith.hadithNumber;
    const book = hadith.book || "";
    const narrator = hadith.narrator || "";

    switch (style) {
      case "apa":
        // APA 7th Edition: Author. (Year). Title [Format]. Publisher.
        return `${compiler}. (n.d.). ${collection} (Hadith ${hadithNum})${book ? `, ${book}` : ""}. Retrieved ${getCurrentYear()}, from HadithVault.`;

      case "mla":
        // MLA 9th Edition: Author. "Title." Container, Publication Date, Location.
        return `${compiler}. "${collection}." Hadith ${hadithNum}${book ? `, ${book}` : ""}${narrator ? `. Narrated by ${narrator}` : ""}. HadithVault, ${getCurrentYear()}.`;

      case "chicago":
        // Chicago 17th Edition: Author. Title. Place: Publisher, Year.
        return `${compiler}. ${collection}, Hadith ${hadithNum}${book ? `, ${book}` : ""}${narrator ? ` (narrated by ${narrator})` : ""}. Accessed via HadithVault, ${getCurrentYear()}.`;

      case "harvard":
        // Harvard: Author (Year) Title, Publisher, Location.
        return `${compiler} (n.d.) ${collection}, Hadith ${hadithNum}${book ? `, ${book}` : ""}. [Online] Available at: HadithVault (Accessed: ${new Date().toLocaleDateString()}).`;

      case "islamic":
        // Traditional Islamic citation format
        const parts = [collection, hadithNum];
        if (book) parts.push(book);
        if (hadith.chapter) parts.push(hadith.chapter);
        if (narrator) parts.push(`narrated by ${narrator}`);
        if (hadith.grade) parts.push(`[${hadith.grade}]`);
        return parts.join(", ");

      default:
        return "";
    }
  };

  const citation = generateCitation();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(citation);
      setCopied(true);
      toast({
        title: "Citation copied!",
        description: `${getStyleName(style)} citation copied to clipboard.`,
      });
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  const getStyleName = (style: CitationStyle): string => {
    const names: Record<CitationStyle, string> = {
      apa: "APA 7th Edition",
      mla: "MLA 9th Edition",
      chicago: "Chicago 17th Edition",
      harvard: "Harvard",
      islamic: "Traditional Islamic",
    };
    return names[style];
  };

  const getStyleDescription = (style: CitationStyle): string => {
    const descriptions: Record<CitationStyle, string> = {
      apa: "American Psychological Association - Common in social sciences",
      mla: "Modern Language Association - Common in humanities",
      chicago: "Chicago Manual of Style - Common in history and publishing",
      harvard: "Harvard Referencing - Common in UK universities",
      islamic: "Traditional Islamic citation format used in Islamic scholarship",
    };
    return descriptions[style];
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookMarked className="h-5 w-5" />
            Citation Generator
          </DialogTitle>
          <DialogDescription>
            Generate properly formatted citations for academic or scholarly work
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Hadith Info */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {getCollectionName(hadith.collectionId)} - Hadith {hadith.hadithNumber}
            </p>
            {hadith.book && (
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {hadith.book}
              </p>
            )}
          </div>

          {/* Style Selector */}
          <div className="space-y-2">
            <Label htmlFor="citation-style">Citation Style</Label>
            <Select value={style} onValueChange={(value) => setStyle(value as CitationStyle)}>
              <SelectTrigger id="citation-style">
                <SelectValue placeholder="Select citation style" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="islamic">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Traditional Islamic</span>
                    <span className="text-xs text-slate-500">Recommended for Islamic studies</span>
                  </div>
                </SelectItem>
                <SelectItem value="apa">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">APA 7th Edition</span>
                    <span className="text-xs text-slate-500">Social sciences</span>
                  </div>
                </SelectItem>
                <SelectItem value="mla">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">MLA 9th Edition</span>
                    <span className="text-xs text-slate-500">Humanities</span>
                  </div>
                </SelectItem>
                <SelectItem value="chicago">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Chicago 17th Edition</span>
                    <span className="text-xs text-slate-500">History & publishing</span>
                  </div>
                </SelectItem>
                <SelectItem value="harvard">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Harvard</span>
                    <span className="text-xs text-slate-500">UK universities</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {getStyleDescription(style)}
            </p>
          </div>

          {/* Generated Citation */}
          <div className="space-y-2">
            <Label>Generated Citation</Label>
            <div className="p-4 bg-slate-100 dark:bg-slate-900 rounded-lg border-2 border-slate-200 dark:border-slate-700">
              <p className="text-sm leading-relaxed break-words">{citation}</p>
            </div>
          </div>

          {/* Additional Info */}
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <p className="text-xs text-blue-800 dark:text-blue-200">
              <strong>Note:</strong> When citing hadith literature, please ensure you verify the
              authenticity and context. The citation formats are provided for academic convenience.
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Close
          </Button>
          <Button
            onClick={handleCopy}
            className="flex-1 bg-islamic-teal hover:bg-islamic-teal/90"
            disabled={copied}
          >
            {copied ? (
              <>
                <Check className="mr-2 h-4 w-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="mr-2 h-4 w-4" />
                Copy Citation
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
