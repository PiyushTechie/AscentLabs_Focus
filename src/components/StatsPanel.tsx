import { CheckCircle2, Clock, Flame } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import type { DailyStats } from '@/types/pomodoro'
import { formatFocusDuration } from '@/utils/time'

interface StatsPanelProps {
  dailyStats: DailyStats
  streakCount: number
}

export function StatsPanel({ dailyStats, streakCount }: StatsPanelProps) {
  return (
    <div className="grid grid-cols-3 gap-3">
      <Card>
        <CardContent className="flex flex-col gap-1 p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-white/70">
            <CheckCircle2 className="h-3.5 w-3.5 text-amber-300" />
            <span>Sessions</span>
          </div>
          <div
            data-testid="today-sessions-count"
            className="font-mono text-2xl font-bold tracking-tight text-white tabular-nums"
          >
            {dailyStats.completedSessions}
          </div>
          <span className="text-[11px] text-white/50">Completed today</span>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col gap-1 p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-white/70">
            <Clock className="h-3.5 w-3.5 text-emerald-300" />
            <span>Focus Time</span>
          </div>
          <div
            data-testid="today-focus-time"
            className="font-mono text-2xl font-bold tracking-tight text-white tabular-nums"
          >
            {formatFocusDuration(dailyStats.totalFocusSeconds)}
          </div>
          <span className="text-[11px] text-white/50">Total today</span>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col gap-1 p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-white/70">
            <Flame className="h-3.5 w-3.5 text-orange-300" />
            <span>Streak</span>
          </div>
          <div
            data-testid="daily-streak-count"
            className="font-mono text-2xl font-bold tracking-tight text-white tabular-nums"
          >
            {streakCount}
            <span className="ml-0.5 text-sm font-medium text-white/60">d</span>
          </div>
          <span className="text-[11px] text-white/50">
            {streakCount === 1 ? 'Active day' : 'Day streak'}
          </span>
        </CardContent>
      </Card>
    </div>
  )
}
