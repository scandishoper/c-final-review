// 每门课放在独立目录。普通 HTML 只需基础字段；连接题库时再提供 read 和 describe。
window.REVIEW_CATALOG = (() => {
  const weeks = [18, 20, 22, 17, 24, 13, 15, 16];
  const pad = n => String(n).padStart(2, '0');
  const valid = (o, n) => Array.from({ length: n }, (_, i) => o?.[i]).filter(Boolean).length;

  function cProgress(state) {
    const bank = state.bank || {};
    const answers = Array.from({ length: 145 }, (_, i) => bank.history?.[i]?.r);
    const examKey = key => /^x-(fill-(1\.[56]|2\.[3478]|3\.4|6\.[13])|read-(loop|array)[1-3])$/.test(key);
    const extra = Object.entries(state.exam?.results || {}).filter(([key]) => examKey(key));
    const finished = name => extra.filter(([key,result]) => key.startsWith('x-' + name + '-') && result === 'yes').length;
    const wrong = Object.keys(state.wrong || {}).filter(k =>
      examKey(k) || (
        /^b(0|[1-9]\d{0,2})$/.test(k) ? Number(k.slice(1)) < 145 : /^[1-4]-[0-7]$/.test(k))
    );
    const done = answers.filter(r => ['yes', 'read', 'no'].includes(r)).length;
    const ok = answers.filter(r => r === 'yes').length;
    const read = answers.filter(r => r === 'read').length;
    const tests = Object.keys(state.done || {}).filter(k => /^[1-4]-[0-7]$/.test(k)).length;
    let offset = 0;
    const units = weeks.map((size, i) => {
      const records = answers.slice(offset, offset + size);
      const next = Math.max(0, records.findIndex(r => !r));
      offset += size;
      return { label: '第 ' + (i + 1) + ' 周', count: records.filter(Boolean).length, size,
        query: '?q=' + (i + 1) + '-' + (next + 1) };
    });
    return { done, ok, readCount: read, wrong, units, started: !!state.where,
      extras: [['补充自测', tests, 32], ['手写程序', valid(state.wrote, 38), 38], ['逐行跟读', valid(state.watched, 3), 3],
        ['期末填空答对', finished('fill'), 9], ['期末读程序答对', finished('read'), 6]] };
  }

  const historyChapters = 7;
  const perChapter = 35;
  function historyProgress(state) {
    const wrong = [];
    let done = 0, ok = 0, favorites = 0;
    const units = Array.from({ length: historyChapters }, (_, i) => {
      let count = 0, next = '';
      for (let j = 1; j <= perChapter; j++) {
        const id = pad(i + 1) + pad(j);
        const r = state.log?.[id];
        if (r === 'v' || r === 'x') {
          count++;
          done++;
          if (r === 'x') wrong.push(id);
          else ok++;
        } else if (!next) next = id;
        if (state.fav?.[id]) favorites++;
      }
      return { label: '第 ' + (i + 1) + ' 章', count, size: perChapter, query: '?q=' + (next || pad(i + 1) + '01') };
    });
    return { done, ok, wrong, units, favorites, started: !!state.position };
  }

  return [
    {
      id: 'c', title: 'C 语言程序设计', english: 'C PROGRAMMING', path: 'c/',
      art: 'art/c.svg', tone: 'blue', scope: '8 周练习', total: 145,
      storage: 'c-finals-v3', read: cProgress, exam: '#exam',
      // Only read the actual question text when the mistake book is opened.
      describe(key) {
        if (key.startsWith('x-')) {
          const q = C_EXAM.tasks.get(key);
          return { label: q.group === 'read' ? '读程序 · ' + q.kind : '程序填空 · ' + q.id,
            text: q.title, query: '?drill=' + q.key };
        }
        if (key.startsWith('b')) {
          const q = B.qs[Number(key.slice(1))];
          return { label: '第 ' + q.w + ' 周 · 第 ' + q.n + ' 题', query: '?q=' + q.id,
            text: q.parts.find(([type]) => type === 't')?.[1] || '程序与图示题' };
        }
        const [group, i] = key.split('-').map(Number);
        const q = D.groups[group - 1][i];
        return { label: '自测 · ' + q.src, text: q.q, query: '?quiz=' + key };
      }
    },
    {
      id: 'history', title: '中国近现代史纲要', english: 'MODERN HISTORY', path: 'history/',
      art: 'art/history.svg', tone: 'peach', scope: historyChapters + ' 章作业', total: historyChapters * perChapter,
      storage: 'modernCN.review.v2', read: historyProgress, bankFile: 'questions.js?v=h7-1',
      describe(key) {
        const q = HISTORY_REVIEW.questions.find(q => q.id === key);
        return { label: '第 ' + q.c + ' 章 · 第 ' + q.n + ' 题 · ' + q.type, text: q.t, query: '?q=' + key };
      }
    }
  ];
})();
