import { describe, expect, it } from 'vitest';

import { splitIntoSections } from '../src/config/search.ts';
import { excerptAround, markWords } from '../src/search/excerpt.ts';

describe('splitIntoSections', () => {
  it('gives each heading its text, its anchor and the titles above it', () => {
    const html = [
      '<h1 id="mail" tabindex="-1">Mail</h1><p>All of it.</p>',
      '<h2 id="send" tabindex="-1">Send</h2><p>With <code>SMTP</code>.</p>',
      '<h3 id="tls" tabindex="-1">TLS</h3><p>Safe.</p>',
      '<h2 id="read" tabindex="-1">Read</h2><p>Later.</p>',
    ].join('\n');
    expect(splitIntoSections(html)).toEqual([
      { anchor: '', titles: ['Mail'], text: 'All of it.' },
      { anchor: 'send', titles: ['Mail', 'Send'], text: 'With SMTP.' },
      { anchor: 'tls', titles: ['Mail', 'Send', 'TLS'], text: 'Safe.' },
      { anchor: 'read', titles: ['Mail', 'Read'], text: 'Later.' },
    ]);
  });

  it('leaves the text under a deep heading in the section above', () => {
    const [section, ...others] = splitIntoSections('<h2 id="a">A</h2><p>One</p><h4 id="b">B</h4><p>Two</p>');
    expect(section?.text).toBe('One B Two');
    expect(others).toEqual([]);
  });

  it('keeps cells apart and reads entities as their characters', () => {
    const [section] = splitIntoSections('<h1 id="a">A &amp; B</h1><TableCell>x</TableCell><TableCell>&lt;id&gt; &#39;y&#39;</TableCell>');
    expect(section).toEqual({ anchor: '', titles: ['A & B'], text: "x <id> 'y'" });
  });
});

describe('markWords', () => {
  it('marks words and beginnings of words, in any case', () => {
    expect(markWords('Ports and a report', ['port'])).toEqual([
      { text: 'Port', found: true },
      { text: 's and a report', found: false },
    ]);
  });

  it('reads signs in a word as themselves', () => {
    expect(markWords('a c++ b', ['c++'])[1]).toEqual({ text: 'c++', found: true });
  });

  it('leaves a text alone without words', () => {
    expect(markWords('text', [])).toEqual([{ text: 'text', found: false }]);
  });
});

describe('excerptAround', () => {
  it('returns a short text whole', () => {
    expect(excerptAround('A short text.', ['text'])).toBe('A short text.');
  });

  it('cuts a long text at whole words around the first one found', () => {
    const excerpt = excerptAround(`${'before '.repeat(40)}needle ${'after '.repeat(60)}`.trim(), ['needle']);
    expect(excerpt).toMatch(/^… (before )+needle (after )+…$/);
    expect(excerpt.length).toBeLessThan(200);
  });

  it('starts from the top when the words are only in the title', () => {
    expect(excerptAround('start '.repeat(60), ['other'])).toMatch(/^start /);
  });
});
