import { useState } from 'react'
import { Button, Toast, useToast } from '@xunserver/xui'

import { useLocale } from '@xunserver/xui'

// Shared docs examples keep Chinese copy as escapes so English artifacts
// never embed CJK while both locales render the same components.
const p2Copy = {
  zh: {
      trigger: '\u5728\u81ea\u5b9a\u4e49\u5bb9\u5668\u4e2d\u901a\u77e5',
      unbroken: '\u65e0\u7a7a\u683c\u957f\u6807\u8bc6\u7b26',
      unbrokenTitle: '\u65e0\u7a7a\u683c\u8bb0\u5f55\u6807\u8bc6',
      unbrokenBody: 'X'.repeat(100),
      title: '\u5df2\u4fdd\u5b58',
      description: '\u901a\u77e5\u4f4d\u4e8e\u81ea\u5b9a\u4e49\u5bb9\u5668\u5185\u3002',
      containerLabel: '\u81ea\u5b9a\u4e49\u901a\u77e5\u5bb9\u5668',
      providerLabel: '\u81ea\u5b9a\u4e49\u5bb9\u5668 \u2014 \u901a\u77e5',
    },
  en: {
      trigger: 'Notify in custom container',
      unbroken: 'Unbroken ID',
      unbrokenTitle: 'Unbroken record ID',
      unbrokenBody: 'X'.repeat(100),
      title: 'Saved',
      description: 'The notification is inside the custom container.',
      containerLabel: 'Custom notification container',
      providerLabel: 'Custom container \u2014 Notifications',
    },
} as const

function useP2Copy() {
  return useLocale().startsWith('zh') ? p2Copy.zh : p2Copy.en
}

function ContainerButtons() {
  const t = useP2Copy()
  const toast = useToast()
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Button
        size="sm"
        data-testid="toast-container-long"
        onClick={() =>
          toast.show({
            title: t.unbrokenTitle,
            description: t.unbrokenBody,
            tone: 'danger',
            duration: 20000,
          })
        }
      >
        {t.unbroken}
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() =>
          toast.show({ title: t.title, description: t.description, tone: 'success', duration: 5000 })
        }
      >
        {t.trigger}
      </Button>
    </div>
  )
}

export default function ToastContainer() {
  const t = useP2Copy()
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  return (
    <div data-testid="example-toast-container">
      <Toast.Provider max={2} duration={5000} label={t.providerLabel}>
        <ContainerButtons />
        <div
          ref={setContainer}
          data-testid="toast-custom-container"
          aria-label={t.containerLabel}
          style={{
            position: 'relative',
            minHeight: 80,
            marginBlockStart: 12,
            border: '1px dashed var(--x-border)',
            borderRadius: 'var(--x-radius-control)',
          }}
        >
          {container === null ? null : <Toast.Viewport container={container} />}
        </div>
      </Toast.Provider>
    </div>
  )
}
