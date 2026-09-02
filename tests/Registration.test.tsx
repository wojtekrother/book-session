import { screen } from "@testing-library/react";
import RegisterPage from "../src/features/user/Register";
import { renderWithProviders } from "./test-utils";
import userEvent from "@testing-library/user-event";
import { UserApi } from "../src/services/api/UserApi";
import { toast } from "react-toastify";

describe("Registration form", () => {

    const user = userEvent.setup();
    vi.mock("react-toastify", () => ({
        toast: {
            error: vi.fn(),
            success: vi.fn(),
        },
    }));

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
            await user.type(screen.getByRole("textbox", { name: /email/i }), "invalid_email");
            await user.clear(screen.getByRole("textbox", { name: /email/i }));
            expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
        });

        it("should show error for invalid email", async () => {
            renderWithProviders(<RegisterPage />);
            await user.type(screen.getByRole("textbox", { name: /email/i }), "invalid_email");
            await user.click(screen.getByRole("button", { name: /register/i }));
            expect(await screen.findByText(/Email is invalid/i)).toBeInTheDocument();
        });

        it("should show error when passwords do not match", async () => {
            renderWithProviders(<RegisterPage />);
            await user.type(screen.getByLabelText(/^password$/i), "password");
            await user.type(screen.getByLabelText(/^confirm Password$/i), "password2");
            await user.click(screen.getByRole("button", { name: /register/i }));
            expect(await screen.findByText(/Password and Confirm password have to be equal/i)).toBeInTheDocument();
        });

        it("should clear validation errors after entering valid data", async () => {
            renderWithProviders(<RegisterPage />);
            await user.type(screen.getByRole("textbox", { name: /email/i }), "invalid_email");
            await user.click(screen.getByRole("button", { name: /register/i }));
            expect(await screen.findByText(/Email is invalid/i)).toBeInTheDocument();
            await user.type(screen.getByRole("textbox", { name: /email/i }), "valid_email@test.pl");
            await user.click(screen.getByRole("button", { name: /register/i }));
            expect(screen.queryByText(/Email is invalid/i)).not.toBeInTheDocument();
        });
    });

    describe("submit", () => {
        it("should submit form when all fields are valid", async () => {

            const mockedRegister = vi.mocked(UserApi.register);
            renderWithProviders(<RegisterPage />);
            await user.type(screen.getByRole("textbox", { name: /email/i }), "test@test.pl");
            await user.type(screen.getByLabelText(/^password$/i), "123456");
            await user.type(screen.getByLabelText(/^confirm Password$/i), "123456");
            await user.type(screen.getByRole("textbox", { name: /first name/i }), " Adam");
            await user.type(screen.getByRole("textbox", { name: /last name/i }), "Nowak ");
            await user.click(screen.getByRole("button", { name: /register/i }));
            expect(mockedRegister).toHaveBeenCalledTimes(1);
            expect(mockedRegister).toHaveBeenCalledWith({
                email: "test@test.pl",
                password: "123456",
                confirmPassword: "123456",
                first_name: "Adam",
                last_name: "Nowak",
            });
        });

        it("should not submit form when form is invalid", async () => {

            const mockedRegister = vi.mocked(UserApi.register);
            renderWithProviders(<RegisterPage />);
            await user.type(screen.getByRole("textbox", { name: /email/i }), "invalid_email");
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
            await user.type(screen.getByRole("textbox", { name: /email/i }), "test@test.pl");
            await user.type(screen.getByLabelText(/^password$/i), "123456");
            await user.type(screen.getByLabelText(/^confirm Password$/i), "123456");
            await user.type(screen.getByRole("textbox", { name: /first name/i }), " Adam");
            await user.type(screen.getByRole("textbox", { name: /last name/i }), "Nowak ");
            await user.click(screen.getByRole("button", { name: /register/i }));
            expect(toast.error).toHaveBeenCalled();
        });

        it("should show success message when registration succeeds");
    });
});