import {
  BookOpen,
  CalendarHeart,
  ClipboardList,
  Compass,
  Gamepad2,
  HeartHandshake,
  Lightbulb,
  MessageCircle,
  Smile,
  Users,
} from 'lucide-react';
import type { Category } from '../types/acervo';

interface CategoryIconProps {
  name: Category['iconName'];
  className?: string;
}

export function CategoryIcon({ name, className = 'w-5 h-5' }: CategoryIconProps) {
  switch (name) {
    case 'MessageCircle':
      return <MessageCircle className={className} />;
    case 'Users':
      return <Users className={className} />;
    case 'Smile':
      return <Smile className={className} />;
    case 'BookOpen':
      return <BookOpen className={className} />;
    case 'Compass':
      return <Compass className={className} />;
    case 'Lightbulb':
      return <Lightbulb className={className} />;
    case 'HeartHandshake':
      return <HeartHandshake className={className} />;
    case 'Gamepad2':
      return <Gamepad2 className={className} />;
    case 'CalendarHeart':
      return <CalendarHeart className={className} />;
    case 'ClipboardList':
      return <ClipboardList className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}
