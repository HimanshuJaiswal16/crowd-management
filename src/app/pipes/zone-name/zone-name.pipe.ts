import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'zoneName'
})
export class ZoneNamePipe implements PipeTransform {

  transform(value: string, ...args: unknown[]): string {

   if (!value) return '';

    return value.replace(/\s+(LOW|MEDIUM|HIGH)\s+Zone$/i, '').trim();
  }

}
