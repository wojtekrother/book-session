import EventItem from "../src/features/event/list/EventItem"
import { screen } from '@testing-library/react'
import { useGetLoggedInUser } from "../src/services/api/UserApiQuery";
import { renderWithProviders } from "./test-utils";
import useLikeEvent from "../src/features/event/hooks/useLikeEvent";
import useUnlikeEvent from "../src/features/event/hooks/useUnlikeEvent";
import { EVENT_ITEM, LOGGED_IN_ADMIN } from "./DataForTest";



vi.mock("../src/services/api/UserApiQuery");
vi.mock("../src/services/api/EventApiQuery");

vi.mock("../src/features/event/hooks/useLikeEvent");
vi.mock("../src/features/event/hooks/useUnlikeEvent");


describe("Event Item validation", () => {
    const mockedUseGetLoggedInUser = vi.mocked(useGetLoggedInUser);
    const mockedUseLikeEvent = vi.mocked(useLikeEvent);
    const mockedUseUnlikeEvent = vi.mocked(useUnlikeEvent);

    beforeEach(() => {
        vi.resetAllMocks();
        mockedUseLikeEvent.mockReturnValue({
            userLikeEvent: {
                mutate: vi.fn(),
                isPending: false,
            },
            like: vi.fn(),
        } as any);

        mockedUseUnlikeEvent.mockReturnValue({
            userUnlikeEvent: {
                mutate: vi.fn(),
                isPending: false,
            },
            unlike: vi.fn(),
        } as any);
    });


    test("contains required fields and does not show optional fields", () => {
        mockedUseGetLoggedInUser.mockReturnValue({
            data: LOGGED_IN_ADMIN,
            isLoading: false,
            isError: false,
            error: null,
        } as any);
        renderWithProviders(<EventItem eventItem={EVENT_ITEM} />);

        expect(screen.getByText(EVENT_ITEM.title)).toBeInTheDocument();
        expect(screen.getByText(EVENT_ITEM.summary)).toBeInTheDocument();
        expect(screen.getByText(EVENT_ITEM.likes_count)).toBeInTheDocument();
        expect(screen.getByText(EVENT_ITEM.views_count)).toBeInTheDocument();

        expect(
            screen.queryByText(EVENT_ITEM.description)
        ).not.toBeInTheDocument();
        expect(
            screen.queryByText(EVENT_ITEM.category))
            .not.toBeInTheDocument();
        expect(
            screen.queryByText("2026-07-03"))
            .not.toBeInTheDocument();
        expect(
            screen.queryByText(EVENT_ITEM.duration))
            .not.toBeInTheDocument();
    })

    test("show buttons for logged in user (and unliked event)", () => {
        mockedUseGetLoggedInUser.mockReturnValue({
            data: { ...LOGGED_IN_ADMIN, eventsIds: [] },
            isLoading: false,
            isError: false,
            error: null,
        } as any);
        renderWithProviders(<EventItem eventItem={EVENT_ITEM} />);

        expect(
            screen.queryByRole("button", { name: /^Unlike$/i })
        ).not.toBeInTheDocument();

        expect(
            screen.getByRole("button", { name: /^Like$/i })
        ).toBeInTheDocument();
        expect(
            screen.getByRole("button", { name: /^Like$/i })
        ).toBeEnabled();

        expect(
            screen.getByRole("link", { name: /^Details$/i })
        ).toBeInTheDocument();
    })

    test("show buttons for logged in user (and liked event)", () => {
        mockedUseGetLoggedInUser.mockReturnValue({
            data: LOGGED_IN_ADMIN,
            isLoading: false,
            isError: false,
            error: null,
        } as any);
        renderWithProviders(<EventItem eventItem={EVENT_ITEM} />);
        expect(
            screen.queryByRole("button", { name: /^like$/i })
        ).not.toBeInTheDocument();

        expect(
            screen.getByRole("button", { name: /^unLike$/i })
        ).toBeInTheDocument();
        expect(
            screen.getByRole("button", { name: /^unLike$/i })
        ).toBeEnabled();

        expect(
            screen.getByRole("link", { name: /^Details$/i })
        ).toBeInTheDocument();
    })

    test("disable button for pending process", () => {
        mockedUseGetLoggedInUser.mockReturnValue({
            data: LOGGED_IN_ADMIN,
            isLoading: false,
            isError: false,
            error: null,
        } as any);

        mockedUseUnlikeEvent.mockReturnValue({
            userUnlikeEvent: {
                mutate: vi.fn(),
                isPending: true,
            },
            unlike: vi.fn(),
        } as any);
        renderWithProviders(<EventItem eventItem={EVENT_ITEM} />)
        expect(
            screen.getByRole("button", { name: /^unLike$/i })
        ).toBeInTheDocument();
        expect(
            screen.getByRole("button", { name: /^unLike$/i })
        ).not.toBeEnabled();

        expect(
            screen.queryByRole("button", { name: /^Like$/i })
        ).not.toBeInTheDocument();
    })

})
