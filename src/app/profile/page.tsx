'use client';

import { useUser, useCollection, useMemoFirebase } from '@/firebase';
import { useFirestore } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { AppHeader } from '../components/app-header';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Book, CheckCircle, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Book as BookType, UserProgress } from '@/types';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';

function calculateAverageScore(scores: number[]): number {
    if (scores.length === 0) return 0;
    const sum = scores.reduce((total, score) => total + score, 0);
    return Math.round(sum / scores.length);
}

export default function ProfilePage() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const router = useRouter();

    useEffect(() => {
        if (!isUserLoading && !user) {
            router.push('/login');
        }
    }, [user, isUserLoading, router]);

    const booksQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, `users/${user.uid}/books`));
    }, [firestore, user]);

    const progressQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, `users/${user.uid}/progress`));
    }, [firestore, user]);
    
    const { data: books, isLoading: areBooksLoading } = useCollection<BookType>(booksQuery);
    const { data: progresses, isLoading: areProgressesLoading } = useCollection<UserProgress>(progressQuery);

    const isLoading = isUserLoading || areBooksLoading || areProgressesLoading;
    
    if (isLoading || !user) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    const progressMap = new Map(progresses?.map(p => [p.bookId, p]));

    return (
        <div className="min-h-screen flex flex-col">
            <AppHeader />
            <main className="flex-1 container mx-auto px-4 py-8">
                <div className="flex flex-col md:flex-row items-center gap-6 mb-12">
                    <Avatar className="h-24 w-24">
                        <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
                        <AvatarFallback className="text-3xl">
                            {user.displayName
                                ? user.displayName.charAt(0).toUpperCase()
                                : user.email?.charAt(0).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div>
                        <h1 className="text-3xl font-bold font-headline">{user.displayName || 'Anonymous User'}</h1>
                        <p className="text-muted-foreground">{user.email}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Books in Library</CardTitle>
                            <Book className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{books?.length || 0}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Books Completed</CardTitle>
                             <CheckCircle className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {
                                    books?.filter(book => {
                                        const progress = progressMap.get(book.id);
                                        return progress?.lastChapterCompleted === book.chapters.length;
                                    }).length || 0
                                }
                            </div>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
                            <BarChart3 className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                             <div className="text-2xl font-bold">
                                {
                                    calculateAverageScore(progresses?.flatMap(p => p.quizScores) || [])
                                }%
                            </div>
                        </CardContent>
                    </Card>
                </div>


                <h2 className="text-2xl font-bold font-headline mb-6">Your Progress</h2>
                <div className="space-y-6">
                    {books && books.length > 0 ? books.map(book => {
                        const progress = progressMap.get(book.id);
                        const chaptersCompleted = progress?.lastChapterCompleted || 0;
                        const totalChapters = book.chapters.length;
                        const completionPercentage = totalChapters > 0 ? (chaptersCompleted / totalChapters) * 100 : 0;
                        const avgScore = calculateAverageScore(progress?.quizScores || []);

                        return (
                            <Card key={book.id}>
                                <CardHeader>
                                    <Link href={`/books/${book.id}/read`} className="hover:underline">
                                        <CardTitle>{book.title}</CardTitle>
                                    </Link>
                                    <CardDescription>{book.author}</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <div className="flex justify-between mb-1">
                                            <span className="text-sm font-medium">Reading Progress</span>
                                            <span className="text-sm text-muted-foreground">{chaptersCompleted} of {totalChapters} chapters</span>
                                        </div>
                                        <Progress value={completionPercentage} />
                                    </div>
                                     <div>
                                        <div className="flex justify-between mb-1">
                                            <span className="text-sm font-medium">Average Quiz Score</span>
                                             <span className="text-sm text-muted-foreground">{avgScore}%</span>
                                        </div>
                                        <Progress value={avgScore} className="[&>*]:bg-accent" />
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    }) : (
                        <p className="text-muted-foreground text-center py-8">You haven't started any books yet.</p>
                    )}
                </div>
            </main>
        </div>
    );
}
