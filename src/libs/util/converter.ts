export function stringToBoolean(str: string | boolean) {
  return str === 'true';
}

export function toSnakeCase(input: string): string {
  return input.replace(/[A-Z]/g, (match) => `_${match.toLowerCase()}`);
}

export function secondsToTime(totalSeconds: number) {
  const date = new Date(0);
  date.setSeconds(totalSeconds);
  const timeString = date.toISOString().substring(11, 19);
  return timeString;
}
