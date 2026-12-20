// The website refuses a page with a paragraph longer than 260 characters, so a release whose
// page breaks that rule never reaches https://bluerival.com/oss/doublescore. This test applies
// the same limit to the Markdown in site/, before the release.

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = fileURLToPath(new URL('../../site/', import.meta.url));

const LIMIT = 260;

// Lines that start a block other than a paragraph: a heading, a list item, a table row, a
// quote, a comment or a fence.
const NOT_PROSE = /^\s*(?:#|[-*+] |\d+\. |\||>|<!--|```)/u;

/** One paragraph of a file: where it starts and its text, its lines joined by spaces. */
interface Paragraph {
  readonly at: string;
  readonly text: string;
}

function markdownFiles(): readonly string[] {
  return readdirSync(SITE, { recursive: true, encoding: 'utf8' })
    .filter(file => file.endsWith('.md'))
    .map(file => join(SITE, file));
}

// The paragraphs of a Markdown text, outside code blocks. A loop, so one pass over the lines.
function paragraphs(file: string, text: string): readonly Paragraph[] {
  const found: Paragraph[] = [];
  let fenced = false;
  let start = 0;
  let lines: string[] = [];
  const close = (): void => {
    if (lines.length > 0) {
      found.push({ at: `${file}:${String(start)}`, text: lines.join(' ') });
    }
    lines = [];
  };
  for (const [index, line] of text.split('\n').entries()) {
    if (line.trimStart().startsWith('```')) {
      close();
      fenced = !fenced;
    } else if (fenced || line.trim() === '' || NOT_PROSE.test(line)) {
      close();
    } else {
      if (lines.length === 0) {
        start = index + 1;
      }
      lines.push(line.trim());
    }
  }
  close();
  return found;
}

describe('the Markdown in site/', () => {
  it(`has no paragraph longer than ${String(LIMIT)} characters`, () => {
    const long = markdownFiles()
      .flatMap(file =>
        paragraphs(relative(SITE, file), readFileSync(file, 'utf8')),
      )
      .filter(paragraph => paragraph.text.length > LIMIT)
      .map(
        paragraph =>
          `${paragraph.at}: ${String(paragraph.text.length)} characters`,
      );

    assert.deepEqual(long, []);
  });
});
