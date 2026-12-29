const key10='drivelab-cpp-v1';
let bank10={drafts:{},passed:{},auto:false},worker10=null,busy10=null,delay10=0,limit10=0,idle10=0;
try{const raw=JSON.parse(localStorage.getItem(key10));if(raw?.passed&&raw.drafts)bank10=raw}catch{}
function save10(){
 try{localStorage.setItem(key10,JSON.stringify(bank10));return true}
 catch{$('storage').textContent='无法保存，请下载代码';return false}
}
function stageKey10(p,s){return (p?'e':'d')+two9(s+1)}
const small10={tmpl:'tmpl',vec:'vec',file:'file',bad:'d01',binary:'d02',ring:'e03',crc:'e04',irq:'e06',bridge:'e09',linkE:'e10'};
const stage10=k=>k.length===3&&/^[de][0-9]{2}$/.test(k)?allStages9[(k[0]==='e'?10:0)+Number(k.slice(1))-1]:row9(k);
function chip10(p,s){
 const k=stageKey10(p,s);
 return '<a class="judgeLink10" href="#judge-'+k+'"><span class="circle9">&lt;/&gt;</span>C++ 自动评测 · '+problems10[k].name+'<small>'+(bank10.passed[k]?'已通过':'写代码')+'</small></a>'
}
function unload10(){
 clearTimeout(delay10);clearTimeout(limit10);clearTimeout(idle10);
 if(busy10){worker10?.terminate();worker10=null;busy10=null}
 if(worker10)idle10=setTimeout(()=>{worker10?.terminate();worker10=null},120000)
}
function run10(source,inputs,progress,finish){
 unload10();clearTimeout(idle10);
 const fail=message=>{unload10();finish({type:'error',message})};
 if(!window.Worker||!window.WebAssembly||!window.DecompressionStream||location.protocol==='file:'){
  finish({type:'error',message:'请从网站链接打开，并使用支持 WebAssembly 和 gzip 解压的新版浏览器。'});return
 }
 try{
  const cold=!worker10;
  if(!worker10)worker10=new Worker('./clang22/judge.js?v=13',{type:'module'});
  busy10=worker10;
  progress(cold?'正在启动编译器，首次加载约 27 MB…':'正在编译 C++17…');
  limit10=setTimeout(()=>fail('编译或加载超时，请检查网络并重试。'),cold?150000:35000);
  worker10.onerror=e=>fail('编译器启动失败，请刷新后重试。 '+(e.message||''));
  worker10.onmessage=e=>{
   if(e.target!==busy10)return;
   const v=e.data;
   if(v.type==='progress'){progress(v.text);return}
   if(v.type==='running'){
    clearTimeout(limit10);progress('正在运行 '+inputs.length+' 组测试…');
    limit10=setTimeout(()=>fail('运行超时（4 秒）。请检查循环退出条件或递归深度。'),4000);return
   }
   if(v.type==='error'&&v.phase!=='compile'){unload10()}else{busy10=null;unload10()}
   finish(v)
  };
  worker10.postMessage({source,inputs})
 }catch(e){fail('编译器无法启动。'+String(e))}
}
const norm10=x=>String(x).trim().replace(/\s+/g,' ');
function judgeHTML10(k,mode='normal'){
 const q=question11(k,mode);
 return '<section class="judge10"><div class="line"><h3>C++17 · '+q.name+'</h3><span class="tag">'+q.cases.length+' 组测试</span></div><p>'+esc(q.desc)+'</p><details><summary>查看样例和测试入口</summary><p>输入</p><pre>'+esc(q.cases[0][0])+'</pre><p>期望输出</p><pre>'+esc(q.cases[0][1])+'</pre><p>只写指定函数，系统自动添加 main。按空白分隔比较结果，调试信息可以写到 cerr。</p><pre>'+esc(q.driver)+'</pre></details><div class="tools10"><span>exercise.cpp</span><button id="get10">下载代码</button><button id="reset10">恢复模板</button></div><textarea spellcheck="false" id="code10" wrap="off" aria-label="C++17 代码编辑器"></textarea><div class="line commands10"><button class="primary" id="run10">运行并评测</button><label><input type="checkbox" id="auto10"> 停笔 2 秒自动评测</label><small id="save10"></small></div><small class="notice13">'+(mode==='normal'?'答错时会在本机用首个失败输入追踪代码。点执行步骤可定位原语句。':'本轮独立作答，不显示代码提示。')+'</small><div id="status10" role="status" aria-live="polite"></div><div id="results10"></div><div id="next10" class="actions"></div><details><summary>编译环境与限制</summary><p>首次按需下载约 27 MB。使用 <a href="clang22/NOTICE.txt" target="_blank" rel="noopener">YoWASP Clang 与 WASI</a>，在浏览器编译和运行，代码与草稿留在本机。支持 C++17 单文件标准库练习，禁用异常。内存上限 64 MiB，每组输出上限 64 KiB，整轮执行限时 4 秒。真实文件、Linux、ROS 2 与板卡仍按任务单验收。</p></details></section>'
}
function bind10(k,inline=false,mode='normal'){
 const slot=mode==='normal'?k:mode==='exam'?examSlot12(k):mode+'-'+k;
 const q=question11(k,mode),area=$('code10'),button=$('run10'),status=$('status10'),results=$('results10'),auto=$('auto10');
 if(mode==='blind'&&school11.round[k]!==day11()){if(bank10.passed[slot])delete bank10.drafts[slot];delete bank10.passed[slot];school11.round[k]=day11();save11();save10()}
 area.value=bank10.drafts[slot]??q.code;coach11(k,mode);auto.checked=!!bank10.auto;
 if(mode==='exam'){auto.checked=false;auto.parentElement.hidden=true}
 const message=(txt,cls='')=>{status.textContent=txt;status.className=cls};
 function updateNext(){
  if(mode==='exam'){finish12(k);return}
  if(!inline||mode!=='normal'){after11(k,mode);return}
  $('next10').innerHTML=finished9(custom9)?next9(custom9):'<button class="soft" id="evidence10">记录工程验收</button>';
  if($('evidence10'))$('evidence10').onclick=()=>$('note9').focus();
 }
 if(bank10.passed[slot]){message('上次提交全部通过 · '+q.cases.length+' / '+q.cases.length,'pass10');updateNext()}
 function ready(){button.textContent='运行并评测';area.readOnly=false;button.classList.remove('stop10')}
 function changed(){
  $('why11').querySelector('.trace14 .stop14')?.click();
  $('why11').replaceChildren();
  button.disabled=false;
  if(busy10){unload10();ready()}
  clearTimeout(delay10);
  bank10.drafts[slot]=area.value;delete bank10.passed[slot];
  if(mode==='normal'){
   invalidate11(k);
   if(inline){
    const g=menu9(custom9);$('tasks').innerHTML=g.rows;scroll9($('tasks'));
    $('progress').textContent=g.score+' / '+g.total+' 完成';$('bar').style.width=g.score*100/g.total+'%';
   }
  }
  if(!inline){
   const selected=document.querySelector('.labMenu .labItem[aria-current=true]');
   if(selected)selected.textContent=selected.textContent.replace(' ✓','')
  }
  $('save10').textContent=save10()?'已保存':'请下载备份';
  results.replaceChildren();$('next10').replaceChildren();message('');
  if(auto.checked&&area.value.trim()){message('等待停笔…');delay10=setTimeout(submit,2000)}
 }
 function submit(){
  if(button.disabled)return;
  $('why11').replaceChildren();
  clearTimeout(delay10);
  if(busy10){unload10();ready();message('已停止，本次不计入结果。');return}
  if(mode==='exam'&&!allowed12(k)){message('本轮已经结束，草稿已保留。');return}
  if(!area.value.trim()||area.value.length>50000){message('请填写代码，最多 50000 个字符。');return}
  button.textContent='停止';button.classList.add('stop10');
  results.replaceChildren();$('next10').replaceChildren();
  const attempted=area.value;
  if(mode==='exam')examSubmit12(k);
  run10(attempted+q.driver,q.cases.map(c=>c[0]),message,v=>{
   if(!area.isConnected||area.value!==attempted)return;
   ready();
   if(v.type==='error'){
    if(mode==='exam')examResult12(k,false);
    else if(['compile','run'].includes(v.phase)||/运行超时/.test(v.message))attempt11(k,mode,false,v.message,-1,v,attempted,q);
    message((v.phase==='compile'?'编译失败\n':v.phase==='run'?'运行错误\n':'')+v.message,'fail10');return
   }
   const lines=v.outputs.map(({text,exit,err},i)=>{
    const [input,want]=q.cases[i],ok=exit===0&&norm10(text)===norm10(want);
    return {ok,summary:(ok?'通过':'未通过')+' · 测试 '+(i+1),data:'输入\n'+(input||'（空）')+'\n期望\n'+(want||'（空）')+'\n实际\n'+(text.trim()||'（无输出）')+(exit?'\n退出码 '+exit:'')+(err?'\n调试信息\n'+err:'')}
   });
   const n=lines.filter(x=>x.ok).length,first=lines.findIndex(x=>!x.ok);
   results.innerHTML=lines.map((l,i)=>'<details class="'+(l.ok?'pass10':'fail10')+'" '+(i===first?'open':'')+'><summary>'+l.summary+'</summary><pre>'+esc(l.data)+'</pre></details>').join('')+(v.diagnostics?'<details><summary>编译提示</summary><pre>'+esc(v.diagnostics)+'</pre></details>':'');
   const pass=n===q.cases.length;
   message((pass?'全部通过':'还有 '+(q.cases.length-n)+' 组未通过')+' · '+n+' / '+q.cases.length,pass?'pass10':'fail10');
   bank10.drafts[slot]=attempted;bank10.passed[slot]=pass;save10();
   if(mode==='exam')examResult12(k,pass);
   else attempt11(k,mode,pass,lines[first]?.data||'',first,v,attempted,q);
   if(mode==='normal' && first>=0)replay14({host:$('why11'),area,q,source:attempted,result:v,first,automatic:!auto.checked});
   if(first>=0)results.scrollTop=Math.max(0,results.children[first].offsetTop-results.offsetTop);
   if(pass){
    if(inline&&['tmpl','vec','file','bad'].includes(custom9)){
     const field=uid9(custom9);book.checks[field]=true;book.modes9??={};book.modes9[custom9]='浏览器评测';persist();
     $('mode9').value='浏览器评测';
     const g=menu9(custom9);$('tasks').innerHTML=g.rows;scroll9($('tasks'));$('progress').textContent=g.score+' / '+g.total+' 完成';$('bar').style.width=g.score*100/g.total+'%';
    }
    updateNext()
   }
  })
 }
 auto.onchange=()=>{bank10.auto=auto.checked;save10();clearTimeout(delay10);if(!auto.checked&&status.textContent==='等待停笔…')message('')};
 area.oninput=changed;
 area.onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();area.setRangeText('    ',area.selectionStart,area.selectionEnd,'end');changed()}else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&!busy10){e.preventDefault();submit()}};
 button.onclick=submit;
 $('get10').onclick=()=>download(k+'.cpp',area.value+q.driver);
 $('reset10').onclick=()=>{if(area.value===q.code||confirm('恢复初始模板会替换本题草稿，确认恢复？')){area.value=q.code;changed();clearTimeout(delay10);message('已恢复模板')}};
}
function mount10(id){
 const k=small10[id],r=row9(id);
 if(!r)return;
 if(k){
  const pane=$('lesson'),anchor=pane.querySelector('.gate');
  anchor.insertAdjacentHTML('beforebegin',ladder11(k)+judgeHTML10(k));
  if(['tmpl','vec','file','bad'].includes(id))$('mark9').parentElement.remove();
  bind10(k,true)
 }else if(r.list.at(-1)===id)$('lesson').insertAdjacentHTML('beforeend',chip10(r.p,r.s))
}
function classic10(n,full,want){
 const area=$('labCode'),actions=document.querySelector('.labActions'),result=$('labFeedback');
 const intro=document.querySelector('.labMain>p');
 intro.textContent='在下方编辑 C++17，点击运行并评测。编译器首次加载约 27 MB。';
 document.querySelector('.labMain .limit').textContent='浏览器执行本关的测试入口。项目阶段挑战另有多组独立输入。';
 const run=document.createElement('button');run.className='primary';run.textContent='运行并评测';actions.prepend(run);
 const wrap=document.createElement('details');wrap.innerHTML='<summary>其他编译方式与手工核对</summary>';
 actions.after(wrap);
 for(const el of [...actions.children].slice(1))wrap.append(el);
 for(const el of [$('fallback'),$('labResult').previousElementSibling,$('labResult'),$('verifyLab')])wrap.append(el);
 const consoleEl=document.createElement('pre');consoleEl.hidden=true;actions.after(consoleEl);
 const change=area.oninput;area.oninput=()=>{change();consoleEl.hidden=true};
 run.onclick=()=>{
  if(busy10){unload10();run.textContent='运行并评测';area.readOnly=false;result.textContent='已停止';return}
  const src=full();area.readOnly=true;run.textContent='停止';consoleEl.hidden=true;result.className='feedback';$('labNext').replaceChildren();
  run10(src,[''],text=>result.textContent=text,v=>{
    run.textContent='运行并评测';area.readOnly=false;
    if(v.type==='error'){result.textContent=v.message;return}
    const out=v.outputs[0];consoleEl.textContent=out.text+(out.err?'\n'+out.err:'');consoleEl.hidden=false;
    if(out.exit||full()!==src){result.textContent=out.exit?'程序退出码 '+out.exit+'，请检查上方输出。':'草稿有变化，请重新评测。';return}
    $('labResult').value=out.text;$('verifyLab').click()
  })
 }
}
