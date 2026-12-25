(() => {
  'use strict';
  const root = document.documentElement;
  const catalog = window.REVIEW_CATALOG;
  function read(key, fallback = null) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { return false; }
  }

  root.dataset.theme = read('room.theme') === 'dark' ? 'dark' : 'light';
  const drawings = {
    desk: '<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
    wrong: '<path d="M6 3H18Q20 3 20 5V19Q20 21 18 21H6Q4 21 4 19V5Q4 3 6 3ZM8 3V21M12 10L16 14M12 14L16 10"/>',
    chart: '<path d="M4 20V11M12 20V4M20 20V8" stroke-width="3.1"/>',
    timer: '<circle cx="12" cy="14" r="8.2"/><path d="M12 10V14L14.5 15.5M10 2H14M12 2V5M18 7L20 5"/>',
    moon: '<path d="M21 14.2A9.1 9.1 0 0 1 9.8 3 9.3 9.3 0 1 0 21 14.2Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.5 6.5M17.5 17.5L19 19M5 19L6.5 17.5M17.5 6.5L19 5"/>',
    down: '<path d="M6 9L12 15L18 9"/>',
    right: '<path d="M4 12H20M13 5L20 12L13 19"/>',
    close: '<path d="M6 6L18 18M6 18L18 6"/>',
    book: '<path d="M12 6Q8 3 2 4V19Q8 18 12 21Q16 18 22 19V4Q16 3 12 6V21"/>',
    stack: '<path d="M4 5Q4 3 6 3H20V17M4 5V19Q4 21 6 21H20M4 19Q4 17 6 17H20M18 17V21M8 8H16M8 12H13"/>',
    check: '<circle cx="12" cy="12" r="9.5"/><path d="M8 12L11 15L16.5 9"/>',
    date: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3V7M17 3V7M3 10H21M8 14H9M12 14H13M8 17H9"/>',
    library: '<path d="M4 4V20M9 4V20M14 5L19 20" stroke-width="2.6"/>',
    list: '<path d="M8 5H21M8 12H21M8 19H21M3 5H3.6M3 12H3.6M3 19H3.6" stroke-width="2.4"/>',
    shield: '<path d="M12 2L20 5V11Q20 18 12 22Q4 18 4 11V5ZM8.5 12L11 14.5L15.5 9.5"/>',
    star: '<path d="M12 2L15.1 8.3L22 9.3L17 14.2L18.2 21L12 17.8L5.8 21L7 14.2L2 9.3L8.9 8.3Z"/>',
    search: '<circle cx="10.3" cy="10.3" r="7"/><path d="M15.5 15.5L21 21"/>'
  };
  const icon = name => '<svg class="room-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + drawings[name] + '</svg>';
  window.StudyRoom = { read, write, icon };

  document.addEventListener('DOMContentLoaded', () => {
    const current = catalog.find(s => s.id === document.body.dataset.subject);
    const base = current ? '../' : './';
    const header = document.getElementById('site-header');
    const pages = [['desk', '我的书桌'], ['wrong', '错题本'], ['chart', '学习进度']];
    header.innerHTML = `<header class="room-top">
      <div class="room-inner">
        <a class="brand" href="${base}" aria-label="复习书房首页">
          <img src="${base}book.svg" width="38" height="38" alt="">复习书房
        </a>
        <nav class="room-links" aria-label="全站导航">
          ${pages.map(([id, title]) => `<a href="${base}${id === 'desk' ? '' : '#' + id}" data-view="${id}">${icon(id)}${title}</a>`).join('')}
        </nav>
        <div class="room-utils">
          ${current ? `<details class="switcher"><summary>切换科目 ${icon('down')}</summary><div>${catalog.map(s => `<a href="../${s.path}" ${s.id === current.id ? 'aria-current="page"' : ''}>${s.title}</a>`).join('')}</div></details>` : ''}
          <button id="focus-clock" type="button" aria-haspopup="dialog" aria-label="专注计时">${icon('timer')}<span>专注计时</span></button>
          <button id="room-theme" type="button"></button>
        </div>
      </div>
    </header>`;
    if (current) {
      write('room.visited.' + current.id, Date.now());
      const dropdown = header.querySelector('details');
      document.addEventListener('click', e => { if (!dropdown.contains(e.target)) dropdown.open = false; });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && dropdown.open) { dropdown.open = false; dropdown.querySelector('summary').focus(); }
      });
    } else {
      function activePage() {
        const view = ['#chart', '#wrong'].includes(location.hash) ? location.hash.slice(1) : 'desk';
        header.querySelectorAll('[data-view]').forEach(a => {
          if (a.dataset.view === view) a.setAttribute('aria-current', 'page');
          else a.removeAttribute('aria-current');
        });
      }
      activePage();
      window.addEventListener('hashchange', activePage);
    }
    const theme = document.getElementById('room-theme');
    const paintTheme = () => {
      const dark = root.dataset.theme === 'dark';
      theme.innerHTML = icon(dark ? 'sun' : 'moon');
      theme.title = dark ? '切换到浅色模式' : '切换到深色模式';
      theme.setAttribute('aria-label', theme.title);
    };
    paintTheme();
    theme.onclick = () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      write('room.theme', root.dataset.theme);
      paintTheme();
    };
    function syncTheme() {
      root.dataset.theme = read('room.theme', root.dataset.theme) === 'dark' ? 'dark' : 'light';
      paintTheme();
    }
    window.addEventListener('pageshow', syncTheme);
    window.addEventListener('storage', e => { if (e.key === 'room.theme') syncTheme(); });
    setupClock();
  });

  // Use a deadline, so changing subjects or leaving the tab in the background does not reset the clock.
  function setupClock() {
    const trigger = document.getElementById('focus-clock');
    const label = trigger.querySelector('span');
    const dialog = document.createElement('dialog');
    dialog.className = 'room-timer';
    dialog.setAttribute('aria-labelledby', 'timer-title');
    dialog.innerHTML = `<button class="timer-close" aria-label="关闭计时面板">${icon('close')}</button>
      <h2 id="timer-title">专注计时</h2>
      <div class="presets">${[15,25,45].map(m => `<button data-minutes="${m}">${m} 分钟</button>`).join('')}</div>
      <div class="clock-digits" role="timer"></div>
      <div class="timer-note" role="status"></div>
      <div class="timer-actions"><button id="timer-reset">重置</button><button id="timer-start">开始专注</button></div>`;
    document.body.append(dialog);
    const reset = dialog.querySelector('#timer-reset');
    const start = dialog.querySelector('#timer-start');
    const output = dialog.querySelector('.clock-digits');
    const note = dialog.querySelector('.timer-note');
    const presets = dialog.querySelectorAll('[data-minutes]');
    const preset = minutes => ({ minutes, remaining: minutes * 60, until: 0 });
    let state = read('room.timer', preset(25));
    if (![15,25,45].includes(state.minutes)) state = preset(25);
    const currentTime = () => state.until ? Math.max(0, Math.ceil((state.until - Date.now()) / 1000)) : state.remaining;
    const persist = () => write('room.timer', state);
    function update() {
      const seconds = currentTime();
      if (state.until && !seconds) { state.until = 0; state.remaining = 0; persist(); }
      const text = [Math.floor(seconds / 60), seconds % 60].map(v => String(v).padStart(2,'0')).join(':');
      const fresh = seconds === state.minutes * 60 && !state.until;
      output.textContent = text;
      trigger.classList.toggle('counting', !fresh);
      label.textContent = fresh ? '专注计时' : !seconds ? '专注完成' : text;
      trigger.setAttribute('aria-label', fresh ? '专注计时' : '专注计时 ' + label.textContent);
      const hint = !seconds ? '这一轮结束了，休息一下吧。' : state.until ? '可以关闭面板，切换科目后计时继续。' : fresh ? '选择时长，开始一轮专注练习。' : '已暂停计时';
      if (note.textContent !== hint) note.textContent = hint;
      start.textContent = state.until ? '暂停' : fresh ? '开始专注' : !seconds ? '再来一轮' : '继续专注';
      presets.forEach(b => {
        b.disabled = !!state.until;
        b.setAttribute('aria-pressed', Number(b.dataset.minutes) === state.minutes ? 'true' : 'false');
      });
    }
    presets.forEach(b => b.onclick = () => { state = preset(Number(b.dataset.minutes)); persist(); update(); });
    reset.onclick = () => { state = preset(state.minutes); persist(); update(); };
    start.onclick = () => {
      if (state.until) { state.remaining = currentTime(); state.until = 0; }
      else state.until = Date.now() + (state.remaining || state.minutes * 60) * 1000;
      persist(); update();
    };
    trigger.onclick = () => { update(); dialog.showModal(); };
    dialog.querySelector('.timer-close').onclick = () => dialog.close();
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
    });
    const sync = () => { state = read('room.timer', state); update(); };
    window.addEventListener('pageshow', sync);
    window.addEventListener('storage', e => { if (e.key === 'room.timer') sync(); });
    setInterval(() => { if (state.until) update(); }, 1000);
    update();
  }
})();
