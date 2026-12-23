export function formatTime(minutes: number): string {
  const total = ((minutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(total / 60);
  const m = total % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const hStr = h12 < 10 ? `0${h12}` : `${h12}`;
  const mStr = m < 10 ? `0${m}` : `${m}`;
  return `${hStr}:${mStr} ${period}`;
}

export function getScheduleDurationInfo(startMinutes: number, endMinutes: number): {
  durationMinutes: number;
  crossesMidnight: boolean;
  label: string;
} {
  let diff = endMinutes - startMinutes;
  const crossesMidnight = diff <= 0;
  if (crossesMidnight) {
    diff += 1440;
  }
  const hours = diff / 60;
  const hoursLabel = diff % 60 === 0 ? `${hours.toFixed(0)}h` : `${hours.toFixed(1)}h`;
  return {
    durationMinutes: diff,
    crossesMidnight,
    label: `${hoursLabel} • ${crossesMidnight ? 'Crosses midnight' : 'Same day'}`,
  };
}

export function isMinutesWithinSchedule(
  currentMinutes: number,
  startMinutes: number,
  endMinutes: number
): boolean {
  const cur = ((currentMinutes % 1440) + 1440) % 1440;
  const start = ((startMinutes % 1440) + 1440) % 1440;
  const end = ((endMinutes % 1440) + 1440) % 1440;

  if (start === end) {
    return true; // 24-hour coverage
  }
  if (start < end) {
    return cur >= start && cur < end;
  }
  // Crosses midnight (e.g., 12:00 AM -> 06:00 AM or 11:00 PM -> 06:00 AM)
  return cur >= start || cur < end;
}

export function getCurrentMinutesOfDay(now: Date = new Date()): number {
  return now.getHours() * 60 + now.getMinutes();
}

export function formatTimeUntilWindow(
  currentMinutes: number,
  startMinutes: number
): string {
  let diff = startMinutes - currentMinutes;
  if (diff <= 0) diff += 1440;
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  if (h === 0) return `Starts in ${m}m`;
  if (m === 0) return `Starts in ${h}h`;
  return `Starts in ${h}h ${m}m`;
}
