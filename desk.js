(() => {
  'use strict';
  const { read, write, icon } = window.StudyRoom;
  const catalog = window.REVIEW_CATALOG;
  const room = document.getElementById('room');
  const byId = id => document.getElementById(id);
  const sum = (items, get) => items.reduce((total, item) => total + get(item), 0);
  const allQuestions = sum(catalog, item => item.total || 0);
  const scripts = new Map();
  const asDate = n => new Date(n).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
  const now = new Date();
  const date = asDate(now) + '　星期' + '日一二三四五六'[now.getDay()];
  const layouts = ['grid','list'];
  const orders = { default: '默认排序', recent: '最近学习', left: '剩余题量', rate: '完成比例' };
  let layout = layouts.includes(read('room.layout')) ? read('room.layout') : 'grid';
  let order = Object.hasOwn(orders, read('room.order')) ? read('room.order') : 'default';
  let filter = '';

  function courses() {
    return catalog.map(subject => {
      const saved = subject.storage && read(subject.storage);
      const state = subject.read?.(saved || {}) || {};
      const visited = subject.storage && !saved ? 0 : read('room.visited.' + subject.id, 0);
      return { done: 0, ok: 0, wrong: [], units: [], ...subject, ...state, visited };
    });
  }
  const percent = s => s.total ? s.done * 100 / s.total : 0;
  const meter = s => `<div class="meter">
    <div>原题进度<span><strong>${s.done}</strong> / ${s.total}</span></div>
    <progress aria-label="${s.title}原题进度" value="${s.done}" max="${s.total}"></progress>
  </div>`;
  const art = s => `<img class="cover-art" src="${s.art || 'art/desk.svg'}" alt="">`;
  const title = s => `<div class="cover-copy"><span class="course-en">${s.english}</span>
    <h3>${s.title}</h3><div class="scope">${s.scope}${s.total ? '<i></i>' + s.total + ' 道原题' : ''}</div></div>`;
  const caption = s => s.started || s.visited || s.done ? '继续练习' : '开始练习';
  const primary = (s, query = '', label = caption(s)) => `<a class="course-action" href="${s.path}${query}" aria-label="${s.title}，${label}">${label}${icon('right')}</a>`;

  function card(s) {
    return `<article class="course ${s.tone || 'green'}" data-course="${s.id}">
      <div class="cover">${title(s)}${art(s)}</div>
      <div class="course-body">
        ${s.read ? meter(s) : ''}
        <div class="course-bottom">
          ${s.wrong.length ? `<a class="shortcut" href="${s.path}?mode=wrong" aria-label="${s.title}，错题重练，${s.wrong.length} 道">${icon('wrong')}错题 <b>${s.wrong.length}</b></a>` :
            s.read ? `<span class="shortcut">${icon('wrong')}错题 <b>0</b></span>` : ''}
          ${s.favorites ? `<a class="shortcut" href="${s.path}?mode=fav">${icon('star')}收藏 <b>${s.favorites}</b></a>` : ''}
          ${s.exam ? `<a class="exam-shortcut" href="${s.path}${s.exam}" aria-label="${s.title}，期末考试安排与重点">${icon('date')}期末重点</a>` : ''}
          ${primary(s)}
        </div>
      </div>
    </article>`;
  }

  function showDesk(items) {
    document.title = '复习书房 · 我的书桌';
    const learned = sum(items, s => s.done);
    room.innerHTML = `<section class="welcome" aria-label="今日书桌">
      <div class="welcome-copy">
        <div class="today">${icon('date')}${date}</div>
        <h1>今天<span>复习<svg viewBox="0 0 115 10" aria-hidden="true"><path d="M1 7Q33-3 110 3L115 6Q55 4 4 10Z" fill="#efae4d"/></svg></span>什么？</h1>
        <div class="overview">
          <span>${icon('book')}<b>${items.length}</b> 门科目</span>
          <i></i><span>${icon('stack')}<b>${allQuestions}</b> 道原题</span>
          <i></i><span>${icon('check')}已练 <b>${learned}</b> 道</span>
        </div>
      </div>
      <img src="art/desk.svg" fetchpriority="high" class="desk-art" alt="橘猫趴在打开的书上打盹">
    </section>
    <section aria-labelledby="shelf-title">
      <div class="shelf-top">
        <h2 id="shelf-title">我的科目</h2>
        <div class="shelf-controls">
          ${items.length > 3 ? `<label class="search-subject">${icon('search')}<input id="course-filter" type="search" placeholder="搜索科目" aria-label="搜索科目"></label>` : ''}
          <label class="sort-menu">
            <select id="order" aria-label="科目排序">${Object.entries(orders).map(([key,label]) => `<option value="${key}">${label}</option>`).join('')}</select>
            ${icon('down')}
          </label>
          <div class="layouts" role="group" aria-label="显示方式">
            <button data-layout="grid" aria-label="卡片视图" title="卡片视图">${icon('desk')}</button>
            <button data-layout="list" aria-label="列表视图" title="列表视图">${icon('list')}</button>
          </div>
        </div>
      </div>
      <div id="courses"></div>
    </section>`;
    const list = byId('courses');
    const search = byId('course-filter');
    const sort = byId('order');
    const toggles = room.querySelectorAll('[data-layout]');
    const renderCards = () => {
      let sorted = items.filter(s => (s.title + s.english).toLowerCase().includes(filter.toLowerCase().trim()));
      if (order === 'recent') sorted.sort((a,b) => b.visited - a.visited);
      if (order === 'rate') sorted.sort((a,b) => percent(b) - percent(a));
      if (order === 'left') sorted.sort((a,b) => (b.total || 0) - b.done - (a.total || 0) + a.done);
      list.innerHTML = sorted.map(card).join('') || '<p class="no-match">没有找到这个科目。</p>';
    };
    const setView = () => {
      toggles.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.layout === layout)));
      list.className = layout;
    };
    sort.value = order;
    sort.onchange = () => { order = sort.value; write('room.order', order); renderCards(); };
    if (search) {
      search.value = filter;
      search.oninput = () => { filter = search.value; renderCards(); };
    }
    toggles.forEach(b => b.onclick = () => { layout = b.dataset.layout; write('room.layout', layout); setView(); });
    setView();
    renderCards();
  }

  function intro(title, subtitle) {
    document.title = title + ' · 复习书房';
    return `<header class="section-title"><h1>${title}</h1><p>${subtitle}</p></header>`;
  }
  function loadData(s, name = s.bankFile || 'questions.js') {
    const url = s.path + name;
    if (!scripts.has(url)) {
      scripts.set(url, new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = url;
        script.onload = resolve;
        script.onerror = () => { scripts.delete(url); reject(new Error('题库未加载')); };
        document.head.append(script);
      }));
    }
    return scripts.get(url);
  }
  async function showMistakes(s) {
    const ol = byId('list-' + s.id);
    try {
      await Promise.all([
        loadData(s),
        s.exam && s.wrong.some(key => key.startsWith('x-')) ? loadData(s, 'exam-data.js') : null
      ]);
      for (const key of s.wrong) {
        const q = s.describe(key);
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = s.path + q.query + '&mode=wrong';
        link.innerHTML = '<small></small><span></span>' + icon('right');
        link.querySelector('small').textContent = q.label;
        link.querySelector('span').textContent = q.text;
        item.append(link);
        ol.append(item);
      }
    } catch { ol.textContent = '暂时无法显示题干，可以直接进入科目重练。'; }
  }

  function showWrong(items) {
    const count = sum(items, s => s.wrong.length);
    room.innerHTML = intro('错题本', count ? '共 ' + count + ' 道待重练，答对后自动移出。' : '答错的题会按科目收在这里，重练答对后自动移出。') +
      items.filter(s => s.read).map(s => `<section class="panel ${s.tone}">
        <div class="panel-head">${art(s)}
          <div><h2>${s.title}</h2><p>${s.wrong.length ? s.wrong.length + ' 道待重练' : '暂无错题'}</p></div>
          ${s.wrong.length ? primary(s, '?mode=wrong', '开始重练') : primary(s)}
        </div>${s.wrong.length && s.describe ? `<ol class="mistakes" id="list-${s.id}"></ol>` : ''}
      </section>`).join('') + '<p class="tip">C 语言原题和专项练习中，直接查看解析的题目也会加入错题本，仅供对照的题目除外。</p>';
    items.filter(s => s.wrong.length && s.describe).forEach(showMistakes);
  }

  function showStats(items) {
    const learned = sum(items, s => s.done);
    const correct = sum(items, s => s.ok);
    room.innerHTML = intro('学习进度', `已练 ${learned} / ${allQuestions} 道原题，答对 ${correct} 道。点击周次或章节可跳到未练的题目。`) +
      items.filter(s => s.read).map(s => `<section class="panel ${s.tone}">
      <div class="panel-head">${art(s)}
        <div><h2>${s.title}</h2><p>已练 ${s.done} / ${s.total}　答对 ${s.ok}${s.readCount ? '　已对照 ' + s.readCount : ''}</p></div>
        ${s.done === s.total ? primary(s) : primary(s, '?mode=next', '练未答题')}
      </div>
      <div class="units">${s.units.map(u => `<a href="${s.path}${u.query}"><div>${u.label}<small>${u.count}/${u.size}</small></div>
        <progress value="${u.count}" max="${u.size}" aria-label="${s.title} ${u.label}"></progress></a>`).join('')}</div>
      ${s.extras ? `<div class="extras">${s.extras.map(([label,n,total]) => `<span>${label}　<b>${n}</b> / ${total}</span>`).join('')}</div>` : ''}
    </section>`).join('') + '<p class="tip">原题进度包含已对照的题目。自测、手写和跟读单独统计。</p>';
  }

  function render() {
    const items = courses();
    if (location.hash === '#wrong') showWrong(items);
    else if (location.hash === '#chart') showStats(items);
    else showDesk(items);
  }
  if (!write('room.saved', true)) byId('storage-note').textContent = '当前浏览器无法保存练习进度';
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0,0); });
  window.addEventListener('pageshow', event => { if (event.persisted) render(); });
  window.addEventListener('storage', event => {
    if (!event.key || catalog.some(s => s.storage === event.key || 'room.visited.' + s.id === event.key)) render();
  });
  render();
})();
