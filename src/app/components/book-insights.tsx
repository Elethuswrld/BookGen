'use client';

import { useState } from 'react';
import type { Book, CharacterAnalysis, Theme } from '@/types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { analyzeCharacterAction, exploreThemesAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Users, Milestone } from 'lucide-react';
import { useUser, useFirestore, useCollection, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';

interface BookInsightsProps {
  book: Book;
}

export function BookInsights({ book }: BookInsightsProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [insightType, setInsightType] = useState<'characters' | 'themes' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCharacter, setSelectedCharacter] = useState('');
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const characterAnalysisRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, `users/${user.uid}/books/${book.id}/characterAnalysis`);
  }, [firestore, user, book.id]);

  const themeRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, `users/${user.uid}/books/${book.id}/themes`);
  }, [firestore, user, book.id]);

  const { data: characterAnalyses } = useCollection<CharacterAnalysis>(characterAnalysisRef);
  const { data: themes } = useCollection<Theme>(themeRef);

  const openDialog = (type: 'characters' | 'themes') => {
    setInsightType(type);
    setIsDialogOpen(true);
    if (type === 'themes' && (!themes || themes.length === 0)) {
        handleExploreThemes();
    }
  };

  const handleAnalyzeCharacter = async () => {
    if (!selectedCharacter) {
      toast({ title: 'Please select a character.', variant: 'destructive' });
      return;
    }
    setIsLoading(true);
    try {
      const bookText = book.chapters.map(c => c.content).join('\n\n');
      const result = await analyzeCharacterAction(bookText, selectedCharacter);
      
      if (characterAnalysisRef) {
          const newAnalysis: Omit<CharacterAnalysis, 'id'> = {
              characterName: selectedCharacter,
              analysisText: result.analysis,
              bookId: book.id,
              userId: user!.uid,
          };
          addDocumentNonBlocking(characterAnalysisRef, newAnalysis);
      }

      toast({ title: `Analysis for ${selectedCharacter} generated!` });
    } catch (error) {
      console.error(error);
      toast({ title: 'Failed to analyze character.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleExploreThemes = async () => {
    setIsLoading(true);
    try {
      const bookText = book.chapters.map(c => c.content).join('\n\n');
      const result = await exploreThemesAction(bookText);
      
      if (themeRef) {
          for (const theme of result.themes) {
            const newTheme: Omit<Theme, 'id'> = {
                themeName: theme.theme,
                description: theme.description,
                bookId: book.id,
                userId: user!.uid,
            };
            addDocumentNonBlocking(themeRef, newTheme);
          }
      }

      toast({ title: 'Themes explored successfully!' });
    } catch (error) {
      console.error(error);
      toast({ title: 'Failed to explore themes.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const existingCharacters = Array.from(new Set(characterAnalyses?.map(a => a.characterName)));

  return (
    <div className="p-4 border-t">
      <h3 className="font-semibold text-sm text-muted-foreground mb-2">AI Insights</h3>
      <div className="flex flex-col gap-2">
        <Button variant="ghost" size="sm" className="justify-start" onClick={() => openDialog('characters')}>
          <Users className="mr-2 h-4 w-4" /> Character Analysis
        </Button>
        <Button variant="ghost" size="sm" className="justify-start" onClick={() => openDialog('themes')}>
          <Milestone className="mr-2 h-4 w-4" /> Theme Explorer
        </Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {insightType === 'characters' ? 'Character Analysis' : 'Theme Explorer'}
            </DialogTitle>
            <DialogDescription>
              {insightType === 'characters' 
                ? 'Select a character to get an AI-powered analysis.' 
                : 'Discover the major themes in this book.'}
            </DialogDescription>
          </DialogHeader>

          {insightType === 'characters' && (
            <div className="py-4 space-y-4">
                <div className="space-y-2">
                    <p className="font-medium text-sm">New Analysis</p>
                    <div className="flex gap-2">
                        <Select onValueChange={setSelectedCharacter} value={selectedCharacter}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a character" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Protagonist">Protagonist</SelectItem>
                            <SelectItem value="Antagonist">Antagonist</SelectItem>
                            {/* In a real app, you might use AI to extract character names */}
                        </SelectContent>
                        </Select>
                        <Button onClick={handleAnalyzeCharacter} disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Analyze
                        </Button>
                    </div>
                </div>
              
              {characterAnalyses && characterAnalyses.length > 0 && (
                <div className="space-y-2">
                    <p className="font-medium text-sm pt-4 border-t">Previous Analyses</p>
                    <ul className="space-y-2">
                        {characterAnalyses.map(analysis => (
                        <li key={analysis.id} className="p-3 rounded-md bg-muted">
                            <p className="font-semibold">{analysis.characterName}</p>
                            <p className="text-sm text-muted-foreground">{analysis.analysisText}</p>
                        </li>
                        ))}
                    </ul>
                </div>
              )}
            </div>
          )}

          {insightType === 'themes' && (
            <div className="py-4">
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                themes && themes.length > 0 ? (
                  <ul className="space-y-4 max-h-[60vh] overflow-y-auto">
                    {themes.map(theme => (
                      <li key={theme.id} className="p-4 rounded-md bg-muted">
                        <p className="font-semibold">{theme.themeName}</p>
                        <p className="text-sm text-muted-foreground mt-1">{theme.description}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                    <p className="text-center text-muted-foreground">No themes found yet. The initial analysis is running.</p>
                )
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
