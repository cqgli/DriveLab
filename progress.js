// Stage ladders, independent exams and evidence are stored with the original local profile.
let clock12;
const levels12=k=>['base'+k,'step'+k,k,'move'+k,'fix'+k];
const phase12=['基础','进阶','模块函数','知识迁移','排障'];
const done12=k=>levels12(k).filter(i=>bank10.passed[i]).length;
const stageName12=k=>tracks9[stage11(k).p][0]+' · '+k.slice(1)+' '+stage11(k).title;
const exams12=()=>school11.exams??={};
const pathLink12=k=>link11('#path-'+k,'递进训练与迁移题 <small>'+done12(k)+' / 5</small>','go11');
function next12(id,k){
 const list=levels12(k),i=list.indexOf(id);
 if(i===3)return link11('#judge-fix'+k,'接手故障工单','primary')+link11('#exam-'+k,'限时挑战','soft')+studioLink11(k);
 return i===4?studioLink11(k):link11('#judge-'+list[i+1],'下一步 · '+problems10[list[i+1]].name,'primary')+link11('#path-'+k,'本阶段训练','soft')
}
function nav12(id,k){
 if(!levels12(k).includes(id))return '';
 return `<div class="walk12"><a href="#path-${k}">${course12[k].topic}</a><div class="pills11">${levels12(k).map((v,i)=>link11('#judge-'+v,(bank10.passed[v]?'✓ ':'')+phase12[i],v===id?'active12':'')).join('')}</div>
 ${id.startsWith('fix')?'<p>先运行有故障的代码，保存首个失败样例。定位原因并修复后，再检查全部用例。</p>':id.startsWith('move')?'<p>规则已经改变。先独立写一次，使用提示会记录在能力报告中。</p>':'<p>'+course12[k].concept+'</p>'}</div>`
}
function route12(hash){
 const m=hash.match(/^#(path|exam)-([de]\d\d)$/);
 if(!m||!keys11.includes(m[2]))return false;
 const k=m[2];school11.project=stage11(k).p;save11();
 if(m[1]==='path')path12(k);else exam12(k);
 return true
}
function training11(){
 const tickets=location.hash==='#tickets';
 const p=school11.project;
 const list=keys11.filter(k=>stage11(k).p===p);
 page11('labTab',tickets?'故障工单':'编程训练',tickets?'27 个故障与需求变更':'C++17 · 两条项目路线',tickets?'先重现错误，保存失败输入，再做最小修复并回归。':'每阶段从两个小练习开始，依次完成模块函数、需求变化和故障修复。已会的内容可以直接挑战。');
 $('catalog').innerHTML=`<div class="line strip11"><div class="pills11">${tracks9.map(([name],i)=>`<button aria-pressed="${p===i}" onclick="school11.project=${i};save11();training11()">${name}</button>`).join('')}</div>
 <div class="pills11">${link11('#training','阶段训练',tickets?'':'active12')}${link11('#tickets','故障工单',tickets?'active12':'')}</div></div>
 ${p||tickets?'':`<details class="card block11 bottom11"><summary>开始前 · 解析模板的 7 步入门与 CSV 练习</summary><div class="pills11">${[...start11,'vec','file'].map(i=>link11(routeQ11(i),(bank10.passed[i]?'✓ ':'')+problems10[i].name)).join('')}</div></details>`}
 <div class="card block11 bottom11">${list.map(k=>{
  const id='fix'+k;
  return `<a class="workRow11" href="#${tickets?'judge-'+id:'path-'+k}"><span>${k.slice(1)}</span><div><small>${tickets?stage11(k).title:course12[k].topic}</small><strong>${tickets?problems10[id].name:stage11(k).title}</strong></div><small>${tickets?(bank10.passed[id]?'已修复':'复现'):(done12(k)+' / 5')}</small></a>`
 }).join('')}</div>
 ${tickets?`<div class="card block11 bottom11"><h2>跨阶段工单</h2>${orders11.map(([name,key,desc],i)=>`<div class="ticket11"><small>${tickets11(i)} · ${stage11(key).title}</small><a class="row11" href="#judge-bug${i}">${name}<small>${bank10.passed['bug'+i]?'已完成':'进入'}</small></a><p>${desc}</p></div>`).join('')}</div>`:link11('#lab-0','更多单文件练习','go11')}`
}
function path12(k){
 const g=stage11(k),track=course12[k],seq=levels12(k);
 const id=seq.find(v=>!bank10.passed[v])||seq[3];
 page11('labTab',track.topic,stageName12(k),track.concept,link11('#judge-'+id,done12(k)===5?'复习迁移题':'继续训练','start')+link11('#exam-'+k,'限时挑战','back11'));
 $('catalog').innerHTML=`<div class="line strip11"><a href="#training">编程训练</a><a href="${g.hash}">课程与资料</a><a href="#build-${k}">项目工作台</a></div>
 <div class="split11 todayGrid11"><section class="card block11"><div class="line"><h2>动手训练</h2><span class="tag">${done12(k)} / 5</span></div>
 ${seq.map((v,i)=>`<a class="workRow11" href="#judge-${v}"><span>${bank10.passed[v]?'✓':two9(i+1)}</span><div><small>${phase12[i]}　·　${problems10[v].cases.length} 组测试</small><strong>${problems10[v].name}</strong></div><small>${bank10.passed[v]?'复习':i===3?'换需求':'练习'}</small></a>`).join('')}
 <p>通过模块函数后，今日计划会跳过前两道热身。迁移与排障独立计分，任何一步都可直接进入。</p></section>
 <aside><section class="card block11"><h2>配套学习</h2>${g.list.map(i=>link11(location9(i),label9(i),'row11')).join('')}</section><section class="card block11 bottom11"><h2>工程任务</h2><p>${track.procedure}</p>${studioLink11(k)}<a href="#report">查看能力证据</a></section></aside></div>`
}
const examSlot12=id=>'exam-'+id+'-'+exams12()[id].start;
const allowed12=id=>{let e=exams12()[id];return !!e&&!e.completed&&Date.now()<=e.until};
function examSubmit12(id){
 const e=exams12()[id];e.at=Date.now();e.attempts++;save11()
}
function examResult12(id,pass){
 const e=exams12()[id];
 if(pass&&e.at<=e.until){
  e.completed=e.at;
  const best=school11.best12??={};
  best[id]=Math.min(best[id]??Infinity,Math.max(1,Math.ceil((e.completed-e.start)/1000)))
 }
 save11()
}
function finish12(id){
 clearInterval(clock12);
 const k=problems10[id].stage;
 $('run10').disabled=true;$('code10').readOnly=true;$('reset10').disabled=true;
 $('ticker12').textContent='通过 · 本次用时 '+Math.ceil((exams12()[id].completed-exams12()[id].start)/1000)+' 秒';
 $('next10').innerHTML=link11('#report','查看记录','primary')+link11('#path-'+k,'返回阶段','soft')
}
function exam12(k){
 const id='exam'+k,e=exams12()[id];
 page11('labTab','限时独立开发',stageName12(k),'按新需求从空白文件实现接口。限时成绩与日常训练分开，按提交时刻计时，编译等待不影响最后一次有效提交。');
 const slot=e?examSlot12(id):'';
 const active=allowed12(id);
 $('catalog').innerHTML=`<div class="line strip11"><a href="#path-${k}">返回训练</a><a href="#report">历史成绩</a></div><section class="card block11">
 ${active?`<div class="line"><strong id="ticker12"></strong><span>离开页面后继续计时</span></div>${judgeHTML10(id,'exam')}`:`<h2>${e?(e.completed?'上轮通过':'上轮已超时'):'选择本轮时长'}</h2><p>本轮使用单独的新需求和测试数据，不提供参考实现。可多次提交，草稿会保存。整套题目在本机运行，计时用于自测。</p>
 ${e?`<p>上次提交 ${e.attempts} 次　${e.completed?'用时 '+Math.ceil((e.completed-e.start)/1000)+' 秒':''}</p><button class="jump" id="last12">下载上次草稿</button>`:''}
 <div class="actions">${[15,30,60,90].map(n=>`<button class="soft" data-budget="${n}">${n} 分钟</button>`).join('')}</div>`}</section>`;
 if(!active){
  if(e)$('last12').onclick=()=>download(id+'.cpp',bank10.drafts[slot]||'');
  document.querySelectorAll('[data-budget]').forEach(b=>b.onclick=()=>{
   const start=Date.now();
   if(e){delete bank10.drafts[slot];delete bank10.passed[slot];save10()}
   exams12()[id]={start,until:start+Number(b.dataset.budget)*60000,attempts:0};save11();exam12(k)
  });return
 }
 bind10(id,false,'exam');
 const tick=()=>{
  if(e.completed){clearInterval(clock12);return}
  const s=Math.max(0,Math.ceil((e.until-Date.now())/1000));
  $('ticker12').textContent='剩余 '+two9(Math.floor(s/60))+' : '+two9(s%60)+'　·　提交 '+e.attempts+' 次';
  if(s===0&&!busy10){clearInterval(clock12);exam12(k)}
 };
 clock12=setInterval(tick,500);tick()
}
function detail12(k){
 const id='move'+k,pass=bank10.passed[id];
 return [pass?(school11.hints[id]?.count?'使用提示后通过':'无提示通过'):'待迁移',school11.best12?.['exam'+k]?school11.best12['exam'+k]+' 秒':'待限时',school11.native?.[k]?.ok?'本机回归通过':'待回归']
}
function summary12(){
 return keys11.map(k=>stageName12(k)+' · '+detail12(k).join(' · ')+(school11.git12?.[k]?' · '+school11.git12[k]:'')).join('\n')
}
function report12(){
 const passed=keys11.filter(k=>bank10.passed['move'+k]),bugs=keys11.filter(k=>bank10.passed['fix'+k]);
 const data=[[passed.length,'需求迁移'],[passed.filter(k=>!school11.hints['move'+k]?.count).length,'迁移未用提示'],[bugs.length,'工单修复'],[keys11.filter(k=>school11.best12?.['exam'+k]).length,'限时通过']];
 return `<section class="card bottom11 block11"><div class="line"><h2>独立开发与工程记录</h2><button class="soft" onclick="download('DriveLab-progress.md',summary12())">导出 GitHub 进度</button></div><div class="totals11">${data.map(([n,s])=>`<div><small>${s}</small><strong>${n} / 20</strong></div>`).join('')}</div>
 <p>限时题与练习题分别出题。未用提示仅代表本站没有提示记录。导出的 Markdown 可放到自己的仓库，不会自动公开草稿。</p>
 ${tracks9.map(([name],p)=>`<details><summary>${name} · 逐阶段查看</summary>${keys11.filter(k=>stage11(k).p===p).map(k=>`<div class="row11"><a href="#path-${k}">${stage11(k).title}</a><a href="#judge-move${k}">${detail12(k)[0]}</a><a href="#exam-${k}">${detail12(k)[1]}</a><a href="#build-${k}">${detail12(k)[2]}</a></div>`).join('')}</details>`).join('')}</section>`
}
function safe12(s){
 if(s.git12&&Object.values(s.git12).some(u=>!validGit12(u)))return false;
 if(s.native&&Object.values(s.native).some(r=>!Number.isSafeInteger(r.tests)||!Number.isSafeInteger(r.ms)))return false;
 if(s.best12&&Object.values(s.best12).some(v=>!Number.isSafeInteger(v)))return false;
 if(s.exams&&Object.values(s.exams).some(e=>![e.start,e.until,e.attempts].every(Number.isSafeInteger)))return false;
 return true
}


const nativeFiles12=/*NATIVE_FILES*/{};
const validGit12=u=>typeof u==='string'&&/^https:\/\/github\.com\/[a-zA-Z0-9-]+\/[\w.-]+\/(?:commit\/[a-fA-F0-9]{7,40}|(?:pull|issues)\/\d+)\/?$/.test(u);
function exportChecks12(k,all){
 const tests=fixture11(k).length+parts11(k).reduce((n,i)=>n+problems10[i].cases.length,0);
 school11.pack12??={};
 const manifest=school11.pack12[k]??={stage:k,tests,exportId:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)};
 all['stage.json']=JSON.stringify(manifest);
 Object.assign(all,nativeFiles12);
 all['README.md']+='\n\nLinux 回归　运行 python3 verify.py，在本页导入 drivelab-result.json。仅运行信任的本地代码。native.cpp 是可修改的参考实验，非设备驱动或用户提交的实现。\n\n'+course12[k].procedure;
 save11()
}
function checkNative12(k,r){
 const manifest=school11.pack12?.[k];
 if(!manifest||r.format!=='DriveLab/native/1'||r.stage!==k||r.tests!==manifest.tests||r.exportId!==manifest.exportId)throw Error('报告与当前导出版本不一致。请重新下载工程、运行并导入。');
 if(r.system!=='Linux'||r.ok!==true)throw Error('Linux 检查未完成，请查看终端的失败步骤。');
 const steps=['configure','build','ctest','native-build','ownership','socket','threads','poll'];
 if(!Array.isArray(r.steps)||r.steps.length!==steps.length||!steps.every((name,i)=>r.steps[i].name===name&&r.steps[i].ok===true&&Number.isSafeInteger(r.steps[i].ms)&&r.steps[i].ms>=0))throw Error('报告缺少步骤、耗时或通过记录。');
 return {ok:true,day:day11(),tests:manifest.tests,ms:r.steps[2].ms}
}
function nativeHTML12(k){
 return `<section class="card block11 bottom11 native12"><div class="line"><h2>Linux 本机回归</h2><button class="soft" id="package12">下载当前工程</button></div>
 <p>${course12[k].procedure}</p><details><summary>运行步骤与调试练习</summary>
 <p>在 Linux 或 WSL2 解压 .tar，进入含 verify.py 的目录。需要 Python 3.9+、g++、CMake 3.16+ 和 Make。只运行自己信任的代码。</p>
 <pre>python3 verify.py</pre>
 <p>先对你导出的模块运行 CTest，再运行 native.cpp 中的四组参考实验。独立草稿、integration 文本、ROS 2、实际板卡和驱动不参与自动检查。</p>
 <ol><li>RAII　跟踪 Fd 的移动构造，确认旧对象被置为 -1，退出作用域后描述符无效。</li><li>流式接收　把缓冲区从两字节改为一字节，验证两条消息仍保持完整。这里使用本地 socketpair。</li><li>条件变量　从等待谓词中去掉 closed，观察超时，再修复为停止或非空，最后检查排空顺序。</li><li>非阻塞 I/O　核对空管道的 EAGAIN、可读事件和写端关闭后的 POLLHUP。</li></ol>
 <pre>sh run.sh
g++ -g -std=c++17 -pthread native.cpp -o probe
gdb --args ./probe threads</pre><p>在 GDB 输入 break Channel::stop、run、thread apply all bt。记录谁在等待哪个条件。</p>
 </details><div class="actions"><label class="soft">导入 drivelab-result.json<input type="file" id="native12" accept=".json" hidden></label><small>本地核对工程版本与步骤，不认证来源。</small></div><p id="reportNative12" role="status"></p>
 <details><summary>版本迭代与 GitHub 关联</summary><p>建议版本 v${stage11(k).s+1}.0 · ${stage11(k).title}。建立分支，保留失败样例和修复后的回归记录，再发起代码审查。不要提交备份、个人日志或密钥。</p>
 <pre>git switch -c lab/${k}
git status --short
git diff --check
git log -1 --oneline</pre>
 <p>审查时说明本次需求、资源归属、最坏输入、性能变化与回退版本。粘贴自己的 GitHub commit、PR 或 Issue 完整链接，保存后可从此处打开并导出进度。网站不会访问私有仓库。</p>
 <input id="git12" type="url" aria-label="GitHub 证据链接" placeholder="https://github.com/用户名/仓库/commit/…"><button class="soft" id="saveGit12">保存关联</button><div id="gitStatus12" role="status"></div></details></section>`
}
function bindNative12(k){
 const git=$('git12'),output=$('gitStatus12'),msg=$('reportNative12');
 const links=school11.git12??={},reports=school11.native??={};
 function refresh(){
  const r=reports[k];
  msg.textContent=r?.ok?'本地报告 · '+r.day+' · '+r.tests+' 项 CTest 通过，耗时 '+r.ms+' ms · 4 组原生参考实验通过':'尚无当前版本的本机结果';
  git.value=links[k]||'';output.innerHTML=validGit12(git.value)?'<a rel="noopener" target="_blank" href="'+git.value+'">打开关联记录</a>':''
 }
 refresh();$('package12').onclick=()=>bundle11(k);
 $('editor11').addEventListener('input',()=>{if(!reports[k])msg.textContent='修改后请用最新工程重新验证。'});
 $('saveGit12').onclick=()=>{
  const value=git.value.trim();
  if(value&&!validGit12(value)){output.textContent='请检查 GitHub 仓库名、链接类型和编号。';return}
  if(value)links[k]=value;else delete links[k];save11();refresh()
 };
 $('native12').onchange=async event=>{
  const file=event.target.files[0];if(!file)return;
  try{
   if(file.size>32768)throw Error('请导入 32 KB 以内的结果文件。');
   reports[k]=checkNative12(k,JSON.parse(await file.text()));save11();refresh()
  }catch(err){msg.textContent=err.message}
  event.target.value=''
 }
}
