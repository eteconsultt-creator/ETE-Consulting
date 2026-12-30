export const cvLimit = 5 * 1024 * 1024;

export function validCvFile(file: File) {
  return file.size > 0 && file.size <= cvLimit && /\.pdf$/i.test(file.name)
    && (!file.type || file.type === 'application/pdf');
}

// Basic structural checks only. The production scanner runs separately.
export function validPdf(bytes: Buffer) {
  const text = bytes.toString('latin1');
  if (!/^%PDF-(1\.[0-7]|2\.0)[\r\n]/.test(text)
    || /\/(JavaScript|JS|Launch|EmbeddedFile|RichMedia|Encrypt|XFA)\b/i.test(text)) return false;
  const end = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(text.slice(-1024));
  if (!end) return false;
  const offset = Number(end[1]);
  return /^(xref\b|\d+\s+\d+\s+obj\b)/.test(text.slice(offset, offset + 64));
}
