import { formatCount } from '@/shared/lib/formatCount';

const RELATIVE_TIME = new Intl.RelativeTimeFormat('uk', { numeric: 'always' });

/** One module, so an i18n layer later replaces only this. */
const COPY = {
  demo: {
    bannerLabel: 'Про демо-режим',
    banner: 'Демо-режим: показано тестові вакансії, збережені скидаються після перезавантаження.',
  },
  list: {
    title: 'Вакансії',
    count: (total: number): string =>
      `Знайдено ${formatCount(total, { one: 'вакансію', few: 'вакансії', many: 'вакансій' })}`,
    loading: 'Завантаження вакансій',
    emptyTitle: 'Нічого не знайдено',
    emptyHint: 'Спробуйте змінити запит або скинути фільтри.',
    resetFilters: 'Скинути фільтри',
    errorMessage: 'Не вдалося завантажити вакансії. Перевірте з’єднання і спробуйте ще раз.',
    retry: 'Спробувати ще раз',
    pageOutOfRange: 'Такої сторінки немає',
    firstPage: 'Перейти на першу сторінку',
  },
  pagination: {
    label: 'Пагінація',
    previous: 'Попередня сторінка',
    next: 'Наступна сторінка',
    /** The link shows only the number. */
    page: (page: number): string => `Сторінка ${page}`,
  },
  filters: {
    formLabel: 'Пошук вакансій',
    /** The mock draws no labels: these are hidden names; first and last double as placeholders. */
    searchLabel: 'Посада або компанія',
    cityLabel: 'Місто',
    allCities: 'Усі міста',
    selectedCity: 'Обране місто',
    citiesError: 'Не вдалося завантажити міста.',
    citiesLoading: 'Завантаження міст',
    citiesLoaded: 'Міста завантажено',
    salaryLabel: 'Зарплата від',
    remote: 'Віддалено',
    submit: 'Знайти',
    clearSearch: 'Очистити пошук',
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
  details: {
    loading: 'Завантаження вакансії',
    loaded: (title: string): string => `Вакансію «${title}» завантажено`,
    notFoundTitle: 'Вакансію не знайдено',
    errorMessage: 'Не вдалося завантажити вакансію. Перевірте з’єднання і спробуйте ще раз.',
    factCity: 'Місто',
    factSalary: 'Зарплата',
    factPublished: 'Опубліковано',
    descriptionHeading: 'Опис вакансії',
  },
  notifications: 'Сповіщення',
  favorites: {
    save: 'Зберегти',
    saved: 'Збережено',
    /** The card heart's name; the title tells twenty identical buttons apart. */
    saveVacancy: (title: string): string => `Зберегти вакансію «${title}»`,
    saveFailed: 'Не вдалося зберегти вакансію',
  },
} as const;

export { COPY };
