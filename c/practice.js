const $=s=>document.getElementById(s), labels=['逐行跟读','基础单选','每周选练','读程序','手写程序','错题重练','填空入门','原题库'],esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function hl(x){return x.split(/("(?:[^"\\]|\\.)*"|'[^']*'|\b(?:int|void|double|for|while|do|return|if|else|break|continue|float|char|case|switch|default|printf|scanf)\b|\b\d+(?:\.\d+)?\b)/g).map((z,i)=>i%2?'<span class="'+(/^["']/.test(z)?'str':/^\d/.test(z)?'num':'kw')+'">'+esc(z)+'</span>':esc(z)).join('')}
const code=x=>'<div class="code"><pre>'+hl(x)+'</pre></div>',btn=(s,call,c='',dis=false)=>'<button class="'+c+'" onclick="'+call+'" '+(dis?'disabled':'')+'>'+s+'</button>',pad=n=>String(n).padStart(2,'0');
let state={done:{},wrong:{},notes:{},wrote:{},watched:{}},saved=true,tab=0,lesson=0,step=0,qi=0,pi=0,mode=1,key='',res=null,review=[],seen=0;
try{let v=localStorage.getItem('c-finals-v3');if(v)Object.assign(state,JSON.parse(v))}catch{saved=false}
const qs=B.qs,abc='ABCDEFGHIJ',weeks=['数据类型','表达式','输入输出','选择结构','循环结构','函数应用','递归与作用域','数组与算法'];
const ranges=weeks.map((name,i)=>qs.map((q,j)=>q.w===i+1?j:-1).filter(j=>j>=0));
if(!state.bank)state.bank={pos:0,history:{},original:false,seed:(Math.random()*4294967295)>>>0};
const bk=state.bank;
let selected=[],override=false,summary=false;
function bankKey(i){return 'b'+i}
function tally(indices){
 const arr=indices.map(i=>bk.history[i]?.r);
 return {done:arr.filter(Boolean).length,ok:arr.filter(r=>r==='yes').length,no:arr.filter(r=>r==='no').length,read:arr.filter(r=>r==='read').length}
}
const allNums=qs.map((q,i)=>i),letters=a=>a.map(i=>abc[i]).join('、'),keyAns=q=>Array.from(q.a,c=>abc.indexOf(c));
function sequence(i){
 const q=qs[i],arr=q.opts.map((a,j)=>j);
 if(bk.original)return arr;
 let s=(bk.seed^Math.imul(i+1,0x6d2b79f5))>>>0;
 const rand=()=>{s=(s+0x6d2b79f5)>>>0;let x=Math.imul(s^(s>>>15),1|s);x^=x+Math.imul(x^(x>>>7),61|x);return ((x^(x>>>14))>>>0)/4294967296};
 const end=q.id==='3-19'?arr.length-2:arr.length-1;
 for(let j=end;j>0;j--){const k=Math.floor(rand()*(j+1));[arr[j],arr[k]]=[arr[k],arr[j]]}
 return arr
}
function mapped(order,indices){return letters(order.map((v,i)=>indices.includes(v)?i:null).filter(n=>n!==null))}
function clearBank(){selected=[];override=false;summary=false}
function bankAt(i,again=false){
 if(i<0||i>=qs.length)return;
 clearBank();tab=7;bk.pos=i;override=again;res=null;render();window.scrollTo(0,0)
}
function bankWeek(w){
 const rr=ranges[w-1];
 bankAt(rr.find(i=>!bk.history[i])??rr[0])
}
function untouched(start){
 for(let j=0;j<qs.length;j++){
  const i=(start+j)%qs.length;
  if(!bk.history[i])return i
 }
 return -1
}
function nextUnseen(){let i=untouched(bk.pos+1);if(i<0)bankSummary();else bankAt(i)}
function bankSummary(){clearBank();tab=7;summary=true;render();window.scrollTo(0,0)}
function bankRetry(){
 selected=[];override=true;res=null;render();window.scrollTo(0,0)
}
function bankOrder(v){bk.original=(v==='original');render()}
function bankAnswer(i,j){
 if(tab!==7&&tab!==5&&!finalExam.isSingle())return;
 if(res||(tab!==5&&!override&&bk.history[i]))return;
 const q=qs[i];
 if(j!==null&&j>=0){
  if(q.a.length>1){
   const el=document.getElementById('bo'+j);
   if(selected.includes(j))selected=selected.filter(v=>v!==j);else selected.push(j);
   el.classList.toggle('chosen',selected.includes(j));el.setAttribute('aria-pressed',String(selected.includes(j)));
   $('bsend').disabled=selected.length===0;
   $('bsel').textContent=selected.length?'已选 '+mapped(sequence(i),selected):'选出全部符合的项，再提交';
   return
  }
  selected=[j]
 }
 if(j===null)selected=[];
 if(j===-1&&!selected.length)return;
 const correct=selected.slice().sort((a,b)=>a-b).map(k=>abc[k]).join('')===q.a;
 let r=q.compare?'read':correct?'yes':'no';
 const rec={r,sel:selected.slice()};
 bk.history[i]=rec;key=bankKey(i);
 if(r==='no')state.wrong[key]=true;else delete state.wrong[key];
 override=false;res=rec;render();
 if($('fb'))$('fb').scrollIntoView({block:'nearest'});
}
function bankMove(i){
 if(tab===5){seen++;clearBank();res=null;render();window.scrollTo(0,0)}
 else if(finalExam.isSingle())finalExam.move(1);
 else if(i===qs.length-1)bankSummary();
 else bankAt(i+1)
}
function bankBlock([kind,s],ix){
 if(kind==='img'){
  const [alt,width,data]=B.figs[s];
  return '<div class="bdiagram"><img width="'+width+'" alt="'+esc(alt)+'" src="'+data+'"></div>'
 }
 if(kind==='c')return '<div class="code bcode"><pre tabindex="0" aria-label="题目程序">'+s.split('\n').map((line,n)=>'<span class="bline" data-no="'+(n+1)+'">'+(line?hl(line):' ')+'</span>').join('')+'</pre></div>';
 return '<div class="bstem '+(ix===0?'lead ':'')+(s.length>48||s.includes('\n')?'long':'')+'">'+esc(s)+'</div>'
}
function bankSide(i){
 const q=qs[i],rr=ranges[q.w-1],wn=tally(rr),all=tally(allNums),wmiss=Object.keys(state.wrong).filter(k=>k.startsWith('b')).length;
 let s='<section><h3>原题进度 <small>'+all.done+' / 145</small></h3><div class="rail"><div class="fine" style="width:'+100*all.done/145+'%"></div></div><p>答对 '+all.ok+'　待重练 '+wmiss+'　已对照 '+all.read+'</p><div class="row" style="margin-top:10px">'+btn('下一道未答','nextUnseen()','',all.done===145)+btn('查看进度','bankSummary()','plain')+'</div></section>';
 s+='<section><h3>第 '+q.w+' 周题号 <small>'+wn.done+' / '+rr.length+'</small></h3><div class="dotset">'+rr.map((v,k)=>{
  const r=bk.history[v]?.r;
  return btn(pad(k+1),'bankAt('+v+')',(v===i&&!summary?'here ':'')+({yes:'ok',no:'miss',read:'compare'}[r]||''))
 }).join('')+'</div><p class="sub">绿色已答对，橙色待重练，浅黄为已对照。点击题号可查看作答记录。</p></section>';
 s+='<section><h3>切换周次</h3><div class="bweeks">'+ranges.map((g,k)=>btn('第 '+(k+1)+' 周 <small>'+tally(g).done+'/'+g.length+'</small>','bankWeek('+(k+1)+')',q.w===k+1?'active':'')).join('')+'</div><p>选周会跳到该周第一道未答题。按“下一题”可以连续过完 8 周。</p></section>';
 s+='<section><h3>做题提示</h3><p>按原题号从头练，选项默认打乱。切换到原卷顺序可与老师的 PDF 逐项核对。</p><p>原卷标了多个答案的题按多选练习。标“仅对照”的题有歧义，可看原卷标记与解析，不计对错。</p><p>电脑可按数字 1–9、0 选项，左右方向键切题。</p></section>';
 $('side').innerHTML=s;
}
function bankSum(){
 const a=tally(allNums);
 $('main').innerHTML='<div class="label">原题库 · 共 8 周</div><h2>'+(a.done===145?'已经过完全部 145 道原题':'本轮已完成 '+a.done+' 题，还剩 '+(145-a.done)+' 题')+'</h2><div class="bsum"><strong>'+a.ok+'</strong> 题答对　 <strong>'+a.no+'</strong> 题待重练　 <strong>'+a.read+'</strong> 题已对照</div>'+ranges.map((rr,j)=>btn('<span>'+tally(rr).done+' / '+rr.length+'</span>第 '+(j+1)+' 周　'+weeks[j],'bankWeek('+(j+1)+')','route')).join('')+'<div class="tools">'+btn('返回原题','bankAt('+bk.pos+')')+(a.no?btn('重练错题','go(5)','primary'):'')+(a.done<145?btn('继续未答题 →','nextUnseen()','primary'):btn('返回第 1 题','bankAt(0)','plain'))+'</div>';
 bankSide(bk.pos)
}
function bankShow(i,redo=false){
 $('main').classList.add('bank');$('side').classList.add('bside');
 if(summary&&!redo){bankSum();return}
 const q=qs[i],order=sequence(i),ans=keyAns(q),multi=ans.length>1;
 const cur=redo?res:override?null:bk.history[i],done=!!cur;
 let b='';
 if(redo)b='<div class="label">错题重练　'+(seen+1)+' / '+review.length+'</div>';
 else if(finalExam.isSingle())b=finalExam.bankTop();
 else b='<div class="brow"><select aria-label="按周跳转" id="week" onchange="bankWeek(Number(this.value))">'+weeks.map((n,j)=>'<option value="'+(j+1)+'" '+(j+1===q.w?'selected':'')+'>第 '+(j+1)+' 周 · '+n+'</option>').join('')+'</select><select aria-label="选项顺序" id="ordering" onchange="bankOrder(this.value)"><option value="shuffle" '+(!bk.original?'selected':'')+'>打乱选项</option><option value="original" '+(bk.original?'selected':'')+'>原卷顺序</option></select><div class="bpos">原题库　'+(i+1)+' / 145</div></div><div class="rail bbar"><div class="fine" style="width:'+100*(i+1)/qs.length+'%"></div></div>';
 b+='<div class="bmeta"><strong>第 '+q.w+' 周 · 第 '+q.n+' 题</strong><em>'+(multi?'多选':'单选')+'</em>'+(q.compare?'<em class="dim">仅对照</em>':'')+(q.extra?'<em class="dim">'+esc(q.extra)+'</em>':'')+'<span>原卷第 '+q.p+(q.p!==q.end?'–'+q.end:'')+' 页</span></div>';
 b+=q.parts.map(bankBlock).join('');
 let short=q.opts.every(([ty,v])=>ty==='t'&&!v.includes('\n')&&v.replace(/[^\x00-\x7f]/g,'XX').length<=29),tight=short&&q.opts.every(([ty,v])=>v.replace(/[^\x00-\x7f]/g,'XX').length<=9);
 if(multi&&!done)b+='<div class="bprompt">原卷标出了多个答案，请把符合的项都选上。</div>';
 b+='<div class="bchoices '+(short?'short ':'')+(tight?'tight':'')+'">'+order.map((orig,j)=>{
  const [typ,val]=q.opts[orig],right=ans.includes(orig),checked=(done?cur.sel:selected).includes(orig);
  const cls=done?(right?'ok':checked?'miss':''):(checked?'chosen':'');
  const tag=done?(checked?(right?'已选':'你选的'):right?'标答':''):'';
  return '<button onclick="bankAnswer('+i+','+orig+')" id="bo'+orig+'" aria-pressed="'+checked+'" class="bopt '+cls+'" '+(done?'disabled':'')+'><span class="letter">'+abc[j]+'</span><span class="otxt '+(typ==='c'||!/[一-龥]/.test(val)||val.includes('行：')?'mono':'')+'">'+esc(val)+'</span><span class="tag">'+tag+'</span></button>'
 }).join('')+'</div>';
 if(!done&&multi)b+='<div class="bband"><span id="bsel" aria-live="polite">'+(selected.length?'已选 '+mapped(order,selected):'选出全部符合的项，再提交')+'</span><button id="bsend" class="primary" onclick="bankAnswer('+i+',-1)" '+(selected.length?'':'disabled')+'>提交多选</button></div>';
 if(done){
  let remark=cur.r==='read'?'仅供对照，不计对错':cur.r==='yes'?'答对了':cur.sel.length?'已加入错题':'已查看答案，待重练';
  b+='<div id="fb" role="status" class="feedback bfeedback '+(cur.r==='no'?'bad':q.compare?'compare':'')+'"><b>'+remark+'　·　本页标答 '+mapped(order,ans)+'</b><div class="small">'+(cur.sel.length?'你选了 '+mapped(order,cur.sel):'本题未作答')+(!bk.original?'　/　原卷标答 '+letters(ans):'')+'</div><p>'+esc(q.why)+'</p>'+(q.note?'<p class="extranote"><b>注意　</b>'+esc(q.note)+'</p>':'')+'</div>';
 }
 const label=redo?(seen===review.length-1?'本轮小结':'下一题'):i===qs.length-1?'本轮进度':q.w!==qs[i+1]?.w?'进入第 '+(q.w+1)+' 周':'下一题';
 if(finalExam.isSingle()){
   const retry=done?btn('重做本题','bankRetry()','plain'):btn('看解析','bankAnswer('+i+',null)','plain');
   b+=finalExam.navigation(retry);
 } else b+='<div class="tools btools">'+(!redo?btn('上一题','bankAt('+(i-1)+')','',i===0):'')+(done?btn('重做本题','bankRetry()','plain'):btn('看解析','bankAnswer('+i+',null)','plain'))+'<div class="spacer"></div>'+(done||!redo?btn((!done&&i<qs.length-1?'跳过':label)+' →','bankMove('+i+')',done?'primary':''):'')+'</div>';
 $('main').innerHTML=b;
 if(redo){$('side').innerHTML='<section><h3>错题重练</h3><p>这是原题库的错题，答对后自动移出。重练期间不会改变原题库的阅读位置。</p></section>'+route()}
 else if(finalExam.isSingle())finalExam.side();
 else bankSide(i);
}
document.addEventListener('keydown',ev=>{
 if(ev.defaultPrevented||(tab!==7&&!finalExam.isSingle())||summary||ev.altKey||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.repeat||ev.target.closest('#site-header,dialog,select,input,textarea,[contenteditable]')||document.querySelector('dialog[open]'))return;
 if((ev.key==='ArrowLeft'||ev.key==='ArrowRight')&&ev.target.closest('pre'))return;
 let idx='1234567890'.indexOf(ev.key);
 if(idx>=0&&ev.key.length===1){
  let j=sequence(finalExam.activeBank())[idx];if(j!==undefined){ev.preventDefault();$('bo'+j)?.click()}
 }else if(ev.key==='ArrowLeft'&&finalExam.isSingle()){ev.preventDefault();finalExam.move(-1)}
 else if(ev.key==='ArrowLeft'&&bk.pos>0){ev.preventDefault();bankAt(bk.pos-1)}
 else if(ev.key==='ArrowRight'){ev.preventDefault();bankMove(bk.pos)}
 else if(ev.key==='Enter'&&ev.target===document.body&&$('bsend')){ev.preventDefault();$('bsend').click()}
});


