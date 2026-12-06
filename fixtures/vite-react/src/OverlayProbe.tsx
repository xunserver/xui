import {
  FloatingOverlay,
  FloatingOverlayContent,
  FloatingOverlayPortal,
  FloatingOverlayTrigger,
  ModalOverlay,
  ModalOverlayBackdrop,
  ModalOverlayClose,
  ModalOverlayContent,
  ModalOverlayDescription,
  ModalOverlayPortal,
  ModalOverlayTitle,
  ModalOverlayTrigger,
} from '../../../packages/react/src/internal/overlay/index.js'

function NestedModal() {
  return (
    <ModalOverlay>
      <ModalOverlayTrigger data-testid="nested-trigger">Open nested</ModalOverlayTrigger>
      <ModalOverlayPortal>
        <ModalOverlayContent data-testid="nested-content">
          <ModalOverlayTitle>Nested overlay</ModalOverlayTitle>
          <ModalOverlayDescription>Nested layer probe</ModalOverlayDescription>
          <button data-testid="nested-button">Nested action</button>
        </ModalOverlayContent>
      </ModalOverlayPortal>
    </ModalOverlay>
  )
}

export function OverlayProbe() {
  return (
    <section aria-label="internal overlay probe">
      <ModalOverlay>
        <ModalOverlayTrigger data-testid="overlay-trigger">Open test overlay</ModalOverlayTrigger>
        <ModalOverlayPortal>
          <ModalOverlayBackdrop data-testid="overlay-backdrop" />
          <ModalOverlayContent data-testid="overlay-content">
            <ModalOverlayTitle>Test overlay</ModalOverlayTitle>
            <ModalOverlayDescription>Internal adapter probe</ModalOverlayDescription>
            <input data-testid="overlay-input" aria-label="Overlay input" />
            <button data-testid="overlay-second">Second action</button>
            <ModalOverlayClose data-testid="overlay-close">Close</ModalOverlayClose>
            <NestedModal />
          </ModalOverlayContent>
        </ModalOverlayPortal>
      </ModalOverlay>

      <FloatingOverlay>
        <FloatingOverlayTrigger data-testid="floating-trigger">Open floating</FloatingOverlayTrigger>
        <FloatingOverlayPortal>
          <FloatingOverlayContent data-testid="floating-content">
            Floating content
          </FloatingOverlayContent>
        </FloatingOverlayPortal>
      </FloatingOverlay>
    </section>
  )
}
