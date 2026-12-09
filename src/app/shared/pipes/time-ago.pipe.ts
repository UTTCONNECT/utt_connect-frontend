import { Pipe, PipeTransform } from '@angular/core';

const RELATIVE_UNITS: ReadonlyArray<[Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 31_536_000],
  ['month', 2_592_000],
  ['week', 604_800],
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
  ['second', 1],
];

@Pipe({ name: 'timeAgo', standalone: true })
export class TimeAgoPipe implements PipeTransform {
  private readonly formatter = new Intl.RelativeTimeFormat('es', {
    numeric: 'auto',
  });

  transform(value: string | Date | null | undefined): string {
    if (!value) {
      return '';
    }

    const date = value instanceof Date ? value : new Date(value);
    const timestamp = date.getTime();

    if (Number.isNaN(timestamp)) {
      return '';
    }

    const differenceSeconds = Math.round((timestamp - Date.now()) / 1000);
    if (Math.abs(differenceSeconds) < 30) {
      return 'hace un momento';
    }

    for (const [unit, seconds] of RELATIVE_UNITS) {
      if (Math.abs(differenceSeconds) >= seconds || unit === 'second') {
        return this.formatter.format(Math.round(differenceSeconds / seconds), unit);
      }
    }

    return 'hace un momento';
  }
}
