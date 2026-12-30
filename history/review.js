// Both views read the same question, assignment key and notes.
const HistoryReview = (() => {
  'use strict';

  const { chapters, questions } = HISTORY_REVIEW;
  const letters = 'ABCD';
  const get = id => document.getElementById(id);
  const cautions = {
    '0313': '约法第二条原文是“国民全体”，作业选项写作“全体国民”。',
    '0314': '此题单选有歧义。李烈钧、蔡锷、唐继尧都参与了云南起义，按作业答案选 B。',
    '0702': '此题按和平建国的总方针选 B。协定也谈到了 C、D 所说的具体内容。',
    '0717': '区分两次会议。1947 年杨家沟会议讲了基本纲领，1948 年晋绥干部会议完整阐明了这条总路线。'
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function stem(text) {
    // Keep both parentheses of each blank together on a narrow screen.
    return text.split(/(（\s*）|\(\s*\))/).map((part, i) => i % 2 ? element('span', 'blank', part) : part);
  }

  function reference(q, parent) {
    const source = HISTORY_SOURCES[q.id];
    if (!source) return;
    const [title, url] = source;
    const link = element('a', 'study-source', title + ' ↗');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    parent.append(link);
  }

  function caution(q, parent) {
    if (cautions[q.id]) parent.append(element('p', 'study-caution', cautions[q.id]));
  }

  function choiceNotes(q, chosen) {
    const group = element('div', 'choice-notes');
    q.o.forEach((text, i) => {
      const letter = letters[i];
      const selected = chosen.includes(letter);
      const expected = q.a.includes(letter);
      const missed = !!chosen && expected && !selected;
      const extra = selected && !expected;
      const row = element('div', 'choice-note');
      row.classList.toggle('in-key', expected);
      row.classList.toggle('selection-error', missed || extra);
      const heading = element('div', 'choice-label');
      const status = extra ? '误选' : missed ? '漏选' : expected ? '应选' : '不选';
      heading.append(element('b', '', letter), element('span', '', status));
      const detail = element('div', 'choice-detail');
      detail.append(element('strong', '', text), element('p', '', HISTORY_NOTES[q.id][i]));
      row.append(heading, detail);
      group.append(row);
    });
    reference(q, group);
    return group;
  }

  function explanation(q, chosen) {
    const notes = document.createDocumentFragment();
    caution(q, notes);
    if (q.type === '判断') {
      notes.append(element('p', 'judge-note', HISTORY_NOTES[q.id][0]));
      reference(q, notes);
    } else {
      const details = element('details', 'study-notes');
      details.open = true;
      details.append(element('summary', '', '逐项解析'), choiceNotes(q, chosen));
      notes.append(details);
    }
    return notes;
  }

  // Keep the answer visible while the other choices and their explanations are folded.
  function answer(q) {
    const result = element('div', 'overview-answer');
    result.append(element('span', 'answer-title', cautions[q.id] ? '作业标答' : '答案'));
    const lines = element('div', 'answer-lines');
    if (q.type === '判断') {
      const line = element('div');
      line.append(element('b', 'judge-answer', q.a), element('span', 'judge-note', HISTORY_NOTES[q.id][0]));
      lines.append(line);
    } else {
      for (const letter of q.a) {
        const line = element('div');
        line.append(element('b', '', letter), element('span', '', q.o[letters.indexOf(letter)]));
        lines.append(line);
      }
    }
    result.append(lines);
    return result;
  }

  function overviewItem(q, drill) {
    const article = element('article', 'overview-item');
    article.dataset.id = q.id;
    const heading = element('h3');
    const meta = element('span', 'item-meta', q.n + ' · ' + q.type);
    meta.dataset.chapter = q.c;
    const prompt = element('span', 'overview-stem');
    prompt.append(...stem(q.t));
    heading.append(meta, prompt);
    article.append(heading, answer(q));
    caution(q, article);
    const actions = element('div', 'overview-actions');
    if (q.type === '判断') {
      reference(q, actions);
    } else {
      const details = element('details', 'study-notes');
      details.append(element('summary', '', '逐项解析'));
      // Only create the detailed option rows when the reader asks for them.
      details.ontoggle = () => {
        if (details.open && details.childElementCount === 1) details.append(choiceNotes(q, ''));
      };
      actions.append(details);
    }
    const practice = element('button', 'drill', '重练此题');
    practice.type = 'button';
    practice.setAttribute('aria-label', '重练此题，' + chapters[q.c - 1] + '第' + q.n + '题');
    practice.onclick = () => drill(q.id);
    actions.append(practice);
    article.append(actions);
    return article;
  }

  function overview(matches, drill) {
    const chapter = get('overview-chapter');
    const kind = get('overview-kind');
    const mode = get('overview-mode');
    const search = get('overview-search');
    const reset = get('overview-reset');
    const expand = get('overview-expand');
    const print = get('overview-print');
    const empty = get('overview-empty');
    const groups = [];
    chapters.forEach((text, i) => chapter.add(new Option(text, String(i + 1))));

    function build() {
      const list = document.createDocumentFragment();
      chapters.forEach((name, i) => {
        const section = element('section', 'overview-section');
        const header = element('header', 'overview-heading');
        const count = element('span');
        const back = element('button', 'to-filters', '回到顶部 ↑');
        back.type = 'button';
        back.onclick = () => {
          window.scrollTo(0, 0);
          get('overview-link').focus({ preventScroll: true });
        };
        header.append(element('h2', '', name), count, back);
        section.append(header);
        const rows = questions.filter(q => q.c === i + 1).map(q => {
          const item = overviewItem(q, drill);
          section.append(item);
          return { q, item };
        });
        groups.push({ section, count, rows });
        list.append(section);
      });
      get('overview-list').append(list);
    }

    function updateExpand() {
      const visible = get('overview-list').querySelectorAll('.overview-item:not([hidden]) details');
      const allOpen = visible.length > 0 && [...visible].every(details => details.open);
      expand.hidden = !visible.length;
      expand.textContent = allOpen ? '收起全部解析' : '展开全部解析';
      expand.setAttribute('aria-pressed', String(allOpen));
    }

    function refresh() {
      if (!groups.length) build();
      const c = Number(chapter.value);
      const text = search.value.trim();
      let total = 0;
      for (const { section, rows, count } of groups) {
        let visible = 0;
        for (const { q, item } of rows) {
          item.hidden = (kind.value && q.type !== kind.value) || !matches(q, c, mode.value, text);
          if (!item.hidden) visible++;
        }
        section.hidden = !visible;
        count.textContent = visible + ' 题';
        total += visible;
      }
      get('overview-count').textContent = '共 ' + total + ' 题';
      reset.hidden = !c && !kind.value && mode.value === 'all' && !text;
      print.disabled = !total;
      empty.hidden = !!total;
      const messages = { wrong: '这里暂时没有错题', fav: '这里还没有收藏的题目', next: '这里的题目都练过了' };
      empty.textContent = (!text && messages[mode.value]) || '没有找到符合条件的题目';
      updateExpand();
    }

    chapter.onchange = kind.onchange = mode.onchange = search.oninput = refresh;
    reset.onclick = () => {
      chapter.value = '0';
      kind.value = search.value = '';
      mode.value = 'all';
      refresh();
      chapter.focus();
    };
    print.onclick = () => window.print();
    expand.onclick = () => {
      const open = expand.getAttribute('aria-pressed') !== 'true';
      for (const details of get('overview-list').querySelectorAll('.overview-item:not([hidden]) details')) {
        details.open = open;
      }
      updateExpand();
    };
    // Native <details> toggle events do not bubble. Batch them for "expand all".
    let frame;
    get('overview-list').addEventListener('toggle', () => {
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; updateExpand(); });
    }, true);
    return refresh;
  }

  return { stem, explanation, overview };
})();
