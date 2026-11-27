import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EventDetailsPage from "../src/features/event/details/EventDetails";
import type { EventDTO } from "../src/features/event/schema/event.schema";
import {
    useAddEventView,
    useGetEvent,
    useRemoveEvent,
} from "../src/services/api/EventApiQuery";
import {
    useGetLoggedInUser,
    useUserToggleLikeEvent,
} from "../src/services/api/UserApiQuery";
import { EVENT_ITEM, LOGGED_IN_ADMIN, LOGGED_IN_USER, NOT_LOGGED_IN_USER } from "./DataForTest";
import { renderWithProviders } from "./test-utils";

vi.mock("../src/services/api/UserApiQuery");
vi.mock("../src/services/api/UserApi");
vi.mock("../src/services/api/EventApiQuery");
vi.mock("../src/services/api/EventApi");

const mockedUseGetLoggedInUser = vi.mocked(useGetLoggedInUser);
const mockedUseGetEvent = vi.mocked(useGetEvent);
const mockedUseRemoveEvent = vi.mocked(useRemoveEvent);
const mockedUseAddEventView = vi.mocked(useAddEventView);
const mockedUseToggleLike = vi.mocked(useUserToggleLikeEvent);
const mockedRemoveEventMutation = vi.fn();
const originalShowModal = HTMLDialogElement.prototype.showModal;

