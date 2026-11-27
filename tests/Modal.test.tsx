import { fireEvent, screen } from "@testing-library/react"
import Modal, { ModalHandler } from "../src/shared/modal/Modal"
import { renderWithProviders } from "./test-utils"
import { useRef } from "react"
import userEvent from "@testing-library/user-event"

describe("Modal", () => {

    const user = userEvent.setup();

    let showModalMock: ReturnType<typeof vi.fn>;
    let closeMock: ReturnType<typeof vi.fn>;

    beforeEach(() => {
        showModalMock = vi.fn();
        closeMock = vi.fn();

        HTMLDialogElement.prototype.showModal = showModalMock as any;
        HTMLDialogElement.prototype.close = closeMock as any;
    });

    it("render children", () => {
        renderWithProviders(<TestModal />);

        expect(screen.getByText("Modal content"))
            .toBeInTheDocument();
    });

    it("open() calls showModal", async () => {
        renderWithProviders(<TestModal />);
        await user.click(
            screen.getByRole("button", { name: /open/i })
        );

        expect(showModalMock).toHaveBeenCalled();
    })

    it("close() calls close", async () => {
        renderWithProviders(<TestModal />);
        await user.click(
            screen.getByRole("button", { name: /close/i })
        );

        expect(closeMock).toHaveBeenCalled();
    })


    it("Escape closes modal", () => {
        renderWithProviders(<TestModal />);
        fireEvent.keyDown(window, {
            key: "Escape"
        });

        expect(closeMock).toHaveBeenCalled();
    })

    it("X closes modal", async () => {
        renderWithProviders(<TestModal />);
        screen.logTestingPlaygroundURL();
        await user.click(
            screen.getByLabelText(/close modal window/i)
        );
        expect(closeMock).toHaveBeenCalled();
    })

})


function TestModal() {
    const modalRef = useRef<ModalHandler>(null);

    return (
        <>
            <button onClick={() => modalRef.current?.open()}>
                Open
            </button>

            <button onClick={() => modalRef.current?.close()}>
                Close
            </button>

            <Modal ref={modalRef}>
                <div>Modal content</div>
            </Modal>
        </>
    );
}