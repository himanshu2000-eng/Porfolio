import { Directive } from '@angular/core';

@Directive({
  selector: 'input[appField], textarea[appField]',
  host: { class: 'ui-field' },
})
export class FieldDirective {}
