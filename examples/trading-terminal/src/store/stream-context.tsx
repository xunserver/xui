'use client'

import { createContext } from 'react'

export const StreamContext = createContext<{ paused: boolean }>({ paused: false })
