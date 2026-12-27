/**
 * A new version of the site takes away the files of the one before: a page opened earlier no longer finds them.
 * Opens the address again when that is the case, and says whether it was. Without a new version nothing happens, so a
 * page never opens itself over and over.
 */
export async function openNewVersion(address: string): Promise<boolean> {
  const running = document.querySelector('script[type="module"][src]')?.getAttribute('src');
  const online = await onlinePage(address);
  if (!running || !online || online.includes(running)) return false;

  const { pathname } = new URL(address, window.location.href);
  if (pathname === window.location.pathname) window.location.reload();
  else window.location.assign(address);
  return true;
}

/** Asks the site and not the cache of the browser, where this also puts the new page. */
async function onlinePage(address: string): Promise<string | null> {
  try {
    const response = await fetch(address, { cache: 'reload' });
    return response.ok ? await response.text() : null;
  } catch {
    // Offline: there is nothing newer to open
    return null;
  }
}
