const paths9=['#drivetrace','#edgegateway'];
const two9=n=>String(n).padStart(2,'0');
const old9=id=>/^\d+\.\d+$/.test(id);
const track9=(p,s)=>tracks9[p][4][s];
const stage9=(p,s)=>paths9[p]+'-'+two9(s+1);
const allStages9=tracks9.flatMap((v,p)=>v[4].map(([title,file,list,goal,gate],s)=>({p,s,title,file,list,goal,gate,hash:stage9(p,s)})));
const row9=id=>allStages9.find(x=>x.list.includes(id));
const label9=id=>{if(!old9(id))return jobs9[id][0];const [m,j]=id.split('.').map(Number);return m===10?stages7[j][0]:route[m].steps[j][0]};
const finished9=id=>{
 if(['tmpl','vec','file','bad'].includes(id))return !!bank10.passed[small10[id]];
 if(!old9(id))return !!book.checks['lab9-'+id];
 const [m,j]=id.split('.').map(Number);return m===10?!!work7.done[j]:isDone(m,j)
};
const count9=list=>list.filter(finished9).length;
const trackList9=p=>tracks9[p][4].flatMap(s=>s[2]);
const location9=id=>old9(id)?(id.startsWith('10.')?'#work-'+(+id.slice(3)+1):'#train-'+id.replace('.','-')):'#task-'+id;
function visit9(id){const url=location9(id);if(location.hash===url)renderRoute();else location.hash=url}
function select8(m,j){if(m===9){openPractice6(m,j);return}visit9(m+'.'+j)}
function remember9(id){book.active9=id;book.recent9??={};book.recent9[row9(id).p]=id;persist()}
function pending9(list){return list.find(t=>!finished9(t))||list[0]}
function resume9(p){
 const list=trackList9(p),prev=book.recent9?.[p];
 if(list.includes(prev)&&!finished9(prev))return prev;
 if(list.includes(prev)){const tail=list.slice(list.indexOf(prev)+1).find(id=>!finished9(id));if(tail)return tail}
 return pending9(list)
}
function latest9(){
 if(row9(book.active9))return book.active9;
 const m=book.module8??book.last;
 const id=m+'.'+(m===10?work7.step:m===0?step:book.where[m]||0);
 return row9(id)&&(book.module8!=null||book.where[m]!=null||step||state.done.some(Boolean))?id:'tmpl'
}
const uid9=id=>'lab9-'+id;
let custom9='',directory9=-1;
const topic9={};
for(const [id,[name,skill,ref,drill]] of Object.entries(jobs9)){
 let k=typeof skill==='number'?skill:lessons6.findIndex(a=>a[0]===skill);
 if(k<0){k=lessons6.length;lessons6.push([skill,name,drill,ref]);all6.push(k)}
 topic9[id]=k
}
function skillIds9(id){
 if(!old9(id))return [topic9[id]];
 const [m,j]=id.split('.').map(Number);
 return m===10?stages7[j][8]:[m===0?j:1+m*3+j]
}
function places9(k){return tracks9.filter((_,p)=>trackList9(p).some(id=>skillIds9(id).includes(k))).map(v=>v[0]).join(' · ')||'拓展练习'}
function learned9(k){return Object.keys(jobs9).some(id=>topic9[id]===k&&finished9(id))?'训练已完成':''}
function shell9(active){
 project=view6=-1;stop5();document.body.classList.remove('inReplay');
 for(const id of ['project','labView','interview','platform'])$(id).hidden=true;
 for(const id of ['home','platformTab','resume','ivBtn','labTab'])$(id).classList.toggle('active',id===(active==='resume'?'home':active));
 $('catalog').hidden=false;
}
function progress9(list){
 const n=count9(list);return '<span class="meter9"><i><i style="width:'+100*n/list.length+'%"></i></i>'+n+' / '+list.length+' 步</span>'
}
function catalogue8(){
 shell9('home');document.title='项目学习路线 · DriveLab';
 const last=latest9(),p=row9(last).p,any=book.active9||tracks9.some((_,n)=>count9(trackList9(n)));
 $('intro').innerHTML='<div class="overline">自动驾驶 · C++ 与嵌入式 Linux</div><h1>项目学习路线</h1><p>从车端采样到故障回放，两个项目共用一套数据协议。</p>';
 $('catalog').innerHTML='<div class="line label8"><h2>选择项目</h2><button class="jump" onclick="manage6()">我的知识库</button></div><div class="grid8">'+tracks9.map(([name,title,desc,stack],n)=>{
 const list=trackList9(n);
 return '<a class="card tile9" href="'+paths9[n]+'"><span class="line"><span class="icon9"><svg viewBox="0 0 24 24"><path d="'+(n?'M5 5h14v14H5z M9 9h6v6H9z M9 2v3 M15 2v3 M9 19v3 M15 19v3 M2 9h3 M2 15h3 M19 9h3 M19 15h3':'M2 12h4l3-8 5 16 3-8h5')+'"/></svg></span><span class="no9">项目 0'+(n+1)+'　·　10 阶段</span></span><strong>'+name+'</strong><b>'+title+'</b><span class="description9">'+desc+'</span><span class="stack9">'+stack+'</span><span class="line bottom9">'+progress9(list)+'<span class="soft">查看阶段</span></span></a>'
 }).join('')+'</div>'+tools11()+(any?'<a class="continue9" href="'+location9(resume9(p))+'">继续学习　'+tracks9[p][0]+' · '+label9(resume9(p))+'</a>':'');
 window.scrollTo(0,0)
}
function overview9(p){
 directory9=p;shell9('home');const [name,title,desc,stack]=tracks9[p],current=resume9(p),list=trackList9(p);
 document.title=name+' · 项目阶段';
 $('intro').innerHTML='<div class="overline"><span>项目 0'+(p+1)+'</span>'+name+'</div><h1>'+title+'</h1><div class="meta"><a class="start" href="'+location9(current)+'">'+(count9(list)===list.length?'复习':count9(list)?'继续训练':'开始训练')+'</a><span>'+label9(current)+'</span></div>';
 $('catalog').innerHTML='<div class="line label8"><a href="#route">全部项目</a>'+progress9(list)+'</div><div class="card outline9">'+allStages9.filter(x=>x.p===p).map(({s,title,file,list,goal,gate,hash})=>{
 const passed=count9(list),chosen=location.hash===hash||(!location.hash.slice(paths9[p].length)&&list.includes(current));
 return '<details class="stage9" id="unit9-'+s+'" '+(chosen?' open':'')+'><summary><span>'+two9(s+1)+'</span><strong>'+title+'</strong><small>'+(status11(stageKey10(p,s)))+'</small></summary><div class="fold9"><p>'+goal+'</p><code>'+file+'</code>'+list.map((id,i)=>'<a href="'+location9(id)+'"><span class="circle9 '+(finished9(id)?'yes9':'')+'">'+(finished9(id)?'✓':i+1)+'</span>'+label9(id)+'<small>'+(finished9(id)?'复习':current===id?(count9(trackList9(p))?'继续':'开始'):'进入')+'</small></a>').join('')+pathLink12(stageKey10(p,s))+chip10(p,s)+studioLink11(stageKey10(p,s))+'<div class="test9"><b>阶段验收</b>　'+gate+'</div></div></details>'
 }).join('')+'</div><div class="line foot9"><button class="jump" onclick="reportPlan9('+p+')">导出项目记录</button><button class="jump" onclick="manage6()">我的知识库</button><a href="#contract">联调协议与样本</a></div><details class="library9"><summary>工程材料与拓展练习</summary>'+(p?'<a href="#project-A">树莓派驱动训练</a><a href="#project-B">虚拟 CAN 训练</a>':'<button onclick="$(\'zip\').click()">C++ 入门包</button><button onclick="$(\'capZip\').click()">DriveTrace 教学包</button><a href="LogWindow.zip" download>LogWindow 源码</a><a href="#project-C">视觉模型部署选修</a><a href="#practice">原有工程任务</a>')+'</details>';
 document.querySelectorAll('.stage9').forEach((d,s)=>{d.ontoggle=()=>{if(d.open&&d.matches(':focus-within')){document.querySelectorAll('.stage9[open]').forEach(other=>{if(other!==d)other.open=false});history.replaceState(null,'',stage9(p,s));d.scrollIntoView({block:'nearest'})}}});
 window.scrollTo(0,0);
 if(location.hash!==paths9[p])document.querySelector('.stage9[open]')?.scrollIntoView({block:'start'})
}
function read9(id){
 if(!old9(id))return book.texts[uid9(id)]||'';
 const [m,j]=id.split('.').map(Number);return m===10?work7.notes[j]||'':note(m,j)
}
function reportPlan9(p){
 download(tracks9[p][0]+'-progress.md','# '+tracks9[p][0]+'\n\n'+allStages9.filter(v=>p===v.p).map(v=>'## '+two9(v.s+1)+' '+v.title+'\n'+v.file+'\n阶段 · '+status11(stageKey10(v.p,v.s))+'\n代码评测 · '+(bank10.passed[stageKey10(v.p,v.s)]?'已通过':'待通过')+'\n'+v.gate+'\n\n'+v.list.map(id=>'- ['+(finished9(id)?'x':' ')+'] '+label9(id)+(book.modes9?.[id]?' · '+book.modes9[id]:'')+'\n'+read9(id)).join('\n')).join('\n\n'))
}
function menu9(id){
 const r=row9(id),{p,s,title,list,hash}=r,at=list.indexOf(id),score=count9(list);
 const rows=list.map((key,i)=>'<a class="step '+(finished9(key)?'finished':'')+'" aria-current="'+(key===id)+'" href="'+location9(key)+'"><span class="num">'+(finished9(key)?icon('check'):i+1)+'</span><strong>'+label9(key)+'</strong></a>').join('');
 const hero='<div class="overline"><a class="return9" href="'+paths9[p]+'">'+tracks9[p][0]+'</a>阶段 '+two9(s+1)+' / 10</div><h1>'+title+'</h1>';
 return {...r,at,score,rows,hero,total:list.length}
}
function next9(id){
 const {list,at,p,s,hash}=menu9(id),t=list.slice(at+1).concat(list.slice(0,at)).find(k=>!finished9(k));
 if(t)return '<a class="primary" href="'+location9(t)+'">下一步 · '+label9(t)+'</a>';
 const key=stageKey10(p,s);
 if(!bank10.passed[key])return '<a class="primary" href="#judge-'+key+'">进入阶段代码评测</a>';
 if(!bank10.passed['move'+key])return pathLink12(key)+studioLink11(key);
 if(!valid11(key))return studioLink11(key);
 const other=tracks9[p][4].slice(s+1).find(v=>v[2].some(k=>!finished9(k)));
 return other?'<a class="primary" href="'+location9(pending9(other[2]))+'">下一阶段 · '+other[0]+'</a>':'<a class="primary" href="'+hash+'">查看项目进度</a>'
}
function close9(id){
 const r=row9(id);
 return '<div class="test9"><b>阶段交付 · '+r.file+'</b><p>'+r.goal+'</p><b>验收</b>　'+r.gate+'</div>'
}
function lesson8(){
 const m=project,j=m===0?step:book.where[m],id=m+'.'+j;
 if(m===9){optional9(j);return}
 remember9(id);
 const group=menu9(id);
 $('intro').innerHTML=group.hero;
 $('back').textContent='阶段目录';$('back').onclick=()=>location.hash=group.hash;
 $('crumb').textContent=group.file;
 $('sheet').onclick=()=>sheet9(group);
 $('tasks').innerHTML=group.rows;
 $('progress').textContent=group.score+' / '+group.total+' 完成';
 $('bar').style.width=group.score*100/group.total+'%';
 $('lesson').querySelector('.heading .tag').textContent='第 '+(group.at+1)+' 步';
 $('project').querySelector('.steps h2').textContent='基础训练';
 const destination=$(m===0?'actions':'continue');
 if(isDone(m,j)&&destination)destination.innerHTML=(m===0?'<button class="soft" onclick="journal()">写笔记</button>':'')+next9(id);
 const guide=$('guide'),panel=document.createElement('details');
 panel.innerHTML='<summary>配套课程、样例与交付要求</summary>';
 while(guide.firstChild)panel.append(guide.firstChild);
 guide.append(panel);guide.insertAdjacentHTML('afterbegin',pathLink12(stageKey10(group.p,group.s)));
 $('jump').onclick=()=>{panel.open=true;guide.scrollIntoView({block:'start'})};
 $('project').querySelector('.contract')?.remove();
 $('lesson').querySelectorAll('.test9').forEach(el=>el.remove());
 if(group.at===group.total-1)$('lesson').insertAdjacentHTML('beforeend',close9(id)+chip10(group.p,group.s));
 scroll9($('tasks'));
 document.title=group.title+' · '+label9(id)
}
function scroll9(box){const el=box.querySelector('[aria-current=true]');if(el)box.scrollLeft=Math.max(0,el.offsetLeft-box.offsetLeft-16)}
function sheet9(r){
 const body=r.list.map((id,i)=>{
 let body;
 if(!old9(id)){const ref=jobs9[id][2],url=(resources9[ref]||lib[ref])[1];body=jobs9[id].slice(3).join('\n')+'\n'+(url.startsWith('#')?location.href.split('#')[0]+url:url)}
 else {const [m,j]=id.split('.').map(Number);body=m===10?stages7[j].slice(1,7).join('\n'):m?route[m].steps[j].slice(1).join('\n'):tasks[j].slice(1).join('\n')}
 return '### '+(i+1)+' '+label9(id)+'\n'+body+'\n'+location.href.split('#')[0]+location9(id)
 }).join('\n\n');
 download(tracks9[r.p][0]+'-'+two9(r.s+1)+'.md','# '+r.title+'\n'+r.file+'\n'+r.goal+'\n\n'+body+'\n\n## 验收\n'+r.gate)
}
function optional9(j){
 $('intro').innerHTML='<div class="overline">DriveTrace · 选修</div><h1>'+route[9].title+'</h1>';
 $('crumb').textContent='视觉模型部署';$('back').textContent='阶段目录';$('back').onclick=()=>location.hash=paths9[0];$('sheet').onclick=()=>sheet(9);
 $('tasks').innerHTML=route[9].steps.map(([name],i)=>'<button class="step" aria-current="'+(i===j)+'" onclick="showStep('+i+')">'+(isDone(9,i)?'✓ ':i+1+' ')+name+'</button>').join('');
 $('progress').textContent=score(9)+' / 3';$('bar').style.width=score(9)*100/3+'%';
 if(isDone(9,j))$('continue').innerHTML=complete(9)?'<a href="#drivetrace">返回阶段目录</a>':'<button class="primary" onclick="showStep('+firstOpen(9)+')">下一步</button>';
 document.title=route[9].title;
}
function mcap8(i){
 const id='10.'+i;remember9(id);
 const g=menu9(id),nav=document.querySelector('.nav7');
 nav.innerHTML='<div class="line"><h2>工程实战</h2><span>'+g.score+' / '+g.total+'</span></div>'+g.rows;scroll9(nav);
 $('home').classList.remove('active');$('resume').classList.add('active');
 $('intro').innerHTML=g.hero;
 document.querySelector('.bar7').innerHTML='<a class="soft" href="'+g.hash+'">阶段目录</a><a href="LogWindow.zip" download>源码包</a>';
 const sidebar=document.querySelectorAll('.side7');sidebar[1].remove();
 const more=document.createElement('details');more.className='report8';
 more.innerHTML='<summary>实测报告与个人验收记录</summary><p>Windows x64 · 19 个上游用例，19 项命令行检查，4,541 条 KITTI 位姿。</p><button class="jump" onclick="download(\'verified.json\',JSON.stringify(measured7,null,2))">下载实测报告</button>';
 while(sidebar[0].firstChild)more.append(sidebar[0].firstChild);
 sidebar[0].append(more);
 const line=$('done7').closest('.line');
 document.querySelector('.task7 .tag').textContent='第 '+(g.at+1)+' 步';
 line.lastElementChild.remove();line.insertAdjacentHTML('beforeend',work7.done[i]?next9(id):'<a class="soft" href="'+location9(g.list[g.at+1])+'">预览下一步</a>');
}
function crc9(bytes){
 let r=65535;for(const b of bytes){r^=b;for(let i=0;i<8;i++)r=(r&1)?(r>>>1)^0xa001:r>>>1}return r
}
function frame9(seq,ms,value){
 const data=[0xaa,0x55,1,10,seq&255,seq>>>8,ms&255,(ms>>>8)&255,(ms>>>16)&255,ms>>>24,value&255,(value>>>8)&255,(value>>>16)&255,value>>>24];
 const c=crc9(data.slice(2));return [...data,c&255,c>>>8]
}
const vectors9=[[0,0,100],[1,10,101],[1,10,101],[3,30,103]];
const hex9=bytes=>bytes.map(v=>v.toString(16).toUpperCase().padStart(2,'0')).join(' ');
const lines9=vectors9.map(v=>'V1,pi4,boot01,imu,'+v.join(',')).join('\n')+'\n';
const frames9=vectors9.map(v=>frame9(...v));
function binary9(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([new Uint8Array(frames9.flat())]));a.download='uart-v1.bin';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function protocol9(){
 return '<div class="proto9"><h3>UART · 每帧 16 字节</h3><p>帧头 AA 55，版本 01，载荷长度 0A。载荷依次为序号 uint16、启动后毫秒 uint32、原始值 int32，整数均用小端。末尾两字节为 CRC-16/MODBUS，低字节先发。校验覆盖版本到载荷末尾，初值 FFFF，反射多项式 A001，结果不异或。每个串口固定一种来源，网关配置提供设备和会话。</p><pre>'+frames9.map(hex9).join('\n')+'</pre><button class="soft" onclick="binary9()">下载串口样本 · 64 B</button><h3>TCP · 每行一条记录</h3><p>V1、设备、启动会话、来源、序号、毫秒、原始值。ASCII 逗号分隔，以 LF 结束，单行含换行不超过 256 字节。字段内不含逗号和换行。重启或序号即将回绕时更新会话，来源独立计数。接收端使用设备、会话、来源与序号去重。联调样例用同一会话的相对时钟，不据此计算跨设备时延。</p><pre>'+lines9+'</pre><button class="soft" onclick="download(\'gateway-v1.csv\',lines9)">下载 TCP 样本</button><p>样本预期为 4 条输入、3 条有效、1 条重复，缺序号 2。回放 [0,30) ms 获得 0、1。该协议用于本地学习，CAN 练习限虚拟接口。</p></div>'
}
function contract9(){
 shell9('home');document.title='V1 联调协议 · DriveLab';
 $('intro').innerHTML='<div class="overline">EdgeGateway · DriveTrace</div><h1>联调协议与样本</h1>';
 $('catalog').innerHTML='<div class="line foot9"><a href="#edgegateway-04">网关协议阶段</a><a href="#drivetrace-04">网络采集阶段</a><a href="#route">全部项目</a></div><article class="card">'+protocol9()+'</article>';window.scrollTo(0,0)
}
function lab9(id,keep=false){
 unload10();
 const r=menu9(id),[title,k,source,drill,pass,question]=jobs9[id],skill=topic9[id];
 custom9=id;remember9(id);shell9('resume');$('catalog').hidden=true;$('project').hidden=false;
 document.title=title+' · '+tracks9[r.p][0];
 $('intro').innerHTML=r.hero;$('back').textContent='阶段目录';$('back').onclick=()=>location.hash=r.hash;$('crumb').textContent=r.file;
 $('sheet').onclick=()=>sheet9(r);$('tasks').innerHTML=r.rows;scroll9($('tasks'));
 $('project').querySelector('.contract')?.remove();
 $('project').querySelector('.steps h2').textContent='基础训练';
 $('progress').textContent=r.score+' / '+r.total+' 完成';
 $('bar').style.width=r.score*100/r.total+'%';
 const resource=resources9[source]||lib[source];
 const material=source==='protocol'?'<details><summary>查看协议与测试向量</summary>'+protocol9()+'</details>':source==='trace'?'<a href="#replay">打开回放台</a>':link(resource[0],resource[1]);
 const known=known6[skill]??finished9(id);
 const quiz=question.split('？');
 const field=uid9(id),val=read9(id);
 const checked=finished9(id);
 const sample=r.p===0&&r.s===0?'<div class="sample9"><button class="soft" onclick="download(\'dataset.csv\',samples[\'dataset.csv\'])">相机 CSV</button><button class="soft" onclick="download(\'gps.csv\',samples[\'gps.csv\'])">GPS CSV</button></div>':'';
 $('lesson').innerHTML='<div class="heading"><span class="tag">第 '+(r.at+1)+' 步</span><h2>'+title+'</h2></div><p>'+esc(drill)+'</p>'+sample+
 '<details class="lessonMini" '+(known?'':'open')+'><summary>'+(known?'已掌握 · ':'本步只学 · ')+lessons6[skill][0]+'</summary><div class="study9">'+material+'<button class="jump" id="skip9">'+(known?'重新学习':'已掌握，跳过讲解')+'</button></div></details>'+
 (known&&source==='protocol'?'<a href="#contract">下载联调样本</a>':'')+
 '<div class="gate"><h3>验收标准</h3><p>'+esc(pass)+'</p></div><details><summary>面试追问 · '+esc(quiz[0])+'？</summary><p>'+esc(quiz.slice(1).join('？'))+'</p></details>'+
 (r.at===r.total-1?close9(id):'')+
 '<div class="line record9"><label for="note9">实验记录</label><select id="mode9" aria-label="验证环境"><option>未验证</option><option>浏览器评测</option><option>电脑模拟</option><option>虚拟 CAN</option><option>本机实测</option><option>开发板实测</option><option>双端真机联调</option></select></div>'+
 '<textarea id="note9" placeholder="记录代码位置、执行命令、预期与实际输出。"></textarea><div class="actions"><button id="mark9" class="'+(checked?'soft':'primary')+'">'+(checked?'撤销完成':'已自行验收，标记完成')+'</button>'+(checked?next9(id):'')+'</div>';
 $('guide').innerHTML=pathLink12(stageKey10(r.p,r.s))+'<details><summary>本阶段交付与集成</summary>'+close9(id)+'<button class="jump" onclick="reportPlan9('+r.p+')">导出项目记录</button></details>';
 $('note9').value=val;$('noteCount').textContent=val.trim()?'已记录':'未记录';
 $('note9').oninput=e=>{book.texts[field]=e.target.value;persist();$('noteCount').textContent=e.target.value.trim()?'已记录':'未记录'};
 $('mode9').value=book.modes9?.[id]||'未验证';
 $('mode9').onchange=e=>{book.modes9??={};book.modes9[id]=e.target.value;persist()};
 $('skip9').onclick=()=>{known6[skill]=!known;save6();lab9(id,true)};
 $('mark9').onclick=()=>{if(!checked&&($('mode9').value==='未验证'||!$('note9').value.trim())){alert('选好验证环境，记下操作与结果再提交。');return}book.checks[field]=!checked;persist();lab9(id,true)};
 mount10(id);
 if(!keep)window.scrollTo(0,0)
}
function router9(){
 const hash=location.hash;
 custom9='';directory9=-1;
 const p=paths9.indexOf(hash),section=allStages9.find(s=>s.hash===hash);
 const task=hash.slice(6),isJob=hash.startsWith('#task-')&&Object.hasOwn(jobs9,task);
 const sub=hash.startsWith('#train-')?hash.slice(7).replace('-','.'):'';
 document.body.classList.toggle('directory9',p>=0||!!section||hash==='#contract');
 if(hash.startsWith('#judge-')&&Object.hasOwn(problems10,hash.slice(7))){show10(hash.slice(7));return true}
 if(p>=0||section){overview9(p>=0?p:section.p);return true}
 if(hash==='#contract'){contract9();return true}
 if(isJob){document.body.classList.add('learning8');lab9(task);return true}
 if(sub&&old9(sub)&&row9(sub)&&!sub.startsWith('10.')){
 const [m,j]=sub.split('.').map(Number);
 document.body.classList.add('learning8');shell9('resume');
 $('catalog').hidden=true;$('project').hidden=false;
 project=book.last=m;persist();if(m===0)go(j,false);else showStep(j,false);window.scrollTo(0,0);return true
 }
 return false
}
function notes9(){
 if(custom9){$('note9').focus();$('note9').scrollIntoView({block:'center'});return}
 if(document.body.classList.contains('log7')){$('proof7').focus();return}
 if(project>=0){showNotes();return}
 const blocks=allStages9.map(s=>'<details><summary>'+tracks9[s.p][0]+' · '+s.title+'</summary>'+s.list.map(id=>'<div class="note9"><a href="'+location9(id)+'">'+label9(id)+'</a><p>'+esc(read9(id)||'未记录')+'</p></div>').join('')+'</details>');
 $('notesList').innerHTML='<div class="sample9">'+tracks9.map(([name],i)=>'<button class="soft" onclick="reportPlan9('+i+')">导出 '+name+'</button>').join('')+'</div>'+blocks.join('')+'<button class="jump" onclick="$(\'journal\').close();showNotes()">查看原基础训练笔记</button>';
 $('journal').showModal()
}
$('notes').onclick=$('noteLink').onclick=notes9;
$('resume').onclick=()=>{const prev=latest9();visit9(finished9(prev)?resume9(row9(prev).p):prev)};

