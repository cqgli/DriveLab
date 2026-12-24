const modules5=[{"name":"数据采集","title":"从文件到多传感器适配器","role":"采集与系统集成","stage":3,"refId":"04","topics":"Linux 文件 I/O、V4L2、SocketCAN、单调时钟","refs":[8,3],"input":"原始日志或录制文件","output":"统一事件流","status":"参考包已提供 CSV 与 TCP 接入，实体设备另验","tickets":[["冻结消息契约","在 adapters/event.hpp 定义传感器名、序号、采集纳秒、到达纳秒和载荷引用。用 incident.csv 的 120 行生成相机、定位、车速、航向和距离记录。","逐流检查 ID 唯一，说明采集与到达不能混用。样本只有标量，不能当作原始图像或点云。"],["写两种输入源","复用 tools/tcp_demo.py 的拆包样例，写 FileSource 和 TcpSource。统一 start、next、stop，读到半条时保留缓存。","相同数据经文件、单字节块和整块输入，得到相同序号列表。断开后尾行不能污染下次连接。"],["接入一个真实源","先接 KITTI 的图像文件和 OXTS，或在树莓派上接 V4L2。记录格式、单位、系统版本和字段转换。虚拟 CAN 练习见 B。","保存样本来源、前后各十条 ID 与时间。没有实物时只标注文件适配，真机状态留空。"]]},{"name":"进程通信","title":"让采集和处理独立启停","role":"中间件开发","stage":3,"refId":"04","topics":"TCP 与 UDP、poll、epoll、Protobuf、心跳","refs":[9,2],"input":"统一事件流","output":"有版本的消息通道","status":"包中有 TCP 回环示例，服务与重连待开发","tickets":[["规定帧边界","在 proto/event.proto 描述元数据，给网络消息增加版本和长度。先用回环地址，限制单条长度。","拆成三次发送、连续发送和超限三类输入各有测试，拒绝错误版本并留日志。"],["建立接收循环","在 transport/receiver.cpp 使用非阻塞套接字和 poll，区分超时、暂不可读和 EOF。多个源再引入 epoll。","接收端空闲时没有忙等。让发送端中途退出，重连后旧缓存不重复出帧。"],["复现进程故障","把采集和处理拆成两个进程，增加 run_id、最后序号和心跳。在模拟流运行中停止生产者并重新启动。","记录检测时延、重连次数、恢复后的首帧和缺口。对实时预览设计一份 UDP 丢包对照。"]]},{"name":"时间同步","title":"把错位变成可定位的事件","role":"回放与诊断","stage":0,"refId":"01","topics":"二分、双指针、时钟域、漂移、插值","refs":[5,2],"input":"两路带 ID 的记录","output":"逐帧关联与故障清单","status":"回放台和 C++ 核心均可验证","tickets":[["重放故障 DT-040","回放台选“定位丢帧”，从 3900 ms 单步到 4100 ms。对比序号与最近时间策略，记下第一个错误 ID。","序号策略出现 79 个错配，最近时间 15 ms 出现 1 个缺失且无错配。解释为何二者不能合成一个成功率。"],["修改匹配器","读 src/core.cpp 的 select，为未来帧禁用和同差取早各补一个测试。用一次线性扫描与 lower_bound 的结果互相核对。","构造空输入、同时间重复和两端越界。复用 GPS 的语义明确，不能把一次消费偷偷改成一一匹配。"],["诊断时钟偏差","用相同 ID 对估计残差，区分固定偏移、逐渐漂移与乱序。连续标量可比较线性插值，离散 ID 禁止插值。","分别在 +20 ms 和漂移场景导出报告。保留阈值和首个失败时刻，说明离线修正是否使用未来数据。"]]},{"name":"内存与并发","title":"控制积压和复制成本","role":"高性能 C++","stage":4,"refId":"05","topics":"RAII、移动语义、条件变量、共享内存、对象池","refs":[2,7],"input":"带载荷的事件","output":"有界队列与生命周期记录","status":"队列可运行，跨进程低拷贝由你实现","tickets":[["建立拷贝基线","在 benchmark/frames.cpp 生成 640×480 RGB 载荷。按值传递 300 帧，记录构造、复制、析构、峰值与等待时间。","报告帧数、每帧字节、队列容量和硬件环境。先明确在哪条路径复制，禁止用理想带宽代替实测。"],["让队列可停机","阅读 include/core.hpp 的 Queue，补阻塞与拒绝新帧两种策略。消费者等待中关闭队列，同时处理异常退出。","各策略重复停止十次，无挂起。输入量与处理、拒绝、淘汰、剩余四项守恒。"],["比较共享缓冲方案","先用移动所有权，再参考 iceoryx 的借用与归还设计固定槽池。传递槽号、长度与代次，约定慢读者策略。","对比相同输入的吞吐、CPU、内存和 P95。保留旧句柄测试，不能把少一次复制称为全链路零拷贝。"]]},{"name":"存储与索引","title":"从连续扫描到随机读取","role":"数据工具链","stage":2,"refId":"03","topics":"MCAP、块索引、压缩、分片、Schema","refs":[1,9],"input":"统一事件与载荷","output":"可按时间定位的归档","status":"已有 CSV 内存索引，MCAP 归档待开发","tickets":[["看懂偏移与二分","阅读 src/trace.cpp，观察文件位置与事件时间的关系。用 3999 到 4200 ms 的窗口执行 scan。","只返回 40、41、42 三条。窗口跨两条记录且没有命中时仅输出表头。"],["换成 MCAP 容器","选择 C++ SDK 已发布版本并锁定。给相机、定位、车速分别建通道，记录 Schema、采集时间与写入时间。","同一时窗的 ID 与 CSV 基线完全一致。对可压缩与不可压缩载荷各记录大小和写入耗时。"],["补分片和恢复","按记录数或容量轮换文件，用清单记录起止时间、消息数和完整状态。只在副本模拟尾块不完整。","跨片读取无重帧，异常尾片有诊断。测冷启动建索引与重复随机跳转的耗时，分开报告。"]]},{"name":"回放引擎","title":"暂停、倍速和随机定位","role":"C++ 系统软件","stage":5,"refId":"06","topics":"状态机、steady_clock、调度误差、rosbag2","refs":[5,2],"input":"时间索引和事件","output":"可控的多路回放","status":"网页支持交互，CLI 支持时窗和倍速","tickets":[["实现虚拟时间","从首帧采集时间推导每帧的目标发送时刻，使用单调时钟绝对截止时间。对照 trace 的 play 和 scan。","测试 0.5、1、2、4 倍。原始时间戳不改写，记录目标与实际发送偏差。"],["定义暂停和跳转","把运行、暂停、定位、结束写成显式状态。跳转时更新代次并清空旧队列，恢复时重置播放锚点。","在回放台和自己的 C++ 程序各试暂停后拖动、末帧重播和连续十次跳转，验证旧帧不会穿插。"],["接入 rosbag2","先读播放器调度路径，再建独立 ROS 2 适配器。重放两路话题，导出相同 ID 文件给离线核心。","同一 bag 用两种速度重放，比较两路 ID 集合与顺序，解释发现期和 QoS 对差异的影响。"]]},{"name":"可视化诊断","title":"让故障可以被回看","role":"集成与诊断","stage":5,"refId":"06","topics":"OpenCV、RViz、坐标系、点云与时间轴","refs":[10,4],"input":"回放消息与故障标记","output":"可定位的场景视图","status":"网页有合成示意，真实图像与点云待接","tickets":[["建立联动视图","在回放台选择不同时间点，核对车速、航向、距离和对应定位。把缺失状态与最近一次有效状态分开。","选择 4000 ms 丢帧样例，时间策略显示缺失。跳至下一帧能恢复，图形和数字一起变化。"],["接入图像和点云","用 KITTI 同一序列读取图像、点云与标定文件。用 OpenCV 展示图像，RViz 查看坐标变换与点云。","记录帧 ID、坐标系名和时间差。对齐失败时保留空白提示，不用上一帧冒充当前帧。"],["定位首个异常","加入按 ID 搜索和事件跳转。导出一段故障前后窗口、截图与诊断描述，交由同伴按命令复现。","打开同一份报告可准确定位到同一个原始事件。注明示意画面、实测图像和算法预测各自来源。"]]},{"name":"AI 推理","title":"让同一段输入公平比较两版模型","role":"推理部署","stage":9,"refId":"C","topics":"PyTorch、ONNX Runtime、TensorRT、预处理","refs":[11,4],"input":"同一批原始帧","output":"带版本和耗时的预测表","status":"网页提供预置预测，未运行真实模型","tickets":[["建立固定输入","保留帧 ID、尺寸、通道和归一化参数，用同一份张量运行评估模式的 PyTorch 模型。","保存样本输入和输出形状。确认每个 ID 只出现一次，将预处理耗时单独报告。"],["对齐 ONNX 输出","使用同一输入运行 ONNX Runtime CPU，比较形状、最大绝对差和类别。用通道互换故意制造反例。","列出首个错误 ID、输入摘要和误差，说明模型没变但输出变化的原因。"],["接入评测器","输出 camera_id、模型版本、预测、置信度和推理耗时。有对应设备时再比较 TensorRT。","固定硬件、线程数、精度和预热条件。明确单帧推理与端到端帧龄的差别，不把预置预测当作推理结果。"]]},{"name":"自动评测","title":"决定一次修改是否可以合入","role":"回归评测开发","stage":2,"refId":"03","topics":"场景划分、真值、混淆矩阵、回归门禁","refs":[7,4],"input":"预测表与独立真值","output":"A/B 指标与退化样本","status":"网页和 Python 工具均可计算","tickets":[["分开两种评测","对照 tools/incident.py，分别统计定位匹配正确、误配、缺失，以及感知预测的 TP、FP、FN。","确认匹配策略不会改写模型真值。给每个指标写清分母与缺失值处理。"],["寻找局部退化","在相同 120 帧上比较 A 与 B 的错误数，逐帧筛出 A 正确且 B 错误的 ID，检查首个反例。","即使总体更好，也要列出 B 新增的错误。说明是否应阻止合入并保存证据。"],["建立批跑报告","对正常、丢帧、偏移和漂移各跑一次，固定阈值与软件版本。把错误样本和压测记录放到一次运行目录。","导出 JSON 与逐帧 CSV，用同一输入重跑，除运行耗时外结果一致。诊断指标与模型指标分表。"]]},{"name":"工程交付","title":"从复现命令到版本回退","role":"开发与质量工程","stage":6,"refId":"07","topics":"CMake、GoogleTest、spdlog、Docker、CI","refs":[6,7],"input":"源码、配置、测试数据","output":"可复现的发布候选","status":"本地测试可跑，云端 CI 与部署待验","tickets":[["持续集成","执行 bash demo.sh。将关键边界迁入 GoogleTest 参数化测试，在独立工作流运行构建和回归。","错误期望会阻止发布，正确提交保存测试报告。分别标记本地与远端实际结果。"],["日志与部署","增加 run_id、stream_id、事件 ID、错误码和软件版本。用 spdlog 或现有日志层实现日志轮换，Docker 只读挂载样例。","在空目录按 README 启动，用相同参数重建一次报告。镜像内不打包真实驾驶数据。"],["发布和回退","创建带配置和依赖版本的候选标签。演练故障、拒绝发布、切回稳定版、重跑四个场景，记录负责人和未完成项。","交付架构图、接口、原始报告、演示和复盘。对外仅描述自己实测的模块，禁止宣称量产验证。"]]}];
const references5=[["ROS 2 · 录制与回放","https://docs.ros.org/en/jazzy/Tutorials/Beginner-CLI-Tools/Recording-And-Playing-Back-Data/Recording-And-Playing-Back-Data.html"],["MCAP · GitHub","https://github.com/foxglove/mcap"],["Eclipse iceoryx","https://github.com/eclipse-iceoryx/iceoryx"],["Apollo","https://github.com/ApolloAuto/apollo"],["Autoware","https://github.com/autowarefoundation/autoware"],["rosbag2","https://github.com/ros2/rosbag2"],["spdlog","https://github.com/gabime/spdlog"],["GoogleTest","https://github.com/google/googletest"],["V4L2","https://www.kernel.org/doc/html/latest/userspace-api/media/v4l/v4l2.html"],["Protobuf C++","https://protobuf.dev/getting-started/cpptutorial/"],["RViz · 源码与说明","https://github.com/ros2/rviz"],["TensorRT","https://docs.nvidia.com/deeplearning/tensorrt/latest/"]];
const incidentCSV=@CASELOG@;
const frames5=incidentCSV.trim().split('\n').slice(1).map(line=>line.split(',').map(Number));
const modID=i=>'M'+String(i+1).padStart(2,'0');
const pathways=['linux','linux','kitti','thread','kitti','bag','pub','torch','csv','ci'];
const courseKey='driveTrace-040-v1';
let tracked={done:{},evidence:{},last:0};
try{let v=JSON.parse(localStorage.getItem(courseKey));if(v?.done&&v.evidence&&modules5[v.last])tracked=v}catch{}
function remember5(){try{localStorage.setItem(courseKey,JSON.stringify(tracked))}catch{$('storage').textContent='未能保存，请下载记录'}}
const completed5=i=>modules5[i].tickets.filter((_,j)=>tracked.done[i+'-'+j]).length;
const progress5=()=>modules5.reduce((sum,m,i)=>sum+completed5(i),0);
const moduleURL=i=>'#module-'+(i+1);
let clock5=0,frame5=40,scene5='drop',limit5=15,policy5='nearest',speed5=1,report5;
function stop5(){cancelAnimationFrame(clock5);clock5=0;if($('play5'))$('play5').textContent='播放'}
function resetPlatform(){
 stop5();$('platform').hidden=true;$('platformTab').classList.remove('active');document.body.classList.remove('inReplay');
 view6=-1;const hash=location.hash,build=hash.match(/^#build-([1-5])$/),mod=hash.match(/^#module-(10|[1-9])$/);
 if(!mod&&!build&&hash!=='#replay')return false;
 project=-1;
 ['catalog','project','labView','interview'].forEach(id=>$(id).hidden=true);
 ['home','labTab','ivBtn','resume'].forEach(id=>$(id).classList.remove('active'));
 $('platform').hidden=false;
 if(build){$('home').classList.add('active');buildView6(+build[1]-1)}
 else if(mod){$('home').classList.add('active');module5(+mod[1]-1)}
 else{$('platformTab').classList.add('active');document.body.classList.add('inReplay');replayView()}
 window.scrollTo(0,0);return true
}
$('platformTab').onclick=()=>location.hash='replay';

function compute5(){
 const gps=frames5.filter(r=>!(scene5==='drop'&&r[0]===40)).map(r=>[r[0],r[2]+(scene5==='offset'?20:scene5==='drift'?Math.floor(r[0]/3):0)]);
 const result={mode:scene5,limit_ms:limit5,frames:frames5.length,models:{},newErrors:[],rows:[]};
 for(const key of ['index','nearest','past'])result[key]={correct:0,wrong:0,missing:0};
 for(const [label,col] of [['pred_a',7],['pred_b',8]]){
 const m={tp:0,fp:0,fn:0};
 for(const r of frames5){if(r[col]&&r[6])m.tp++;if(!r[col]&&r[6])m.fn++;if(r[col]&&!r[6])m.fp++}
 result.models[label]=m
 }
 for(const r of frames5){
  const [i,t]=r,entry={seq:i,camera_ms:t};
  if(r[7]===r[6]&&r[8]!==r[6])result.newErrors.push(i);
  for(const key of ['index','nearest','past']){
   let pick=null;
   if(key==='index')pick=gps[i]||null;
   else for(const row of gps){
    if(key==='past'&&row[1]>t)break;
    if(Math.abs(row[1]-t)<=limit5&&(!pick||Math.abs(row[1]-t)<Math.abs(pick[1]-t)))pick=row
   }
   const status=!pick?'missing':pick[0]===i?'correct':'wrong';
   result[key][status]++;entry[key]={status,id:pick?.[0]??null,ms:pick?.[1]??null};
  }
  result.rows.push(entry)
 }
 return result
}
function display5(){
 const r=frames5[frame5],match=report5.rows[frame5][policy5];
 const status={wrong:'错配',correct:'正确',missing:'缺失'}[match.status];
 $('time5').textContent=(r[1]/1000).toFixed(1)+' s / 11.9 s';
 $('slider5').value=frame5;$('label5').textContent='CAM '+String(frame5).padStart(3,'0');
 $('pair5').textContent='C'+frame5+'  /  '+(match.id===null?'—':'G'+match.id)+' · '+status;
 $('pair5').className=match.status;
 $('values5').innerHTML=[['相机时间',r[1]+' ms'],['GPS 时间',match.ms===null?'缺失':match.ms+' ms'],['CAN 车速',r[3].toFixed(1)+' km/h'],['IMU 航向',r[4].toFixed(2)+'°'],['雷达距离',(r[5]/100).toFixed(2)+' m']].map(([label,value])=>'<div><small>'+label+'</small><b>'+value+'</b></div>').join('');
 const y=106+(4200-r[5])*.023,x=300+5*r[4],k=0.4+(4200-r[5])/4200;
 $('lead5').setAttribute('transform','translate('+x+' '+y+') scale('+k+')');
 $('dots5').setAttribute('transform','translate(0 '+((frame5*6)%40)+')');
 $('delta5').textContent=match.ms===null?'当前帧没有定位记录':'定位时间减相机时间为 '+(match.ms-r[1])+' ms';
 $('classes5').textContent='目标标签 '+r[6]+'　预测 A '+r[7]+'　预测 B '+r[8];
 $('frameJump5').value=frame5;
}
function seek5(n){stop5();frame5=Math.max(0,Math.min(119,Math.round(n)));display5()}
function play5(){
 if(clock5){stop5();return}
 if(frame5===119)seek5(0);
 const start=performance.now(),base=frame5;$('play5').textContent='暂停';
 function tick(now){
 const at=Math.min(119,base+Math.floor(Math.max(0,now-start)*speed5/100));
 if(at!==frame5){frame5=at;display5()}
 if(at===119)stop5();else clock5=requestAnimationFrame(tick)
 }
 clock5=requestAnimationFrame(tick)
}
function compare5(){
 report5=compute5();
 $('stats5').innerHTML='<table><thead><tr><th>策略</th><th>正确</th><th>错配</th><th>缺失</th></tr></thead><tbody>'+[['index','序号'],['nearest','最近时间'],['past','只用过去']].map(([key,label])=>'<tr class="'+(policy5===key?'selected5':'')+'"><td>'+label+'</td><td>'+report5[key].correct+'</td><td>'+report5[key].wrong+'</td><td>'+report5[key].missing+'</td></tr>').join('')+'</tbody></table>';
 $('strip5').innerHTML=report5.rows.map(r=>'<i class="'+r[policy5].status+'"></i>').join('');
 const bad=report5.rows.find(r=>r[policy5].status!=='correct');$('issue5').disabled=!bad;
 $('issue5').textContent=bad?'定位首个异常 · C'+bad.seq:'当前没有异常';$('issue5').onclick=()=>{if(bad)seek5(bad.seq)};
 $('ab5').innerHTML='<table><thead><tr><th>预置版本</th><th>命中</th><th>误报</th><th>漏报</th></tr></thead><tbody>'+Object.entries(report5.models).map(([label,m])=>'<tr><td>'+label.slice(-1).toUpperCase()+'</td><td>'+m.tp+'</td><td>'+m.fp+'</td><td>'+m.fn+'</td></tr>').join('')+'</tbody></table>';
 $('regress5').innerHTML=report5.newErrors.map(i=>'<button class="soft" onclick="seek5('+i+');$(\'player5\').scrollIntoView({block:\'center\'})">C'+i+'</button>').join('');
 display5()
}
function replayView(){
 document.title='DT-040 · 故障回放台';
 $('platform').innerHTML=`<div class="replayHead"><div><small>DRIVETRACE　/　DT-040</small><h1>多传感器回放台</h1></div><div><button class="soft" id="raw5">原始 CSV</button> <button class="primary" id="export5">导出评测报告</button></div></div>
 <div class="console5"><section id="player5" class="card"><div class="line"><h2>同步视图</h2><small>合成示意 · 10 Hz · 120 帧</small></div>
 <div class="monitor5"><svg viewBox="0 0 600 264" role="img" aria-label="车道与前车相对位置示意图"><defs>
 <linearGradient id="sky5" x2="0" y2="1"><stop stop-color="#0a2050"/><stop offset="1" stop-color="#2c6397"/></linearGradient>
 <pattern id="grid5" width="36" height="24" patternUnits="userSpaceOnUse"><path d="M36 0H0V24" fill="none" stroke="#92caff" opacity=".26"/></pattern>
 <clipPath id="lane5"><path d="M230 89H370L620 264H-20Z"/></clipPath></defs>
 <path fill="url(#sky5)" d="M0 0H600V264H0Z"/><path fill="#132e57" d="M0 97V50H55V66H80V38H108V64H139V71H172V56H205V79H388V53H435V68H454V48H482V32H505V66H536V58H594V43H600V100Z"/>
 <path fill="#153562" d="M0 90H600V264H0Z"/><path fill="url(#grid5)" d="M0 90H600V264H0Z"/><path fill="#102443" stroke="#659adb" d="M230 89H370L620 264H-20Z"/>
 <path d="M270 89 140 264M330 89 460 264" fill="none" stroke="#5adcd0" stroke-width="3"/>
 <path d="M246 89 50 264M354 89 550 264" fill="none" stroke="#94b8e9" stroke-width="2" stroke-dasharray="12 8"/>
 <g clip-path="url(#lane5)"><path id="dots5" stroke="#87cdff" opacity=".16" d="M0 111H600M0 151H600M0 191H600M0 231H600"/></g>
 <g id="lead5"><rect x="-40" y="-48" width="80" height="56" rx="3" fill="#47ffe1" fill-opacity=".06" stroke="#58f8db" stroke-width="1.5"/><path d="M-31 0V-21L-22-37H22L31-21V0Z" fill="#dbeaff"/><path d="M-24-22-18-33H18L24-22Z" fill="#132747"/><path d="M-30-14H30" stroke="#ff6a65" stroke-width="4"/><path d="M-27-3V3M27-3V3" stroke="black" stroke-width="8"/></g>
 </svg><b id="label5"></b><span id="pair5"></span></div>
 <div id="values5"></div><div class="line"><small id="delta5"></small><b id="time5"></b></div><div id="strip5"></div>
 <input id="slider5" type="range" min="0" max="119" step="1" aria-label="时间轴">
 <div class="control5"><button class="soft" id="prev5">上一帧</button><button id="play5" class="primary">播放</button><button class="soft" id="next5">下一帧</button>
 <select id="rate5" aria-label="播放速度"><option value="0.5">0.5×</option><option value="1">1×</option><option value="2">2×</option><option value="4">4×</option></select>
 <label>帧号 <input id="frameJump5" type="number" min="0" max="119"></label></div>
 <small>时间轴 · 绿色为正确，橙色为错配，灰色为缺失</small></section>
 <section class="card"><h2>故障注入与诊断</h2><label>输入场景<select id="scene5"><option value="clean">正常输入</option><option value="drop">定位丢帧 · G40</option><option value="offset">固定偏移 · +20 ms</option><option value="drift">线性漂移 · 每 3 帧增加 1 ms</option></select></label>
 <label>显示策略<select id="policy5"><option value="index">按序号</option><option value="nearest">最近时间</option><option value="past">只用过去</option></select></label>
 <label>匹配阈值 <b id="showLimit5"></b><input id="limit5" type="range" min="0" max="120"></label>
 <div id="stats5"></div><small>按序号不使用阈值。按原始帧 ID 计分，非缺失不一定正确。</small>
 <button id="issue5" class="soft wide"></button><a href="#module-3">学习时间同步与漂移诊断</a></section></div>
 <section class="card abPanel"><div><h2>版本 A / B 对照</h2><p>同一组真值与预置分类结果，独立于上方定位故障。此处没有在线运行感知模型。</p><div id="ab5"></div></div><div><h3>B 新增的错误</h3><p>总体错误从 7 帧降到 3 帧。逐个复查 A 正确而 B 出错的帧，再决定是否合入。</p><div id="regress5"></div><b id="classes5"></b><a href="#module-9">学习版本评测与退化分析</a></div></section>
 <section class="card reproduce"><h2>用参考工程复现</h2><p>下载并构建工程后执行下方命令。比较 comparison.json 与网页报告的统计字段。</p><div id="command5"></div></section>`;
 $('raw5').onclick=()=>download('incident.csv',incidentCSV);
 $('export5').onclick=()=>download('DT-040-'+scene5+'-'+limit5+'.json',JSON.stringify({...report5,input:'incident.csv',synthetic:true},null,2));
 $('slider5').oninput=e=>seek5(+e.target.value);
 $('frameJump5').onchange=e=>seek5(+e.target.value);
 $('play5').onclick=play5;$('prev5').onclick=()=>seek5(frame5-1);$('next5').onclick=()=>seek5(frame5+1);
 $('rate5').value=speed5;$('rate5').onchange=e=>{const playing=!!clock5;stop5();speed5=+e.target.value;if(playing)play5()};
 $('scene5').value=scene5;$('policy5').value=policy5;$('limit5').value=limit5;
 const apply=()=>{stop5();scene5=$('scene5').value;policy5=$('policy5').value;limit5=+$('limit5').value;
 $('showLimit5').textContent=limit5+' ms';$('command5').innerHTML=code('python3 tools/incident.py ./build/replay '+scene5+' '+limit5+'\n./build/trace data/incident.csv 3900 4100 2 play','DriveTrace · Bash');compare5()};
 $('scene5').onchange=$('policy5').onchange=$('limit5').oninput=apply;apply()
}
