import { EventDTO, eventSchema } from "../src/features/event/schema/event.schema"

describe("Zod validation", () => {

    test("validates correct event", () => {
        const input: EventDTO = {
            id: "11dd66f3-46be-452e-9a5e-0ad8c2a79383",
            category: "entertainment",
            date: '2026-06-01',
            description: "descriotion",
            duration: 1,
            summary: "sum",
            title: "title",
            owner_user_id: null,
            likes_count: 0,
            views_count: 0,
            created_at: "test",
            updated_at: "test",
            deleted_at: "2026-07-01T10:00:00Z"
        };

        const result = eventSchema.parse(input);
        expect(result).toEqual(input);
    })

    test("rejects invalid field values", () => {
        const input: EventDTO = {
            id: "123",
            category: "entertainment",
            date: '2026-06-01',
            description: "d",//too short
            duration: 1,
            summary: "s",//too short
            title: "1234567890_1234567890_1234567890_1234567890_1234567890_1234567890_",//too long
            owner_user_id: null,
            likes_count: 0,
            views_count: 0,
            created_at: "test",
            updated_at: "test",
            deleted_at: null
        };

        const result = eventSchema.safeParse(input);
        expect(result.success).toBe(false);
    })

    test("rejects missing required fields", () => {
        const input = {
            id: "11dd66f3-46be-452e-9a5e-0ad8c2a79383",
            category: "entertainment",
            date: '2026-06-01',
            description: "description",
            duration: 1,
            title: "1234567890",
            created_at: "test",
            updated_at: "test",
            deleted_at: null
        };
        //missing summary and counters
        expect(() => {
            eventSchema.parse(input);
        }).toThrow();

    })

})