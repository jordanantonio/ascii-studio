/**
 * Trigger a browser download for a Blob or string payload.
 */
export function triggerDownload(
  content: Blob | string,
  filename: string,
  mimeType: string = 'text/plain;charset=utf-8'
): void {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Derive a clean export base filename from the active media source name.
 */
export function sanitizeExportBasename(name: string): string {
  const withoutExt = name.replace(/\.[^/.]+$/, '');
  const clean = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || 'ascii-studio';
}
