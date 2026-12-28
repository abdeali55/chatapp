import { z } from "@chatapp/common";
import { after } from "node:test";

export const createMessageBodySchema = z.object({
    body: z.string().min(1).max(2000)
})

export const listMessageQuerySchema = z.object({
    limit: z
        .preprocess(
            (value) => (value === undefined ? undefined : Number),
            z.number().int().min(1).max(200)
        )
        .optional(),
        after: z.string().datetime().optional(),
})