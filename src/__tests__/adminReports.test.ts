import { describe, expect, it } from 'vitest';
import { escapeCsvCell, serializeToCsv } from '../admin/utils/csvExport';

describe('Admin Reports CSV Export Utilities', () => {
  it('escapes commas, quotes, and newlines properly', () => {
    expect(escapeCsvCell('Simple')).toBe('Simple');
    expect(escapeCsvCell('Pizza, Pasta')).toBe('"Pizza, Pasta"');
    expect(escapeCsvCell('He said "fresh"')).toBe('"He said ""fresh"""');
    expect(escapeCsvCell(null)).toBe('');
  });

  it('serializes header and data rows with CRLF', () => {
    const csv = serializeToCsv(
      ['Order ID', 'Note', 'Amount'],
      [
        ['FD-1', 'Extra spice, no onion', 450],
        ['FD-2', 'Normal', 299],
      ]
    );
    expect(csv).toBe(
      'Order ID,Note,Amount\r\nFD-1,"Extra spice, no onion",450\r\nFD-2,Normal,299'
    );
  });
});
