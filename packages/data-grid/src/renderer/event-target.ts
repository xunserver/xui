const interactiveSelector = 'a,button,input,select,textarea,[data-no-row-select]'

export function isInteractiveTarget(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(interactiveSelector) !== null
}

export function isGridCellTarget(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest('[role="gridcell"]') !== null
}
