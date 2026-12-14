import { formatCount } from '@/shared/lib/formatCount';

const RELATIVE_TIME = new Intl.RelativeTimeFormat('uk', { numeric: 'always' });

/** Every UI string, grouped by surface. One module, so an i18n layer later replaces only this. */
const COPY = {
  demo: {
    /** The name of the banner's landmark. */
    bannerLabel: 'Про демо-режим',
    banner: 'Демо-режим: показано тестові вакансії, збережені скидаються після перезавантаження.',
  },
  list: {
    title: 'Вакансії',
    /** "Знайдено 1 вакансію / 3 вакансії / 40 вакансій". */
    count: (total: number): string =>
      `Знайдено ${formatCount(total, { one: 'вакансію', few: 'вакансії', many: 'вакансій' })}`,
    loading: 'Завантаження вакансій',
    emptyTitle: 'Нічого не знайдено',
    emptyHint: 'Спробуйте змінити запит або скинути фільтри.',
    resetFilters: 'Скинути фільтри',
    errorMessage: 'Не вдалося завантажити вакансії. Перевірте з’єднання і спробуйте ще раз.',
    retry: 'Спробувати ще раз',
  },
  notFound: {
    title: 'Сторінку не знайдено',
  },
  error: {
    title: 'Щось пішло не так',
  },
  nav: {
    backToList: 'До списку вакансій',
  },
  card: {
    hot: 'Гаряча',
    closed: 'Вакансію закрито',
    remote: 'Віддалено',
    tags: 'Теги',
    /** The "+N" chip's text for a screen reader: the names of the tags it holds. */
    hiddenTags: (names: string): string => `Ще теги: ${names}`,
    salaryRange: (from: string, to: string): string => `${from} – ${to} грн`,
    salaryFrom: (from: string): string => `від ${from} грн`,
    salaryTo: (to: string): string => `до ${to} грн`,
  },
  date: {
    justNow: 'щойно',
    yesterday: 'вчора',
    /** "5 хвилин тому": `Intl` writes the plural form. */
    minutesAgo: (minutes: number): string => RELATIVE_TIME.format(-minutes, 'minute'),
    hoursAgo: (hours: number): string => RELATIVE_TIME.format(-hours, 'hour'),
    daysAgo: (days: number): string => RELATIVE_TIME.format(-days, 'day'),
  },
  favorites: {
    /** The card heart's name; the title tells twenty identical buttons apart. */
    saveVacancy: (title: string): string => `Зберегти вакансію «${title}»`,
  },
} as const;

export { COPY };
