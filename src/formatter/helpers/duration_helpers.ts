import type { Duration } from '@cucumber/messages'

const NANOS_IN_SECOND = 1_000_000_000
const MAX_SAFE_SECONDS = Number.MAX_SAFE_INTEGER / NANOS_IN_SECOND

export function durationToNanoseconds(duration: Duration): number {
  if (duration.seconds > MAX_SAFE_SECONDS) {
    process.emitWarning(
      `Duration seconds value ${duration.seconds} exceeds safe integer range; ` +
        `clamping to ${Math.trunc(MAX_SAFE_SECONDS)}s`,
      'DurationOverflowWarning'
    )
    return Math.floor(Number.MAX_SAFE_INTEGER + duration.nanos)
  }
  return Math.floor(duration.seconds * NANOS_IN_SECOND + duration.nanos)
}
