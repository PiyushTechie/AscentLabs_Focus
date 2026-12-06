import type { AmbientSoundId } from '@/types/pomodoro'

export interface AmbientSoundOption {
  id: AmbientSoundId
  label: string
}

export const AMBIENT_SOUND_OPTIONS: AmbientSoundOption[] = [
  { id: 'forest', label: 'Forest' },
  { id: 'summer-night', label: 'Summer Night' },
  { id: 'beach', label: 'Beach' },
  { id: 'summer-rain', label: 'Summer Rain' },
  { id: 'stove-fire', label: 'Stove Fire' },
  { id: 'none', label: 'None' },
]

const AUDIO_FILE_MAP: Partial<Record<AmbientSoundId, string>> = {
  forest: '/sounds/forest.mp3',
  'summer-night': '/sounds/summer-night.mp3',
  beach: '/sounds/beach.mp3',
  'summer-rain': '/sounds/summer-rain.mp3',
  'stove-fire': '/sounds/stove-fire.mp3',
}

function createStereoPinkNoiseBuffer(
  ctx: AudioContext,
  seconds = 8
): AudioBuffer {
  const sampleRate = ctx.sampleRate
  const length = Math.floor(sampleRate * seconds)
  const buffer = ctx.createBuffer(2, length, sampleRate)
  const fadeSamples = Math.min(Math.floor(sampleRate * 0.05), Math.floor(length / 4))

  for (let ch = 0; ch < 2; ch++) {
    const output = buffer.getChannelData(ch)
    let b0 = 0
    let b1 = 0
    let b2 = 0
    let b3 = 0
    let b4 = 0
    let b5 = 0
    let b6 = 0
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.969 * b2 + white * 0.153852
      b3 = 0.8665 * b3 + white * 0.3104856
      b4 = 0.55 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.016898
      output[i] =
        (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08
      b6 = white * 0.115926
    }

    for (let i = 0; i < fadeSamples; i++) {
      const t = i / fadeSamples
      const endIdx = length - fadeSamples + i
      const blended = output[i] * t + output[endIdx] * (1 - t)
      output[i] = blended
      output[endIdx] = blended
    }
  }

  return buffer
}

export class AmbientSoundEngine {
  private audioEl: HTMLAudioElement | null = null
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private activeSound: AmbientSoundId = 'none'
  private cleanupFns: Array<() => void> = []

  public start(sound: AmbientSoundId, volume: number): void {
    if (sound === 'none') {
      this.stop()
      return
    }

    if (this.activeSound === sound && (this.audioEl || this.ctx)) {
      this.setVolume(volume)
      return
    }

    this.stop()

    const clampedVol = Math.min(1, Math.max(0, volume))
    const audioSrc = Object.hasOwn(AUDIO_FILE_MAP, sound)
      ? AUDIO_FILE_MAP[sound]
      : undefined

    if (audioSrc) {
      this.startAudioFile(sound, audioSrc, clampedVol)
    } else if (sound === 'summer-night') {
      this.startSummerNightSynth(clampedVol)
    }
  }

  public setVolume(volume: number): void {
    const clampedVol = Math.min(1, Math.max(0, volume))
    if (this.audioEl) {
      this.audioEl.volume = clampedVol
    }
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        clampedVol * 0.65,
        this.ctx.currentTime,
        0.06
      )
    }
  }

  public stop(): void {
    if (this.audioEl) {
      try {
        this.audioEl.pause()
        this.audioEl.currentTime = 0
        this.audioEl.src = ''
      } catch {
        // Ignore media teardown errors in test environments
      }
      this.audioEl = null
    }

    for (const fn of this.cleanupFns) {
      try {
        fn()
      } catch {
        // Ignore cleanup errors
      }
    }
    this.cleanupFns = []

    if (this.ctx) {
      const ctxToClose = this.ctx
      const gainToFade = this.masterGain
      this.ctx = null
      this.masterGain = null

      try {
        if (gainToFade) {
          gainToFade.gain.setTargetAtTime(0.0001, ctxToClose.currentTime, 0.06)
        }
        window.setTimeout(() => {
          void ctxToClose.close()
        }, 200)
      } catch {
        void ctxToClose.close()
      }
    }

    this.activeSound = 'none'
  }

  private startAudioFile(
    sound: AmbientSoundId,
    src: string,
    volume: number
  ): void {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return

    try {
      const audio = new Audio(src)
      audio.loop = true
      audio.volume = volume
      audio.preload = 'auto'

      this.audioEl = audio
      this.activeSound = sound

      audio.onerror = () => {
        if (sound === 'summer-night' && this.audioEl === audio) {
          this.audioEl = null
          this.startSummerNightSynth(volume)
        }
      }

      const playPromise = audio.play()
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Ignore autoplay restriction errors in headless/test environments
        })
      }
    } catch {
      this.stop()
    }
  }

  private startSummerNightSynth(volume: number): void {
    if (typeof window === 'undefined') return
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioCtx) return

    try {
      const ctx = new AudioCtx()
      if (ctx.state === 'suspended') {
        void ctx.resume()
      }

      const masterGain = ctx.createGain()
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime)
      masterGain.gain.linearRampToValueAtTime(
        volume * 0.65,
        ctx.currentTime + 0.45
      )
      masterGain.connect(ctx.destination)

      this.ctx = ctx
      this.masterGain = masterGain
      this.activeSound = 'summer-night'

      const noise = ctx.createBufferSource()
      noise.buffer = createStereoPinkNoiseBuffer(ctx, 8)
      noise.loop = true
      noise.start()
      this.cleanupFns.push(() => noise.stop())

      const hp = ctx.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = 220

      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 1400

      const airGain = ctx.createGain()
      airGain.gain.value = 0.12

      noise.connect(hp)
      hp.connect(lp)
      lp.connect(airGain)
      airGain.connect(masterGain)

      const cricketInterval = window.setInterval(() => {
        if (ctx.state !== 'running') return
        const now = ctx.currentTime
        const panner =
          typeof ctx.createStereoPanner === 'function'
            ? ctx.createStereoPanner()
            : ctx.createGain()
        if ('pan' in panner) {
          panner.pan.value = Math.random() * 1.5 - 0.75
        }
        panner.connect(masterGain)

        const pulses = 3 + Math.floor(Math.random() * 2)
        const carrierFreq = 4100 + Math.random() * 350

        for (let i = 0; i < pulses; i++) {
          const start = now + i * 0.068
          const osc = ctx.createOscillator()
          const g = ctx.createGain()

          osc.type = 'triangle'
          osc.frequency.setValueAtTime(carrierFreq, start)

          g.gain.setValueAtTime(0.0001, start)
          g.gain.exponentialRampToValueAtTime(0.045, start + 0.008)
          g.gain.exponentialRampToValueAtTime(0.0001, start + 0.045)

          osc.connect(g)
          g.connect(panner)
          osc.start(start)
          osc.stop(start + 0.05)
        }
      }, 1050)
      this.cleanupFns.push(() => window.clearInterval(cricketInterval))
    } catch {
      this.stop()
    }
  }
}
