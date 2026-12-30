(() => {
  'use strict';
  const { chapters, questions } = HISTORY_REVIEW;
  const key = window.REVIEW_CATALOG.find(s => s.id === 'history').storage;
  const page = document.querySelector('.history-page');
  const get = id => page.querySelector('#' + id);
  const chapter = get('chapter');
  const mode = get('mode');
  const search = get('search');
  const kinds = Array.from(get('kinds').children);
  const typeLinks = { single: '单选', multi: '多选', judge: '判断' };
  let kind = '';
  const card = get('card');
  const dialog = get('question-dialog');
  const original = get('original');
  const finishLink = card.querySelector('.finish-link');
  const letters = 'ABCD';
  const state = { log: {}, fav: {} };
  let list = [], index = 0, chosen = '', shown = false;
  let reviewing = false;

  // The seven assignments have their own storage key because the old numbers referred to different questions.
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    for (const { id } of questions) {
      const outcome = stored?.log?.[id];
      if (outcome === 'v' || outcome === 'x') state.log[id] = outcome;
      if (stored?.fav?.[id] === true) state.fav[id] = true;
      if (stored?.position === id) state.position = id;
    }
  } catch {
    get('history-warning').hidden = false;
  }

  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      get('history-warning').hidden = true;
    } catch {
      get('history-warning').hidden = false;
    }
  }

  function updateProgress() {
    const logs = Object.values(state.log);
    const correct = logs.filter(v => v === 'v').length;
    get('bar').value = logs.length;
    get('status').textContent = '已练 ' + logs.length + ' / ' + questions.length
      + '　答对 ' + correct + '　错题 ' + (logs.length - correct);
  }

  function updateStar() {
    const saved = !!state.fav[list[index].id];
    get('star').setAttribute('aria-pressed', String(saved));
    get('star').querySelector('span').textContent = saved ? '已收藏' : '收藏';
  }

  function updateOptions() {
    const q = list[index];
    for (const button of get('options').children) {
      const letter = button.value;
      const selected = chosen.includes(letter);
      const right = q.a.includes(letter);
      button.setAttribute('aria-pressed', String(selected));
      button.classList.toggle('ok', shown && right);
      button.classList.toggle('bad', shown && selected && !right);
      button.disabled = shown;
      const prefix = q.type === '判断' ? '' : letter + ' ';
      button.setAttribute('aria-label', prefix + button.lastElementChild.textContent
        + (shown && right ? '，作业答案' : shown && selected ? '，未列入作业答案' : ''));
    }
    get('multi-note').hidden = shown || q.type !== '多选';
    get('check').textContent = shown ? '重做' : chosen ? '核对答案' : '看答案';
    get('check').classList.toggle('primary', !shown);
    get('next').classList.toggle('primary', shown);
  }

  function pick(letter) {
    if (shown) return;
    if (list[index].type === '多选') {
      chosen = chosen.includes(letter) ? chosen.replace(letter, '') : [...chosen, letter].sort().join('');
    } else {
      chosen = letter;
    }
    updateOptions();
  }

  function check() {
    if (shown) {
      show(index, true);
      return;
    }
    const q = list[index];
    const correct = chosen === q.a;
    if (chosen) {
      state.log[q.id] = correct ? 'v' : 'x';
      save();
      updateProgress();
    }
    shown = true;
    updateOptions();
    const feedback = get('feedback');
    feedback.classList.toggle('wrong', !!chosen && !correct);
    get('verdict').textContent = !chosen ? '作业答案' : correct ? '回答正确' : '与作业答案不符，你选了「' + chosen + '」';
    const solution = get('solution');
    const prefix = chosen ? '答案　' : '';
    if (q.type === '单选') {
      solution.textContent = prefix + q.a + '．' + q.o[letters.indexOf(q.a)];
    } else if (q.type === '判断') {
      solution.textContent = prefix + q.a;
    } else {
      const lines = [prefix + [...q.a].join('、')];
      if (chosen && !correct) {
        const missed = [...q.a].filter(x => !chosen.includes(x));
        const extra = [...chosen].filter(x => !q.a.includes(x));
        if (missed.length) lines.push('漏选　' + missed.join('、'));
        if (extra.length) lines.push('误选　' + extra.join('、'));
      }
      solution.textContent = lines.join('\n');
    }
    get('explanation').replaceChildren(HistoryReview.explanation(q, chosen));
    finishLink.hidden = !reviewing && index !== list.length - 1;
    feedback.hidden = false;
    if (feedback.getBoundingClientRect().bottom > window.innerHeight - 85) {
      feedback.scrollIntoView({ block: 'start' });
    }
  }

  // The source sheets have one row per question type. Show only this question's answer cell.
  original.addEventListener('toggle', () => {
    const paper = get('paper');
    if (!original.open || !shown || paper.childElementCount) return;
    const q = list[index];
    const [row, first, columns] = q.type === '单选' ? [1, 1, 15] :
      q.type === '多选' ? [2, 16, 10] : [3, 26, 10];
    const frame = document.createElement('div');
    frame.className = 'source-frame';
    const zoom = document.createElement('button');
    zoom.className = 'source-zoom';
    zoom.type = 'button';
    zoom.setAttribute('aria-label', '放大原题');
    zoom.setAttribute('aria-pressed', 'false');
    const question = new Image();
    question.className = 'source-question';
    question.alt = chapters[q.c - 1] + '第 ' + q.n + ' 题原稿';
    question.src = 'original/' + q.id + '.png';
    zoom.append(question);
    frame.append(zoom);
    const caption = document.createElement('div');
    caption.className = 'source-caption';
    const text = document.createElement('div');
    const book = q.c === 7 ? '第七章单册' : '第 1–6 章合册';
    const hint = document.createElement('span');
    hint.textContent = '点图放大';
    text.append(book + '　', hint);
    zoom.onclick = () => {
      const large = zoom.getAttribute('aria-pressed') !== 'true';
      zoom.setAttribute('aria-pressed', String(large));
      zoom.setAttribute('aria-label', large ? '还原原题' : '放大原题');
      hint.textContent = large ? '点图还原' : '点图放大';
      frame.scrollLeft = 0;
      paper.scrollIntoView({ block: 'nearest' });
    };
    question.onload = () => {
      if (original.open && zoom.isConnected) paper.scrollIntoView({ block: 'nearest' });
    };
    const pages = document.createElement('p');
    pages.textContent = '原题第 ' + q.p + ' 页　答案第 ' + q.ap + ' 页';
    text.append(pages);
    const cell = document.createElement('span');
    cell.className = 'source-cell' + (columns === 10 ? ' wide' : '');
    const answer = new Image();
    answer.alt = '答案表第 ' + q.n + ' 题，' + q.a;
    answer.style.width = columns * 100 + '%';
    answer.style.marginLeft = -(q.n - first) * 100 + '%';
    answer.src = 'original/key-' + q.c + '-' + row + '.png';
    cell.append(answer);
    caption.append(text, cell);
    paper.append(frame, caption);
  });

  function show(at, focus) {
    index = at;
    chosen = '';
    shown = false;
    const q = list[index];
    get('feedback').hidden = true;
    get('verdict').textContent = '';
    get('solution').textContent = '';
    get('explanation').replaceChildren();
    finishLink.hidden = !reviewing;
    original.open = false;
    get('paper').replaceChildren();
    card.hidden = !q;
    get('empty').hidden = !!q;
    get('open-nav').disabled = !q;
    if (!q) {
      const empty = { next: '这里的题目都练过了', wrong: '这里暂时没有错题', fav: '这里还没有收藏的题目' };
      get('empty-text').textContent = search.value.trim() ? '没有找到符合条件的题目' : (empty[mode.value] || '没有符合条件的题目');
      if (focus) get('clear-filters').focus();
      return;
    }

    // Searching or reviewing mistakes and favorites must not replace the normal bookmark.
    if ((mode.value === 'all' || mode.value === 'next') && !search.value.trim() && state.position !== q.id) {
      state.position = q.id;
      save();
    }
    card.dataset.id = q.id;
    get('type').textContent = q.type;
    get('where').textContent = (index + 1) + ' / ' + list.length;
    get('chapter-name').textContent = chapters[q.c - 1] + ' · 第 ' + q.n + ' 题';
    const judge = q.type === '判断';
    get('options').classList.toggle('judge', judge);
    get('question').replaceChildren(...HistoryReview.stem(q.t));
    const options = q.o.map((text, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'opt';
      button.value = judge ? text : letters[i];
      const letter = document.createElement('b');
      letter.textContent = judge ? (text === '对' ? '✓' : '×') : letters[i];
      letter.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.textContent = text;
      button.append(letter, label);
      button.onclick = () => pick(button.value);
      return button;
    });
    get('options').replaceChildren(...options);
    get('prev').disabled = index === 0;
    get('next').querySelector('span').textContent = index === list.length - 1 ? '回到开头' : '下一题';
    updateOptions();
    updateStar();
    if (focus) {
      get('question').focus({ preventScroll: true });
      if (card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: 'start' });
    }
  }

  function matchesQuestion(q, c, scope, text) {
    if (c && q.c !== c) return false;
    if (scope === 'wrong' && state.log[q.id] !== 'x') return false;
    if (scope === 'next' && state.log[q.id]) return false;
    if (scope === 'fav' && !state.fav[q.id]) return false;
    return !text || [q.t, ...q.o].some(str => str.includes(text));
  }

  // A round is a snapshot so checking an answer never removes the visible question.
  function filter(id, focus = false) {
    const c = Number(chapter.value);
    const text = search.value.trim();
    const matches = questions.filter(q => matchesQuestion(q, c, mode.value, text));
    for (const button of kinds) {
      const type = button.dataset.kind;
      const count = type ? matches.filter(q => q.type === type).length : matches.length;
      button.setAttribute('aria-pressed', String(type === kind));
      button.querySelector('small').textContent = count;
    }
    list = kind ? matches.filter(q => q.type === kind) : matches;
    show(id ? Math.max(0, list.findIndex(q => q.id === id)) : 0, focus);
  }

  function clearFilters(id) {
    mode.value = 'all';
    chapter.value = '0';
    kind = '';
    search.value = '';
    filter(id, true);
  }

  function openNav() {
    const nav = get('nav');
    nav.replaceChildren();
    get('nav-count').textContent = '共 ' + list.length + ' 题';
    let group;
    list.forEach((q, i) => {
      if (list[i - 1]?.c !== q.c) {
        const heading = document.createElement('h3');
        const part = list.filter(item => item.c === q.c);
        heading.textContent = chapters[q.c - 1] + '　已练 ' +
          part.filter(item => state.log[item.id]).length + ' / ' + part.length;
        group = document.createElement('div');
        nav.append(heading, group);
      }
      const status = state.log[q.id];
      const item = document.createElement('button');
      item.type = 'button';
      item.dataset.id = q.id;
      item.className = status === 'v' ? 'ok' : status === 'x' ? 'bad' : '';
      if (index === i) item.setAttribute('aria-current', 'step');
      item.textContent = q.n;
      item.setAttribute('aria-label', '第' + q.c + '章第' + q.n + '题，' + q.type + '，'
        + (status === 'v' ? '答对' : status === 'x' ? '答错' : '未练'));
      item.onclick = () => { dialog.close(); show(i, true); };
      group.append(item);
    });
    dialog.showModal();
    nav.querySelector('[aria-current]').scrollIntoView({ block: 'center' });
  }

  chapters.forEach((text, i) => chapter.add(new Option(text, String(i + 1))));
  get('bar').max = questions.length;
  mode.onchange = chapter.onchange = search.oninput = () => filter();
  for (const button of kinds) {
    button.onclick = () => {
      if (kind === button.dataset.kind) return;
      kind = button.dataset.kind;
      filter();
    };
  }
  get('star').onclick = () => {
    const id = list[index].id;
    if (state.fav[id]) delete state.fav[id];
    else state.fav[id] = true;
    save();
    updateStar();
  };
  get('prev').onclick = () => show(index - 1, true);
  get('check').onclick = check;
  get('next').onclick = () => index + 1 === list.length ? filter(null, true) : show(index + 1, true);
  get('open-nav').onclick = openNav;
  get('close-nav').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  };
  get('clear-filters').onclick = () => clearFilters();
  get('reset').onclick = () => {
    if (!confirm('清空近现代史所有章节的答题记录？收藏会保留。')) return;
    state.log = {};
    delete state.position;
    save();
    updateProgress();
    clearFilters();
  };

  function resume() {
    const previous = questions.findIndex(q => q.id === state.position);
    if (previous < 0) return questions.find(q => !state.log[q.id])?.id;
    for (let i = 0; i < questions.length; i++) {
      const q = questions[(i + previous) % questions.length];
      if (!state.log[q.id]) return q.id;
    }
    return state.position;
  }

  const url = new URL(location.href);
  const requested = url.searchParams.get('q');
  const view = url.searchParams.get('mode');
  const target = questions.find(q => q.id === requested);
  const requestedChapter = Number(url.searchParams.get('chapter'));
  const requestedType = url.searchParams.get('type');
  if (!target && Number.isInteger(requestedChapter) && requestedChapter >= 1 && requestedChapter <= chapters.length) {
    chapter.value = String(requestedChapter);
  }
  if (!target && Object.hasOwn(typeLinks, requestedType)) kind = typeLinks[requestedType];
  if (target && view === 'wrong' && state.log[target.id] === 'x') mode.value = 'wrong';
  else if (!target && ['next', 'wrong', 'fav'].includes(view)) mode.value = view;
  updateProgress();
  const normal = mode.value === 'all' && chapter.value === '0' && !kind;

  // The overview is read-only. A direct link to it must not move the practice bookmark.
  let started = false;
  let drillId;
  let returnTo;
  const practiceLink = get('practice-link');
  const overviewLink = get('overview-link');
  const refreshOverview = HistoryReview.overview(matchesQuestion, id => {
    drillId = id;
    location.hash = 'practice';
  });

  function switchView() {
    const overview = location.hash === '#overview';
    get('practice-view').hidden = overview;
    get('overview-view').hidden = !overview;
    get('reset').hidden = overview;
    page.classList.toggle('overview-mode', overview);
    document.title = '中国近现代史纲要 · ' + (overview ? '题目与答案总览' : '章节自测');
    const activeLink = overview ? overviewLink : practiceLink;
    (overview ? practiceLink : overviewLink).removeAttribute('aria-current');
    activeLink.setAttribute('aria-current', 'page');
    window.scrollTo(0, 0);
    if (overview) {
      refreshOverview();
      if (returnTo && !returnTo.hidden) returnTo.scrollIntoView({ block: 'center' });
      returnTo = undefined;
    } else if (drillId) {
      reviewing = true;
      started = true;
      finishLink.textContent = '返回题目与答案总览 →';
      returnTo = get('overview-list').querySelector('[data-id="' + drillId + '"]');
      clearFilters(drillId);
      drillId = undefined;
    } else if (!started) {
      started = true;
      filter(target?.id || (normal ? resume() : undefined));
    }
  }
  window.addEventListener('hashchange', switchView);
  switchView();
  if (['q', 'mode', 'chapter', 'type'].some(name => url.searchParams.has(name))) {
    url.searchParams.delete('q');
    url.searchParams.delete('mode');
    url.searchParams.delete('chapter');
    url.searchParams.delete('type');
    try { history.replaceState(history.state, '', url); } catch { /* Local file URLs may be read-only. */ }
  }
})();
