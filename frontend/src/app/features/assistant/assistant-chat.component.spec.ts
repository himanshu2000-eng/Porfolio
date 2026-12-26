import { describe, expect, it } from 'vitest';
import { markdown } from './assistant-chat.component';

describe('assistant Markdown', () => {
  it('escapes HTML and permits only local links', () => {
    expect(markdown('<img src=x onerror=alert(1)>')).not.toContain('<img');
    expect(markdown('[external](javascript:alert(1))')).not.toContain('<a');
    expect(markdown('[Skills](/#skills)')).toContain('<a href="/#skills">');
  });
  it('renders fenced code without allowing HTML execution', () => {
    const rendered = markdown('```ts\n<img src=x>\n```');
    expect(rendered).toContain('<pre><code>');
    expect(rendered).toContain('&lt;img src=x&gt;');
    expect(rendered).not.toContain('<img');
  });
});
