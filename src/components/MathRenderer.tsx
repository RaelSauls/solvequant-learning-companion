import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathRendererProps {
  content: string;
  className?: string;
  inline?: boolean;
}

interface MathExpressionProps {
  expression: string;
  displayMode?: boolean;
  className?: string;
}

function renderKatexHtml(tex: string, displayMode: boolean): string {
  const trimmed = tex.trim();
  if (!trimmed) return '';
  try {
    return katex.renderToString(trimmed, {
      displayMode,
      throwOnError: false,
      strict: false,
      output: 'htmlAndMathml',
    });
  } catch {
    return tex;
  }
}

function stripSingleOuterDelimiters(raw: string): {
  inner: string;
  hadDelimiters: boolean;
} {
  const t = raw.trim();
  if (t.startsWith('$$') && t.endsWith('$$') && t.length >= 4) {
    const inner = t.slice(2, -2).trim();
    if (!inner.includes('$$')) return { inner, hadDelimiters: true };
  }
  if (t.startsWith('\\[') && t.endsWith('\\]') && t.length >= 4) {
    const inner = t.slice(2, -2).trim();
    if (!inner.includes('\\]')) return { inner, hadDelimiters: true };
  }
  if (t.startsWith('\\(') && t.endsWith('\\)') && t.length >= 4) {
    const inner = t.slice(2, -2).trim();
    if (!inner.includes('\\)')) return { inner, hadDelimiters: true };
  }
  if (
    t.startsWith('$') &&
    t.endsWith('$') &&
    !t.startsWith('$$') &&
    t.length >= 2
  ) {
    const inner = t.slice(1, -1).trim();
    if (!inner.includes('$')) return { inner, hadDelimiters: true };
  }
  return { inner: t, hadDelimiters: false };
}

