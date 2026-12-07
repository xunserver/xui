import { Progress } from '@xui/react'

export default function ProgressBasic() {
  return (
    <div data-testid="example-progress-basic">
      <Progress value={60} max={100} label="Upload progress" />
      <Progress label="Indeterminate progress" />
    </div>
  )
}
