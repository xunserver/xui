import {
  AlertDialog,
  Breadcrumb,
  Button,
  Card,
  Field,
  Input,
  LocaleProvider,
  Panel,
  Table,
  Tabs,
  VisuallyHidden,
} from '@xunserver/xui'
import { CardHeader } from '@xunserver/xui/card'
import { TableRow } from '@xunserver/xui/table'
import { TabsList } from '@xunserver/xui/tabs'
import { ComponentProbe } from './ComponentProbe'
import { PortalProbe } from './PortalProbe'

export default function Page() {
  return (
    <>
      <h1>XUI next-rsc fixture</h1>
      <VisuallyHidden>Server-rendered screen reader text</VisuallyHidden>
      <Button data-testid="server-button">Server button</Button>
      <LocaleProvider locale="de-DE">
        <span data-testid="locale-server-child">Server locale child</span>
        <Button data-testid="locale-server-button">Locale server button</Button>
      </LocaleProvider>
      <AlertDialog.Root>
        <AlertDialog.Trigger data-testid="server-alert-trigger">Server alert</AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>Server alert</AlertDialog.Title>
          </AlertDialog.Header>
        </AlertDialog.Content>
      </AlertDialog.Root>
      <div data-testid="server-card">
        <Card.Root>
          <CardHeader>Server card header</CardHeader>
          <Card.Content>Server card body</Card.Content>
        </Card.Root>
      </div>
      <Breadcrumb.Root aria-label="Server breadcrumb">
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#home">Home</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator />
          <Breadcrumb.Item>
            <Breadcrumb.Page>Server</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>
      <div data-testid="server-panel">
        <Panel.Root>
          <Panel.Header>Server panel</Panel.Header>
          <Panel.Body>Server panel body</Panel.Body>
        </Panel.Root>
      </div>
      <Table.Root data-testid="server-table">
        <Table.Header>
          <TableRow>
            <Table.Head scope="col">Symbol</Table.Head>
            <Table.Head scope="col">Qty</Table.Head>
          </TableRow>
        </Table.Header>
        <Table.Body>
          <TableRow>
            <Table.Cell>AAPL</Table.Cell>
            <Table.Cell>10</Table.Cell>
          </TableRow>
        </Table.Body>
      </Table.Root>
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
      <PortalProbe />
    </>
  )
}
