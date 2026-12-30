import type { ComponentType } from 'react'
import type { MachineProps } from './components/machine'
import { Wheel } from './components/Wheel'
import type { ModeId } from './lib/settings'

export interface Mode {
  id: ModeId
  path: string
  Machine: ComponentType<MachineProps>
}

/** The ways to draw a result, in navigation order. Names are in the dictionaries under `nav`. */
export const modes: Mode[] = [{ id: 'wheel', path: '/', Machine: Wheel }]