function save(){try{localStorage.setItem('c-finals-v3',JSON.stringify(state))}catch{saved=false}
$('save').textContent=saved?'练习记录和草稿只保存在当前浏览器中。在同一浏览器中再次访问本站，即可继续练习。':'当前环境不支持本地保存，离开页面前请自行复制草稿。'}
let quickReview = false;
function menu(){
 if(tab!==5) quickReview=false;
 // A visit from the shared mistake book must not displace the last regular exercise.
 if(tab!==8 && (tab!==5 || (!quickReview && review[seen] && state.wrong[review[seen]]))){
   state.where={tab,lesson,step,qi,pi};
   if(tab===5)state.where.reviewKey=review[seen];
 } else if (tab===5 && !quickReview && state.where?.tab===5) {
   state.where={tab:7,lesson,step,qi,pi};
 }
 $('nav').innerHTML=[7,0,1,3,6,4,2,5].map(i=>btn(labels[i]+'<small>'+[3,8,8,8,38,Object.keys(state.wrong).length,8,145][i]+'</small>','go('+i+')',tab===i?'on':'')).join('');
 $('nav').querySelector('.on')?.setAttribute('aria-current','page');
 $('stat').textContent='原题 '+tally(allNums).done+' / 145　·　自测 '+Object.keys(state.done).length+' / 32　·　已手写 '+Object.values(state.wrote).filter(Boolean).length+' / 38';
 save()
}
function go(i,n=0){clearBank();tab=i;res=null;qi=0;if(i===0){lesson=n;step=0}if(i===4)pi=n;if(i===5){review=Object.keys(state.wrong);seen=0}if((i>=1&&i<=3)||i===6){mode=i===6?4:i;let first=D.groups[mode-1].findIndex((v,j)=>!state.done[mode+'-'+j]);qi=first<0?0:first}render();window.scrollTo(0,0)}
const route=()=>'<section><h3>期末复习重点</h3>'+
  '<a class="route" href="#exam/program"><span>30 分</span>编程 · 分段、排序与查找</a>'+
  '<a class="route" href="#exam/fill"><span>30 分</span>填空 · 补全关键语句</a>'+
  '<a class="route" href="#exam/single"><span>30 分</span>单选 · 第 1–8 周</a>'+
  '<a class="route" href="#exam/read"><span>10 分</span>读程序 · 两类输出题</a>'+
  '<a class="go-next" href="#exam">查看考试安排与全部重点 →</a></section>'+
  '<section><details class="first-round"><summary>第一轮怎么练 · 90 分钟</summary>'+
  [0,1,3,6,4].map((i,j)=>btn('<span>'+[10,10,20,15,35][j]+' 分钟</span>'+
    ['跟着走三段代码','核对语法基础','独立写出输出','试填关键语句','默写典型题'][j],
    'go('+i+','+(i===4?7:0)+')','route '+(tab===i?'on':''))).join('')+
  '<p class="sub">语法和读程序还不稳时，先跟读，再做基础单选和输出题。</p></details></section>';
