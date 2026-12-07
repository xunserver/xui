import { Skeleton } from '@xui/react'

export default function SkeletonBasic() {
  return (
    <div data-testid="example-skeleton-basic">
      <Skeleton shape="text" />
      <Skeleton shape="rect" />
      <Skeleton shape="circle" />
    </div>
  )
}
