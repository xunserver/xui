import { Skeleton } from '@xunserver/xui'

export default function SkeletonCard() {
  return (
    <div
      data-testid="example-skeleton-card"
      role="status"
      aria-busy="true"
      aria-label="Loading position"
      style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}
    >
      <Skeleton shape="circle" />
      <div style={{ display: 'grid', gap: 6, flex: '1 1 auto' }}>
        <Skeleton shape="text" style={{ width: '48%' }} />
        <Skeleton shape="text" style={{ width: '72%' }} />
        <Skeleton shape="rect" style={{ height: '3rem' }} />
      </div>
    </div>
  )
}
