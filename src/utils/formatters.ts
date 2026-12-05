import { Language } from '../types';

export function formatTimeShort(iso: string, lang: Language): string {
  try {
    const date = new Date(iso);
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return '--:--';
  }
}

export function formatRelativeTime(iso: string, lang: Language): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60_000));
  if (mins < 1) {
    return lang === 'ar' ? 'الآن' : 'Just now';
  }
  if (mins < 60) {
    return lang === 'ar' ? `منذ ${mins} د` : `${mins}m ago`;
  }
  const hours = Math.floor(mins / 60);
  if (hours < 24) {
    return lang === 'ar' ? `منذ ${hours} س` : `${hours}h ago`;
  }
  return formatTimeShort(iso, lang);
}