function render(){
 $('main').classList.remove('bank');$('side').classList.remove('bside');
 if(tab===8)finalExam.show();
 else if(tab===7)bankShow(bk.pos);
 else if(tab===5&&C_EXAM.tasks.has(review[seen]))finalExam.task(C_EXAM.tasks.get(review[seen]),true);
 else if(tab===5&&review[seen]?.startsWith('b'))bankShow(Number(review[seen].slice(1)),true);
 else if(tab===0)showStep();else if(tab===4)showProg();else quiz();menu()}
function changeStep(n){step=n;showStep();menu()}
function showStep(){
 let s=D.steps[lesson],r=s.rows[step],prev=s.rows[step-1],end=step===s.rows.length-1;if(end)state.watched[lesson]=true;
 $('main').innerHTML='<div class="tabs">'+D.steps.map((o,i)=>btn('<b>'+pad(i+1)+'</b>'+o.title,'go(0,'+i+')',i===lesson?'on':'')).join('')+'</div><div class="row spread"><h3>橙线标出刚执行的语句</h3><span class="qr">'+pad(step+1)+' / '+pad(s.rows.length)+'</span></div><div class="code ln"><pre>'+s.code.map((v,i)=>'<span class="line '+(i===r[0]?'hot':'')+'"><strong>'+pad(i+1)+'</strong>'+hl(v)+'</span>').join('')+'</pre></div><div class="vars" style="grid-template-columns:repeat('+s.heads.length+',1fr)">'+s.heads.map((v,i)=>'<div class="v '+((!prev||prev[i+1]!=r[i+1])&&r[i+1]!=='—'?'changed':'')+'">'+v+'<b>'+r[i+1]+'</b></div>').join('')+'</div><div class="explain" aria-live="polite">'+esc(r.at(-1))+'</div><div class="tools">'+btn('重来','changeStep(0)','plain',!step)+'<div class="spacer"></div>'+btn('上一步','changeStep('+(step-1)+')','',!step)+(end?(lesson<2?btn('下一段 →','go(0,'+(lesson+1)+')','primary'):btn('试做基础单选 →','go(1)','primary')):btn('下一步 →','changeStep('+(step+1)+')','primary'))+'</div>';
 $('side').innerHTML=route()+'<section><h3>读程序的三个动作</h3><p>1　给每个变量画一列，填上初值。</p><p>2　每次点下一步前，先猜哪一列会变。橙色底纹标出变化的值。</p><p>3　只有执行到 printf 才在“屏幕”一列记输出。横线表示还没有值或输出。</p></section>'
}

