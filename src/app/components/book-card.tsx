import Link from 'next/link';
import Image from 'next/image';
import type { Book } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Badge } from '@/components/ui/badge';

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  const coverImage = PlaceHolderImages.find(img => img.id === book.coverImage);

  return (
    <Link href={`/books/${book.id}/read`}>
      <Card className="overflow-hidden h-full group transition-all hover:shadow-lg hover:-translate-y-1">
        <CardContent className="p-0 flex flex-col h-full">
          <div className="relative w-full aspect-[2/3]">
            {coverImage ? (
              <Image
                src={coverImage.imageUrl}
                alt={`Cover of ${book.title}`}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover"
                data-ai-hint={coverImage.imageHint}
              />
            ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                    <span className="text-muted-foreground text-xs">No Image</span>
                </div>
            )}
          </div>
          <div className="p-4 flex-1 flex flex-col">
            <h3 className="font-bold font-headline text-lg leading-tight group-hover:text-primary-foreground/80">{book.title}</h3>
            <p className="text-sm text-muted-foreground mt-1">{book.author}</p>
            <div className="mt-2">
                <Badge variant="secondary">{book.genre}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
