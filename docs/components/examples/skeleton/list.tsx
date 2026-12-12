import { Skeleton } from '@xunserver/xui'

export default function SkeletonList() {
  return (
    <div
      data-testid="example-skeleton-list"
      aria-busy="true"
      aria-label="Loading records"
      style={{ display: 'grid', gap: 10, maxWidth: 420 }}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          style={{
            display: 'grid',
            gridTemplateColumns: '2.5rem minmax(0, 1fr) 3rem',
            alignItems: 'center',
            gap: 8,
            minHeight: 40,
          }}
        >
          <Skeleton shape="circle" />
          <div style={{ display: 'grid', gap: 4 }}>
            <Skeleton shape="text" style={{ width: `${58 + (index % 3) * 8}%` }} />
            <Skeleton shape="text" style={{ width: `${32 + (index % 2) * 6}%` }} />
          </div>
          <Skeleton shape="text" style={{ width: '100%' }} />
        </div>
      ))}
    </div>
  )
}
