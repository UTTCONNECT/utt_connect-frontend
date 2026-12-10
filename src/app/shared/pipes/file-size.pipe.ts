import { Pipe, PipeTransform } from '@angular/core';

const UNITS = ['B', 'KB', 'MB', 'GB'] as const;

@Pipe({ name: 'fileSize', standalone: true })
export class FileSizePipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined || value < 0) {
      return '';
    }

    if (value === 0) {
      return '0 B';
    }

    const exponent = Math.min(Math.floor(Math.log(value) / Math.log(1024)), UNITS.length - 1);
    const amount = value / 1024 ** exponent;

    return `${amount.toFixed(amount >= 10 || exponent === 0 ? 0 : 1)} ${UNITS[exponent]}`;
  }
}
