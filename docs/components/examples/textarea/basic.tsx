import { Textarea } from '@xunserver/xui'

export default function TextareaBasic() {
  return (
    <div data-testid="example-textarea-basic">
      <Textarea aria-label="Desk note" rows={3} defaultValue="Watch the open." />
    </div>
  )
}
