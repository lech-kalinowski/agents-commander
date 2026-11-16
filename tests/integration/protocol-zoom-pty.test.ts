import blessed from 'blessed';
import { PassThrough } from 'node:stream';
import { describe, expect, it, vi } from 'vitest';
import { defaultConfig } from '../../src/config/defaults.js';
import { getTheme } from '../../src/config/themes.js';
import { TerminalPanel } from '../../src/panels/terminal-panel.js';

vi.mock('../../src/utils/logger.js', () => ({ logger: {
  debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn(),
} }));

// Synthetic public key and output only: no providers, credentials or recordings.
const capability = 'a'.repeat(43);
const probe = `
  const key = ${JSON.stringify(capability)};
  let sequence = 0;
  function paint() {
    const columns = process.stdout.columns;
    let text = '\\x1b[H\\x1b[2J';
    if (sequence) {
      for (const line of [
        '===COMMANDER:SEND:codex:2:' + key + ':' + sequence + '===',
        'zoom-' + sequence,
        '===COMMANDER:END:' + key + ':' + sequence + '===',
      ]) {
        if (line.startsWith('===')) {
          for (let offset = 0; offset < line.length; offset += columns - 2) {
            text += '  ' + line.slice(offset, offset + columns - 2) + '\\r\\n';
          }
        } else text += line + '\\r\\n';
      }
    }
    text += 'READY ' + columns + '\\r\\n';
    process.stdout.write(text);
  }
  process.stdin.setRawMode(true);
  process.stdin.on('data', () => { sequence++; paint(); });
  process.stdout.on('resize', paint);
  process.stdout.write('\\x1b[?1049h');
  paint();
`;

describe('protocol under real PTY font zoom', () => {
  it.skipIf(process.platform === 'win32').each([
    { name: 'shrinks and grows', widths: [130, 65, 40, 28, 85, 130] },
    { name: 'starts narrow and never resizes', widths: [60, 60, 60, 60, 60, 60] },
    { name: 'starts very narrow and never resizes', widths: [28, 28, 28, 28, 28, 28] },
  ])('routes fresh frames once when the terminal $name', async ({ widths }) => {
    const input = Object.assign(new PassThrough(), { isTTY: true, setRawMode() {} });
    const output = Object.assign(new PassThrough(), { isTTY: true, columns: 140, rows: 45 });
    output.resume();
    const screen = blessed.screen({ input, output, terminal: 'xterm-256color', smartCSR: false });
    const panel = new TerminalPanel(screen, getTheme('midnight'), 0, process.cwd(),
      { top: 0, left: 0, width: widths[0], height: 40 }, structuredClone(defaultConfig));
    const received = vi.fn();
    panel.onCommanderMessage = received;
    try {
      screen.render();
      expect(panel.launchInternalAgent('Synthetic zoom probe', process.execPath, ['-e', probe])).toBe(true);
      panel.setProtocolCapability(capability);
      const ready = () => expect(panel.getVisibleGridLines().join('\n')).toContain(`READY ${panel.cols}`);
      await vi.waitFor(ready, { timeout: 5000 });
      let sequence = 0;
      let previousWidth = widths[0];
      for (const width of widths) {
        if (width !== previousWidth) {
          panel.resize({ top: 0, left: 0, width, height: 40 });
          screen.render();
          previousWidth = width;
        }
        await vi.waitFor(ready, { timeout: 3000 });
        // A resize may repaint the previous frame with its unchanged sequence.
        await new Promise(resolve => setTimeout(resolve, 100));
        expect(received).toHaveBeenCalledTimes(sequence);
        panel.sendInput('n');
        sequence++;
        await vi.waitFor(() => expect(received).toHaveBeenCalledTimes(sequence), { timeout: 3000 });
        expect(received.mock.calls.at(-1)?.[0]).toMatchObject({ sequence, content: `zoom-${sequence}` });
      }
    } finally {
      await panel.killAgent(true);
      panel.destroy();
      screen.destroy();
      input.destroy();
      output.destroy();
    }
    expect(panel.isRunning).toBe(false);
  }, 15000);
});
