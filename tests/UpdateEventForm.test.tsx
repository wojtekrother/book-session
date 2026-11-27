import { screen } from "@testing-library/react";
import UpdateEventForm_RHF from "../src/features/event/forms/UpdateEventForm";
import { EventDTO } from "../src/features/event/schema/event.schema";
import { renderWithProviders } from "./test-utils";
import userEvent from "@testing-library/user-event";
import { EventApi } from "../src/services/api/EventApi";
import { toast } from "react-toastify";

describe("Update Event Form", () => {

    const user = userEvent.setup();




    // vi.mock("react-toastify", () => {
    //     const toast = Object.assign(
    //         vi.fn(),
    //         {
    //             success: vi.fn(),
    //             error: vi.fn(),
    //         }
    //     );

    //     return { toast };
    // });


    vi.mock("../src/services/api/EventApi");
    const openModalMock = vi.fn();
    const closeModalMock = vi.fn();

    const mockedUpdate = vi.mocked(EventApi.updateEvent);

    beforeEach(() => {
        vi.clearAllMocks();
    });
    const eventItem: EventDTO = {
        id: "event-id",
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
    }

    it("prefills form with event data", () => {
        renderWithProviders(<UpdateEventForm_RHF eventToEdit={eventItem} closeModal={closeModalMock} openModal={openModalMock} />);

        expect(screen.getByRole("textbox", { name: /title/i })).toHaveValue(eventItem.title);
        expect(screen.getByRole("textbox", { name: /description/i })).toHaveValue(eventItem.description);
        expect(screen.getByRole("textbox", { name: /summary/i })).toHaveValue(eventItem.summary);
        expect(screen.getByRole("combobox", { name: /category/i })).toHaveValue(eventItem.category);
        expect(screen.getByRole("spinbutton", { name: /duration in days/i })).toHaveValue(eventItem.duration);
        expect(screen.getByLabelText(/start date/i)).toHaveValue(eventItem.date);
        expect(screen.getByLabelText(/image/i)).toHaveValue("")
    });

    it("shows validation errors for invalid input", async () => {
        renderWithProviders(<UpdateEventForm_RHF eventToEdit={eventItem} closeModal={closeModalMock} openModal={openModalMock} />);

        await user.clear(screen.getByRole("textbox", { name: /title/i }));
        await user.click(screen.getByRole("textbox", { name: /description/i }));
        expect(await screen.findByText(/Title is required/i)).toBeInTheDocument();

    });

    it("does not submit invalid form", async () => {
        renderWithProviders(<UpdateEventForm_RHF eventToEdit={eventItem} closeModal={closeModalMock} openModal={openModalMock} />);
        await user.click(screen.getByRole("textbox", { name: /description/i }))
        await user.click(screen.getByRole("textbox", { name: /summary/i }))
        expect(screen.getByRole("button", { name: /update/i })).not.toBeDisabled();
        await user.clear(screen.getByRole("textbox", { name: /title/i }));
        await user.click(screen.getByRole("textbox", { name: /description/i }));
        expect(screen.getByRole("button", { name: /update/i })).toBeDisabled();
        expect(mockedUpdate).toHaveBeenCalledTimes(0);

    });

    it("submits valid form", async () => {
        renderWithProviders(<UpdateEventForm_RHF eventToEdit={eventItem} closeModal={closeModalMock} openModal={openModalMock} />);
        await user.click(screen.getByRole("button", { name: /update/i }));
        expect(mockedUpdate).toHaveBeenCalledTimes(1);
        expect(mockedUpdate).toHaveBeenCalledWith({
            id: eventItem.id,
            title: eventItem.title,
            summary: eventItem.summary,
            description: eventItem.description,
            duration: eventItem.duration,
            category: eventItem.category,
            date: eventItem.date,
            owner_user_id: eventItem.owner_user_id
        })
        expect(closeModalMock).toHaveBeenCalledTimes(1);
    });

    it("success show success message ", async () => {
        renderWithProviders(<UpdateEventForm_RHF eventToEdit={eventItem} closeModal={closeModalMock} openModal={openModalMock} />);
        await user.click(screen.getByRole("button", { name: /update/i }));
        expect(await screen.findByText(/Event sucesfully updated/i)).toBeInTheDocument();
        expect(closeModalMock).toHaveBeenCalledTimes(1);
    });


    describe("Error on submit", () => {

        beforeEach(() => {
            mockedUpdate.mockRejectedValue(
                new Error("Server error")
            );
        });

        it("shows error toast with reopen button", async () => {
            renderWithProviders(
                <UpdateEventForm_RHF
                    eventToEdit={eventItem}
                    closeModal={closeModalMock}
                    openModal={openModalMock}
                />
            );
            await user.click(screen.getByRole("button", { name: /update/i }));

            await screen.findByText(/failed to update event/i);
            expect(
                screen.getByRole("button", {
                    name: /open form again/i
                })
            ).toBeInTheDocument();
        });

        it("reopens form when reopen button is clicked", async () => {
            renderWithProviders(
                <UpdateEventForm_RHF
                    eventToEdit={eventItem}
                    closeModal={closeModalMock}
                    openModal={openModalMock}
                />
            );
            await user.click(screen.getByRole("button", { name: /update/i }));

            expect(closeModalMock).toHaveBeenCalledTimes(1);
            expect(openModalMock).toHaveBeenCalledTimes(0);
            await user.click(await screen.findByRole("button", {
                name: /open form again/i
            }));
            expect(openModalMock).toHaveBeenCalledTimes(1);
        });

        it("displays global error message in form", async () => {
            renderWithProviders(
                <UpdateEventForm_RHF
                    eventToEdit={eventItem}
                    closeModal={closeModalMock}
                    openModal={openModalMock}
                />
            );
            await user.click(screen.getByRole("button", { name: /update/i }));
            await user.click(await screen.findByRole("button", {
                name: /open form again/i
            }));
            expect(await screen.findByText(/Error during saving event/i)).toBeInTheDocument();
        });

    });



});