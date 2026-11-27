import { screen } from "@testing-library/react";
import RegisterPage from "../src/features/user/Register";
import { renderWithProviders } from "./test-utils";
import userEvent from "@testing-library/user-event";
import { UserApi } from "../src/services/api/UserApi";
import {
    CONFIRM_PASSWORD_MISMATCH,
    FIRST_NAME_INPUT,
    INVALID_EMAIL,
    LAST_NAME_INPUT,
    PASSWORD_MISMATCH,
    VALID_CONFIRM_PASSWORD,
    VALID_EMAIL,
    VALID_FIRST_NAME,
    VALID_LAST_NAME,
    VALID_PASSWORD,
} from "./DataForTest";

describe("Registration form", () => {

    const user = userEvent.setup();


    vi.mock("../src/services/api/UserApi");

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("should render all form fields", () => {
        renderWithProviders(<RegisterPage />);
        expect(screen.getAllByRole("textbox")).toHaveLength(5);
        expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
        expect(screen.queryAllByRole("option")).toHaveLength(0);
    });

    describe("validation", () => {
        it("should show errors for empty required fields", async () => {
            renderWithProviders(<RegisterPage />);
            expect(screen.getByRole("textbox", { name: /Email/i })).toHaveValue("");
            await user.type(screen.getByRole("textbox", { name: /email/i }), INVALID_EMAIL);
            await user.clear(screen.getByRole("textbox", { name: /email/i }));
            expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
        });

        it("should show error for invalid email", async () => {
            renderWithProviders(<RegisterPage />);
            await user.type(screen.getByRole("textbox", { name: /email/i }), INVALID_EMAIL);
            await user.click(screen.getByRole("button", { name: /register/i }));
            expect(await screen.findByText(/Email is invalid/i)).toBeInTheDocument();
        });

        it("should show error when passwords do not match", async () => {
            renderWithProviders(<RegisterPage />);
            await user.type(screen.getByLabelText(/^password$/i), PASSWORD_MISMATCH);
            await user.type(screen.getByLabelText(/^confirm Password$/i), CONFIRM_PASSWORD_MISMATCH);
            await user.click(screen.getByRole("button", { name: /register/i }));
            expect(await screen.findByText(/Password and Confirm password have to be equal/i)).toBeInTheDocument();
        });

        it("should clear validation errors after entering valid data", async () => {
            renderWithProviders(<RegisterPage />);
            await user.type(screen.getByRole("textbox", { name: /email/i }), INVALID_EMAIL);
            await user.click(screen.getByRole("button", { name: /register/i }));
            expect(await screen.findByText(/Email is invalid/i)).toBeInTheDocument();
            await user.type(screen.getByRole("textbox", { name: /email/i }), VALID_EMAIL);
            await user.click(screen.getByRole("button", { name: /register/i }));
            expect(screen.queryByText(/Email is invalid/i)).not.toBeInTheDocument();
        });
    });

    describe("submit", () => {
        it("should submit form when all fields are valid", async () => {

            const mockedRegister = vi.mocked(UserApi.register);
            renderWithProviders(<RegisterPage />);
            await user.type(screen.getByRole("textbox", { name: /email/i }), VALID_EMAIL);
            await user.type(screen.getByLabelText(/^password$/i), VALID_PASSWORD);
            await user.type(screen.getByLabelText(/^confirm Password$/i), VALID_CONFIRM_PASSWORD);
            await user.type(screen.getByRole("textbox", { name: /first name/i }), FIRST_NAME_INPUT);
            await user.type(screen.getByRole("textbox", { name: /last name/i }), LAST_NAME_INPUT);
            await user.click(screen.getByRole("button", { name: /register/i }));
            expect(mockedRegister).toHaveBeenCalledTimes(1);
            expect(mockedRegister).toHaveBeenCalledWith({
                email: VALID_EMAIL,
                password: VALID_PASSWORD,
                confirmPassword: VALID_CONFIRM_PASSWORD,
                first_name: VALID_FIRST_NAME,
                last_name: VALID_LAST_NAME,
            });
        });

        it("should not submit form when form is invalid", async () => {

            const mockedRegister = vi.mocked(UserApi.register);
            renderWithProviders(<RegisterPage />);
            await user.type(screen.getByRole("textbox", { name: /email/i }), INVALID_EMAIL);
            await user.click(screen.getByRole("button", { name: /register/i }));
            expect(mockedRegister).toHaveBeenCalledTimes(0);
        });
    });

    describe("api response", () => {
        it("should show error message when registration fails", async () => {

            const mockedRegister = vi.mocked(UserApi.register);
            mockedRegister.mockRejectedValue(
                new Error("Registration failed")
            );
            renderWithProviders(<RegisterPage />);
            await user.type(screen.getByRole("textbox", { name: /email/i }), VALID_EMAIL);
            await user.type(screen.getByLabelText(/^password$/i), VALID_PASSWORD);
            await user.type(screen.getByLabelText(/^confirm Password$/i), VALID_CONFIRM_PASSWORD);
            await user.type(screen.getByRole("textbox", { name: /first name/i }), FIRST_NAME_INPUT);
            await user.type(screen.getByRole("textbox", { name: /last name/i }), LAST_NAME_INPUT);
            await user.click(screen.getByRole("button", { name: /register/i }));
            expect(
                await screen.findByText(/Opps! Something went wrong. Please try again./i)
            ).toBeInTheDocument();
        });

        it("should show success message when registration succeeds");
    });
});
