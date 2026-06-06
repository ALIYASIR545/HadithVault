import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { StickyNote, Save, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Hadith } from "@shared/schema";

interface HadithNotesProps {
  isOpen: boolean;
  onClose: () => void;
  hadith: Hadith;
}

interface Note {
  hadithId: string;
  content: string;
  timestamp: number;
  lastEdited: number;
}

const NOTES_STORAGE_KEY = 'hadith-notes';

export default function HadithNotes({ isOpen, onClose, hadith }: HadithNotesProps) {
  const { toast } = useToast();
  const [note, setNote] = useState("");
  const [hasExistingNote, setHasExistingNote] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadNote();
    }
  }, [isOpen, hadith.id]);

  const loadNote = () => {
    try {
      const saved = localStorage.getItem(NOTES_STORAGE_KEY);
      if (saved) {
        const notes: Note[] = JSON.parse(saved);
        const existingNote = notes.find((n) => n.hadithId === hadith.id);
        if (existingNote) {
          setNote(existingNote.content);
          setHasExistingNote(true);
        } else {
          setNote("");
          setHasExistingNote(false);
        }
      }
    } catch (error) {
      console.error('Failed to load notes:', error);
    }
  };

  const saveNote = () => {
    if (!note.trim()) {
      toast({
        title: "Note is empty",
        description: "Please write something before saving",
        variant: "destructive",
      });
      return;
    }

    try {
      const saved = localStorage.getItem(NOTES_STORAGE_KEY);
      const notes: Note[] = saved ? JSON.parse(saved) : [];

      const existingIndex = notes.findIndex((n) => n.hadithId === hadith.id);
      const now = Date.now();

      const newNote: Note = {
        hadithId: hadith.id,
        content: note.trim(),
        timestamp: hasExistingNote && existingIndex !== -1 ? notes[existingIndex].timestamp : now,
        lastEdited: now,
      };

      if (existingIndex !== -1) {
        notes[existingIndex] = newNote;
      } else {
        notes.push(newNote);
      }

      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));

      toast({
        title: "Note saved",
        description: "Your note has been saved successfully",
      });

      setHasExistingNote(true);
      onClose();
    } catch (error) {
      toast({
        title: "Failed to save note",
        description: "An error occurred while saving your note",
        variant: "destructive",
      });
    }
  };

  const deleteNote = () => {
    try {
      const saved = localStorage.getItem(NOTES_STORAGE_KEY);
      if (saved) {
        const notes: Note[] = JSON.parse(saved);
        const filtered = notes.filter((n) => n.hadithId !== hadith.id);
        localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(filtered));

        setNote("");
        setHasExistingNote(false);

        toast({
          title: "Note deleted",
          description: "Your note has been removed",
        });

        onClose();
      }
    } catch (error) {
      toast({
        title: "Failed to delete note",
        description: "An error occurred while deleting your note",
        variant: "destructive",
      });
    }
  };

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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <StickyNote className="h-5 w-5" />
            {hasExistingNote ? "Edit Note" : "Add Note"}
          </DialogTitle>
          <DialogDescription>
            Add personal notes, reflections, or study points for this hadith
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Hadith Info */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {getCollectionName(hadith.collectionId)} - Hadith {hadith.hadithNumber}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
              {hadith.englishTranslation}
            </p>
          </div>

          {/* Note Editor */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Your Notes
            </label>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Write your notes here... You can add reflections, study points, questions, or anything that helps you understand this hadith better."
              className="min-h-[200px] resize-y"
              autoFocus
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {note.length} characters • Notes are saved locally in your browser
            </p>
          </div>

          {/* Tips */}
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <p className="text-xs text-blue-800 dark:text-blue-200">
              <strong>Tips:</strong> Use notes to record insights, questions for further study,
              connections to other hadiths, or action items inspired by this teaching.
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          {hasExistingNote && (
            <Button
              variant="destructive"
              onClick={deleteNote}
              className="flex items-center gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Delete Note
            </Button>
          )}
          <div className="flex-1" />
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={saveNote}
            className="bg-islamic-teal hover:bg-islamic-teal/90"
            disabled={!note.trim()}
          >
            <Save className="mr-2 h-4 w-4" />
            Save Note
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Hook to check if a hadith has notes
 */
export function useHadithNotes(hadithId: string) {
  const [hasNote, setHasNote] = useState(false);

  useEffect(() => {
    const checkNote = () => {
      try {
        const saved = localStorage.getItem(NOTES_STORAGE_KEY);
        if (saved) {
          const notes: Note[] = JSON.parse(saved);
          setHasNote(notes.some((n) => n.hadithId === hadithId));
        }
      } catch (error) {
        console.error('Failed to check notes:', error);
      }
    };

    checkNote();

    // Listen for storage changes
    window.addEventListener('storage', checkNote);
    return () => window.removeEventListener('storage', checkNote);
  }, [hadithId]);

  return hasNote;
}