export function MathExpression({
  expression,
  displayMode = false,
  className = '',
}: MathExpressionProps) {
  if (!expression || !expression.trim()) return null;

  const { inner, hadDelimiters } = stripSingleOuterDelimiters(expression);

  // If the author wrote mixed prose + multiple delimiters in an expression field,
  // render via MathRenderer so no delimiters appear literally.
  if (
    !hadDelimiters &&
    /(\$\$|\\\[|\\\(|\$(?:\\.|[^$\n])+?\$)/.test(expression)
  ) {
    return <MathRenderer content={expression} className={className} />;
  }

  const html = renderKatexHtml(inner, displayMode);
  return (
    <span
      className={`katex-wrapper ${displayMode ? 'block my-2 overflow-x-auto' : 'inline'} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

interface Segment {
  type: 'text' | 'inline-math' | 'block-math';
  value: string;
}

function tokenizeMath(input: string): Segment[] {
  const normalized = input.replace(/\r\n?/g, '\n');
  const segments: Segment[] = [];
  // Order matters: block delimiters ($$...$$, \[...\]) first, then inline (\(...\), $...$).
  // Allow parentheses inside \( ... \) via non-greedy [\s\S]+? so \((x,y)\rightarrow(-y,x)\) works.
  const pattern =
    /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|(?<!\\)\$(?!\$)(?:\\.|[^$\n])+?(?<!\\)\$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(normalized)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        value: normalized.slice(lastIndex, match.index),
      });
    }
    const raw = match[0];
    if (raw.startsWith('$$') && raw.endsWith('$$')) {
      segments.push({ type: 'block-math', value: raw.slice(2, -2) });
    } else if (raw.startsWith('\\[') && raw.endsWith('\\]')) {
      segments.push({ type: 'block-math', value: raw.slice(2, -2) });
    } else if (raw.startsWith('\\(') && raw.endsWith('\\)')) {
      segments.push({ type: 'inline-math', value: raw.slice(2, -2) });
    } else {
      segments.push({ type: 'inline-math', value: raw.slice(1, -1) });
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < normalized.length) {
    segments.push({ type: 'text', value: normalized.slice(lastIndex) });
  }

  return segments;
}

type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'inline-math'; value: string }
  | { type: 'line-break' };

type BlockItem =
  | { type: 'paragraph'; lines: InlineToken[][] }
  | { type: 'block-math'; value: string };

function buildBlocks(segments: Segment[]): BlockItem[] {
  const blocks: BlockItem[] = [];
  let currentParagraphs: InlineToken[][][] = [[[]]];

  const flushParagraphs = () => {
    for (const lines of currentParagraphs) {
      const nonEmptyLines = lines.filter((line) =>
        line.some(
          (tok) =>
            tok.type === 'inline-math' ||
            (tok.type === 'text' && tok.value.length > 0)
        )
      );
      if (nonEmptyLines.length > 0) {
        blocks.push({ type: 'paragraph', lines: nonEmptyLines });
      }
    }
    currentParagraphs = [[[]]];
  };

  for (let idx = 0; idx < segments.length; idx++) {
    const seg = segments[idx];
    if (seg.type === 'block-math') {
      flushParagraphs();
      blocks.push({ type: 'block-math', value: seg.value });
      continue;
    }

    if (seg.type === 'inline-math') {
      const lastPara = currentParagraphs[currentParagraphs.length - 1];
      const lastLine = lastPara[lastPara.length - 1];
      lastLine.push({ type: 'inline-math', value: seg.value });
      continue;
    }

    // Split text on paragraph breaks (\n\n+) and line breaks (\n)
    let text = seg.value;
    // Strip a single newline immediately adjacent to block-math without eating meaningful paragraphs
    if (idx > 0 && segments[idx - 1].type === 'block-math') {
      text = text.replace(/^\n/, '');
    }
    if (idx < segments.length - 1 && segments[idx + 1].type === 'block-math') {
      text = text.replace(/\n$/, '');
    }

    const paraParts = text.split(/\n{2,}/);
    paraParts.forEach((paraText, pIdx) => {
      if (pIdx > 0) {
        currentParagraphs.push([[]]);
      }
      const lineParts = paraText.split('\n');
      lineParts.forEach((lineText, lIdx) => {
        if (lIdx > 0) {
          const activePara = currentParagraphs[currentParagraphs.length - 1];
          activePara.push([]);
        }
        if (lineText.length > 0) {
          const activePara = currentParagraphs[currentParagraphs.length - 1];
          const activeLine = activePara[activePara.length - 1];
          activeLine.push({ type: 'text', value: lineText });
        }
      });
    });
  }

  flushParagraphs();
  return blocks;
}

export function MathRenderer({
  content,
  className = '',
  inline = false,
}: MathRendererProps) {
  if (!content) return null;

  const segments = tokenizeMath(content);

  if (inline) {
    return (
      <span className={className}>
        {segments.map((seg, idx) => {
          if (seg.type === 'text') {
            return <span key={idx}>{seg.value}</span>;
          }
          const isBlock = seg.type === 'block-math';
          const html = renderKatexHtml(seg.value, isBlock);
          return (
            <span
              key={idx}
              className={
                isBlock
                  ? 'inline-block align-middle my-1 overflow-x-auto'
                  : 'inline'
              }
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        })}
      </span>
    );
  }

  const blocks = buildBlocks(segments);

  return (
    <div className={`space-y-2.5 leading-relaxed ${className}`}>
      {blocks.map((block, bIdx) => {
        if (block.type === 'block-math') {
          const html = renderKatexHtml(block.value, true);
          return (
            <div
              key={bIdx}
              className="my-2 overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }

        return (
          <div key={bIdx} className="space-y-1">
            {block.lines.map((lineTokens, lIdx) => (
              <p key={lIdx} className="m-0">
                {lineTokens.map((tok, tIdx) => {
                  if (tok.type === 'text') {
                    return <span key={tIdx}>{tok.value}</span>;
                  }
                  if (tok.type === 'line-break') {
                    return <br key={tIdx} />;
                  }
                  const html = renderKatexHtml(tok.value, false);
                  return (
                    <span
                      key={tIdx}
                      className="inline"
                      dangerouslySetInnerHTML={{ __html: html }}
                    />
                  );
                })}
              </p>
            ))}
          </div>
        );
      })}
    </div>
  );
}
