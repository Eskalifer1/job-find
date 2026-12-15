import { z } from 'zod';

import { citySchema } from '@/api/cities/citySchema';

const vacancySchema = z.object({
  id: z.number().int(),
  title: z.string(),
  company: z.object({
    name: z.string(),
    logo: z.string().nullable(),
  }),
  city: citySchema.nullable(),
  /** UAH per month; either bound may be absent */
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

const vacancyPageSchema = z.object({
  items: z.array(vacancySchema),
  total: z.number().int(),
  page: z.number().int(),
  pages: z.number().int(),
});

type Vacancy = z.infer<typeof vacancySchema>;
type VacancyPage = z.infer<typeof vacancyPageSchema>;

export type { Vacancy, VacancyPage };
export { vacancyPageSchema, vacancySchema };
