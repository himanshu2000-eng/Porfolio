import { Directive, input } from '@angular/core';

@Directive({
  selector: 'button[appButton], a[appButton]',
  host: {
    class: 'ui-button',
    '[class.ui-button--solid]': "variant() === 'solid'",
    '[class.ui-button--outline]': "variant() === 'outline'",
    '[class.ui-button--text]': "variant() === 'text'",
    '[class.ui-button--small]': "size() === 'small'",
  },
})
export class ButtonDirective {
  readonly variant = input<'solid' | 'outline' | 'text'>('solid');
  readonly size = input<'regular' | 'small'>('regular');
}
