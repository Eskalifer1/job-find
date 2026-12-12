import { z } from 'zod';

import { citySchema } from '@/api/cities/citySchema';

/** One vacancy of `GET /vacancies` and `GET /vacancies/:id`. */
const vacancySchema = z.object({
  id: z.number().int(),
  title: z.string(),
  company: z.object({
    name: z.string(),
    /** Image URL; `null` when the company has no logo. */
    logo: z.string().nullable(),
  }),
  city: citySchema.nullable(),
  /** UAH per month; either bound may be absent, and `null` means not stated. */
  salary: z
    .object({
      from: z.number().optional(),
      to: z.number().optional(),
    })
    .nullable(),
  remote: z.boolean(),
  tags: z.array(z.string()),
  /** Plain text; paragraphs are separated by `\n`. */
  description: z.string(),
  publishedAt: z.iso.datetime({ offset: true }),
  isHot: z.boolean(),
  isClosed: z.boolean(),
  isFavorite: z.boolean(),
});

/** The `GET /vacancies` answer: one page of vacancies and the paging totals. */
const vacancyPageSchema = z.object({
  items: z.array(vacancySchema),
  total: z.number().int(),
  page: z.number().int(),
  pages: z.number().int(),
});

/** A vacancy as the API answers it. */
type Vacancy = z.infer<typeof vacancySchema>;
/** One page of vacancies with its paging totals. */
type VacancyPage = z.infer<typeof vacancyPageSchema>;

export type { Vacancy, VacancyPage };
export { vacancyPageSchema, vacancySchema };
