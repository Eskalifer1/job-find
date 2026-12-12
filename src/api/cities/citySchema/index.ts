import { z } from 'zod';

/** One city of `GET /cities`. */
const citySchema = z.object({
  id: z.number().int(),
  name: z.string(),
});

/** The `GET /cities` answer. */
const cityListSchema = z.array(citySchema);

/** A city as the API answers it. */
type City = z.infer<typeof citySchema>;

export type { City };
export { cityListSchema, citySchema };
