import { Button, EmptyState } from '@xunserver/xui'

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.4 15.4 4.1 4.1" strokeLinecap="round" />
    </svg>
  )
}

export default function EmptyStateSearch() {
  return (
    <div data-testid="example-empty-state-search">
      <EmptyState.Root>
        <SearchIcon />
        <EmptyState.Title>No matching results</EmptyState.Title>
        <EmptyState.Description>Try another keyword or clear the filter.</EmptyState.Description>
        <EmptyState.Actions>
          <Button size="sm">Clear filters</Button>
        </EmptyState.Actions>
      </EmptyState.Root>
    </div>
  )
}