function jump(j){qi=j;res=null;render();window.scrollTo(0,0)}
function afterQuiz(){return mode===1?3:mode===3?6:Object.keys(state.wrong).length?5:4}
function next(){if(tab===5){clearBank();seen++;res=null;render();window.scrollTo(0,0);return}let g=D.groups[mode-1];if(qi+1<g.length)jump(qi+1);else{let i=g.findIndex((t,k)=>!state.done[mode+'-'+k]);if(i>=0)jump(i);else go(afterQuiz(),afterQuiz()===4?7:0)}}
const pick=C_EXAM.programGroups.flatMap(([, ...links])=>links.map(([id])=>id)).filter(id=>id!=='fee');
const indexOfId=id=>D.progs.findIndex(p=>p.id===id);
function seek(id){go(4,indexOfId(id))}
function answer(a){
 if(res)return;let q=D.groups[mode-1][qi],correct=q.opts?a===q.a:a!==null&&a.trim().split(/\s+/).join(' ')===q.out.trim().split(/\s+/).join(' ');
 if(a!==null&&!q.opts&&!a.trim()){$('ans').focus();$('err').textContent='先写出你认为的输出。';return}
 res={a,correct};state.done[key]=correct?'yes':'no';if(!correct)state.wrong[key]=true;else delete state.wrong[key];render();if($('fb'))$('fb').scrollIntoView({block:'nearest'});
}
function quiz(){
 if(tab===5&&seen>=review.length){let l=Object.keys(state.wrong).length;$('main').innerHTML='<div class="label">错题重练</div><h2>'+(l?'本轮结束，还有 '+l+' 题需要巩固。':review.length?'本轮错题已全部答对。':'目前没有待重练的题。')+'</h2><p>答错或主动查看答案的题会进入这里。独立答对一次后自动移出。</p><div class="tools">'+(l?btn('再做一轮','go(5)','primary'):btn('回到原题库','go(7)'))+btn('去手写程序','go(4,7)')+'</div>';$('side').innerHTML=route();return}
 if(tab===5){[mode,qi]=review[seen].split('-').map(Number)}
 key=mode+'-'+qi;let g=D.groups[mode-1],q=g[qi],n=tab===5?seen:qi,total=tab===5?review.length:g.length,done=g.filter((x,i)=>state.done[mode+'-'+i]).length,good=g.filter((x,i)=>state.done[mode+'-'+i]==='yes').length,letters='ABCD';
 let content='<div class="row spread label"><span>'+esc(q.src)+'</span><span class="mono">'+pad(n+1)+' / '+pad(total)+'</span></div><div class="rail"><div class="fine" style="width:'+100*(n+(res?1:0))/total+'%"></div></div><h2>'+esc(q.q)+'</h2>'+(q.code?code(q.code):'');
 if(q.opts)content+='<div class="qgrid">'+q.opts.map((v,i)=>btn('<span>'+letters[i]+'</span>'+esc(v),'answer('+i+')','option '+(res?(q.a===i?'ok':res.a===i?'miss':''):''),!!res)).join('')+'</div>';
 else content+=res?'<p class="small">你的输出　<code>'+esc(res.a??'未作答')+'</code></p>':'<form class="row" onsubmit="event.preventDefault();answer(document.getElementById(\'ans\').value)"><input class="field" aria-label="输出值" placeholder="多个数之间用空格隔开" id="ans" autocomplete="off"><button class="primary">核对输出</button></form><span id="err" class="small"></span>';
 let nm=tab===5?'本轮小结':done<g.length?'继续未答题':labels[afterQuiz()];
 if(res)content+='<div role="status" id="fb" class="feedback '+(res.correct?'':'bad')+'"><b>'+(res.correct?'答对了':'已加入错题')+'　'+(q.opts?'正确选项 '+letters[q.a]:'正确输出 <code>'+esc(q.out)+'</code>')+'</b><p>'+esc(q.why)+'</p></div>';
 content+='<div class="tools">'+(tab===5?'':btn('上一题','jump('+(qi-1)+')','',!qi))+(res?(q.ref?btn('同类题 '+q.ref,'seek(\''+q.ref+'\')','plain'):''):btn('看解析','answer(null)','plain'))+'<div class="spacer"></div>'+(res?btn((n+1===total?nm:'下一题')+' →','next()','primary'):tab!==5?btn('跳过','jump('+((qi+1)%total)+')','plain'):'')+'</div>';
 let side=tab===5?'<section><h3>错题重练</h3><p>这轮共 '+total+' 题。答对后移出错题，仍有困难的题留到下轮。</p></section>':'<section><h3>'+labels[tab]+'</h3><p style="margin-bottom:12px">已答 '+done+' / '+g.length+'　答对 '+good+' 题</p><div class="dotset">'+g.map((x,j)=>btn(pad(j+1),'jump('+j+')',(qi===j?'here ':'')+({yes:'ok',no:'miss'}[state.done[mode+'-'+j]]||''))).join('')+'</div><p class="sub">绿色为答对，橙色为待重练。点击题号即可重做。</p></section>';
 $('main').innerHTML=content;$('side').innerHTML=side+route();
}
// The regular worksheet and the exam route share all existing notebooks by program index.
function activeProgram() {
  return tab === 8 ? finalExam.current() : D.progs[pi];
}

