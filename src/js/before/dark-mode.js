/* dark or light: the choice in Settings, or whatever the phone is set to */
function isDark() {
  const choice = Saved.get('gn-dark') || 'auto',
    on = choice === 'on' || (choice === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', on);
  const bar = document.querySelector('meta[name=theme-color]');
  if (bar) bar.setAttribute('content', on ? '#111216' : '#ffffff');
}
isDark();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', isDark);
