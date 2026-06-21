import type { FieldErrors, FieldValues, Resolver } from 'react-hook-form';
import type { z } from 'zod';

/**
 * Minimal react-hook-form resolver backed by a Zod schema.
 *
 * We roll our own (instead of `@hookform/resolvers`) to avoid the Zod v3/v4
 * resolver-version mismatch — this app is on Zod v4 while the server is on v3.
 * It maps the first Zod issue per field to RHF's `{ type, message }` shape.
 * Flat forms only (our payloads are flat); nested paths join with ".".
 */
export function zodResolver<T extends FieldValues>(schema: z.ZodType<T>): Resolver<T> {
  return async (values) => {
    const result = schema.safeParse(values);
    if (!result.success) {
      const errors: Record<string, { type: string; message: string }> = {};
      for (const issue of result.error.issues) {
        const key = issue.path.length ? issue.path.map(String).join('.') : 'root';
        if (!errors[key]) errors[key] = { type: String(issue.code), message: issue.message };
      }
      return { values: {}, errors: errors as FieldErrors<T> };
    }
    return { values: result.data as T, errors: {} };
  };
}
