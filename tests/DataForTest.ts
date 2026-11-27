import type { UserDTO } from "../src/features/user/schema/user.schema";
import type { EventDTO } from "../src/features/event/schema/event.schema";

export const VALID_EMAIL = "valid_email@test.pl";
export const INVALID_EMAIL = "invalid_email";
export const VALID_PASSWORD = "123456";
export const VALID_CONFIRM_PASSWORD = VALID_PASSWORD;
export const PASSWORD_MISMATCH = "password";
export const CONFIRM_PASSWORD_MISMATCH = "password2";
export const VALID_FIRST_NAME = "Adam";
export const VALID_LAST_NAME = "Nowak";
export const FIRST_NAME_INPUT = ` ${VALID_FIRST_NAME}`;
export const LAST_NAME_INPUT = `${VALID_LAST_NAME} `;
export const EVENT_ID = "d24f81c6-89ae-4a10-9ad2-7a6e5f6c9b31";
export const USER_ID = "11dd66f3-46be-452e-9a5e-0ad8c2a79381";

export const EVENT_ITEM: EventDTO = {
    id: EVENT_ID,
    title: "title",
    description: "description",
    summary: "summary",
    category: "culture",
    date: "2026-07-03",
    duration: 3,
    owner_user_id: null,
    likes_count: 25,
    views_count: 1533,
    created_at: "2026-07-01T10:00:00Z",
    updated_at: "2026-07-02T10:00:00Z",
    deleted_at: null
};

export const TEST_EVENTS: EventDTO[] = [
    {
        id: "11dd66f3-46be-452e-9a5e-0ad8c2a79381",
        title: "Title 1",
        summary: "Summary 1",
        description: "description 1",
        duration: 1,
        date: "2026-08-05",
        category: "culture",
        owner_user_id: null,
        likes_count: 0,
        views_count: 0,
        created_at: "2026-07-01T10:00:00Z",
        updated_at: "2026-07-01T10:00:00Z",
        deleted_at: null
    },
    {
        id: "11dd66f3-46be-452e-9a5e-0ad8c2a79382",
        title: "Title 2",
        summary: "Summary 2",
        description: "description 2",
        duration: 2,
        date: "2026-08-07",
        category: "entertainment",
        owner_user_id: null,
        likes_count: 0,
        views_count: 0,
        created_at: "2026-07-01T10:00:00Z",
        updated_at: "2026-07-01T10:00:00Z",
        deleted_at: null
    },
    {
        id: "11dd66f3-46be-452e-9a5e-0ad8c2a79383",
        title: "Title 3",
        summary: "Summary 3",
        description: "description 3",
        duration: 3,
        date: "2026-08-09",
        category: "science",
        owner_user_id: null,
        likes_count: 0,
        views_count: 0,
        created_at: "2026-07-01T10:00:00Z",
        updated_at: "2026-07-01T10:00:00Z",
        deleted_at: null
    },
    {
        id: "11dd66f3-46be-452e-9a5e-0ad8c2a79384",
        title: "Title 4",
        summary: "Summary 4",
        description: "description 4",
        duration: 4,
        date: "2026-08-11",
        category: "culture",
        owner_user_id: null,
        likes_count: 0,
        views_count: 0,
        created_at: "2026-07-01T10:00:00Z",
        updated_at: "2026-07-01T10:00:00Z",
        deleted_at: null
    }
];

export const NOT_LOGGED_IN_USER: UserDTO | null = null;

export const LOGGED_IN_USER: UserDTO = {
    id: USER_ID,
    role: "user",
    eventsIds: [EVENT_ID],
    email: VALID_EMAIL,
    firstName: VALID_FIRST_NAME,
    lastName: VALID_LAST_NAME,
    created_at: "",
    updated_at: "",
    deleted_at: null
};

export const LOGGED_IN_ADMIN: UserDTO = {
    ...LOGGED_IN_USER,
    role: "admin"
};

export const INVALID_LOGGED_IN: UserDTO = {
    ...LOGGED_IN_USER,
    email: INVALID_EMAIL
};