function draft(value) {
  const p = activeProgram();
  if (p.id === 'fee') finalExam.entry().feeDraft = value;
  else state.notes[indexOfId(p.id)] = value;
  save();
}

function isMarked(p) {
  return p.id === 'fee' ? state.exam?.feeDone : state.wrote[indexOfId(p.id)];
}

function markButton() {
  const marked = isMarked(activeProgram());
  return `<button id="mark" class="${marked ? 'ok' : ''}" aria-pressed="${!!marked}" onclick="mark()">${marked ? '已默写 · 撤销' : '标记为已默写'}</button>`;
}

function mark() {
  const p = activeProgram(), marked = !isMarked(p);
  if (p.id === 'fee') finalExam.entry().feeDone = marked;
  else state.wrote[indexOfId(p.id)] = marked;
  menu();
  $('mark').textContent = marked ? '已默写 · 撤销' : '标记为已默写';
  $('mark').className = marked ? 'ok' : '';
  $('mark').setAttribute('aria-pressed', String(marked));
  if (tab === 8) finalExam.side();
}

function downloadC() {
  const a = document.createElement('a'), p = activeProgram();
  a.href = URL.createObjectURL(new Blob([p.code+'\n'], {type:'text/plain'}));
  a.download = 'practice-'+p.id+'.c';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}

