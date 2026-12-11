import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import * as React from '@xunserver/xui'
import * as DataGrid from '@xunserver/xui/data-grid'

const html = renderToString(
  createElement(
    'div',
    { 'data-xui-theme': 'trading-dark' },
    createElement(React.Button, null, 'SSR button'),
    createElement(React.Accordion.Root, { type: 'single' }, createElement(React.Accordion.Item, { value: 'a' }, createElement(React.Accordion.Trigger, null, 'Trigger'))),
    createElement(DataGrid.DataGrid, {
      rows: [{ id: 'a' }],
      columns: [{ id: 'id', header: 'ID', accessor: (row) => row.id }],
      getRowId: (row) => row.id,
      height: 200,
    }),
  ),
)
if (!html.includes('SSR button') || html.includes('@radix-ui') || html.includes('ariakit')) {
  throw new Error(`unexpected SSR output: ${html.slice(0, 200)}`)
}
console.log(`ssr ok (${html.length} bytes)`)
