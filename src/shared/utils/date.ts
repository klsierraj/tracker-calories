export function localDate(d: Date = new Date()): string {
  return d.toLocaleDateString('en-CA');
}

export function lastNDays(n: number): string[] {
  const days: string[] = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days.push(localDate(d));
  }
  return days;
}

export function dayRangeIso(date: string): { start: string; end: string } {
  const start = new Date(`${date}T00:00:00`);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start: start.toISOString(), end: end.toISOString() };
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function weekdayLetter(date: string): string {
  return WEEKDAYS[new Date(`${date}T00:00:00`).getDay()];
}

export function dayNumber(date: string): string {
  return String(new Date(`${date}T00:00:00`).getDate());
}
