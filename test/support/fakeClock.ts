import type { Clock, TimerHandle } from '../../src/clock'

interface PendingTimer {
  handle: TimerHandle
  dueAt: number
  callback: () => void
}

/** A Clock that only moves when the test calls `advance`. */
export class FakeClock implements Clock {
  private current: number
  private nextHandle = 1
  private timers: PendingTimer[] = []

  constructor(startAt = Date.UTC(2026, 0, 1)) {
    this.current = startAt
  }

  now(): number {
    return this.current
  }

  setTimeout(callback: () => void, ms: number): TimerHandle {
    const handle = this.nextHandle++
    this.timers.push({ handle, dueAt: this.current + Math.max(0, ms), callback })
    return handle
  }

  clearTimeout(handle: TimerHandle): void {
    this.timers = this.timers.filter((timer) => timer.handle !== handle)
  }

  /** Moves time forward, firing due timers in order (including ones they schedule). */
  advance(ms: number): void {
    const target = this.current + ms
    for (;;) {
      const due = this.timers
        .filter((timer) => timer.dueAt <= target)
        .sort((a, b) => a.dueAt - b.dueAt || a.handle - b.handle)[0]
      if (!due) break
      this.timers = this.timers.filter((timer) => timer !== due)
      this.current = due.dueAt
      due.callback()
    }
    this.current = target
  }
}
