import Link from 'next/link';
import { Logo } from './logo';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export function AppHeader() {
  const userAvatar = PlaceHolderImages.find(img => img.imageHint.includes('person'))?.imageUrl || 'https://picsum.photos/seed/user/100/100';

  return (
    <header className="border-b bg-card">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Logo />
            <span className="text-xl font-bold font-headline tracking-tight">
              ChapterClarity
            </span>
          </Link>
          <Avatar>
            <AvatarImage src={userAvatar} alt="User avatar" />
            <AvatarFallback>CC</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
