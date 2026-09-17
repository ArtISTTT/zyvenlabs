// Copy-to-clipboard buttons. The label swaps to "Copied" for 1.5 seconds.
async function write(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API unavailable (old browser, insecure context): fall back to a selection.
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  const label = button.querySelector<HTMLElement>('[data-copy-label]');
  const status = button.parentElement?.querySelector<HTMLElement>('[data-copy-status]');
  const idle = label?.textContent ?? '';
  let timer = 0;

  button.addEventListener('click', async () => {
    if (!(await write(button.dataset['copy'] ?? ''))) return;
    const done = button.dataset['copyDone'] ?? 'Copied';
    if (label) label.textContent = done;
    if (status) status.textContent = done;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (label) label.textContent = idle;
      if (status) status.textContent = '';
    }, 1500);
  });
}