describe("Event Details Page", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
        mockEvent();
        mockRemoveEvent();
        mockAddEventView();
        mockToggleLike();
        mockUserNotLoggedIn();
    });

    afterEach(() => {
        HTMLDialogElement.prototype.showModal = originalShowModal;
        vi.restoreAllMocks();
    });

    function mockEvent(event: EventDTO = EVENT_ITEM) {
        mockedUseGetEvent.mockReturnValue({
            data: event,
            isPending: false,
            isLoading: false,
            isError: false,
            error: null,
        } as ReturnType<typeof useGetEvent>);
    }

    function mockRemoveEvent() {
        mockedUseRemoveEvent.mockReturnValue({
            mutate: mockedRemoveEventMutation,
            isPending: false,
        } as unknown as ReturnType<typeof useRemoveEvent>);
    }

    function mockAddEventView() {
        mockedUseAddEventView.mockReturnValue({
            mutateAsync: vi.fn(),
        } as unknown as ReturnType<typeof useAddEventView>);
    }

    function mockToggleLike() {
        mockedUseToggleLike.mockReturnValue({
            mutate: vi.fn(),
            isPending: false,
        } as unknown as ReturnType<typeof useUserToggleLikeEvent>);
    }

    function mockUserAdmin() {
        mockedUseGetLoggedInUser.mockReturnValue({
            data: LOGGED_IN_ADMIN,
            isLoading: false,
            isError: false,
            error: null,
        } as ReturnType<typeof useGetLoggedInUser>);
    }

    function mockUserUser() {
        mockedUseGetLoggedInUser.mockReturnValue({
            data: LOGGED_IN_USER,
            isLoading: false,
            isError: false,
            error: null,
        } as ReturnType<typeof useGetLoggedInUser>);
    }

    function mockUserNotLoggedIn() {
        mockedUseGetLoggedInUser.mockReturnValue({
            data: NOT_LOGGED_IN_USER,
            isLoading: false,
            isError: false,
            error: null,
        } as ReturnType<typeof useGetLoggedInUser>);
    }

    describe("event details", () => {
        it("displays the event title, date, description, likes, and views", () => {
            renderWithProviders(<EventDetailsPage />);

            expect(screen.getByRole("heading", { name: EVENT_ITEM.title })).toBeVisible();
            expect(screen.getByRole("time")).toHaveAttribute("dateTime", new Date(EVENT_ITEM.date).toISOString());
            expect(screen.getByText(EVENT_ITEM.description)).toBeVisible();
            expect(screen.getByText(String(EVENT_ITEM.likes_count))).toBeVisible();
            expect(screen.getByText(String(EVENT_ITEM.views_count))).toBeVisible();
        });

        it("shows a loading indicator while the event is loading", () => {
            mockedUseGetEvent.mockReturnValue({
                data: undefined,
                isPending: true,
                isLoading: true,
                isError: false,
                error: null,
            } as ReturnType<typeof useGetEvent>);

            renderWithProviders(<EventDetailsPage />);

            expect(screen.getByRole("status", { name: "Loading" })).toBeVisible();
        });

        it("shows a not-found message when the event does not exist", () => {
            mockedUseGetEvent.mockReturnValue({
                data: undefined,
                isPending: false,
                isLoading: false,
                isError: false,
                error: null,
            } as unknown as ReturnType<typeof useGetEvent>);

            renderWithProviders(<EventDetailsPage />);

            expect(screen.getByRole("link", { name: "No event found! Go to events." })).toHaveAttribute("href", "/events");
        });
    });

    describe("available actions", () => {
        it("shows the navigation and like buttons", () => {
            renderWithProviders(<EventDetailsPage />);

            expect(screen.getByRole("link", { name: "Go back to events" })).toHaveAttribute("href", "/events");
            expect(screen.getByRole("button", { name: "Like" })).toBeVisible();
        });

        it("shows the edit and delete actions to an admin", () => {
            mockUserAdmin();
            renderWithProviders(<EventDetailsPage />);

            expect(screen.getByRole("button", { name: "Edit" })).toBeVisible();
            expect(screen.getByRole("button", { name: "Remove event" })).toBeVisible();
        });

        it("shows the edit and delete actions to the event owner", () => {
            mockEvent({ ...EVENT_ITEM, owner_user_id: LOGGED_IN_USER.id });
            mockUserUser();
            renderWithProviders(<EventDetailsPage />);

            expect(screen.getByRole("button", { name: "Edit" })).toBeVisible();
            expect(screen.getByRole("button", { name: "Remove event" })).toBeVisible();
        });

        it("hides edit and delete actions from other users", () => {
            mockEvent({ ...EVENT_ITEM, owner_user_id: "another-owner-id" });
            mockUserUser();
            renderWithProviders(<EventDetailsPage />);

            expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
            expect(screen.queryByRole("button", { name: "Remove event" })).not.toBeInTheDocument();
        });

        it("hides edit and delete actions from logged-out visitors", () => {
            renderWithProviders(<EventDetailsPage />);

            expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
            expect(screen.queryByRole("button", { name: "Remove event" })).not.toBeInTheDocument();
        });

        it("disables liking when the visitor is logged out", () => {
            renderWithProviders(<EventDetailsPage />);

            expect(screen.getByRole("button", { name: "Like" })).toBeDisabled();
        });

        it("hides the delete action for a deleted event", () => {
            mockEvent({ ...EVENT_ITEM, deleted_at: "2026-01-01T00:00:00.000Z" });
            mockUserAdmin();
            renderWithProviders(<EventDetailsPage />);

            expect(screen.getByRole("button", { name: "Edit" })).toBeVisible();
            expect(screen.queryByRole("button", { name: "Remove event" })).not.toBeInTheDocument();
        });
    });

    describe("interactions", () => {
        it("opens the edit modal when Edit is clicked", async () => {
            mockUserAdmin();
            HTMLDialogElement.prototype.showModal = function () {
                this.setAttribute("open", "");
            };
            const user = userEvent.setup();

            renderWithProviders(<EventDetailsPage />);
            await user.click(screen.getByRole("button", { name: "Edit" }));

            expect(screen.getByRole("dialog")).toHaveAttribute("open");
        });

        it("confirms and removes the event when Delete is clicked", async () => {
            mockUserAdmin();
            const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
            const user = userEvent.setup();

            renderWithProviders(<EventDetailsPage />);
            await user.click(screen.getByRole("button", { name: "Remove event" }));

            expect(confirmSpy).toHaveBeenCalledWith("Are you sure to remove this Event?");
            expect(mockedRemoveEventMutation).toHaveBeenCalledWith(
                EVENT_ITEM.id,
                expect.objectContaining({
                    onError: expect.any(Function),
                    onSuccess: expect.any(Function),
                }),
            );
        });

        it("does not remove the event when deletion is canceled", async () => {
            mockUserAdmin();
            vi.spyOn(window, "confirm").mockReturnValue(false);
            const user = userEvent.setup();

            renderWithProviders(<EventDetailsPage />);
            await user.click(screen.getByRole("button", { name: "Remove event" }));

            expect(mockedRemoveEventMutation).not.toHaveBeenCalled();
        });
    });
});
