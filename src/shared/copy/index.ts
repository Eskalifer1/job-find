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
    pageOutOfRange: 'Такої сторінки немає',
    firstPage: 'Перейти на першу сторінку',
  },
  pagination: {
    /** The navigation landmark's name. */
    label: 'Пагінація',
    previous: 'Попередня сторінка',
    next: 'Наступна сторінка',
    /** A page link's name; the link itself shows only the number. */
    page: (page: number): string => `Сторінка ${page}`,
  },
  filters: {
    /** The form's landmark name. */
    formLabel: 'Пошук вакансій',
    /** The mock draws no labels; these are the fields' hidden names, and the first and last are also placeholders. */
    searchLabel: 'Посада або компанія',
    cityLabel: 'Місто',
    allCities: 'Усі міста',
    /** The city option shown while the URL's city is not in the cities list yet (or it failed to load). */
    selectedCity: 'Обране місто',
    /** The line under the form when the cities request failed; its retry button reads `COPY.list.retry`. */
    citiesError: 'Не вдалося завантажити міста.',
    citiesLoading: 'Завантаження міст',
    citiesLoaded: 'Міста завантажено',
    salaryLabel: 'Зарплата від',
    remote: 'Віддалено',
    submit: 'Знайти',
    /** The accessible name of the search field's clear (×) button. */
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
  details: {
    /** The skeleton's status text, and the tab title while it shows. */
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
    /** The details toggle's visible text and name: the action it offers. */
    save: 'Зберегти',
    saved: 'Збережено',
    /** The card heart's name; the title tells twenty identical buttons apart. */
    saveVacancy: (title: string): string => `Зберегти вакансію «${title}»`,
    /** The toast when saving or removing a vacancy fails. */
    saveFailed: 'Не вдалося зберегти вакансію',
  },
} as const;

export { COPY };
