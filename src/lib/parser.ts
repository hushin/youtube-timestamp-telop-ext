import type { TimestampComment } from './types';

const TIMESTAMP_RE = /(?<!\d)(\d{1,2}:\d{2}(?::\d{2})?)(?!\d)/g;
const RANGE_SEP_RE = /^\s*[-–—~〜～]\s*$/;
const ADJACENT_SEP_RE = /^[\s,、/・]+$/;
const BRACKET_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ['(', ')'],
  ['[', ']'],
  ['【', '】'],
  ['（', '）'],
  ['［', '］'],
];

interface TimestampMatch {
  raw: string;
  time: number;
  start: number;
  end: number;
}

interface ParsedTimestampLine {
  times: number[];
  text: string;
  fallbackRaw: string;
}

/**
 * "1:23" / "01:23" / "1:23:45" → 秒数に変換
 */
function parseTimestamp(str: string): number | null {
  const match = str.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!match || match[1] === undefined || match[2] === undefined) return null;

  if (match[3] !== undefined) {
    const h = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    const s = parseInt(match[3], 10);
    if (m >= 60 || s >= 60) return null;
    return h * 3600 + m * 60 + s;
  }

  const m = parseInt(match[1], 10);
  const s = parseInt(match[2], 10);
  if (s >= 60) return null;
  return m * 60 + s;
}

/**
 * 秒数 → 表示用文字列
 */
export function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

function findLineTimestamps(line: string): TimestampMatch[] {
  const matches: TimestampMatch[] = [];
  TIMESTAMP_RE.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = TIMESTAMP_RE.exec(line)) !== null) {
    const raw = match[1];
    if (raw === undefined) continue;
    const time = parseTimestamp(raw);
    if (time === null || time < 0) continue;
    matches.push({
      raw,
      time,
      start: match.index,
      end: match.index + raw.length,
    });
  }

  return matches;
}

function parseTimestampLine(line: string): ParsedTimestampLine | null {
  const matches = findLineTimestamps(line);
  const first = matches[0];
  if (!first) return null;

  const times: number[] = [first.time];
  let clusterStart = first.start;
  let clusterEnd = first.end;
  let allInCluster = true;

  for (let i = 1; i < matches.length; i++) {
    const prev = matches[i - 1];
    const curr = matches[i];
    if (!prev || !curr) continue;

    const between = line.slice(prev.end, curr.start);
    if (RANGE_SEP_RE.test(between)) {
      // 時間範囲（例: 1:23〜1:45）は開始時刻のみ採用
      clusterEnd = curr.end;
    } else if (ADJACENT_SEP_RE.test(between)) {
      // 隣接する複数タイムスタンプ（例: WF  9:22:34  9:26:26）はすべて採用
      times.push(curr.time);
      clusterEnd = curr.end;
    } else {
      allInCluster = false;
      break;
    }
  }

  if (!allInCluster) {
    return {
      times,
      text: line.trim(),
      fallbackRaw: first.raw,
    };
  }

  // タイムスタンプを囲む括弧があれば一緒に除去
  for (const [open, close] of BRACKET_PAIRS) {
    if (line[clusterStart - 1] === open && line[clusterEnd] === close) {
      clusterStart -= 1;
      clusterEnd += 1;
      break;
    }
  }

  const before = line.slice(0, clusterStart);
  const after = line.slice(clusterEnd);

  let cleaned: string;
  if (before.trim() === '') {
    cleaned = after.replace(/^\s*(?:[-–—|｜/・]\s+|[:：]\s*)/, '');
  } else if (after.trim() === '') {
    cleaned = before.replace(/(?:\s+[-–—|｜/・]|\s*[:：])\s*$/, '');
  } else {
    cleaned = `${before.trim()} ${after.trim()}`;
  }

  cleaned = cleaned.replace(/[ \t]{2,}/g, ' ').trim();

  return {
    times,
    text: cleaned,
    fallbackRaw: first.raw,
  };
}

