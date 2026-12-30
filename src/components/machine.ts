import type { Ref } from 'react'
import type { Option } from '../lib/db'

export interface MachineHandle {
  /** Plays the animation that ends on `options[index]` and resolves when it has stopped. */
  spin: (options: Option[], index: number) => Promise<void>
}

/** What every way of drawing (wheel, slot machine, …) gets from the generator page. */
export interface MachineProps {
  options: Option[]
  /** For machines with their own control besides the generate button, such as a lever. */
  onPull: () => void
  disabled: boolean
  ref: Ref<MachineHandle>
}
