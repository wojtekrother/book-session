import z from "zod";

export const eventViewSchema = z.object({
    id: z.uuid(),
    event_id: z.uuid(),
    profile_id: z.uuid().nullable(),
    created_at: z.iso.datetime({ offset: true })
})

export type EventViewSchemaDTO = z.infer<typeof eventViewSchema>;