import { Button, Drawer } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      sides: { top: '\u9876\u90e8', right: '\u53f3\u4fa7', bottom: '\u5e95\u90e8', left: '\u5de6\u4fa7' },
      open: (side: string) => `\u6253\u5f00${side}\u62bd\u5c49`,
      title: (side: string) => `${side}\u62bd\u5c49`,
      description: '\u6bcf\u6761\u8fb9\u4fdd\u6301\u81ea\u5df1\u7684\u8fdb\u5165\u65b9\u5411\u3002',
      close: '\u5173\u95ed',
      body: (side: string) =>
        `\u9762\u677f\u8d34\u5408${side}\u8fb9\u7f18\uff0c\u6ca1\u6709\u591a\u4f59\u5916\u8fb9\u8ddd\u6216\u53cc\u5c42\u8fb9\u6846\u3002\u6b63\u6587\u6eda\u52a8\u65f6\u6807\u9898\u4e0e\u5e95\u90e8\u64cd\u4f5c\u4fdd\u6301\u53ef\u8fbe\u3002`,
      parameter: (index: number) => `\u6267\u884c\u53c2\u6570 ${index}`,
      cancel: '\u53d6\u6d88',
      save: '\u4fdd\u5b58',
    },
  en: {
      sides: { top: 'top', right: 'right', bottom: 'bottom', left: 'left' },
      open: (side: string) => `Open ${side}`,
      title: (side: string) => `${side} drawer`,
      description: 'Each edge keeps its own entry direction.',
      close: 'Close',
      body: (side: string) =>
        `The panel is attached to the ${side} edge without an extra outer margin or a second border. Header and footer actions stay reachable while the body scrolls.`,
      parameter: (index: number) => `Execution parameter ${index}`,
      cancel: 'Cancel',
      save: 'Save',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

const sides = ['top', 'right', 'bottom', 'left'] as const

export default function DrawerSides() {
  const t = useP2Copy()
  return (
    <div
      data-testid="example-drawer-sides"
      style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
    >
      {sides.map((side) => (
        <Drawer.Root key={side}>
          <Drawer.Trigger>{t.open(t.sides[side])}</Drawer.Trigger>
          <Drawer.Content side={side}>
            <Drawer.Header>
              <Drawer.Title>{t.title(t.sides[side])}</Drawer.Title>
              <Drawer.Description>{t.description}</Drawer.Description>
              <Drawer.Close aria-label={t.close}>×</Drawer.Close>
            </Drawer.Header>
            <Drawer.Body>
              <p style={{ margin: 0 }}>{t.body(t.sides[side])}</p>
              {Array.from({ length: 12 }, (_, index) => (
                <p key={index} style={{ margin: '8px 0 0' }}>
                  {t.parameter(index + 1)}
                </p>
              ))}
            </Drawer.Body>
            <Drawer.Footer>
              <Drawer.Close>{t.cancel}</Drawer.Close>
              <Button variant="primary">{t.save}</Button>
            </Drawer.Footer>
          </Drawer.Content>
        </Drawer.Root>
      ))}
    </div>
  )
}
