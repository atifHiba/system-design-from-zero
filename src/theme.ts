/** One color per phase, like the tiles of a zellige mosaic. */
export const PHASE_COLORS = ['#5b4bdb', '#f2a93b', '#c8553d', '#1f9d7a', '#d9667b', '#2b7a99'] as const

export const phaseColor = (phase: number) => PHASE_COLORS[phase % PHASE_COLORS.length]
