import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Copy, Check } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Hadith } from "@shared/schema";

interface CopyFormatDialogProps {
  isOpen: boolean;
  onClose: () => void;
  hadith: Hadith;
}

export default function CopyFormatDialog({ isOpen, onClose, hadith }: CopyFormatDialogProps) {
  const { toast } = useToast();
  const [includeArabic, setIncludeArabic] = useState(true);
  const [includeEnglish, setIncludeEnglish] = useState(true);
  const [includeUrdu, setIncludeUrdu] = useState(false);
  const [includeReference, setIncludeReference] = useState(true);
  const [includeNarrator, setIncludeNarrator] = useState(true);
  const [includeGrade, setIncludeGrade] = useState(true);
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

  const formatHadithText = () => {
    const parts: string[] = [];

    // Reference
    if (includeReference) {
      const reference = `${getCollectionName(hadith.collectionId)} ${hadith.hadithNumber}`;
      const bookChapter = [hadith.book, hadith.chapter].filter(Boolean).join(", ");
      parts.push(`📖 ${reference}${bookChapter ? ` - ${bookChapter}` : ""}`);
      parts.push("");
    }

    // Arabic text
    if (includeArabic && hadith.arabicText) {
      parts.push("🔸 Arabic:");
      parts.push(hadith.arabicText);
      parts.push("");
    }

    // English translation
    if (includeEnglish && hadith.englishTranslation) {
      parts.push("🔸 English:");
      parts.push(hadith.englishTranslation);
      parts.push("");
    }

    // Urdu translation
    if (includeUrdu && hadith.urduTranslation) {
      parts.push("🔸 Urdu:");
      parts.push(hadith.urduTranslation);
      parts.push("");
    }

    // Narrator
    if (includeNarrator && hadith.narrator) {
      parts.push(`👤 Narrator: ${hadith.narrator}`);
    }

    // Grade
    if (includeGrade && hadith.grade) {
      parts.push(`✓ Grade: ${hadith.grade}`);
    }

    // Footer
    parts.push("");
    parts.push("---");
    parts.push("Shared from HadithVault (Hadith 360)");

    return parts.join("\n");
  };

  const handleCopy = async () => {
    const text = formatHadithText();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({
        title: "Copied to clipboard!",
        description: "Hadith has been formatted and copied.",
      });
      setTimeout(() => {
        setCopied(false);
        onClose();
      }, 1000);
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Copy Hadith</DialogTitle>
          <DialogDescription>
            Choose what to include when copying this hadith
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Text Content
            </h4>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="arabic"
                checked={includeArabic}
                onCheckedChange={(checked) => setIncludeArabic(checked as boolean)}
              />
              <Label
                htmlFor="arabic"
                className="text-sm font-normal cursor-pointer"
              >
                Include Arabic text
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="english"
                checked={includeEnglish}
                onCheckedChange={(checked) => setIncludeEnglish(checked as boolean)}
              />
              <Label
                htmlFor="english"
                className="text-sm font-normal cursor-pointer"
              >
                Include English translation
              </Label>
            </div>

            {hadith.urduTranslation && (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="urdu"
                  checked={includeUrdu}
                  onCheckedChange={(checked) => setIncludeUrdu(checked as boolean)}
                />
                <Label
                  htmlFor="urdu"
                  className="text-sm font-normal cursor-pointer"
                >
                  Include Urdu translation
                </Label>
              </div>
            )}
          </div>

          <div className="border-t pt-3 space-y-3">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Metadata
            </h4>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="reference"
                checked={includeReference}
                onCheckedChange={(checked) => setIncludeReference(checked as boolean)}
              />
              <Label
                htmlFor="reference"
                className="text-sm font-normal cursor-pointer"
              >
                Include reference (collection, book, chapter)
              </Label>
            </div>

            {hadith.narrator && (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="narrator"
                  checked={includeNarrator}
                  onCheckedChange={(checked) => setIncludeNarrator(checked as boolean)}
                />
                <Label
                  htmlFor="narrator"
                  className="text-sm font-normal cursor-pointer"
                >
                  Include narrator
                </Label>
              </div>
            )}

            {hadith.grade && (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="grade"
                  checked={includeGrade}
                  onCheckedChange={(checked) => setIncludeGrade(checked as boolean)}
                />
                <Label
                  htmlFor="grade"
                  className="text-sm font-normal cursor-pointer"
                >
                  Include authenticity grade
                </Label>
              </div>
            )}
          </div>

          {/* Preview */}
          <div className="border-t pt-3">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Preview
            </h4>
            <div className="max-h-48 overflow-y-auto p-3 bg-slate-50 dark:bg-slate-800 rounded-md text-xs font-mono whitespace-pre-wrap">
              {formatHadithText()}
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1"
          >
            Cancel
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
                Copy
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
