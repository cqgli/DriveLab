// Instrument a temporary C++17 copy. Each selected expression is evaluated
// once by Clang, including short circuiting. Never use this copy for grading.
function instrument14(source) {
  if(source.length>24000 || /\b(?:constexpr|consteval)\s+\w+\s+\w+\s*\(|\bR"|^\s*#\s*(?:define|if|line)\b/m.test(source))return null;
  const clean=mask13(source);
  if(/\boperator\s*(?:&&|\|\|)|\bdl_watch14\b/.test(clean))return null;
  const sites=[],edits=[];
  const lineAt=i=>clean.slice(0,i).split('\n').length;
  function site(start,end,kind) {
    const raw=source.slice(start,end),offset=raw.length-raw.trimStart().length;
    sites.push({line:lineAt(start+offset),start:start+offset,end:start+raw.trimEnd().length,
      text:raw.trim().replace(/\s+/g,' ').slice(0,130),kind});
    return sites.length-1;
  }
  function closing(open) {
    let depth=0;
    for(let i=open;i<clean.length && i<=open+1400;i++){
      if(clean[i]==='(')depth++;
      if(clean[i]===')' && --depth===0)return i;
    }
    return -1;
  }
  // Only split top-level built-in logical expressions. Preserve the original
  // operator order and let C++ decide whether the right operand runs.
  function wrap(start,end,kind,depth=0) {
    const raw=source.slice(start,end),masked=clean.slice(start,end);
    let expr=raw;
    if(depth<5 && kind!=='赋值' && !/[?,{};]|(?<![=!<>])=(?!=)/.test(masked)) {
      let level=0,parts=0;
      const first=start+masked.search(/\S/);
      if(first>=start && clean[first]==='(' && closing(first)===start+masked.trimEnd().length-1) {
        return source.slice(start,first+1)+wrap(first+1,closing(first),kind,depth+1)+source.slice(closing(first),end);
      }
      let part=start;
      const pieces=[];
      for(let i=start;i<end;i++){
        const c=clean[i];
        if(c==='(' || c==='[')level++;
        else if(c===')'||c===']')level--;
        else if(!level && (c==='|'||c==='&') && clean[i+1]===c) {
          pieces.push(wrap(part,i,'子条件',depth+1),c+c);
          parts++;
          part=i+2;i++;
        }
      }
      if(parts)expr=pieces.join('')+wrap(part,end,'子条件',depth+1);
    }
    const id=site(start,end,kind);
    if(['返回值','赋值','返回项','初始值'].includes(kind))return 'dl_watch14::value('+id+', ('+expr+'))';
    return 'dl_watch14::value('+id+', static_cast<bool>('+expr+'))';
  }
  function insert(start,end,kind,allowList=false) {
    if(start<0 || end<=start || end-start>1000 || !clean.slice(start,end).trim() ||
      (!allowList && /[{};]/.test(clean.slice(start,end))) || /^\s*(?:auto|const|int|bool|unsigned|char|long|short)\s+\w+/.test(clean.slice(start,end)) ||
      edits.some(e=>start<e.end && end>e.start))return;
    edits.push({start,end,code:' '+wrap(start,end,kind)});
  }
  for(const match of clean.matchAll(/\b(if|while|for)\s*\(/g)){
    if(sites.length>=48)break;
    const open=match.index+match[0].length-1,end=closing(open);
    if(end<0)continue;
    if(match[1]==='for'){
      const semis=[...clean.slice(open+1,end).matchAll(/;/g)];
      if(semis.length===2)insert(open+2+semis[0].index,open+1+semis[1].index,'循环条件');
    }else insert(open+1,end,match[1]==='if'?'分支条件':'循环条件');
  }
  for(const match of clean.matchAll(/\breturn\b([^;{}]{1,1000});/g)){
    if(sites.length>=48)break;
    insert(match.index+6,match.index+match[0].length-1,'返回值');
  }
  // Brace-initialized vector results need their original context. Observe
  // the individual arguments, keeping commas inside function calls intact.
  for(const match of clean.matchAll(/\breturn\s*\{([^;{}]{1,800})\}\s*;/g)){
    if(sites.length>=48)break;
    const start=match.index+match[0].indexOf('{')+1;
    let depth=0,part=start;
    for(let i=start;i<=start+match[1].length;i++){
      const c=clean[i];
      if(c==='(' || c==='[')depth++;
      if(c===')' || c===']')depth--;
      if(!depth && (c===',' || c==='}')){
        insert(part,i,'返回项');
        part=i+1;
      }
    }
  }
  for(const match of clean.matchAll(/\breturn\s+(?:std::)?(?:min|max)\s*\(\s*\{[^;{}]+\}\s*\)[^;{}]*;/g)){
    if(sites.length>=48)break;
    insert(match.index+6,match.index+match[0].length-1,'返回值',true);
  }
  for(const match of clean.matchAll(/(?:^|[;{}])\s*(?:const\s+)?(?:int|long(?:\s+long)?|unsigned|bool|char|short|auto|T)\s+\w+\s*=(?!=)([^;{}]{1,500})(?=;)/g)){
    if(sites.length>=48)break;
    const end=match.index+match[0].length;
    if(!/[,]/.test(match[1].replace(/\([^()]*\)/g,'')))insert(end-match[1].length,end,'初始值');
  }
  // Standalone assignments only. Do not read potentially uninitialized locals
  // before the assignment or change an if/else body into two statements.
  for(const match of clean.matchAll(/(?:^|[;{}])\s*([a-zA-Z_]\w*\s*(?:[+\-*/%&|^]?=(?!=))[^;{}]{1,500})(?=;)/g)){
    if(sites.length>=48)break;
    const end=match.index+match[0].length;
    insert(end-match[1].length,end,'赋值');
  }
  if(!edits.length)return null;
  let copy=source;
  for(const change of edits.sort((a,b)=>b.start-a.start)){
    copy=copy.slice(0,change.start)+change.code+copy.slice(change.end);
  }
  const header=`#include <cstdio>
#include <type_traits>
#include <utility>
namespace dl_watch14 {
inline unsigned recorded = 0;
template <typename T> decltype(auto) value(unsigned id, T&& item) {
    using U = std::decay_t<T>;
    if (recorded < 120) {
        ++recorded;
        if constexpr (std::is_same_v<U, bool>) {
            std::fprintf(stderr, "\\n@dl14/%u/%s\\n", id, item ? "true" : "false");
        } else if constexpr (std::is_integral_v<U> && std::is_unsigned_v<U>) {
            std::fprintf(stderr, "\\n@dl14/%u/%llu\\n", id, static_cast<unsigned long long>(item));
        } else if constexpr (std::is_integral_v<U>) {
            std::fprintf(stderr, "\\n@dl14/%u/%lld\\n", id, static_cast<long long>(item));
        } else {
            std::fprintf(stderr, "\\n@dl14/%u/hit\\n", id);
        }
    }
    return std::forward<T>(item);
}
}
#line 1 "exercise.cpp"
`;
  return {code:header+copy,sites};
}

function readEvents14(plan, original, replay) {
  if(!replay || replay.exit!==original.exit || norm10(replay.text)!==norm10(original.text))return [];
  const events=[];
  for(const match of replay.err.matchAll(/^@dl14\/(\d+)\/(true|false|hit|-?\d+)$/gm)){
    const id=Number(match[1]),site=plan.sites[id];
    if(site && events.length<120)events.push({...site,id,value:match[2]});
  }
  return events;
}

function explain14(k, input, want, events) {
  const ret=events.filter(e=>e.kind==='返回值').at(-1);
  const facts=[];
  if(k==='digit' && input){
    const code=input.charCodeAt(0);
    facts.push('字符 '+input+' 的 ASCII 值为 '+code+'。数字字符范围为 48 到 57，所以这次应返回 '+(want==='1'?'true':'false')+'。');
  }
  const left=events.find(e=>e.kind==='子条件' && (e.value==='true'||e.value==='false'));
  if(left){
    const parent=events.find(e=>e.start<=left.start && e.end>=left.end && e.kind!=='子条件');
    if(parent && !/[?]/.test(parent.text)){
      const op=parent.text.includes('||') && !parent.text.includes('&&')?'||':
        parent.text.includes('&&') && !parent.text.includes('||')?'&&':'';
      if(op && left.value===(op==='||'?'true':'false') && parent.text.startsWith(left.text)){
        facts.push('第 '+left.line+' 行的左侧已经是 '+left.value+'，'+op+' 会短路，右侧这一次没有执行。');
      }
    }
  }
  if(['number','strict','commit','tmpl'].includes(k)){
    const digits=k==='commit'?input.split('\n')[1]:k==='tmpl'?input.split(/\s+/)[1]:input;
    const writes=events.filter(e=>e.kind==='赋值' && /\*\s*10\b/.test(e.text));
    const tests=events.filter(e=>e.kind==='循环条件');
    if(digits && /^\d+$/.test(digits) && tests.length && new Set(tests.map(e=>e.id)).size===1 &&
        tests.at(-1).value==='false' && writes.length===tests.length-1 && writes.length<digits.length){
      facts.push('输入有 '+digits.length+' 位，第 '+tests[0].line+' 行的循环只进入了 '+writes.length+' 次。如果一轮处理一位，请检查循环结束条件。');
    }
    if(digits && writes.length && new Set(writes.map(e=>e.id)).size===1 && writes.length===digits.length && /^\d{1,10}$/.test(digits)){
      const i=writes.findIndex((e,j)=>e.value!=='hit' && Number(e.value)!==Number(digits.slice(0,j+1)));
      if(i>=0)facts.push('按逐位十进制累积，第 '+(i+1)+' 位后应得到 '+Number(digits.slice(0,i+1))+'。第 '+writes[i].line+' 行第 '+(i+1)+' 次赋值却得到 '+writes[i].value+'，先检查这一轮的乘法和字符转换。');
    }
  }
  if(ret && ret.value==='false' && want.startsWith('1') && events.at(-2)?.kind==='分支条件' && events.at(-2).value==='true'){
    facts.push('返回 false 前，第 '+events.at(-2).line+' 行的条件成立。对照期望结果，先检查这次是否应进入该分支。');
  }
  if(ret)facts.push('本次最后记录的返回语句在第 '+ret.line+' 行'+(ret.value==='hit'?'。':'，返回表达式的值为 '+ret.value+'。'));
  const items=events.filter(e=>e.kind==='返回项');
  if(items.length && items.every(e=>e.value!=='hit')){
    const expected=want.trim().split(/\s+/);
    const mismatch=items.findIndex((e,i)=>(e.value==='true'?'1':e.value==='false'?'0':e.value)!==expected[i]);
    if(items.length===expected.length && mismatch>=0)facts.push('第 '+items[mismatch].line+' 行返回列表的第 '+(mismatch+1)+' 项为 '+items[mismatch].value+'，对应期望输出为 '+expected[mismatch]+'。检查这一项使用的变量和计算顺序。');
  }
  if(!facts.length)facts.push('按执行顺序检查分支与写入值，寻找第一次偏离预期的位置。');
  if(events.length===120)facts.push('已达到 120 条记录上限，后续步骤未显示。');
  return facts.join(' ');
}

function replay14({host,area,q,source,result,first,automatic=true}) {
  if(first<0 || !result.outputs?.[first] || result.outputs[first].exit || !host.isConnected)return;
  const plan=instrument14(source);
  if(!plan){
    const note=document.createElement('p');
    note.textContent='这段代码没有可安全追踪的表达式，已保留原始测试与排查建议。';
    host.append(note);
    return;
  }
  const box=document.createElement('section');
  box.className='trace14';
  const [input,want]=q.cases[first];
  const title=document.createElement('strong'),summary=document.createElement('p');
  title.textContent='执行分析 · 测试 '+(first+1);
  const run=document.createElement('button');
  run.type='button';run.textContent='分析这组输入';
  box.append(title,summary,run);host.append(box);
  const active=()=>box.isConnected && area.value===source;
  function start(){
    if(!active() || busy10 || run.disabled)return;
    if(area!==$('code10') && $('status10').textContent==='等待停笔…'){
      summary.textContent='请先等主编辑器完成自动评测。';return;
    }
    run.disabled=true;
    summary.textContent='正在本地副本中追踪条件、赋值和返回值…';
    const current=host.querySelectorAll('button');
    const locked=[...current].filter(b=>b!==run && b.textContent.startsWith('试验 '));
    locked.forEach(b=>b.disabled=true);
    const main=$('run10'),mini=$('try11'),restore=$('reset10');
    if(area!==$('code10'))restore.disabled=true;
    if(mini)mini.disabled=true;
    if(area!==$('code10'))$('code10').readOnly=true;
    main.disabled=true;
    const cancel=document.createElement('button');
    cancel.type='button';cancel.className='stop14';cancel.textContent='停止分析';
    run.hidden=true;box.append(cancel);
    function release(){
      cancel.remove();
      main.disabled=false;
      restore.disabled=false;
      if(mini)mini.disabled=false;
      if(area!==$('code10') && $('code10'))$('code10').readOnly=false;
      locked.forEach(b=>b.disabled=false);
      run.disabled=false;run.hidden=false;
      area.removeEventListener('input',stop);
    }
    function stop(){
      if(busy10)unload10();
      release();
      summary.textContent='已停止分析，原始评测结果不变。';
    }
    area.addEventListener('input',stop,{once:true});
    cancel.onclick=stop;
    run10(plan.code+q.driver,[input],()=>{},v=>{
      release();
      if(!active())return;
      const events=readEvents14(plan,result.outputs[first],v.outputs?.[0]);
      if(!events.length){
        summary.textContent='未获得与原输出一致的执行记录。请以上方原始评测为准。';
        return;
      }
      run.remove();
      summary.textContent=explain14(q.id,input,want,events);
      const list=document.createElement('div');
      list.className='steps14';
      for(const event of events){
        const line=document.createElement('button');
        line.type='button';
        line.textContent='第 '+event.line+' 行 · '+event.kind+'　'+event.text+'　→ '+(event.value==='hit'?'已执行':event.value);
        line.onclick=()=>{
          if(!active())return;
          area.focus();
          area.setSelectionRange(event.start,event.end);
          area.scrollTop=Math.max(0,(event.line-3)*parseFloat(getComputedStyle(area).lineHeight));
        };
        list.append(line);
      }
      box.append(list);
    });
  }
  run.onclick=start;
  if(automatic)start();
}
