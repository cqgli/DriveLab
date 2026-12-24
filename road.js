const samples={
'dataset.csv':'camera_id,time_ms\nC0,0\nC1,100\nC2,200\nC3,300\nC4,400\n',
'gps.csv':'gps_id,time_ms\nG0,3\nG1,98\nG3,301\nG4,399\n',
'truth.csv':'camera_id,gps_id,original_gps_ms\nC0,G0,3\nC1,G1,98\nC2,G2,201\nC3,G3,301\nC4,G4,399\n',
'chunks.txt':'G0,\n3\\nG1,9\n8\\nG3,301\\nG4,\n399\\n\n',
'can.csv':'time_ms,id,payload_hex\n80,0x123,10 0E\n100,0x124,00 00\n110,0x123,00\n180,0x123,88 13\n310,0x123,00 00\n',
'report.md':'# 复现实验\n\n## 要验证的问题\n\n## 版本、数据来源、输入与时钟\n\n## 运行命令\n\n## 独立的预期与判定规则\n\n## 结果\n\n|配置|样本数|正确|错配|缺失|P50|P95|\n|---|---|---|---|---|---|---|\n\n## 失败样本与修复前后对比\n\n## 未验证项和限制\n'};
const ids=['01','02','03','04','05','06','07','A','B','C'];
const k2='drivelab-route-v2';
let book={last:0,checks:{},texts:{},where:{}},project=-1,filter=0;
try{const b=JSON.parse(localStorage.getItem(k2));if(b&&b.checks&&b.texts&&b.where&&Number.isInteger(b.last)&&route[b.last])book=b}catch{}
function persist(){try{localStorage.setItem(k2,JSON.stringify(book));$('storage').textContent='进度与笔记保存在本机'}catch{$('storage').textContent='存储不可用，请导出笔记'}}
const isDone=(i,j)=>i===0?state.done[j]:!!book.checks[i+'-'+j];
const score=i=>route[i].steps.filter((_,j)=>isDone(i,j)).length;
const complete=i=>score(i)===route[i].steps.length;
const count=(a,b)=>route.slice(a,b).filter((_,j)=>complete(a+j)).length;
const firstOpen=i=>Math.max(0,route[i].steps.findIndex((_,j)=>!isDone(i,j)));
const note=(i,j)=>i===0?state.notes[j]:book.texts[i+'-'+j]||'';
const link=(title,url)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+title+'</a>';
function ref(v){const [id,specific]=Array.isArray(v)?v:[v];let [title,url,focus]=lib[id];return [title,url,specific||focus]}
function download(name,content){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function sheet(i){
 const r=route[i];
 const body=r.steps.map((s,j)=>'## '+(j+1)+' · '+s[0]+'\n\n'+(i?s.slice(1).join('\n\n'):['在网页切换按序号和按时间，找出第一帧错配。','修改 replay.hpp 的 match，运行 tests match 验证 6 项。','实现 read_times 与 replay，运行 replay camera.txt gps.txt。','运行全套测试，记录固定偏移如何改变结果。'][j])).join('\n\n');
 download(ids[i]+'-'+r.title+'.md','# '+r.title+'\n\n'+r.in+' → '+r.out+'\n\n'+r.skills+'\n\n'+body+'\n\n## 参考课程\n\n'+r.refs.map(v=>{let [t,u,a]=ref(v);return '- ['+t+']('+u+') '+a}).join('\n')+'\n\n## 验收\n\n'+r.proof+'\n\n'+(r.sample||[]).map(f=>'## '+f+'\n\n'+samples[f]).join('\n'))
}
function listRows(indices){return indices.map(i=>{
 const r=route[i],n=score(i),all=complete(i);
 return '<button class="course '+(i>6?'branch ':'')+(all?'passed':'')+'" onclick="openProject('+i+')"><span class="badge">'+(all?icon('check'):ids[i])+'</span><span class="ctitle"><strong>'+r.title+'</strong><small>'+r.skills+'</small></span><span class="duration">'+r.hours+' 小时</span><span class="score">'+(all?'已完成':n+' / '+r.steps.length+' 项')+'</span></button>'
}).join('')}
function parts(){
 [0,1,2].forEach((v)=>$('f'+v).setAttribute('aria-pressed',filter===v));
 $('groups').innerHTML=(filter!==2?'<h3>起步 · 做出可演示的评测工具</h3>'+listRows([0,1,2])+'<h3>进阶 · 让数据流跑起来</h3>'+listRows([3,4,5])+'<h3>交付 · 整理成实习作品</h3>'+listRows([6]):'')+(filter!==1?'<h3>选修 · 按目标岗位选一项</h3>'+listRows([7,8,9]):'')
}
function renderMap(){
 project=-1;$('catalog').hidden=false;$('project').hidden=true;
 $('home').classList.add('active');$('resume').classList.remove('active');
 let current=book.last;if(complete(current)&&current<7){const next=route.slice(0,7).findIndex((_,i)=>!complete(i));if(next!==-1)current=next}
 const n=count(0,7),num=route.slice(0,7).reduce((s,r,i)=>s+score(i),0);
 $('intro').innerHTML='<div class="overline"><span>C++ 17</span> 自动驾驶 · 系统软件</div><h1>智驾项目学习路线</h1><p>从 5 帧模拟数据开始，做出一套能采集、回放和诊断的工具。</p><div class="meta"><button class="start" onclick="openProject('+current+',true)">'+(complete(current)?'复习项目':score(current)>0||book.where[current]?'继续学习':'开始项目')+' '+ids[current]+'</button><span>'+route[current].title+'</span></div>';
 $('catalog').innerHTML='<div class="map"><div class="card courses"><div class="line"><h2>项目路线</h2><div class="switch">'+['全部 10','主线 7','选修 3'].map((v,i)=>'<button id="f'+i+'" onclick="filter='+i+';parts()">'+v+'</button>').join('')+'</div></div><div id="groups"></div></div><div class="plan"><div class="card summary"><h2>学习进度</h2><div class="line"><strong>'+n+' <small>/ 7 个主线项目</small></strong><span>'+num+' / 22 项任务</span></div><div class="track"><div style="width:'+num/22*100+'%"></div></div><p>选修已完成 '+count(7,10)+' / 3 项，单独统计。</p><button class="soft wide" onclick="openProject('+book.last+')">上次项目 · '+ids[book.last]+'</button></div><div class="card planText"><h2>实习准备节奏</h2><b>第一阶段 · 01–03</b><p>先完成模拟数据回放，再做故障对照。能复现一次错配、展示修复，就能准备演示和简历。</p><b>第二阶段 · 04–05</b><p>边投回放评测、系统集成岗，边补网络与多线程。投递前确认届别、到岗时间和实习期限。</p><b>第三阶段 · 06–07</b><p>接入 ROS 2，整理可独立复现的作品。投底层岗选 A，车载通信选 B，视觉部署选 C。</p><small>时长按有效动手时间估算，不含环境安装和数据下载。可按实际进度调整。</small></div></div></div>';
 parts();mapIV();mapStudio(current);mountProgram();document.title='DriveTrace · 智驾采集、回放与评测'
}
function openProject(i,fresh=false){
 if(fresh&&i>0)book.where[i]=firstOpen(i);
 if(fresh&&!i&&state.done[step])step=firstOpen(i);
 const target='#project-'+ids[i];
 if(location.hash===target)renderRoute();else location.hash=target
}
function renderRoute(){
 unload10();
 if(route11())return;
 const main=!location.hash||location.hash==='#route';
 document.body.classList.toggle('index8',main);
 document.body.classList.toggle('learning8',location.hash.startsWith('#project-')&&ids.includes(location.hash.slice(9)));
 document.body.classList.toggle('log7',/^#work-[1-5]$/.test(location.hash));
 if(router9())return;
 if(main){catalogue8();return}
 if(document.body.classList.contains('log7')){show7();return}
 if(resetPlatform())return;
 $('labView').hidden=true;$('labTab').classList.remove('active');
 if(location.hash.startsWith('#lab')){renderStudio();window.scrollTo(0,0);return}
 if(location.hash.startsWith('#interview')){buildIV();window.scrollTo(0,0);return}
 $('interview').hidden=true;$('ivBtn').classList.remove('active');
 const i=ids.indexOf(location.hash.slice(9));
 if(i===-1||!location.hash.startsWith('#project-')){if(location.hash==='#practice')renderMap();else location.hash='route'}
 else{
 project=i;book.last=i;
 const r=route[i];$('catalog').hidden=true;$('project').hidden=false;
 $('home').classList.remove('active');$('resume').classList.add('active');

 $('crumb').textContent='承接 '+r.in;$('sheet').onclick=()=>sheet(i);
 if(i===0)go(step,false);else showStep(book.where[i]??firstOpen(i),false);

 }
 window.scrollTo(0,0)
}
function refreshGuide(){
 const r=route[project];if(!r)return;
 $('jump')?.remove();
 const jump=document.createElement('button');
 jump.id='jump';jump.className='jump';jump.textContent=r.sample?'查看课程与样例':'查看学习资料';
 jump.onclick=()=>$('guide').scrollIntoView({block:'start'});
 $('lesson').querySelector('.heading').append(jump);
 const files=(r.sample||[]).map(f=>'<button class="soft" onclick="download(\''+f+'\',samples[\''+f+'\'])">'+icon('download')+f+'</button>').join('');
 $('guide').innerHTML='<h2>去哪里学</h2><p>先写代码，卡在哪一步就只看对应的小节。</p>'+r.refs.map(v=>{const [t,u,a]=ref(v);return '<div class="ref">'+link(t,u)+'<p>'+a+'</p></div>'}).join('')+(files?'<h3>下载练习材料</h3><div class="files">'+files+'</div>'+(project===3?'<p>chunks.txt 每个物理行代表一块，先将其中的字面量 &#92;n 还原为换行，再逐块输入。</p>':''):'')+'<h3>本阶段交付</h3><p>'+r.proof+'</p>';
 attachIV();teachStep(project,project===0?step:book.where[project]);lesson8()
}
function showStep(j,scroll=true){
 const i=project,r=route[i],s=r.steps[j];
 book.where[i]=j;persist();


 $('noteCount').textContent=r.steps.filter((_,k)=>note(i,k).trim()).length+' 条';
 $('lesson').innerHTML='<div class="heading"><span class="tag">TASK 0'+(j+1)+'</span><h2>'+s[0]+'</h2></div><div class="target"><b>交付文件</b> '+r.file+'</div><h3>动手做</h3><p>'+s[1]+'</p>'+(s[4]?code(s[4],'Linux · 练习目录'):'')+'<div class="gate"><h3>验收标准</h3><p>'+s[2]+'</p></div><details><summary>卡住时看提示</summary><p>'+s[3]+'</p></details><div class="actions"><button class="soft" onclick="journal()">记录结果</button><button id="mark" class="'+(isDone(i,j)?'soft':'primary')+'" onclick="toggleCheck()">'+(isDone(i,j)?'撤销完成':'已自行验收，标记完成')+'</button></div><div id="continue" class="actions"></div>';
 refreshGuide();
 if(scroll&&($('lesson').getBoundingClientRect().top<0||innerWidth<811))$('lesson').scrollIntoView({block:'start'})
}
function toggleCheck(){
 const j=book.where[project];book.checks[project+'-'+j]=!isDone(project,j);showStep(j,false)
}
function showNotes(){
 const i=project<0?book.last:project;
 $('notesList').innerHTML='<label>项目<select id="noteProject">'+route.map((r,k)=>'<option value="'+k+'">'+ids[k]+' · '+r.title+'</option>').join('')+'</select></label><div id="fields"></div>';
 const picker=$('noteProject');picker.value=i;
 picker.onchange=()=>{
 const n=+picker.value,r=route[n],at=n===0?step:book.where[n]||0;
 $('fields').replaceChildren();
 [at,...r.steps.map((_,j)=>j).filter(j=>j!==at)].forEach(j=>{
 const label=document.createElement('label'),area=document.createElement('textarea');
 label.textContent=(j+1)+' · '+r.steps[j][0];area.value=note(n,j);area.placeholder='我的预测、复现命令、结果、问题和改动…';
 area.oninput=()=>{if(n===0){state.notes[j]=area.value;save()}else{book.texts[n+'-'+j]=area.value;persist()}
 if(n===project)$('noteCount').textContent=r.steps.filter((_,m)=>note(n,m).trim()).length+' 条'};
 label.append(area);$('fields').append(label)
 })
 };
 picker.onchange();$('journal').showModal()
}
function exportNotes(){
 const extra=allStages9.flatMap(s=>s.list.filter(id=>!old9(id)||id.startsWith('10.')).map(id=>'### '+label9(id)+'\n'+read9(id))).join('\n\n');
 download('DriveLab-notes.md','# DriveLab · 学习记录\n\n'+route.map((r,i)=>'## '+ids[i]+' '+r.title+'\n\n'+r.steps.map(([s],j)=>'### '+(isDone(i,j)?'[x] ':'[ ] ')+s+'\n\n'+note(i,j)).join('\n\n')).join('\n\n')+'\n\n'+extra)
}
function toMap(){if(!location.hash)renderRoute();else location.hash='route'}
$('home').onclick=$('back').onclick=toMap;

$('export').textContent='导出全部笔记';
/*@IV*/
/*@STUDIO*/
/*@PLATFORM*/
/*@PROJECTS*/
window.addEventListener('hashchange',renderRoute);
save();renderRoute();