function programBody(p, cases = '') {
  const note = p.id === 'fee' ? state.exam?.feeDraft : state.notes[indexOfId(p.id)];
  return `<div class="examples">
      <div><div class="small">样例输入</div><pre>${esc(p.input)}</pre></div>
      <div><div class="small">样例输出</div><pre>${esc(p.output)}</pre></div>
    </div>
    <p class="small" style="margin-bottom:7px">先在纸上或下方默写，再展开提示和答案。草稿区不编译，也不自动评分。</p>
    <textarea spellcheck="false" class="field" aria-label="程序草稿" rows="7" oninput="draft(this.value)" placeholder="#include &lt;stdio.h&gt;&#10;int main(void) {&#10;    &#10;}">${esc(note||'')}</textarea>
    <details><summary>给我一点提示</summary><p>${esc(p.hint)}</p></details>
    ${cases}
    <details><summary>对照参考程序</summary>${code(p.code)}${btn('下载这题的 .c 文件','downloadC()','plain')}</details>`;
}

function showProg() {
  const p = D.progs[pi], idx = pick.indexOf(p.id);
  const cats = ['选择结构','循环结构','函数应用','递归函数','一维数组','排序算法','查找算法'];
  $('main').innerHTML = `<div class="row spread">
      <div class="label">练习册第 ${p.page} 页 · ${cats[Number(p.id[0])-1]}</div>
      <span class="small">${pi+1} / ${D.progs.length}</span>
    </div><select aria-label="选择典型程序" onchange="go(4,Number(this.value))">${D.progs.map((t,i)=>
      `<option value="${i}" ${pi===i?'selected':''}>${t.id}　${esc(t.title)}</option>`).join('')}</select>
    <h2>${esc(p.task)}</h2>${programBody(p)}
    <div class="skip">${markButton()}
      ${btn('上一题','go(4,'+(pi-1)+')','',pi===0)}
      ${btn('下一题','go(4,'+(pi+1)+')','',pi===D.progs.length-1)}
      ${idx>=0 && idx<pick.length-1 ? btn('下一道重点题 →',"seek('"+pick[idx+1]+"')",'primary') : ''}
    </div>`;
  $('side').innerHTML = `<section><h3>期末编程重点</h3>
      <p>先写分段收费，再试三档收费变式。排序要区分交换时机，二分查找要检查区间端点。</p>
      <a class="go-next" href="#exam/program/fee">练习多级分段收费 →</a>
      ${pick.map(id=>btn(id+'　'+D.progs[indexOfId(id)].title,"seek('"+id+"')",'route '+(id===p.id?'on':''))).join('')}
    </section>
    <section><h3>按章节跳转</h3><div class="btnrow">${cats.map((s,i)=>btn(s,"seek('"+(i+1)+".1')")).join('')}</div></section>`;
}

