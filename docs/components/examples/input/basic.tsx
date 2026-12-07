import { Input } from '@xui/react'

export default function InputBasic() {
  return (
    <div data-testid="example-input-basic">
      <Input aria-label="Search instruments" placeholder="Search instruments" />
    </div>
  )
}
