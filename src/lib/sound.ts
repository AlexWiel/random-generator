import { getSettings } from './settings'

let context: AudioContext | undefined
let lastTick = 0

/** Browsers only allow audio after a user gesture, so call this from the click handler. */
export function unlockSound() {
  if (!getSettings().sound) return
  try {
    context ??= new AudioContext()
    void context.resume()
  } catch {
    // No audio device or API: the app works silently.
  }
}

function tone(frequency: number, start: number, duration: number, volume: number, type: OscillatorType) {
  if (!context || !getSettings().sound) return
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  const time = context.currentTime + start
  oscillator.type = type
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(volume, time)
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start(time)
  oscillator.stop(time + duration)
}

export function playTick() {
  const now = performance.now()
  if (now - lastTick < 35) return
  lastTick = now
  tone(1100, 0, 0.04, 0.12, 'triangle')
}

export function playLever() {
  tone(180, 0, 0.12, 0.2, 'sawtooth')
  tone(120, 0.1, 0.16, 0.2, 'sawtooth')
}

export function playReelStop() {
  tone(150, 0, 0.14, 0.4, 'triangle')
  tone(900, 0, 0.03, 0.12, 'square')
}

export function playFanfare() {
  ;[523.25, 659.25, 783.99, 1046.5].forEach((note, i) => tone(note, i * 0.11, i === 3 ? 0.7 : 0.22, 0.16, 'triangle'))
}
