import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react"
import { createPortal } from "react-dom"



export type ModalProps = {
    children: React.ReactNode,
}


export type ModalHandler = {
    open: () => void,
    close: () => void,
    isOpen: () => boolean
}


const Modal = forwardRef<ModalHandler, ModalProps>(({ children }: ModalProps, ref) => {
    const modal = useRef<HTMLDialogElement>(null);
    const [modalRootElement, setModalRootElement] = useState<HTMLElement | null>(null)


    useEffect(() => {
        setModalRootElement(document.getElementById("modal-root"))
    }, [])

    useEffect(() => {
        const closeOnEscapePressed = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                closeModal();
            }
        };
        window.addEventListener("keydown", closeOnEscapePressed);
        return () =>
            window.removeEventListener("keydown", closeOnEscapePressed);
    }, []);


    useImperativeHandle(ref, () => {
        return {
            open: () => {
                showModal();
            },
            close: () => {
                closeModal()
            },
            isOpen: () => {
                return isOpenModal()
            }

        }
    })

    function showModal() {
        modal.current?.showModal();
    }
    function closeModal() {
        modal.current?.close();
    }
    function isOpenModal() {
        return modal.current?.open ?? false;
    }


    return <>{modalRootElement ? createPortal(
        <dialog ref={modal} className="modal mx-auto py-6 px-3 m-3 rounded-2xl max-h-[90vh] overflow-hidden">
            <button className="close-button h-6 w-6  absolute -top-1 text-3xl right-2 "
                aria-label="Close modal window"
                onClick={closeModal}>&times;</button>
            <div className="modal-content max-h-[calc(90vh-3rem)] overflow-y-auto px-3">
                {children}
            </div>

        </dialog>, modalRootElement) : null}</>

})

export default Modal