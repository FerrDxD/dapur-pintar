import { z } from "zod";

/** Shared query contract for offset-paginated list endpoints. */
export const PaginationQuerySchema = z.object({
  /** `coerce` accepts the string that Hono query params always arrive as. */
  limit: z.coerce.number().int().positive().max(100).default(20),
  offset: z.coerce.number().int().nonnegative().default(0),
});

export type PaginationQuery = z.infer<typeof PaginationQuerySchema>;
export type Paginated<T> = {
  items: T[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
};

export function paginate<T>(
  items: T[],
  total: number,
  { limit, offset }: PaginationQuery,
): Paginated<T> {
  return {
    items,
    total,
    limit,
    offset,
    hasMore: offset + items.length < total,
  };
}