import { describe, expect, it } from 'vitest';
import type { AsciiFrame } from '../engine/types';
import {
  escapeHtml,
  frameToAnsi,
  frameToPlainText,
  frameToStandaloneHtml,
  sanitizeExportBasename,
} from '../export';

const SAMPLE_FRAME: AsciiFrame = {
  cols: 3,
  rows: 2,
  background: '#0a0b0e',
  sourceWidth: 30,
  sourceHeight: 20,
  cells: [
    { char: '<', r: 255, g: 0, b: 0, hex: '#ff0000', luminance: 80 },
    { char: '&', r: 255, g: 0, b: 0, hex: '#ff0000', luminance: 80 },
    { char: '>', r: 0, g: 255, b: 0, hex: '#00ff00', luminance: 180 },
    { char: ' ', r: 0, g: 0, b: 0, hex: '#000000', luminance: 0 },
    { char: '#', r: 0, g: 128, b: 255, hex: '#0080ff', luminance: 140 },
    { char: '@', r: 255, g: 255, b: 255, hex: '#ffffff', luminance: 255 },
  ],
};

describe('exporters', () => {
  it('serializes AsciiFrame to plain text with exact line breaks', () => {
    expect(frameToPlainText(SAMPLE_FRAME)).toBe('<&>\n #@');
  });

  it('serializes AsciiFrame to 24-bit truecolor ANSI escape sequences with color deduplication', () => {
    const ansi = frameToAnsi(SAMPLE_FRAME);
    // First two cells share red (255;0;0), so red escape appears only once on row 1
    const redEscapeMatches = ansi.match(/\x1b\[38;2;255;0;0m/g) ?? [];
    expect(redEscapeMatches).toHaveLength(1);
    expect(ansi).toContain('\x1b[38;2;255;0;0m<&');
    expect(ansi).toContain('\x1b[38;2;0;255;0m>');
    expect(ansi).toContain('\x1b[0m');
  });

  it('serializes AsciiFrame to standalone HTML and escapes special entities', () => {
    expect(escapeHtml('<script>&"test"</script>')).toBe(
      '&lt;script&gt;&amp;&quot;test&quot;&lt;/script&gt;'
    );

    const html = frameToStandaloneHtml(SAMPLE_FRAME, {
      title: 'Test <Art>',
      fontSize: 12,
      crtScanlines: true,
    });
    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('<title>Test &lt;Art&gt;</title>');
    expect(html).toContain('<span style="color:#ff0000">&lt;&amp;</span>');
    expect(html).toContain('<span style="color:#00ff00">&gt;</span>');
    expect(html).toContain('repeating-linear-gradient');
  });

  it('sanitizes export basenames cleanly', () => {
    expect(sanitizeExportBasename('My Cool Photo (Final).PNG')).toBe('my-cool-photo-final');
    expect(sanitizeExportBasename('...')).toBe('ascii-studio');
  });
});
