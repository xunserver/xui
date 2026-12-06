import { AlertDialog, Button, Field, Input, Tabs, VisuallyHidden } from '@xui/react'
import { TabsList } from '@xui/react/tabs'
import { ComponentProbe } from './ComponentProbe'

export default function Page() {
  return (
    <>
      <h1>XUI next-rsc fixture</h1>
      <VisuallyHidden>Server-rendered screen reader text</VisuallyHidden>
      <Button data-testid="server-button">Server button</Button>
      <AlertDialog.Root>
        <AlertDialog.Trigger data-testid="server-alert-trigger">Server alert</AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>Server alert</AlertDialog.Title>
          </AlertDialog.Header>
        </AlertDialog.Content>
      </AlertDialog.Root>
      <div data-testid="server-tabs">
        <Tabs.Root defaultValue="overview">
          <TabsList>
            <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
            <Tabs.Trigger value="activity">Activity</Tabs.Trigger>
          </TabsList>
          <Tabs.Content value="overview">Server-rendered panel</Tabs.Content>
          <Tabs.Content value="activity">Server-rendered activity</Tabs.Content>
        </Tabs.Root>
      </div>
      <Field.Root invalid required hasDescription hasError data-testid="server-field">
        <Field.Label>Server field</Field.Label>
        <Input data-testid="server-field-input" name="server-field" />
        <Field.Description>Server-rendered description</Field.Description>
        <Field.Error>Server-rendered error</Field.Error>
      </Field.Root>
      <ComponentProbe />
    </>
  )
}
