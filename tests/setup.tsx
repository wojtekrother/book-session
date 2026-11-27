import '@testing-library/jest-dom/vitest'

vi.mock("react-loader-spinner", () => ({
    Oval: () => <div />,
}));

class IntersectionObserverMock {
    observe() { }
    unobserve() { }
    disconnect() { }
}

vi.stubGlobal("IntersectionObserver", IntersectionObserverMock);

beforeEach(() => {
  const modalRoot = document.createElement("div");
  modalRoot.id = "modal-root";
  document.body.appendChild(modalRoot);
});


afterEach(() => {
  document.getElementById("modal-root")?.remove();
});
