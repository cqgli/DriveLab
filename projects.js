const builds6=[["多传感器错配诊断器","从 120 帧日志中定位丢帧，比较修复前后的错误。","交付三种策略的逐帧结果、首个错配 ID 和版本对照报告。","在回放台选择定位丢帧，把显示策略从序号切换到最近时间。先解释 C40、C41，再写匹配函数。","data/incident.csv → src/core.cpp → tools/incident.py",[2,8],0,"用你的报告定义有效记录的格式，作为采集服务的验收样本。"],["车端数据采集服务","把文件与网络输入转换成诊断器都能读取的统一记录。","交付两个输入适配器、协议说明、断连恢复日志与一致性测试。","用第一个项目的原始 CSV 做输入。先用本机回环模拟网络，再接入一个真实数据源。","adapters/ → transport/ → camera.csv + gps.csv",[0,1],5,"把接收端的事件直接送入下一个项目的有界队列。"],["高吞吐日志归档器","控制多线程积压，建立可按时间检索的分片归档。","交付缓冲队列、索引、MCAP 归档，以及吞吐与等待时间对照表。","用采集服务或样例事件制造慢消费者。记录不丢帧的基线，再限制容量，最后接入归档。","include/core.hpp → src/trace.cpp → MCAP",[3,4],6,"把归档的索引和时间范围交给回放引擎。"],["多路同步回放工作台","让测试工程师能够暂停、变速、跳转和复现异常。","交付可控播放器、ROS 2 输入输出、一份同步视图与可复现的片段。","用上一项目的归档或自带 CSV，先按 3900–4100 ms 定位。验证时间索引，再写播放状态机。","src/trace.cpp → adapters/ros2 → RViz",[5,6],7,"将有稳定帧 ID 的回放结果接入模型评测。"],["视觉模型回归与发布平台","对比模型版本，定位局部退化并演练发布回退。","交付模型对齐脚本、回归报告、持续集成记录与版本回退演示。","先用预置预测找出 B 新增的错误，再用同一批真实输入替换预置结果。复用项目 1 的评分工具。","adapters/vision → tools/incident.py → ci.yml",[7,9],11,"将 5 份成果合并成一次从故障复现到版本交付的演示。"]];
const extra6=[["帧时间二分与稳定匹配","在有序时间中只比较插入点和前驱，规定同差取早和重复时间的选择顺序。","给 85、115 两条记录查找 100，阈值为 15 时取 85。用线性遍历对照。","vector"],["时钟漂移与插值","用同一 ID 的残差区分恒定偏移和随时间变化的漂移。连续量才能按两侧时间插值。","给每 3 帧加 1 ms 偏移，画残差曲线。说明为什么不能给帧 ID 插值。","kitti"],["评测指标与局部退化","分别统计正确、错配、缺失。模型评测单独统计 TP、FP、FN，找出旧版正确且新版错误的 ID。","从 DT-040 中找出 C41、C54、C85，解释总错误变少为何仍需复查。","csv"],["C++ 接口与适配器","让文件源和 TCP 源用同一事件结构，约定启动、读取、停机和错误返回。","用同一组记录分别通过两种输入源，比对输出。","raii"],["V4L2 与真实源接入","核对设备支持的格式、像素布局与时间字段，明确缓冲区归还的时机。没有板卡可以先用 KITTI 文件。","保存首尾帧格式、时间单位和 ID，区分真机和文件结果。","8"],["TCP、UDP 与协议边界","TCP 的接收块不等于业务消息。长度前缀需要检查上限、版本和字节序，UDP 还要约定乱序与丢失行为。","同一消息分三块到达时仍只解析出一条。","linux"],["Protobuf 与版本兼容","用稳定字段号标识元数据。将消息结构的演进与外层传输帧的长度检查分开。","保留旧样例，再增加可选字段，分别测试新旧读取端。","9"],["多路 I/O 与心跳恢复","先用 poll 处理一个连接。多连接时按就绪事件分发，用运行 ID、最后序号和心跳识别重启。","停掉一个源再重连，检查尾帧是否残留和是否重复计数。","linux"],["缓冲池与共享内存","把大块载荷留在固定槽中，跨进程传递槽号、长度与代次，读者归还前禁止复用。","对比按值传递与借用相同负载的拷贝次数，证明旧句柄不能读到新帧。","2"],["文件偏移和时间索引","按采集时间记录文件位置，二分找到窗口起点，再顺序读到结束时间。","执行 trace 的 scan 模式，确认 3999 到 4200 ms 只返回 40、41、42。","file"],["MCAP、分片与压缩","将记录映射到固定通道与 Schema，保存时间范围和分片完成状态。用同一批数据比较是否压缩。","跨分片查同一时窗，和 CSV 逐项比较 ID。在副本上检查尾片异常。","1"],["虚拟时间与播放状态机","按采集时间差除以倍率确定目标时刻，使用单调时钟调度。跳转后更新代次并丢弃旧队列。","暂停、变速、连续跳转并重播，记录每条消息的目标与实际发送时间。","5"],["OpenCV、点云与坐标系","先对齐采集时刻，再检查相机内参和传感器外参。用 RViz 验证点云坐标变换。","在同一帧记录图像、点云、坐标系和残差，不用上一帧填补缺失。","10"],["推理精度与 TensorRT","先建立 CPU 对照，固定模型与输入，再在可用 GPU 上比较精度模式、传输与推理耗时。","报告样本量、预热、设备和误差，未上 GPU 时只提交 CPU 结果。","11"],["自动测试与 GoogleTest","让程序和测试共用同一核心库，用参数化场景覆盖空流、同差和坏记录。","改坏一个边界条件，确认回归失败并保留失败日志。","7"],["结构化日志与容器交付","记录版本、运行 ID、流 ID 和失败阶段。部署时只读挂载数据，核对主机依赖。","让另一个空目录按文档生成相同的统计结果，并验证日志轮换。","docker"]];
const lessons6=lessons4.concat(extra6);
const matrix6=[[[7,9,34],[2,10,34],[9]],[[10,36,37],[11,38],[5,11,38,6]],[[0,1,7],[1,2,31,27,6],[9,32]],[[12,15],[13,14],[12,15,39]],[[2,31,40],[7,37,41],[15,40,41]],[[9,15,42],[13,14,42],[16,17,18]],[[0,7,18],[9,16,43],[8,18]],[[7,28],[28,29],[15,30,33,44]],[[3,7,33],[3,33],[5,8,9]],[[4,5,20,45],[19,46],[8,20,21]]];
const pathsKey='driveTrace-projects-1';
let known6={},last6=0,view6=-1;
try{const s=JSON.parse(localStorage.getItem(pathsKey));if(s&&s.skills&&typeof s.skills==='object'){known6=s.skills;last6=builds6[s.last]?s.last:0}}catch{}
function save6(){
 try{localStorage.setItem(pathsKey,JSON.stringify({skills:known6,last:last6}))}catch{$('storage').textContent='当前浏览器无法保存记录'}
}
const path6=i=>'#build-'+(i+1);
const pid6=i=>'P0'+(i+1);
const owner6=m=>builds6.findIndex(p=>p[5].includes(m));
function base6(k){return k<4?[0,k]:[Math.floor((k-4)/3)+1,(k-4)%3]}
function learned6(k){
 if(known6[k]===true)return '自己标记';
 if(known6[k]===false)return '';
 if(k<31&&isDone(...base6(k)))return '基础练习已通过';
 return ''
}
const optional6=i=>i===1?[35,22,23,24,25,26]:[];
const topics6=i=>[...new Set(builds6[i][5].flatMap(m=>matrix6[m].flat()))];
const gaps6=i=>topics6(i).filter(k=>!learned6(k));
const finish6=i=>builds6[i][5].reduce((a,m)=>a+completed5(m),0);
const all6=[...new Set(builds6.flatMap((p,i)=>topics6(i).concat(optional6(i))))];
function heading6(target){
 $('intro').innerHTML='<div class="overline"><span>DriveTrace</span> 自动驾驶 · C++ 系统开发</div><h1>从故障复现到版本交付</h1><p>拓展练习使用合成日志。下列任务含待实现功能，独立于 MCAP 主线。</p><div class="meta"><a class="start" href="'+path6(target)+'">'+(finish6(target)===6?'查看':finish6(target)?'继续':'开始')+'项目 0'+(target+1)+'</a><a class="ivExport" href="#replay">查看故障现场</a></div>'
}
function mountProgram(){
 view6=-1;
 const next=builds6.findIndex((p,i)=>finish6(i)<6),target=finish6(last6)<6?last6:next<0?last6:next;
 heading6(target);
 const spec=$('catalog').querySelector('.spec');spec.querySelector('.pipeline').remove();
 const wrap=document.createElement('div');wrap.className='journey courseJourney';
 wrap.innerHTML='<section class="card mainPath"><div class="line"><h2>项目路线</h2><span class="tag">'+progress5()+' / 30 项验收</span></div><div class="cards6">'+builds6.map(([title,desc],i)=>{
 let gap=gaps6(i),n=topics6(i).length,done=finish6(i);
 return '<a class="build6 '+(i===target?'here':'')+'" href="'+path6(i)+'"><b>'+pid6(i)+'</b><div><div class="line"><h3>'+title+'</h3><small>'+done+' / 6 验收</small></div><p>'+desc+'</p><div class="chips6"><span>'+(gap.length?gap.length+' 项待学':'知识已覆盖')+'</span><span>已掌握 '+(n-gap.length)+' 项</span></div></div></a>'
 }).join('')+'</div></section><aside><div class="card brief"><div class="line"><h2>我的知识库</h2><b class="num6">'+(all6.length-all6.filter(k=>!learned6(k)).length)+' / '+all6.length+'</b></div><p>已学内容会在所有项目中折叠。通过基础练习或项目验收后，关联知识自动记为已学。</p><button class="soft wide" onclick="manage6()">勾选已学知识</button></div><div class="card brief"><span class="tag">DT-040</span><h2>G40 去了哪里？</h2><p>定位流在第 4 秒少了一条记录。先在回放台观察 C40 和 C41，再进入项目 01 修复错配。</p><a class="primary" href="#replay">进入回放台</a></div><div class="card brief"><h2>学习记录</h2><p>知识掌握和项目交付分开记录。即使全部知识已学，仍需自己完成验收。</p><button class="soft" onclick="export6()">导出项目记录</button></div></aside>';
 $('catalog').prepend(wrap);
 spec.querySelector('h2').textContent='教学包与运行环境';spec.querySelector('h2').after(Object.assign(document.createElement('button'),{className:'soft',textContent:'下载 DriveTrace 教学包',onclick:()=>$('capZip').click()}));
 const foundation=$('catalog').querySelector('.map');
 const details=document.createElement('details');details.className='foundation6';
 details.innerHTML='<summary>按需查阅 · 31 项基础练习和岗位补充</summary>';foundation.before(details);details.append(foundation);
 foundation.querySelector('.courses h2').textContent='基础训练';foundation.querySelector('.summary h2').textContent='基础练习进度';
 foundation.querySelector('.planText')?.remove()
}
function export6(){
 download('DriveTrace-projects.md','# DriveTrace 学习记录\n\n'+builds6.map(([title,d,result,first,files,mods],i)=>'## '+pid6(i)+' '+title+'\n\n'+result+'\n\n'+topics6(i).concat(optional6(i)).map(k=>'- ['+(learned6(k)?'x':' ')+'] '+(optional6(i).includes(k)?'选修 · ':'')+lessons6[k][0]).join('\n')+'\n\n'+mods.map(m=>modules5[m].tickets.map(([name,t,a],j)=>'- ['+(tracked.done[m+'-'+j]?'x':' ')+'] '+name+'　'+a).join('\n')+'\n\n'+(tracked.evidence[m]||'待记录')).join('\n\n')).join('\n\n'))
}
function manage6(){
 const dlg=$('manage6');$('find6').value='';
 const list=$('manageList');let changes={};
 function draw(){
 const query=$('find6').value.trim().toLowerCase();
 const visible=all6.filter(k=>lessons6[k].slice(0,3).join(' ').toLowerCase().includes(query));
 list.innerHTML=visible.map(k=>'<label><input type="checkbox" data-k="'+k+'" '+((changes[k]??!!learned6(k))?'checked':'')+'><span>'+esc(lessons6[k][0])+'<small>'+places9(k)+'　'+learned6(k)+'</small></span></label>').join('')||'<p>没有找到，请试试其他关键词。</p>';
 list.querySelectorAll('input').forEach(el=>el.onchange=()=>changes[el.dataset.k]=el.checked)
 }
 draw();$('find6').oninput=draw;
 $('apply6').onclick=()=>{Object.assign(known6,changes);save6();dlg.close();if(directory9>=0)overview9(directory9);else if(document.body.classList.contains('index8'))catalogue8();else if(document.body.classList.contains('log7'))show7(true);else if(view6<0)renderMap();else paint6(view6)};
 dlg.showModal()
}
function record6(k,value){
 known6[k]=value;save6();
 if(view6>=0)paint6(view6);else if(project>=0){const i=project?book.where[project]:step;project?showStep(i,false):go(i,false)}
}
function skill6(k,i){
 const [title,concept,drill,key]=lessons6[k];
 const done=learned6(k);const [t,url]=lib[key]??references5[key];
 const relevant=builds6[i][5].flatMap(m=>matrix6[m].map((arr,j)=>arr.includes(k)?modules5[m].tickets[j][0]:'')).filter(Boolean);
 if(optional6(i).includes(k))relevant.push('接入一个真实源 · 硬件选修');
 const others=builds6.map((p,j)=>j!==i&&topics6(j).includes(k)?pid6(j):'').filter(Boolean);
 const [u,j]=base6(k);
 return '<div class="skill6" data-id="'+k+'"><details><summary>'+esc(title)+'</summary><p>'+esc(concept)+'</p><p><b>动手验证</b>　'+esc(drill)+'</p><p><b>用在</b>　'+relevant.join('、')+'</p><div class="resource5">'+link(t,url)+(k<31?'<button class="soft" onclick="openPractice6('+u+','+j+')">配套练习</button>':'')+'</div></details><button class="pill6" onclick="record6('+k+','+!done+')">'+(done?'重新学习':'已掌握')+'</button><small>'+(done?done+'　':'')+(others.length?'也用于 '+others.join('、'):'')+'</small></div>'
}
function openPractice6(i,j){if(!i)step=j;else book.where[i]=j;openProject(i)}
function paint6(i){
 const skills=topics6(i),gap=gaps6(i),done=skills.filter(k=>learned6(k));
 done.push(...optional6(i).filter(k=>learned6(k)));
 const active=$('used6')?.open;
 const add=optional6(i),optionsOpen=$('extraSkills6')?.open;
 const extra=add.length?'<details id="extraSkills6" '+(optionsOpen?'open':'')+'><summary>硬件选修 · 树莓派、Linux 驱动与 CAN</summary><p>文件输入可跳过。摄像头采集看 V4L2，树莓派驱动看内核和设备树，车载总线看 CAN。仅记录实际学过的内容。</p>'+add.filter(k=>!learned6(k)).map(k=>skill6(k,i)).join('')+'</details>':'';
 $('pending6').innerHTML='<div class="line"><h2>待学知识 · '+gap.length+'</h2><button class="jump" onclick="manage6()">管理已学内容</button></div>'+(gap.length?'<p>展开知识点查看讲解、资料与练习。已熟悉的内容可以直接跳过。</p>'+gap.map(k=>skill6(k,i)).join(''):'<p class="clear6">所需知识已覆盖，可以直接做下面的项目任务。</p>')+extra+(done.length?'<details id="used6" '+(active?'open':'')+'><summary>已掌握 · '+done.length+' 项，默认跳过</summary>'+done.map(k=>skill6(k,i)).join('')+'</details>':'');
 $('meter6').textContent=finish6(i)+' / 6 验收';
 document.querySelectorAll('.ticket input').forEach(el=>{
  const card=el.closest('.ticket'),m=Number(el.dataset.mod),j=Number(el.dataset.j);
  const list=matrix6[m][j].filter(k=>!learned6(k));
  card.querySelector('.taskStudy')?.remove();
  const help=document.createElement('div');help.className='taskStudy';
  help.innerHTML=list.length?'本任务可补学　'+list.map(k=>'<button class="jump" onclick="study6('+k+')">'+lessons6[k][0]+'</button>').join(''):'已学过本任务用到的知识，直接动手即可。';
  card.querySelector('label').before(help)
 });
 $('nav6').innerHTML=builds6.map(([name],j)=>'<a class="'+(i===j?'here':'')+'" href="'+path6(j)+'"><b>'+pid6(j)+'</b><span>'+name+'<small>'+gaps6(j).length+' 项待学　'+finish6(j)+'/6 验收</small></span></a>').join('')
}
function module5(m){buildView6(owner6(m),m)}
function study6(k){
 const row=document.querySelector('#pending6 .skill6[data-id="'+k+'"]');
 if(row){row.querySelector('details').open=true;row.scrollIntoView({block:'center'})}
}
function buildView6(i,anchor=-1){
 const [title,desc,result,first,files,mods,lab]=builds6[i];
 view6=i;last6=i;save6();tracked.last=mods[0];remember5();
 $('intro').innerHTML='<div class="overline"><span>'+pid6(i)+'</span> '+modules5[mods[0]].role+'</div><h1>'+title+'</h1><p>'+desc+'</p><div class="meta"><a class="start" href="#lab-'+lab+'">动手写代码</a><a class="ivExport" href="#practice">拓展练习</a></div>';
 $('platform').innerHTML='<div class="unitGrid projectGrid6"><aside class="card units"><h2>项目路线</h2><div id="nav6"></div></aside><section class="card tickets"><div class="line"><h2>要交付什么</h2><span class="tag" id="meter6"></span></div><p>'+result+'</p><div class="begin6"><b>从这里开始</b><p>'+first+'</p><code>'+files+'</code></div><div class="resource5"><a href="#replay">打开回放台</a><a href="#interview-'+modules5[mods[0]].refId+'">关联面试题</a><button class="soft" onclick="export6()">导出项目清单</button></div><section id="pending6"></section><div class="line"><h2>开发与验收</h2><small>完成后勾选，关联知识将自动折叠</small></div>'+mods.map((m,a)=>{
 const part=modules5[m];
 return '<section id="unit6-'+m+'" class="dev6"><h3>'+(a+1)+'　'+part.title+'</h3><p>'+part.status+'</p><div class="flow5"><div><small>输入</small>'+part.input+'</div><div><small>输出</small>'+part.output+'</div></div>'+part.tickets.map(([name,body,goal],j)=>'<div class="ticket"><h3>'+modID(m)+'-'+(j+1)+'　'+name+'</h3><p>'+body+'</p><label><input type="checkbox" data-mod="'+m+'" data-j="'+j+'" '+(tracked.done[m+'-'+j]?'checked':'')+'><span><b>自测通过</b>　'+goal+'</span></label></div>').join('')+'<details class="more6"><summary>拓展资料与配套训练</summary><div class="resource5">'+part.refs.map(n=>link(references5[n][0],references5[n][1])).join('')+'<a href="#project-'+part.refId+'">基础练习</a><a href="#interview-'+part.refId+'">关联八股</a>'+(m===0?'<a href="#project-A">树莓派事件驱动</a><a href="#project-B">虚拟 CAN</a>':'')+'</div></details><label class="log6">交付证据 · '+part.name+'<textarea id="'+(!a?'proof5':'proofAux6')+'" data-mod="'+m+'" placeholder="提交版本、命令、实测结果和未验证项"></textarea></label></section>'
 }).join('')+'<div class="begin6"><b>下一步</b><p>'+builds6[i][7]+'</p></div><div class="actions"><button class="soft" onclick="export6()">导出验收记录</button><a class="primary" href="'+(i===4?'#practice':path6(i+1))+'">'+(i===4?'返回项目路线':'下一个项目')+'</a></div></section></div>';
 const action=document.createElement('button');action.className='soft taskAction';action.textContent='直接做项目';
 action.onclick=()=>(document.querySelector('.ticket input:not(:checked)')?.closest('.ticket')||document.querySelector('.dev6')).scrollIntoView({block:'center'});
 document.querySelector('.tickets .resource5').prepend(action);
 paint6(i);
 document.querySelectorAll('.ticket input').forEach(el=>el.onchange=()=>{
 const m=Number(el.dataset.mod),j=Number(el.dataset.j),top=el.getBoundingClientRect().top;
 tracked.done[m+'-'+j]=el.checked;remember5();
 if(el.checked){for(const k of matrix6[m][j])if(known6[k]===false)delete known6[k];save6()}
 paint6(i);window.scrollBy(0,el.getBoundingClientRect().top-top)
 });
 document.querySelectorAll('.log6 textarea').forEach(el=>{el.value=tracked.evidence[el.dataset.mod]||'';el.oninput=()=>{tracked.evidence[el.dataset.mod]=el.value;remember5()}});
 if(anchor!==-1)requestAnimationFrame(()=>$('unit6-'+anchor)?.scrollIntoView({block:'start'}));
 document.title=title+' · DriveTrace'
}
