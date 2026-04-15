import { z } from 'zod';

/**
 * Zod schema for query parameter validation
 * Transforms nodeId by replacing hyphens with colons
 */

export const querySchema = z.object({
  fileKey: z.string({
    required_error: "fileKey is required",
    invalid_type_error: "fileKey must be a string",
  }).min(1, "fileKey cannot be empty"),
  
  nodeId: z.string({
    required_error: "nodeId is required",
    invalid_type_error: "nodeId must be a string",
  }).min(1, "nodeId cannot be empty")
    .transform((val) => val.toString().replace(/-/g, ':')),
});

export type QueryParams = z.infer<typeof querySchema>;

/**
 * Common API error response structure
 */
export interface ErrorResponse {
  error: string;
  code?: number;
}
