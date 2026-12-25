// The shared unionunion light/dark choice: one cookie (uu-theme) on
// unionunion.org, read and written the same way as unionunion.org/brand/theme.js
// (copied here so the installed app works offline). With no cookie the
// system setting decides. The prompter's own themes are separate.
import { h } from './ui/dom';

type Theme = 'light' | 'dark';
const root = document.documentElement;

export function applySavedTheme() {
  const m = document.cookie.match(/(?:^|;\s*)uu-theme=(dark|light)/);
  if (m) root.setAttribute('data-theme', m[1]);
}

function current(): Theme {
  const t = root.getAttribute('data-theme');
  if (t === 'dark' || t === 'light') return t;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function save(t: Theme) {
  const shared = /(^|\.)unionunion\.org$/.test(location.hostname) ? '; domain=unionunion.org' : '';
  const secure = location.protocol === 'https:' ? '; secure' : '';
  document.cookie = `uu-theme=${t}; path=/; max-age=31536000; samesite=lax${shared}${secure}`;
}

/** The small "dark"/"light" switch for a footer. */
export function themeButton() {
  const b = h('button', { type: 'button', class: 'uu-theme' });
  const label = () => {
    const next = current() === 'dark' ? 'light' : 'dark';
    b.textContent = next;
    b.setAttribute('aria-label', `Switch to ${next} mode`);
  };
  b.addEventListener('click', () => {
    const next: Theme = current() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    save(next);
    label();
  });
  label();
  return b;
}
