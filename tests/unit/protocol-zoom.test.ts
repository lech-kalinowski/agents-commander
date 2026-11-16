import { describe, expect, it, vi } from 'vitest';
import { ProtocolScanner } from '../../src/orchestration/protocol.js';
import { VTerm } from '../../src/panels/vterm.js';

vi.mock('../../src/utils/logger.js', () => ({ logger: {
  debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn(),
} }));

const capability = 'a'.repeat(43);
const marker = (type: string, sequence = 1, key = capability) => `===COMMANDER:${type}:${key}:${sequence}===`;
const commands = ['SEND:codex:2', 'REPLY', 'BROADCAST', 'STATUS', 'QUERY'];
const body = 'Hello\n  preserve indentation\n\nlast line';

function fixture() {
  const received = vi.fn();
  const malformed = vi.fn();
  const rejected = vi.fn();
  const parser = new ProtocolScanner(0, 'Synthetic zoom agent', received, {
    onMalformed: malformed, onRejected: rejected,
  });
  parser.setProtocolCapability(capability);
  return { parser, received, malformed, rejected };
}

function hardWrap(text: string, cols: number): string {
  const parts: string[] = [];
  for (let offset = 0; offset < text.length; offset += cols - 2) {
    parts.push(`  ${text.slice(offset, offset + cols - 2)}`);
  }
  return parts.join('\r\n');
}

function scan(header: string, footer: string, cols: number, rows = 40, content = body) {
  const f = fixture();
  const terminal = new VTerm(cols, rows);
  terminal.write(`${hardWrap(header, cols)}\r\n${content.replaceAll('\n', '\r\n')}\r\n${hardWrap(footer, cols)}\r\n`);
  for (const row of terminal.getTailPlainRows()) f.parser.feedTerminalRow(row);
  f.parser.feed('\n', false);
  return f;
}

describe('zoomed terminal protocol markers', () => {
  it.each(commands)('reads %s across every narrow-width marker boundary without rewriting the body', (type) => {
    for (let cols = 10; cols <= 90; cols++) {
      // The body stays short here so this test changes marker layout only.
      const f = scan(marker(type), marker('END'), cols, 40, 'body');
      expect(f.received, `columns=${cols}`).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
        type: type.split(':')[0].toLowerCase(), sequence: 1, content: 'body',
      }));
      expect(f.malformed).not.toHaveBeenCalled();
    }
  });

  it('preserves body indentation, blank lines, and separate full-width body rows', () => {
    const content = `${body}\n${'x'.repeat(25)}\n${'y'.repeat(25)}`;
    const f = scan(marker('REPLY'), marker('END'), 25, 40, content);
    expect(f.received).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ content }));
  });

  it('joins markers spanning finalized scrollback and the current grid', () => {
    const f = scan(marker('REPLY'), marker('END'), 25, 2, 'body');
    expect(f.received).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ content: 'body' }));
  });

  it('does not join ordinary hard newlines without right-margin evidence', () => {
    const f = fixture();
    for (const text of `${hardWrap(marker('REPLY'), 25)}\r\nbody\r\n${hardWrap(marker('END'), 25)}`.split('\r\n')) {
      f.parser.feedTerminalRow({ text, wrapsToNext: false });
    }
    expect(f.received).not.toHaveBeenCalled();
    const semantic = fixture();
    semantic.parser.feed(`${hardWrap(marker('REPLY'), 25)}\nbody\n${hardWrap(marker('END'), 25)}\n`);
    semantic.parser.finishCompletedPart();
    expect(semantic.received).not.toHaveBeenCalled();
  });

  it.each(['foreign-key', 'missing-fragment', 'mismatched-counter', 'missing-footer', 'unsequenced'])(
    'does not route %s even when the fragments reach the margin', (variant) => {
      const header = variant === 'foreign-key' ? marker('REPLY', 1, 'b'.repeat(43))
        : variant === 'missing-fragment' ? marker('REPLY').replace('aaa', '')
        : variant === 'unsequenced' ? marker('REPLY').replace(':1===', '===') : marker('REPLY');
      const footer = variant === 'missing-footer' ? ''
        : variant === 'mismatched-counter' ? marker('END', 2)
        : variant === 'unsequenced' ? marker('END').replace(':1===', '===') : marker('END');
      expect(scan(header, footer, 25).received).not.toHaveBeenCalled();
    },
  );

  it('keeps authenticated unknown-adapter rejection instead of redirecting the message', () => {
    const f = scan(marker('SEND:apex:2'), marker('END'), 25);
    expect(f.received).not.toHaveBeenCalled();
    expect(f.rejected).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ rejection: 'unknown_agent_type' }));
  });

  it('does not promote a nested frame over its outer frame', () => {
    const nested = `${hardWrap(marker('SEND:codex:2', 2), 25)}\ninside\n${hardWrap(marker('END', 2), 25)}`;
    const f = scan(marker('REPLY'), marker('END'), 25, 40, nested);
    expect(f.received).toHaveBeenCalledOnce();
    expect(f.received.mock.calls[0][0]).toMatchObject({ type: 'reply', sequence: 1 });
    expect(f.malformed).not.toHaveBeenCalled();
  });

  it('never promotes an inline example across a natural terminal wrap', () => {
    const f = fixture();
    const terminal = new VTerm(25, 40);
    terminal.write('Example: '.padEnd(25) + hardWrap(marker('REPLY'), 25)
      + '\r\nnot a command\r\n' + hardWrap(marker('END'), 25));
    for (const row of terminal.getGridPlainRows()) f.parser.feedTerminalRow(row);
    expect(f.received).not.toHaveBeenCalled();
  });

  it('drops buffered fragments on capability rotation', () => {
    const f = fixture();
    const fragments = hardWrap(marker('REPLY'), 25).split('\r\n');
    f.parser.feedTerminalRow({ text: fragments[0], wrapsToNext: false, fillsRightMargin: true });
    f.parser.setProtocolCapability('b'.repeat(43));
    for (const text of fragments.slice(1)) f.parser.feedTerminalRow({ text, wrapsToNext: false, fillsRightMargin: true });
    f.parser.feed(`body\n${marker('END')}\n`);
    expect(f.received).not.toHaveBeenCalled();
  });

  it('bounds unfinished fragments without evicting a prefix into execution eligibility', () => {
    const f = fixture();
    f.parser.feedTerminalRow({ text: '===COMMANDER:', wrapsToNext: false, fillsRightMargin: true });
    for (let n = 0; n < 200; n++) {
      f.parser.feedTerminalRow({ text: 'x'.repeat(100), wrapsToNext: false, fillsRightMargin: true });
    }
    expect((f.parser as any).hardWrappedMarker).toBeNull();
    expect(f.received).not.toHaveBeenCalled();
  });
});
