import { BookOpen, Lightbulb } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center justify-center h-8 w-8 relative text-purple-600">
      <BookOpen size={28} strokeWidth={1.5} />
      <Lightbulb size={14} className="absolute text-yellow-400 fill-current" style={{ top: '2px' }}/>
    </div>
  );
}
