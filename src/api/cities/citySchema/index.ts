import { z } from 'zod';

const citySchema = z.object({
  id: z.number().int(),
  name: z.string(),
});

const cityListSchema = z.array(citySchema);

type City = z.infer<typeof citySchema>;

export type { City };
export { cityListSchema, citySchema };
