const root = document.documentElement;
const toggle = document.querySelector('.theme-toggle');
const toggleLabel = document.querySelector('.theme-toggle-label');
const toggleIcon = document.querySelector('.theme-toggle-icon');
const themeColor = document.querySelector('meta[name="theme-color"]');

function updateThemeControl(theme) {
  const isLight = theme === 'light';
  toggle.setAttribute('aria-pressed', String(isLight));
  toggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
  toggleLabel.textContent = isLight ? 'Dark mode' : 'Light mode';
  toggleIcon.textContent = isLight ? '☾' : '☼';
  themeColor.setAttribute('content', isLight ? '#f6f5f2' : '#0f1117');
}

updateThemeControl(root.dataset.theme || 'dark');

toggle.addEventListener('click', () => {
  const nextTheme = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = nextTheme;
  root.style.colorScheme = nextTheme;
  localStorage.setItem('brain-dump-theme', nextTheme);
  updateThemeControl(nextTheme);
});
