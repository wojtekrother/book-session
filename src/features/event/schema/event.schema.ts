import { z } from "zod";
import { auditSchema } from "../../shared/schema/roles.schema";
import { stringField } from "../../shared/schema/validationFields";


export const eventCategorySchema = z.enum(["science", "culture", "entertainment", "uncategorized"])


const eventSchemaBase = z.object({
    id: z.uuid().optional(),
    title: stringField("Title", 1, 50) ,
    summary: stringField("Summary", 1, 150) ,
    description: stringField("Description", 3, 1000) ,
    duration: z.number().min(1).max(365),
    category: eventCategorySchema,
    date: z.iso.date(),
    owner_user_id: z.uuid().nullable(),
    likes_count: z.number().min(0).default(0),
    views_count: z.number().min(0).default(0)
});

export const eventSchema = eventSchemaBase.extend(auditSchema.shape);
export const createEventSchema = eventSchemaBase.omit({ id: true, likes_count: true, views_count: true })
    .extend({ image: z.file().nullable() });
export const updateEventSchema = eventSchemaBase.omit({ id: true, likes_count: true, views_count: true })
    .extend({ id: z.string() }).extend({ image: z.file().nullable().optional() });;

export type EventCategory = z.infer<typeof eventCategorySchema>;

export type EventDTO = z.infer<typeof eventSchema>;
export type EventUpdateDTO = z.infer<typeof updateEventSchema>;
export type EventCreateDTO = z.infer<typeof createEventSchema>;
