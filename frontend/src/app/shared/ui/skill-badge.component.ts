import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-skill-badge',
  template: '<span class="skill-badge">{{ label() }}</span>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkillBadgeComponent {
  readonly label = input.required<string>();
}
