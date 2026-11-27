import { eventSchema } from "../src/features/event/schema/event.schema"
import type { EventDTO } from "../src/features/event/schema/event.schema"
import { EVENT_ITEM } from "./DataForTest"

describe("Zod validation", () => {

    test("validates correct event", () => {
        const input = EVENT_ITEM;

        const result = eventSchema.parse(input);
        expect(result).toEqual(input);
    })

    test("rejects invalid field values", () => {
        const input = {
            ...EVENT_ITEM,
            id: "123", //invalid format
            description: "d", // too short
            summary: "s", // too short
            title: "1234567890_1234567890_1234567890_1234567890_1234567890_1234567890_" // too long
        };

        const result = eventSchema.safeParse(input);
        expect(result.success).toBe(false);
    })

    test("rejects missing required fields", () => {
        const input: Partial<EventDTO> = { ...EVENT_ITEM };
        delete input.summary;
        delete input.likes_count;
        delete input.views_count;

        expect(() => {
            eventSchema.parse(input);
        }).toThrow();

    })

})
