import { Input } from '@xunserver/xui'

export default function InputBasic() {
  return (
    <div data-testid="example-input-basic">
      <Input aria-label="Search instruments" placeholder="Search instruments" />
    </div>
  )
}
