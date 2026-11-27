const dateFormatter = new Intl.DateTimeFormat(
  'en-GB',
  {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Europe/London',
  },
)

const timeFormatter = new Intl.DateTimeFormat(
  'en-GB',
  {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'Europe/London',
  },
)

export function formatDate(value: string): string {
  return dateFormatter.format(new Date(value))
}

export function formatTime(value: string): string {
  return timeFormatter.format(new Date(value))
}

export function formatDateTime(
  value: string,
): string {
  return `${formatDate(value)}, ${formatTime(value)}`
}