// Shortcut links take priority once. A refresh then resumes the saved exercise.
function openPractice() {
  const link = new URL(location.href);
  const params = link.searchParams;
  const question = qs.findIndex(q => q.id === params.get('q'));
  const quiz = /^([1-4])-([0-7])$/.exec(params.get('quiz') || '');
  const action = params.get('mode');
  const drill = params.get('drill');
  if (params.has('q') || params.has('quiz') || params.has('mode') || params.has('drill')) {
    for (const key of ['q', 'quiz', 'mode', 'drill']) params.delete(key);
    try { history.replaceState(history.state, '', link.href) } catch {}
  }

  const loc = state.where;
  if (loc) {
    lesson = loc.lesson ?? 0;
    step = loc.step ?? 0;
    pi = loc.pi ?? 0;
    qi = loc.qi ?? 0;
  }
  if (action === 'wrong') {
    const target = C_EXAM.tasks.has(drill) ? drill : question >= 0 ? bankKey(question) : quiz?.[0];
    const keys = Object.keys(state.wrong);
    const start = Math.max(0, keys.indexOf(target));
    review = keys.slice(start).concat(keys.slice(0, start));
    quickReview = true;
    tab = 5;
    return render();
  }
  if (question >= 0) return bankAt(question);
  if (quiz) {
    mode = Number(quiz[1]);
    tab = mode === 4 ? 6 : mode;
    return jump(Number(quiz[2]));
  }
  if (action === 'bank') return go(7);
  if (action === 'next') {
    const i = untouched(bk.pos);
    return i < 0 ? bankSummary() : bankAt(i);
  }

  if (!loc || loc.tab === 7 || (loc.tab === 5 && !Object.keys(state.wrong).length)) {
    tab = 7;
  } else if (loc.tab === 5) {
    tab = 5;
    review = Object.keys(state.wrong);
    seen = Math.max(0, review.indexOf(loc.reviewKey));
  } else if ([0, 1, 2, 3, 4, 6].includes(loc.tab)) {
    ({tab, lesson, step, qi, pi} = loc);
    mode = tab === 6 ? 4 : tab;
  }
  render();
}

finalExam.init();
