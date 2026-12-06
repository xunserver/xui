import { Button, VisuallyHidden } from '@xui/react'
import { ComponentProbe } from './ComponentProbe'

export default function Page() {
  return (
    <>
      <h1>XUI next-rsc fixture</h1>
      <VisuallyHidden>Server-rendered screen reader text</VisuallyHidden>
      <Button data-testid="server-button">Server button</Button>
      <ComponentProbe />
    </>
  )
}
