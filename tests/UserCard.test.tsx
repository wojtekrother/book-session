import { fireEvent, screen } from "@testing-library/react";
import UserCard from "../src/features/dashboard/UserCard";
import { UserDTO } from "../src/features/user/schema/user.schema";
import { UserApi } from "../src/services/api/UserApi";
import { useGetLoggedInUser } from "../src/services/api/UserApiQuery";
import { renderWithProviders } from "./test-utils";

vi.mock("../src/services/api/UserApiQuery");
vi.mock("../src/services/api/UserApi");

describe("User card validation", () => {

    beforeEach(() => {
        vi.clearAllMocks();
    });

    const mockedUseGetLoggedInUser = vi.mocked(useGetLoggedInUser);
    const mockedGetAvatar = vi.mocked(UserApi.getAvatar)

    function mockUserAdmin() {
        mockedUseGetLoggedInUser.mockReturnValue({
            data: {
                id: "11dd66f3-46be-452e-9a5e-0ad8c2a79381",
                role: "admin",
                eventsIds: ["11dd66f3-46be-452e-9a5e-0ad8c2a79382"],
                email: "test@test.pl",
                firstName: "Adam",
                lastName: "Nowak",
                created_at: "",
                updated_at: "",
                deleted_at: null
            } as UserDTO,
            isLoading: false,
            isError: false,
            error: null,
        } as any);
    }
    function mockUserUser() {
        mockedUseGetLoggedInUser.mockReturnValue({
            data: {
                id: "11dd66f3-46be-452e-9a5e-0ad8c2a79381",
                role: "user",
                eventsIds: ["11dd66f3-46be-452e-9a5e-0ad8c2a79382"],
                email: "test@test.pl",
                firstName: "Adam",
                lastName: "Nowak",
                created_at: "",
                updated_at: "",
                deleted_at: null
            } as UserDTO,
            isLoading: false,
            isError: false,
            error: null,
        } as any);
    }
    function mockUserNotLoggedIn() {
        mockedUseGetLoggedInUser.mockReturnValue({
            data: null,
            isLoading: false,
            isError: false,
            error: null,
        } as any);
    }
    function mockValidAvatar() {
        mockedGetAvatar.mockReturnValue("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7Z0S8AAAAASUVORK5CYII=");
    }
    function mockInvalidAvatar() {
        mockedGetAvatar.mockReturnValue("image-not-found.jpg");
    }

    //-----------------------------------------
    //DISPLAY NAME TEST
    //-----------------------------------------

    it("display user name", () => {
        mockUserAdmin();
        mockValidAvatar();
        renderWithProviders(<UserCard />);
        expect(screen.getByText("Adam Nowak")).toBeInTheDocument();
    });

    it("display guest for not lloged in user", () => {
        mockUserNotLoggedIn();
        mockValidAvatar();
        renderWithProviders(<UserCard />);
        expect(screen.getByText("Guest")).toBeInTheDocument();
    });

    //-----------------------------------------
    //ROLE INFO TEST
    //-----------------------------------------
    it("should display admin role", () => {
        mockUserAdmin();
        mockValidAvatar();
        renderWithProviders(<UserCard />);
        expect(screen.getByText("(Admin)")).toBeInTheDocument();
        expect(screen.queryByText("(User)")).not.toBeInTheDocument();
        expect(screen.queryByText("(Please log in)")).not.toBeInTheDocument();
    });

    it("should display user role", () => {
        mockUserUser();
        mockValidAvatar();
        renderWithProviders(<UserCard />);
        expect(screen.queryByText("(Admin)")).not.toBeInTheDocument();
        expect(screen.getByText("(User)")).toBeInTheDocument();
        expect(screen.queryByText("(Please log in)")).not.toBeInTheDocument();
    });

    it("should display guest info", () => {
        mockUserNotLoggedIn();
        mockValidAvatar();
        renderWithProviders(<UserCard />);
        expect(screen.queryByText("(Admin)")).not.toBeInTheDocument();
        expect(screen.queryByText("(User)")).not.toBeInTheDocument();
        expect(screen.getByText("(Please log in)")).toBeInTheDocument();
    });
    //---------------------------------------------
    //AVATAR TESTS
    //---------------------------------------------
    it("should display avatar when avatar exists", () => {
        mockUserAdmin();
        mockValidAvatar();
        renderWithProviders(<UserCard />);
        expect(
            screen.getByRole("img", { name: /avatar/i })
        ).toBeInTheDocument();
        expect(screen.queryByText("AN")).not.toBeInTheDocument();
        expect(screen.queryByTestId("avatar-guest")).not.toBeInTheDocument();
    });

    it("should display initials when avatar loading fails", () => {
        mockUserAdmin();
        mockInvalidAvatar();
        renderWithProviders(<UserCard />);

        //execute on error on img element to hide img and show replacement
        const image = screen.getByRole("img", { name: /avatar/i });
        fireEvent.error(image);

        expect(
            screen.queryByRole("img", { name: /avatar/i })
        ).not.toBeInTheDocument();
        expect(screen.getByText("AN")).toBeInTheDocument();
        expect(screen.queryByTestId("avatar-guest")).not.toBeInTheDocument()
    });

    it("should display user icon for guest", () => {
        mockUserNotLoggedIn();
        mockValidAvatar();
        renderWithProviders(<UserCard />);

        expect(
            screen.queryByRole("img", { name: /avatar/i })
        ).not.toBeInTheDocument();
        expect(screen.queryByText("AN")).not.toBeInTheDocument();
        expect(screen.getByTestId("avatar-guest")).toBeInTheDocument();

    });
})