function buildComment(
  time: number,
  lines: string[],
  fallbackRaw: string,
  author: string,
): TimestampComment {
  const fullText = lines.join('\n').trim() || fallbackRaw;
  const singleLine = fullText.replace(/\s+/g, ' ').trim();
  const text = singleLine.length > 60 ? singleLine.substring(0, 57) + '...' : singleLine;

  return {
    time,
    text,
    fullText,
    author,
    timeStr: formatTime(time),
  };
}

/**
 * コメント文字列からタイムスタンプ付きコメントを抽出（複数タイムスタンプの分割に対応）
 */
export function extractTimestampedComments(
  commentText: string,
  author: string,
): TimestampComment[] {
  const rawLines = commentText.replace(/\r\n?/g, '\n').split('\n');
  const parsedLines = rawLines.map((line) => ({
    raw: line.trim(),
    parsed: parseTimestampLine(line),
  }));

  const timestampLineIndices: number[] = [];
  for (let i = 0; i < parsedLines.length; i++) {
    if (parsedLines[i]?.parsed) {
      timestampLineIndices.push(i);
    }
  }

  if (timestampLineIndices.length === 0) return [];

  // 単一タイムスタンプ行のコメントは全体を1つのコメントとして扱う
  if (timestampLineIndices.length === 1) {
    const idx = timestampLineIndices[0];
    if (idx === undefined) return [];
    const target = parsedLines[idx]?.parsed;
    if (!target) return [];

    const lines: string[] = [];
    for (let i = 0; i < parsedLines.length; i++) {
      const entry = parsedLines[i];
      if (!entry) continue;
      if (i === idx) {
        if (target.text) lines.push(target.text);
      } else if (entry.raw) {
        lines.push(entry.raw);
      }
    }

    return target.times.map((time) => buildComment(time, lines, target.fallbackRaw, author));
  }

  // 複数タイムスタンプ行のコメントは空行区切りの段落ごとに分割
  const results: TimestampComment[] = [];
  const paragraphs: Array<typeof parsedLines> = [];
  let currentParagraph: typeof parsedLines = [];

  for (const entry of parsedLines) {
    if (!entry.raw) {
      if (currentParagraph.length > 0) {
        paragraphs.push(currentParagraph);
        currentParagraph = [];
      }
    } else {
      currentParagraph.push(entry);
    }
  }
  if (currentParagraph.length > 0) {
    paragraphs.push(currentParagraph);
  }

  for (const paragraph of paragraphs) {
    const leadingLines: string[] = [];
    const groups: Array<{
      times: number[];
      fallbackRaw: string;
      lines: string[];
    }> = [];

    for (const entry of paragraph) {
      if (entry.parsed) {
        const groupLines = entry.parsed.text ? [entry.parsed.text] : [];
        groups.push({
          times: entry.parsed.times,
          fallbackRaw: entry.parsed.fallbackRaw,
          lines: groupLines,
        });
      } else if (groups.length === 0) {
        leadingLines.push(entry.raw);
      } else {
        groups[groups.length - 1]?.lines.push(entry.raw);
      }
    }

    if (groups.length === 0) continue;

    // 段落内の先頭テキストは、単一エントリまたは最初のタイムスタンプ行が空の場合のみ結合
    const firstGroup = groups[0];
    if (
      leadingLines.length > 0 &&
      firstGroup &&
      (groups.length === 1 || firstGroup.lines.length === 0)
    ) {
      firstGroup.lines.unshift(...leadingLines);
    }

    for (const group of groups) {
      for (const time of group.times) {
        results.push(buildComment(time, group.lines, group.fallbackRaw, author));
      }
    }
  }

  return results;
}

/**
 * コメント配列をソート＋重複除去
 */
export function deduplicateComments(comments: TimestampComment[]): TimestampComment[] {
  comments.sort((a, b) => a.time - b.time);

  const seen = new Set<string>();
  return comments.filter((c) => {
    const key = `${c.time}:${c.fullText}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
