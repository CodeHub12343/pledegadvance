/**
 * A one-page PDF that says what it is.
 *
 * The seeded documents need real bytes so release, download and size are all
 * genuine — but the content must not pretend to be a real blueprint or
 * financial summary, so each file states plainly that it is a placeholder.
 */
export function placeholderPdf(title: string): Buffer {
  const lines = [
    title,
    '',
    'This file is a placeholder created by the PledgeAdvance seed script.',
    'It contains no campaign information, no figures and no advice.',
    'Replace it with the real document before anyone relies on it.',
  ];

  const text = lines
    .map((line, i) => `BT /F1 12 Tf 54 ${720 - i * 20} Td (${line.replace(/[()\\]/g, '')}) Tj ET`)
    .join('\n');

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  objects.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });

  const startxref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${startxref}\n%%EOF\n`;

  return Buffer.from(pdf, 'latin1');
}
