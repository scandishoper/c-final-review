// A hash link opens the exam guide without overwriting the regular practice bookmark.
const finalExam = (() => {
  const data = C_EXAM;
  const names = { program: '编程题', fill: '程序填空题', single: '单选题', read: '阅读程序写结果' };
  const marks = { program: 30, fill: 30, single: 30, read: 10 };
  const programIds = data.programGroups.flatMap(([, ...links]) => links.map(([id]) => id));
  const program = id => id === 'fee' ? data.fee : D.progs.find(p => p.id === id);
  const href = (group, id) => '#exam/' + group + '/' + id;
  const entry = () => state.exam ??= {};
  const current = () => sets[group][pos];
  const isSingle = () => tab === 8 && group === 'single';
  const activeBank = () => isSingle() ? current().bankIndex : bk.pos;
  const done = q => {
    if (q.bankIndex !== undefined) return bk.history[q.bankIndex]?.r;
    if (q.key) return state.exam?.results?.[q.key];
    return (q.id === 'fee' ? state.exam?.feeDone : state.wrote[indexOfId(q.id)]) ? 'yes' : '';
  };
  const glyph = id => window.StudyRoom.icon(id);
  const count = list => list.filter(q => done(q) === 'yes').length;
  const toWork = list => list.find(q => !done(q)) || list.find(q => done(q) === 'no') || list[0];
  const tallyText = (id, list) => `${count(list)} / ${list.length} ${id === 'program' ? '已默写' : '已答对'}`;
  let group = '', pos = 0, sets, weekly;

  function init() {
    sets = {
      program: programIds.map(program),
      fill: data.fill,
      read: data.read,
      single: qs.map((q, i) => ({ id: q.id, bankIndex: i, week: q.w, number: q.n }))
        .filter(q => !qs[q.bankIndex].compare && qs[q.bankIndex].a.length === 1)
    };
    weekly = weeks.map((name, i) => sets.single.filter(q => q.week === i + 1));
    $('print-guide').onclick = () => window.print();
    const shortNames = { program: '编程', fill: '填空', single: '单选', read: '读程序' };
    for (const [id, name] of Object.entries(shortNames)) {
      const jump = document.createElement('button');
      jump.type = 'button';
      jump.setAttribute('aria-controls', 'set-' + id);
      jump.innerHTML = name + '<small>' + marks[id] + ' 分</small>';
      jump.onclick = () => {
        const target = $('set-' + id);
        target.focus({preventScroll:true});
        target.scrollIntoView({block:'start'});
      };
      $('exam-jumps').append(jump);
    }
    for (const id of ['seat-checked','report-checked']) {
      $(id).onchange = () => { entry()[id] = $(id).checked; save(); };
    }
    window.addEventListener('hashchange', navigate);
    navigate();
  }

  function navigate() {
    const [section, target, id] = location.hash.slice(1).split('/');
    const active = section === 'exam';
    group = active && Object.hasOwn(sets, target) ? target : '';
    if (group) {
      const list = sets[group];
      pos = list.findIndex(q => q.id === id);
      if (pos < 0) pos = list.indexOf(toWork(list));
      entry().last = { group, id: current().id };
    }
    const board = active && !group;
    $('exam-board').hidden = !board;
    $('exam-bar').hidden = !active;
    $('regular-link').textContent = board ? '← 返回日常练习' : '日常练习';
    $('exam-back').hidden = !group;
    $('print-guide').hidden = !board;
    $('nav').hidden = active;
    $('exam-notice').hidden = active;
    document.querySelector('.layout').hidden = board;
    document.querySelector('.wrap').classList.toggle('exam-view', active);
    document.title = 'C 语言程序设计 · ' + (group ? names[group] : active ? '期末重点' : '期末复习');
    clearBank();
    if (group === 'single') override = true;
    res = null;
    if (active) {
      tab = 8;
      render();
    } else {
      openPractice();
    }
    window.scrollTo(0, 0);
  }

  function topicLink(id, q, text) {
    const status = done(q);
    const label = status === 'yes' ? '已完成' : status === 'no' ? '待重练' : '未练';
    return `<a href="${href(id,q.id)}" class="topic-link ${status || ''}" aria-label="${esc(text)}，${label}">
      ${status === 'yes' ? glyph('check') : status === 'no' ? glyph('wrong') : ''}${esc(text)}</a>`;
  }

  function topicRows(id, rows) {
    return rows.map(([label, ...links]) => `<div class="topic-row">
      <span>${label}</span>
      <div>${links.map(([key, text]) => {
        const q = sets[id].find(item => item.id === key);
        return topicLink(id, q, (key === 'fee' ? '' : key + ' ') + text);
      }).join('')}</div></div>`).join('');
  }

  function setCard(id, subtitle, body) {
    const list = sets[id];
    const next = toWork(list);
    const label = next === list[0] && !list.some(done) ? '开始练习' :
      count(list) === list.length ? '再练一遍' : done(next) === 'no' ? '从错题开始' : '继续练习';
    return `<section class="exam-set ${id}" id="set-${id}" tabindex="-1">
      <div class="set-heading"><h3>${names[id]}</h3><strong>${marks[id]} 分</strong></div>
      <p class="set-note">${subtitle}</p>
      <div class="topic-list">${body}</div>
      <div class="set-actions"><span>${tallyText(id, list)}</span>
        <a href="${href(id, next.id)}">${label} ${glyph('right')}</a></div>
    </section>`;
  }

  function overview() {
    for (const id of ['seat-checked','report-checked']) $(id).checked = state.exam?.[id] === true;
    const resume = $('exam-resume'), last = state.exam?.last;
    const valid = last && Object.hasOwn(sets, last.group) && sets[last.group].some(q => q.id === last.id);
    resume.hidden = !valid;
    if (valid) {
      resume.href = href(last.group, last.id);
      resume.innerHTML = '回到上次的' + names[last.group] + ' ' + glyph('right');
    }
    const single = `<div class="week-links">${weekly.map((list,i) => {
      const q = toWork(list);
      return `<a href="${href('single',q.id)}"><span>第 ${i+1} 周</span><small>${count(list)}/${list.length}</small></a>`;
    }).join('')}</div>`;
    const reads = ['双重循环','数组、循环和函数'].map((kind,i) =>
      `<div class="topic-row"><span>${kind}</span><div>${sets.read.filter(q => q.kind === kind)
        .map((q,n) => topicLink('read', q, '第 ' + (n+1) + ' 组')).join('')}</div></div>`).join('');
    $('exam-sets').innerHTML =
      setCard('program','先独立写出完整程序，再用样例检查边界。', topicRows('program', data.programGroups)) +
      setCard('fill','按练习册的算法补代码，注意条件、下标和更新顺序。', topicRows('fill', data.fillGroups)) +
      setCard('single', `考点来自第 1–8 周。这里筛出 ${sets.single.length} 道有明确单个标答的原题，保留原题号。`, single) +
      setCard('read','本题型共两题，每类各一道。先写输出，再对照循环过程和函数功能。', reads);
  }

  function move(step) {
    const next = sets[group][pos + step];
    if (next) location.hash = href(group,next.id);
    else if (step > 0) location.hash = 'exam';
  }

  function navigation(extra = '') {
    const list = sets[group];
    const end = pos === list.length - 1;
    let label = end ? '回到期末重点' : '下一题';
    if (group === 'single' && !end && current().week !== list[pos+1].week) label = '进入第 ' + list[pos+1].week + ' 周';
    return `<div class="tools exam-tools">${btn('上一题','finalExam.move(-1)','',pos===0)}
      ${extra}<div class="spacer"></div>${btn(label+' →','finalExam.move(1)','primary')}</div>`;
  }

  function side() {
    const list = sets[group], q = current();
    let html = `<section><h3>${names[group]} · ${marks[group]} 分</h3>
      <div class="rail"><div class="fine" style="width:${100*count(list)/list.length}%"></div></div>
      <p>${tallyText(group,list)}</p></section>`;
    if (isSingle()) {
      const untried = list.slice(pos+1).concat(list.slice(0,pos+1)).find(item => !done(item));
      const links = weekly[q.week-1].map(item =>
        `<a class="${item===q ? 'here ' : ''}${done(item) === 'yes' ? 'ok' : done(item) ? 'miss' : ''}"
          href="${href(group,item.id)}">${pad(item.number)}</a>`).join('');
      html += `<section><h3>第 ${q.week} 周 · ${weeks[q.week-1]}</h3>
        <div class="dotset">${links}</div>
        <p>沿用原题号，略过多选和仅供对照的题目。练习记录与原题库共用。</p>
        ${untried ? `<a class="go-next" href="${href(group,untried.id)}">下一道未答 →</a>` : ''}
        </section><section><h3>切换周次</h3><div class="bweeks">${weekly.map((items,n) =>
          `<a class="${q.week===n+1?'active':''}" href="${href(group,toWork(items).id)}">第 ${n+1} 周 <small>${count(items)}/${items.length}</small></a>`).join('')}</div>
        <a class="go-next" href="?mode=bank">打开完整题库（145 题）</a></section>`;
    } else {
      html += `<section class="exam-index"><h3>本组练习</h3>${list.map((item,i) => {
        const status = done(item);
        const text = group === 'read' ? '第 ' + (Math.floor(i/2)+1) + ' 组 · ' + item.title :
          (item.id === 'fee' ? '' : item.id+'　') + item.title;
        return `<a class="route ${item === q ? 'on' : ''}" href="${href(group,item.id)}"
          ${item===q ? 'aria-current="step"' : ''}>${esc(text)}${status ? `<b class="${status}" aria-label="${status==='yes'?'已完成':'待重练'}">${status==='yes'?'✓':'↻'}</b>` : ''}</a>`;
      }).join('')}</section>`;
    }
    $('side').innerHTML = html + '<a class="go-next" href="#exam">← 查看四类题型</a>';
  }

  function bankTop() {
    const q = current();
    return `<div class="brow"><strong>单选专练　${pos+1} / ${sets.single.length}</strong>
      <select aria-label="按周跳转" id="week" onchange="location.hash=this.value">${weekly.map((items,n) =>
        `<option value="${href(group,toWork(items).id)}" ${q.week===n+1?'selected':''}>第 ${n+1} 周 · ${weeks[n]}</option>`).join('')}</select>
      <select aria-label="选项顺序" id="ordering" onchange="bankOrder(this.value)"><option value="shuffle" ${!bk.original?'selected':''}>打乱选项</option><option value="original" ${bk.original?'selected':''}>原卷顺序</option></select>
    </div>`;
  }

  // These algorithms occur in both of the 30-point workbook sections.
  function pairedTopic(q) {
    const other = group === 'program' ? 'fill' : 'program';
    if (!sets[other].some(item => item.id === q.id)) return '';
    return `<a class="paired-topic" href="${href(other,q.id)}">同一算法 · 练习${names[other]} ${q.id} →</a>`;
  }

  function showProgram() {
    const p = current();
    const from = p.id === 'fee' ? '补充变式 · 练习册 1.8 拓展' : `练习册 ${p.id} · 第 ${p.page} 页`;
    const cases = data.programTests[p.id];
    const check = `<details class="program-cases"><summary>边界样例自查</summary>
      <p class="small">先手算一次，再核对输入与预期输出。</p>${table([['输入','预期输出'],...cases])}</details>`;
    $('main').innerHTML = `<div class="row spread label"><span>${from}</span><span>${pos+1} / ${sets.program.length}</span></div>
      <h2>${esc(p.title)}</h2><p>${esc(p.task)}</p>${programBody(p,check)}${navigation(markButton())}${pairedTopic(p)}`;
    side();
  }

  function table(rows) {
    const row = (cells, tag) => '<tr>' + cells.map(value => `<${tag}>${esc(value)}</${tag}>`).join('') + '</tr>';
    return `<div class="walk"><table><thead>${row(rows[0],'th')}</thead><tbody>${rows.slice(1).map(cells => row(cells,'td')).join('')}</tbody></table></div>`;
  }

  // Compare tokens, not source code execution. Keep separated operators distinct (for example, < = and <=).
  function tokens(value) {
    let parts = value.match(/[a-zA-Z_]\w*|\d+\.?\d*|&&|\|\||[!<>=\/]=|\+\+|--|\S/g) || [];
    while (parts[0] === '(' && parts.at(-1) === ')' && parts.some(t => /\w/.test(t))) {
      let depth = 0;
      const end = parts.findIndex(t => {
        if (t === '(') depth++;
        if (t === ')') depth--;
        return depth === 0;
      });
      if (end !== parts.length-1) break;
      parts = parts.slice(1,-1);
    }
    return parts.join(' ');
  }

  function writeTask(q, status) {
    (entry().results ??= {})[q.key] = status;
    if (status === 'yes') delete state.wrong[q.key];
    else state.wrong[q.key] = true;
    if (state.exam.drafts) delete state.exam.drafts[q.key];
    render();
    $('fb')?.scrollIntoView({block:'nearest'});
  }

  function evaluate(q, values) {
    if (res) return;
    if (values) {
      const empty = values.findIndex(v => !v.trim());
      if (empty >= 0) {
        $('task-error').textContent = q.group === 'fill' ? '请先填完第 ' + (empty + 1) + ' 空。' : '请先写出程序输出。';
        $('task-form').querySelectorAll('input')[empty].focus();
        return;
      }
    }
    const matches = q.answers ? q.answers.map((allowed,i) => !!values && allowed.some(a => tokens(a) === tokens(values[i]))) :
      [!!values && values[0].trim().replace(/\s+/g,' ') === q.out];
    res = { values, matches, correct: matches.every(Boolean) };
    writeTask(q, res.correct ? 'yes' : 'no');
  }

  function taskForm(q) {
    const fill = q.group === 'fill', draft = state.exam?.drafts?.[q.key];
    const inputs = Array.from({length: fill ? q.answers.length : 1}, (_,i) =>
      `<label>${fill ? '<b>['+(i+1)+']</b>' : '<b>输出</b>'}
        <input class="field" type="text" maxlength="140" inputmode="text" spellcheck="false" autocomplete="off"
          autocapitalize="off" placeholder="${fill ? '填写第 '+(i+1)+' 空' : '多个数之间用空格分隔'}"
          aria-label="${fill ? '第 '+(i+1)+' 空' : '程序输出'}" value="${esc(draft?.[i] || '')}"></label>`).join('');
    return `<form id="task-form">
      ${inputs}
      <div class="task-help">${fill ? '每空只写缺少的部分，不加行末分号。按常见写法核对，可自行确认等价答案。' : '请按输出顺序作答。核对后可查看逐轮推演。'}</div>
      <div role="status" id="task-error"></div>
      <div class="tools"><button type="submit" class="primary">${fill ? '核对填空' : '核对输出'}</button>
      <button id="task-solution" type="button" class="plain">看解析</button></div>
    </form>`;
  }

  function feedback(q) {
    const { values, matches, correct, manual } = res;
    const heading = manual ? '已自行核对，记为掌握' : correct ? '答对了' : !values ? '已查看解析，待重练' :
      q.answers ? '部分写法与参考答案不同，已加入错题' : '输出有误，已加入错题';
    const rows = q.answers ? q.answers.map((allowed,i) =>
      `<div class="checked-line"><b>[${i+1}]</b><code>${esc(allowed[0])}</code>
        <span>${!values ? '参考写法' : matches[i] ? '✓ 一致' : '你的填写　' + esc(values[i])}</span></div>`).join('') :
      `<div>正确输出　<code>${esc(q.out)}</code></div>${values ? '<p>你的输出　'+esc(values[0])+'</p>' : ''}`;
    return `<section id="fb" role="status" class="feedback task-feedback ${correct ? '' : 'bad'}">
      <b>${heading}</b>${rows}<p>${esc(q.why)}</p>
      ${q.trace ? table(q.trace) : ''}
      ${!correct && q.answers && values ? '<button class="equivalent" type="button">已核对等价，标记为掌握</button>' : ''}</section>`;
  }

  function task(q, redo = false) {
    const fill = q.group === 'fill';
    const source = fill ? `练习册 ${q.id} · 第 ${program(q.id).page} 页 · 填空改编` :
      `第 ${Math.floor(data.read.indexOf(q)/2)+1} 组 · ${q.kind} · 自编`;
    const number = redo ? `错题重练 ${seen+1} / ${review.length}` : `${pos+1} / ${sets[group].length}`;
    const lines = fill ? q.code.split(/(\[\d+\])/).map(t =>
      /^\[\d+\]$/.test(t) ? `<mark>${t}</mark>` : hl(t)).join('') : hl(q.code);
    const button = res ? '<button id="task-retry" class="plain">重做本题</button>' : '';
    const switches = redo ? `<div class="tools">${button}<div class="spacer"></div>${res ? btn(seen+1===review.length ? '本轮小结' : '下一题 →','next()','primary') : ''}</div>` : navigation(button);
    $('main').innerHTML = `<div class="row spread label"><span>${source}</span><span>${number}</span></div>
      <h2>${q.title}</h2><p>${esc(q.question)}</p>
      <div class="code focus-code"><pre tabindex="0" aria-label="题目程序">${lines}</pre></div>
      ${res ? feedback(q) : taskForm(q)}${switches}${fill && !redo ? pairedTopic(q) : ''}`;
    if (res) {
      $('task-retry').onclick = () => { res = null; render(); $('task-form').querySelector('input').focus(); };
      const manual = $('fb').querySelector('.equivalent');
      if (manual) manual.onclick = () => {
        res.manual = res.correct = true;
        writeTask(q,'yes');
      };
    } else {
      const form = $('task-form');
      const values = () => Array.from(form.querySelectorAll('input'), field => field.value);
      form.oninput = () => {
        $('task-error').textContent = '';
        (entry().drafts ??= {})[q.key] = values();
        save();
      };
      form.onsubmit = event => { event.preventDefault(); evaluate(q, values()); };
      $('task-solution').onclick = () => evaluate(q, null);
    }
    if (redo) {
      $('side').innerHTML = '<section><h3>期末专项错题</h3><p>重新答对后移出错题本。查看解析的题会保留到下一轮。</p></section>' + route();
    } else {
      side();
    }
  }

  function show() {
    if (!group) overview();
    else if (isSingle()) bankShow(activeBank());
    else if (group === 'program') showProgram();
    else task(current());
  }

  return { init, show, side, bankTop, isSingle, activeBank, move, navigation, task, current, entry };
})();
