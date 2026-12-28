/** Share sheet where the browser has one (phones); otherwise copies the link. */
export async function sharePath(path: string, title: string): Promise<'shared' | 'copied' | 'dismissed'> {
  const url = window.location.origin + path;
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title, url });
      return 'shared';
    } catch (error) {
      if ((error as Error).name === 'AbortError') return 'dismissed';
    }
  }
  await navigator.clipboard.writeText(url);
  return 'copied';
}
