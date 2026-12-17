export async function downloadFullSourceZip(): Promise<void> {
  const response = await fetch('/api/download/full-source-code');
  if (!response.ok) {
    throw new Error('Failed to generate source code archive from server.');
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'medicare-ai-fullstack-frontend-backend.zip';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
