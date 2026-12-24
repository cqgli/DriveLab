// Learning history is separate from the legacy notebook and project drafts.
const day11=(add=0)=>{let d=new Date();d.setDate(d.getDate()+add);return d.getFullYear()+'-'+two9(d.getMonth()+1)+'-'+two9(d.getDate())};
const dates11=[1,3,7,14,30];
const allQs11=[...start11,'vec','file',...keys11,...orders11.map((_,i)=>'bug'+i)];
const stagesFor11=k=>k==='d01'?['tmpl','vec','file',k]:[k];
const link11=(href,label,css='')=>`<a class="${css}" href="${href}">${label}</a>`;
const routeQ11=k=>'#judge-'+k;
const menu11={today11:'today',labTab:'training',review11:'review',report11:'report',home:'route',ivBtn:'interview'};
for(const [id,url] of Object.entries(menu11))$(id).onclick=()=>{if(location.hash==='#'+url)renderRoute();else location.hash=url};
function tools11(){return `<div class="actions aux11"><a href="#replay">回放台</a><button class="jump" onclick="notes9()">实验笔记</button><a href="#contract">联调协议</a><a href="#tickets">故障工单</a><a href="#report">备份学习记录</a></div>`}
function route11(){
 document.querySelectorAll('#lesson .judge10, #lesson .ladder11').forEach(el=>el.remove());
 $('catalog').replaceChildren();
 const hash=location.hash||'#today';
 custom9='';directory9=-1;
 document.body.classList.remove('fresh11','index8','learning8','log7','directory9');
 document.querySelectorAll('nav .tab').forEach(b=>b.classList.remove('active'));
 const match=hash.match(/^#(build|blind|judge)-(\w+)$/);
 if(match&&allQs11.includes(match[2])){
  const [,mode,k]=match;
  if(mode==='build'&&!keys11.includes(k))return false;
  const g=stage11(k);school11.project=g.p;
  if(mode!=='blind')school11.resume=hash;
  save11();
  if(mode==='build')studio11(k);else show10(k,mode==='blind'?'blind':'normal');
  return true
 }
 const screens={'#today':todayPage11,'#training':training11,'#tickets':training11,'#review':reviewPage11,'#report':reportPage11};
 if(screens[hash]){screens[hash]();return true}
 const id=allStages9.flatMap(g=>g.list).find(i=>location9(i)===hash);
 if(id){school11.project=row9(id).p;school11.resume=hash;save11()}
 if(hash==='#route')$('home').classList.add('active');
 if(id||hash==='#replay')$('home').classList.add('active');
 return false
}
function page11(tab,title,kicker,desc='',action=''){
 shell9(tab);$(tab).classList.add('active');document.title=title+' · DriveLab';
 document.body.classList.add('fresh11');
 $('intro').innerHTML=`<div class="overline">${kicker}</div><h1>${title}</h1>${desc?'<p>'+desc+'</p>':''}${action?'<div class="meta">'+action+'</div>':''}`;
 window.scrollTo(0,0)
}
function ladder11(k){
 if(!start11.includes(k))return '';
 return `<div class="ladder11"><div class="line"><strong>数字解析 · 7 步</strong><a href="#judge-tmpl">直接挑战完整题</a></div><p>按需练习，完整题通过即可进入下一步。</p><div>${start11.map((i,j)=>link11(routeQ11(i),(bank10.passed[i]?'✓ ':j+1+' ')+problems10[i].name,k===i?'current11':'')).join('')}</div></div>`
}
function coach11(k,mode){
 const host=$('code10').closest('.judge10');
 const q=problems10[k],tip=tips11[k];
 host.querySelector('.tools10 span').textContent=file11(k);
 const sample=host.querySelector('details');
 if(mode==='blind'){
  sample.remove();
  const signature=q.code.split('using namespace std;')[1].split(' {\n')[0].trim();
  host.querySelector('.tools10').insertAdjacentHTML('beforebegin','<p>按约定接口独立实现。系统会提供 main，另加一组迁移测试。</p><pre>'+esc(signature)+'</pre>');
 }else{
  sample.insertAdjacentHTML('afterend','<div class="help11"><button class="jump" id="tip11">需要提示</button><div id="hint11"></div></div>');
  practice11(k);
  const sig=q.code.split('using namespace std;')[1].split(' {\n')[0].trim();
  let level=0;
  const prompts=[tip[0],tip[1],'用样例 '+q.cases[0][0]+' 手推一次，再用 '+q.cases[1][0]+' 检查刚才的规则。',sig+' {\n  // '+tip[0]+'\n  // '+tip[1]+'\n}',solution11(k)];
  $('tip11').onclick=()=>{
   $('hint11').insertAdjacentHTML('beforeend',`<p>${level===4?'参考实现 · 阅读后请独立重写':'提示 '+(level+1)}</p><pre>${esc(prompts[level])}</pre>`);
   const h=school11.hints[k]??={count:0,max:0};h.count++;h.max=Math.max(h.max,++level);save11();
   $('tip11').textContent=level===4?'查看参考实现':'下一条提示';$('tip11').hidden=level===5;
   if(level===5)$('hint11').insertAdjacentHTML('beforeend',link11('#blind-'+k,'不看答案重新写','soft'))
  }
 }
 $('status10').insertAdjacentHTML('afterend','<div role="status" id="why11"></div>');
 $('code10').addEventListener('input',()=>{$('why11').replaceChildren()});
}
function after11(k,mode){
 const g=stage11(k),key=stageKey10(g.p,g.s);
 let actions=link11('#build-'+key,'打开项目联测','primary');
 if(start11.includes(k)&&k!=='tmpl')actions=link11(routeQ11(start11[start11.indexOf(k)+1]),'下一题 · '+problems10[start11[start11.indexOf(k)+1]].name,'primary');
 if(['tmpl','vec','file'].includes(k))actions=link11(location9(({tmpl:'vec',vec:'file',file:'bad'})[k]),'继续下一步训练','primary');
 if(k.startsWith('bug'))actions=link11('#tickets','返回故障工单','primary');
 if(mode==='blind')actions=link11('#review','返回复习中心','primary');
 $('next10').innerHTML=actions+link11('#today','今日学习','soft')
}
function show10(k,mode='normal'){
 const g=stage11(k),key=stageKey10(g.p,g.s),blind=mode==='blind',bug=k.startsWith('bug');
 page11(blind?'review11':'labTab',problems10[k].name,blind?'独立重写 · 无提示':bug?'故障工单 · '+tickets11(+k.slice(3)):tracks9[g.p][0]+' · '+g.title,blind?'独立草稿与项目源码分开保存。':'');
 $('catalog').innerHTML=`<div class="line strip11"><a href="#training">全部训练</a><a href="${g.hash}">阶段课程</a>${blind?'':link11('#blind-'+k,'无提示重写')}<a href="#build-${key}">项目文件</a></div>
 <div class="card block11">${blind?'':ladder11(k)}${k==='bug1'?'<p>查看真实故障代码，使用 g++ -std=c++17 -pthread stop.cpp 并以 timeout 3s ./a.out 复现。修复后应打印 drained 并正常退出。</p><button class="soft" onclick="download(\'stop.cpp\',thread11)">下载 stop.cpp</button>':''}${judgeHTML10(k,mode)}</div>`;
 bind10(k,false,mode)
}
function diagnostic11(k,data,first,phase){
 if(phase==='compile'){
  if(/expected ';'/.test(data))return '从首条错误所在行的上一行检查分号和括号。';
  if(/undeclared|unknown type/.test(data))return '检查首个未声明的名称、作用域和头文件。';
  if(/no matching|cannot initialize/.test(data))return '对照接口检查参数顺序、类型和引用。';
  return '先修复第一处编译错误，再看后续报错。若指向 tests.cpp，请核对函数签名。'
 }
 if(phase==='run')return '检查越界、空容器访问和循环结束条件。';
 if(['tmpl','bound','generic'].includes(k)&&/6553|42949|18446/.test(data))return '这是边界用例。追加最后一位之前先检查剩余空间，越界时不能修改 out。';
 if(k==='tmpl'&&/12x|-1|\+2/.test(data))return '检查每一位是否合法。读完全部字符后再写回 out。';
 return tips11[k][0]
}
function log11(k){return school11.logs[k]??={tries:0,failed:0,errors:[],reviews:0,level:0}}
function attempt11(k,mode,ok,data,first,phase){
 const l=log11(k),day=day11(),blind=mode==='blind';
 l.tries++;l.last=day;l.success=ok;
 if(!school11.days.includes(day))school11.days.push(day);
 if(!ok){
  if(blind)l.independent=false;
  const reason=diagnostic11(k,data,first,phase);
  l.failed++;l.due=day;l.level=0;
  l.errors.unshift({day,reason,sample:data.slice(0,600)});l.errors.length=Math.min(l.errors.length,6);
  if(!blind)$('why11').textContent=reason;
 }else{
  if(blind){
   if(l.reviewDay!==day){
    l.reviews++;l.reviewDay=day;
    if(!l.due||l.due<=day)l.level=Math.min(5,l.level+1)
   }
   l.independent=true;
   if(!l.due||l.due<=day)l.due=l.level>=5?'':day11(dates11[l.level]-(dates11[l.level-1]||0));
  }else{
   if(!l.first||l.due===day&&l.errors[0]?.day===day){l.due=day11(1);l.level=0}
   l.first??=day;
   if(['tmpl','vec','file','d01'].includes(k)){
    const id=k==='d01'?'bad':k; book.checks[uid9(id)]=true;book.modes9??={};book.modes9[id]='浏览器评测';persist()
   }
  }
 }
 save11()
}
const due11=()=>allQs11.filter(k=>school11.logs[k]?.due&&school11.logs[k].due<=day11()).sort((a,b)=>school11.logs[a].due.localeCompare(school11.logs[b].due));
const tickets11=i=>(i<5?'BUG-00':'REQ-00')+(i<5?i+1:i-4);
function training11(){
 const ticket=location.hash==='#tickets';
 page11('labTab',ticket?'故障工单':'编程训练',ticket?'调试与需求变更':'C++17 · 在线编译',ticket?'先复现，再修改。保留一条能防止问题再次发生的测试。':'沿项目逐步练习，或直接选择一道题独立重写。');
 const row=k=>`<div class="row11"><a href="#judge-${k}">${problems10[k].name}</a><small>${bank10.passed[k]?'已通过':problems10[k].cases.length+' 组'}</small><a href="#blind-${k}">独立写</a></div>`;
 $('catalog').innerHTML=`<div class="actions tabs11">${link11('#training','项目练习',ticket?'soft':'primary')}${link11('#tickets','故障工单 · 7',ticket?'primary':'soft')}<a href="#lab-0">更多单文件练习</a></div>`+(ticket?`<div class="card block11">${orders11.map(([name,key,desc],i)=>`<div class="ticket11"><small>${tickets11(i)} · ${stage11(key).title}</small>${row('bug'+i)}<p>${desc}</p></div>`).join('')}</div>`:`<div class="card block11">${ladder11('')}<h2>函数模板 · 入门阶梯</h2><div class="pills11">${start11.map((i,j)=>link11(routeQ11(i),(j+1)+' '+problems10[i].name)).join('')}</div></div><div class="pair11">${tracks9.map(([name],p)=>`<div class="card block11"><h2>${name}</h2>${keys11.filter(k=>stage11(k).p===p).map(k=>`<h3>${link11(stage11(k).hash,two9(stage11(k).s+1)+'　'+stage11(k).title)}</h3>${stagesFor11(k).map(row).join('')}`).join('')}</div>`).join('')}</div>`)
}

const mapTopic11=[0,1,5,3,4,6,6,7,6,5,8,4,8,8,5,2,8,8,3,8];
function plan11(p){
 const list=[];
 for(const k of keys11.filter(i=>stage11(i).p===p)){
  const g=stage11(k);
  const add=(url,label,minutes,meta)=>list.push({url,label,minutes,meta,k});
  for(const id of g.list){
   if(finished9(id))continue;
   if(id==='tmpl'){
    for(const i of start11.slice(0,-1))if(!bank10.passed[i])add(routeQ11(i),problems10[i].name,10,'入门练习');
   }
   add(location9(id),label9(id),25,'基础训练')
  }
  if(!bank10.passed[k]&&k!=='d01')
   add(routeQ11(k),problems10[k].name,25,'独立编码');
  if(!valid11(k))add('#build-'+k,'组装并测试'+g.title,30,'模块联测');
 }
 return list
}
function todayPage11(){
 const p=school11.project,plan=plan11(p),due=due11(),current=plan[0];
 const key=current?.k||keys11[p*10+9],g=stage11(key),name=tracks9[p][0];
 const role=mapTopic11[keys11.indexOf(key)];
 const q=bank.find(q=>q.t===role&&readIV(q.id)!==2)||bank[role*6];
 const queue=due.slice(0,2).map(i=>({url:'#blind-'+i,label:problems10[i].name,minutes:10,meta:'到期复习'}));
 let minutes=queue.length*10;
 for(const task of plan){
  if(minutes+task.minutes>school11.minutes&&queue.length)break;
  queue.push(task);minutes+=task.minutes
 }
 if(!plan.length&&minutes+30<=school11.minutes){const todo=keys11.find(i=>stage11(i).p===p&&!school11.proof[i]?.submitted);if(todo){queue.push({url:'#build-'+todo,label:stage11(todo).title+' · 补交工程记录',minutes:30,meta:'工程自验'});minutes+=30}}
 if(minutes+5<=school11.minutes){queue.push({url:'#interview-q'+q.id,meta:'面试追问',label:q.q,minutes:5});minutes+=5}
 const next=queue[0]||{url:'#report',label:'检查工程交付'};
 const resume=school11.resume,allowed=resume&&(/^#(judge|build)-\w+$/.test(resume)||allStages9.some(g=>g.list.some(i=>location9(i)===resume)));
 page11('today11',next.label,'今日学习　/　'+day11()+'　·　'+name+'　'+two9(g.s+1),next.meta==='到期复习'?'从记忆中重写函数，验证能否通过新输入。':next.meta==='入门练习'?'从日志里读出毫秒数，为两路传感器对齐时间。':g.goal,link11(next.url,'开始学习','start')+(allowed&&resume!==next.url?link11(resume,'回到上次位置','back11'):link11(g.hash,'查看阶段','back11')));
 $('catalog').innerHTML=`<div class="line strip11"><div class="pills11">${tracks9.map(([n],i)=>`<button aria-pressed="${p===i}" onclick="school11.project=${i};delete school11.resume;save11();todayPage11()">${n}</button>`).join('')}</div><label>可用时间 <select id="budget11">${[30,60,90,120,180,300].map(v=>`<option value="${v}" ${v===school11.minutes?'selected':''}>${v} 分钟</option>`).join('')}</select></label></div>
 <div class="split11 todayGrid11"><section class="card block11"><div class="line"><h2>本次任务</h2><small>约 ${minutes} 分钟 · 完成后自动补充</small></div>
 ${queue.map(({url,label,minutes,meta},i)=>`<a class="workRow11" href="${url}"><span>${two9(i+1)}</span><div><small>${meta}</small><strong>${label}</strong></div><small>${minutes} 分钟</small></a>`).join('')}
 ${key==='d01'&&!bank10.passed.tmpl?'<a href="#task-tmpl" class="jump">已会基础语法？看黑马课程，直接挑战模板题</a>':''}</section>
 <aside><section class="card block11"><small>阶段 ${two9(g.s+1)} / 10</small><h2>${g.title}</h2><p>${g.gate}</p>${progress9(g.list)}${studioLink11(key)}</section>
 <section class="card block11 bottom11"><div class="line"><h2>复习提醒</h2><a href="#review">${due.length} 道到期</a></div><p>${due.length?'先从记忆里重写，原草稿会保留。':'首次通过后，次日开始安排独立重写。'}</p><a href="#interview-q${q.id}">练习相关面试题</a></section></aside></div>${tools11()}`;
 $('budget11').onchange=e=>{school11.minutes=+e.target.value;save11();todayPage11()}
}
function reviewPage11(){
 const due=due11(),recent=allQs11.filter(i=>school11.logs[i]?.failed),up=allQs11.filter(i=>school11.logs[i]?.due>day11()).sort((a,b)=>school11.logs[a].due.localeCompare(school11.logs[b].due));
 page11('review11','复习中心','独立重写 · 间隔复习','首次通过后按第 1、3、7、14、30 天安排。未通过当天回到队列，延迟复习时从实际完成日顺延。');
 const row=i=>{const l=school11.logs[i];return `<div class="row11">${link11(routeQ11(i),problems10[i].name)}<small>${esc(String(l.due||'已巩固'))} · ${l.level}/5</small>${link11('#blind-'+i,'独立重写','soft')}</div>`};
 $('catalog').innerHTML=`<section class="card block11"><div class="line"><h2>今天要复习 · ${due.length}</h2><a href="#training">自主选题</a></div>${due.map(row).join('')||'<p>没有到期题目。想提前练习，可以从编程训练选择独立写。</p>'}</section>
 <div class="pair11"><section class="card block11"><h2>错题本 · ${recent.length}</h2>${recent.sort((a,b)=>school11.logs[b].failed-school11.logs[a].failed).map(i=>{const l=school11.logs[i];return `<details><summary>${problems10[i].name} · ${l.failed} 次未通过</summary>${row(i)}<p>使用提示 ${school11.hints[i]?.count||0} 次 · 最近 6 条错误</p>${l.errors.map(x=>`<p>${esc(String(x.day))}　${esc(x.reason)}</p><pre>${esc(x.sample)}</pre>`).join('')}</details>`}).join('')||'<p>提交时遇到的编译错误和失败用例会自动保存在这里。</p>'}</section>
 <section class="card block11"><h2>后续复习</h2>${up.map(row).join('')||'<p>完成一次评测后，这里会显示复习日期。</p>'}<h3>面试待复习</h3>${bank.filter(q=>readIV(q.id)===1).map(q=>link11('#interview-q'+q.id,q.q,'go11')).join('')||link11('#interview','去面试题库自测')}</section></div>`
}
function evidenceReport11(){
 const lines=['# DriveLab · '+day11(),'以下为练习记录。简历中只采用自己实现且能现场复现的部分。'];
 for(const [p,[name,title]] of tracks9.entries()){
  lines.push('## '+name+' · '+title);
  for(const k of keys11.filter(i=>stage11(i).p===p)){
   const g=stage11(k),proof=school11.proof[k];
   lines.push('### '+g.title+' · '+status11(k));
   if(school11.own['app-'+k])lines.push('独立程序通过阶段输入输出样本。');
   if(valid11(k))lines.push('通过 '+fixture11(k).length+' 组浏览器 C++ 模块联测，包含 '+problems10[k].name+'。');
   if(proof?.submitted&&valid11(k))lines.push('自验环境 '+proof.env,proof.cmd,proof.notes,'简历草稿　针对'+g.title+'，在'+proof.env+'环境执行验证。'+proof.notes.slice(0,180));
   else lines.push('待核验　'+g.gate)
  }
 }
 return lines.join('\n\n')
}
function reportPage11(){
 const done=allQs11.filter(i=>bank10.passed[i]),ind=allQs11.filter(i=>school11.logs[i]?.independent),tested=keys11.filter(valid11),proof=tested.filter(k=>status11(k)==='工程已自验');
 const focus=order(),r=profiles[iv.job]?.[0]||'自定义岗位';
 page11('report11','能力报告','求职准备　/　'+r,'重写成绩来自已练题目和附加样例。外部工程结果由本人记录。切换岗位可以调整专题顺序。',link11('#interview','调整目标岗位','start'));
 const counts=[[done.length+' / '+allQs11.length,'单题通过'],[ind.length,'无提示重写通过'],[tested.length+' / 20','模块联测'],[proof.length+' / 20','工程自验']];
 $('catalog').innerHTML=`<div class="card totals11">${counts.map(([v,t])=>`<div><small>${t}</small><strong>${v}</strong></div>`).join('')}</div>
 <div class="pair11"><section class="card block11"><h2>岗位差距</h2><p>专题进度只统计面试自评。点击专题作答，工程能力请结合右侧记录判断。</p>${focus.map(t=>{
 const n=bank.filter(q=>q.t===t&&readIV(q.id)===2).length;
 const m=keys11.find((k,i)=>mapTopic11[i]===t&&!valid11(k));
 return `<div class="meter11">${link11('#interview-q'+(bank.find(q=>q.t===t&&readIV(q.id)!==2)?.id??t*6),subjects[t].topic)}<small>${n}/6</small><progress value="${n}" max="6"></progress>${m?link11(stage11(m).hash,'补练 · '+stage11(m).title):''}</div>`
 }).join('')}<h3>独立训练表现</h3><p>独立程序通过 ${keys11.filter(i=>school11.own['app-'+i]).length} 个阶段 · 累计失败 ${allQs11.reduce((n,k)=>n+(school11.logs[k]?.failed||0),0)} 次 · 使用提示 ${allQs11.reduce((n,k)=>n+(school11.hints[k]?.count||0),0)} 次 · 完成 5 轮复习 ${ind.filter(i=>school11.logs[i].level===5).length} 题</p>
 ${allQs11.filter(i=>bank10.passed[i]||school11.logs[i]||school11.own[i]||bank10.passed['fill-'+i]).map(i=>`<div class="row11">${link11('#blind-'+i,problems10[i].name)}<small>${school11.hints[i]?.count||0} 次提示</small><small>${ind.includes(i)?'重写通过':bank10.passed[i]?'单题通过':bank10.passed['fill-'+i]?'填空通过':school11.own[i]?'预测正确':'待练习'}</small></div>`).join('')}</section>
 <section class="card block11"><div class="line"><h2>项目成果</h2><button class="soft" id="cv11">导出简历素材</button></div><p>自验环境随记录导出。只在能复现结果时将草稿用于简历。</p>
 ${tracks9.map(([name],p)=>`<h3>${name}</h3>${keys11.filter(i=>stage11(i).p===p).map(k=>`<a class="row11" href="#build-${k}"><span>${stage11(k).title}</span><small>${status11(k)}</small></a>`).join('')}`).join('')}</section></div>
 <div class="card block11 bottom11"><h2>学习记录与源码备份</h2><p>成绩、源码和笔记保存在当前浏览器。换网址或设备前请下载备份。只导入自己导出的文件，避免在日志中粘贴账号、密钥或保密数据。</p><div class="actions"><button class="primary" id="saveAll11">下载备份</button><label class="soft">恢复备份<input id="restore11" type="file" hidden accept=".json"></label></div><p id="msg11" role="status"></p></div>`;
 $('cv11').onclick=()=>download('DriveLab-evidence.md',evidenceReport11());
 save11();const keys=[root11,key10,key,k2,ivKey,labKey,pathsKey,courseKey,'logWindow1'];
 const read=()=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]));
 $('saveAll11').onclick=()=>download('DriveLab-'+day11()+'.json',JSON.stringify({format:11,data:read()}));
 $('restore11').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  const msg=$('msg11'),prior=read();
  const apply=values=>keys.forEach(k=>values[k]===null?localStorage.removeItem(k):localStorage.setItem(k,values[k]));
  try{
   const file=JSON.parse(await f.text());
   if(file.format!==11||!keys.every(k=>file.data[k]===null||typeof file.data[k]==='string'&&typeof JSON.parse(file.data[k])==='object'))throw Error();
   const model=JSON.parse(file.data[root11]||'{}');if(!model.logs||!model.gates||![0,1].includes(model.project)||![30,60,90,120,180,300].includes(model.minutes))throw Error();
   for(const [k,v] of Object.entries(model.logs)){
    if(!allQs11.includes(k)||!Array.isArray(v.errors)||![v.level,v.failed,v.tries,v.reviews].every(Number.isSafeInteger))throw Error()
   }
   for(const v of Object.values(model.hints))if(!Number.isSafeInteger(v.count))throw Error();
   if(!confirm('恢复将覆盖本浏览器的进度、笔记和代码。确认已备份当前版本？'))return;
   try{apply(file.data)}catch(err){apply(prior);throw err}
   location.reload()
  }catch{msg.textContent='无法恢复，请核对备份版本和浏览器可用空间。'}
 }
}

