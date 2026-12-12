import { VisuallyHidden } from '@xunserver/xui'

export default function VisuallyHiddenBasic() {
  return (
    <div data-testid="example-visually-hidden-basic">
      <button type="button" className="x-icon-button">
        <span aria-hidden="true">⚙</span>
        <VisuallyHidden>Open settings</VisuallyHidden>
      </button>
    </div>
  )
}
