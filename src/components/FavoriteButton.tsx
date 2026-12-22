import { Heart } from 'lucide-react';
import { localeText } from '../i18n';
import { toggleFavorite, useFavorites } from '../lib/favorites';
import { useUI } from '../ui/UIContext';

interface FavoriteButtonProps {
  id: string;
  /** Localized effect name, so each button is announced with what it marks. */
  name: string;
  className?: string;
}

export default function FavoriteButton({ id, name, className = '' }: FavoriteButtonProps) {
  const { language } = useUI();
  const text = localeText[language];
  const active = useFavorites().has(id);

  return (
    <button
      type="button"
      onClick={() => toggleFavorite(id)}
      aria-pressed={active}
      aria-label={`${text.favorite}: ${name}`}
      title={active ? text.favoriteRemove : text.favorite}
      className={className}
    >
      <Heart className={`h-[18px] w-[18px] ${active ? 'fill-current' : ''}`} />
    </button>
  );
}
