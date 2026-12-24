const measured7=@MEASURED@;
const repo7='https://github.com/foxglove/mcap';
const source7=repo7+'/blob/'+measured7.source+'/';
const kit7='https://www.cvlibs.net/datasets/kitti/eval_odometry.php';
const hints7={
 2:'每行 12 列，一次只解析一行。给 ingest 输入 11 列、13 列和空行，确认都不会发布输出文件。',
 4:'打开 CMakeLists.txt，找到 with_mcap 选择的 include 路径。解释同一个 compare.cpp 为什么能生成两个行为不同的可执行文件。用 cmake --build build --target migrated 单独重编新版。',
 5:'在 PowerShell 每条命令后检查 $LASTEXITCODE，在 Bash 使用 echo $?。对比工具拒绝参数的退出码和演示程序成功展示错误的退出码。',
 6:'调试构建中在 tests/compare.cpp 回调行设断点。用同一份样本分别运行两个版本，观察旧版是否进入回调。',
 8:'阅读 tests/contracts.py 的 run 函数。截掉样本副本末尾 15 字节，检查退出码、标准错误和输出路径。保留原件。',
 9:'logTime 使用纳秒，3.9 秒对应 3900000000。用固定整数写出上下界，比较相邻两个窗口的序号，检查边界是否重复。',
 12:'Output 的析构函数负责回收临时文件。让 clip 匹配不到话题并检查目录，再说明强制终止和普通异常有何不同。',
 15:'固定输入，先预热，再重复切片 20 次，每次新建目标路径。分别记录计时起止点、P50 和 P95，不把进程启动成本算成纯读取速度。',
 20:'阅读 .github/workflows/check.yml。把 duplicate 的期望数量临时改成 1，用 ctest 验证失败会阻止后续报告生成。恢复后再次测试。',
 21:'在全新目录中按 README 重建，记录编译器和输入版本。保留上一版二进制，验证撤回新参数后旧的命令仍能执行。',
 40:'先跟踪 reader.inl 的 byteRange，再读 IndexedMessageReader 的筛选条件。块级筛选只负责缩小范围，最终仍要逐条判断时间。',
 41:'比较 info 打印的 messages 和 chunks。把 ingest 的块大小减半再写一次，检查消息数不变。当前构建已禁用压缩。'
};
const stages7=[
 ['复现一次版本变更','同一份录包，空结果究竟代表没数据，还是请求写错了？',
 '先跑两个单独编译的程序。它们用同一个官方样本，查询 [9, 2) 纳秒。先猜会触发几次错误回调。',
 'tests/compare.cpp · main','./build/baseline fixtures/TenMessages.mcap\n./build/migrated fixtures/TenMessages.mcap',
 '将两个版本都改成 [6, 7)，再编译 baseline 和 migrated。记录两次查询的行数、回调次数和新版本的状态。恢复原始查询后再跑回归。',
 '提交一张四行对照表。能从输出区分合法空结果和无效参数，解释为什么只判断 rows 会误报。',['previous','migrated'],[4,5,6],
 [['PR #1805 · 时间边界',repo7+'/pull/1805'],['PR #1865 · 错误状态',repo7+'/pull/1865'],['上游实现',source7+'cpp/mcap/include/mcap/reader.inl']],
 '为什么错误回调和最终状态都值得检查？','回调能指出迭代期间何时出错。调用者漏传回调时，仍可在迭代后检查视图状态。空结果本身无法解释失败原因。'],
 ['按时间和话题切片','截取故障窗口，保留同一时刻的不同消息。',
 '先读时间轴，再切出 example 话题的 [2, 5) 纳秒。每个输出文件都用新名字，避免覆盖上一次证据。',
 'src/main.cpp · clip','./build/logwindow info fixtures/TenMessages.mcap\n./build/logwindow clip fixtures/TenMessages.mcap slice.mcap example 2 5\n./build/logwindow info slice.mcap',
 '在 tests/contracts.py 增加 [1, 4) 的计数和首尾时刻断言。把 endingBefore 临时改成 endingAt，确认测试失败，解释后恢复。检查 [3, 4) 与 [6, 7) 的差异。',
 '提交新增测试和一份失败日志。输出按时间排序，同一时刻两条消息均存在。连续切两段时边界消息只属于后一段。',['official','bounds','duplicate','gap'],[9,40,41],
 [['官方样本生成器',source7+'tests/conformance/variants/inputs.ts'],['读选项定义',source7+'cpp/mcap/include/mcap/reader.hpp']],
 '为什么不能用时间戳作为唯一键？','同一话题和时间也可能对应不同序号。用时间选区间，保留每条记录及其来源，不能用 map 的时间键覆盖前一条。'],
 ['验证写回与异常处理','下游需要可复现的片段，也需要知道哪些结果不能用。',
 '跟踪消息从源文件到目标文件的生命周期。对同一输出连续切片两次，第二次必须失败。把缺失话题和时间写反各试一次。',
 'src/main.cpp · Output / equalRecord','./build/logwindow clip fixtures/TenMessages.mcap protected.mcap example 3 4\n./build/logwindow clip fixtures/TenMessages.mcap protected.mcap example 1 5\n./build/logwindow clip fixtures/TenMessages.mcap absent.mcap missing 1 5',
 '在 tests/contracts.py 加一个暂存目录已存在的场景，目录中先放标记文件。断言程序返回 3、原文件未动且没有新成品。检查两个迭代器何时前进。',
 '交付异常矩阵、未覆盖证明和测试。能说明为什么先复读再发布，以及为什么单独对比条数不足以发现内容差异。',['roundtrip','overwrite','truncated','missing-topic','reversed'],[12,6,8],
 [['消息与缓冲区',source7+'cpp/mcap/include/mcap/types.hpp'],['上游单元测试',source7+'cpp/test/unit_tests.cpp']],
 '复制 Message 就拥有载荷了吗？','结构体里有借用的数据指针。工具在推进迭代器之前写入或逐字节验证。如果需要跨线程留存，应明确复制数据或转移底层存储所有权。'],
 ['用 KITTI 轨迹复核','用真实位姿检查跨块读取，分清真实数据和生成时间。',
 '从 KITTI 官方页获取 odometry ground truth poses，按许可使用。解压后将 dataset 放在工程根目录。先核对 00.txt 每行 12 个数，再写入 MCAP。',
 'src/main.cpp · ingest / inspect','./build/logwindow ingest dataset/poses/00.txt poses.mcap\n./build/logwindow clip poses.mcap fault.mcap /kitti/pose 3900000000 4100000000\n./build/logwindow info fault.mcap\npython tools/verify.py build dataset/poses/00.txt',
 '把窗口扩大到 [0, 454100000000)，验证全部消息。另用缩小的 chunkSize 编译副本，比较块数、输出消息数与耗时。保持原始输入文件不变。',
 '附上输入哈希、命令、消息数和两种块大小的结果。时间轴是按每帧 100 ms 构造的，不能据此推断实车延迟或丢帧。',['ingest','multichunk','last','bad-pose'],[2,9,15,41],
 [['KITTI 官方数据',kit7],['写入选项',source7+'cpp/mcap/include/mcap/writer.hpp']],
 '消息时间与文件写入时间有何区别？','本例把两种时间都设成合成帧时刻。实际接入时须明确采集时钟、记录时钟和单位，未做时钟校准就不能用差值判断端到端延迟。'],
 ['独立提交一个功能','把默认半开区间扩展成可选闭区间，走完从失败测试到回滚的流程。',
 '参考工具已完成半开区间。下面的 --closed-end 是留给你独立实现的需求，先在新分支写测试。默认行为和旧调用方式必须保持兼容。',
 'tests/contracts.py · src/main.cpp · README.md','cmake --build build -j 2\nctest --test-dir build --output-on-failure\npython tools/verify.py build',
 '添加 --closed-end，先让 [3, 3] 返回两条，再处理 0、最大 uint64 和反向区间。同步修改参数校验、MCAP 读取选项、写出前条件与帮助文本。不要用上界加一。对照上游 maximum timestamp bound 用例。',
 '提交补丁、至少四条新增测试、完整报告和回滚说明。将补丁撤回后确认旧测试仍通过。原始 19 项通过只能证明基线，不能证明新参数已实现。',['empty-range','overflow','negative','no-overlap'],[4,5,20,21],
 [['上游测试文件',source7+'cpp/test/unit_tests.cpp'],['发布说明',repo7+'/releases/tag/releases/cpp/v2.2.0'],['ROS 2 存储插件','https://github.com/ros2/rosbag2/tree/rolling/rosbag2_storage_mcap']],
 '为什么不直接让所有查询包含右端点？','旧调用可能拼接连续时间窗。改变默认行为会在相邻窗口重复输出边界消息。保留旧契约、显式选择新语义并做回归，便于逐步部署和回退。']
];
let work7={notes:{},done:{},step:0}, stage7=0;
try{const prev=JSON.parse(localStorage.getItem('logWindow1'));if(prev?.done&&prev?.notes)work7=prev}catch{}
function save7(){try{localStorage.setItem('logWindow1',JSON.stringify(work7))}catch{$('storage').textContent='当前浏览器无法保存进度'}}
function export7(){
 download('LogWindow-review.md','# LogWindow · 个人验收记录\n\n'+stages7.map((s,i)=>'## '+(work7.done[i]?'[x] ':'[ ] ')+s[0]+'\n\n'+s[6]+'\n\n'+(work7.notes[i]||'未记录')).join('\n\n'))
}
function show7(keep=false){
 stop5();view6=-1;project=-1;document.body.classList.remove('inReplay');
 for(const id of ['project','labView','interview','platform'])$(id).hidden=true;
 for(const id of ['platformTab','resume','ivBtn','labTab'])$(id).classList.remove('active');
 $('home').classList.add('active');$('catalog').hidden=false;
 let i=/^#work-[1-5]$/.test(location.hash)?Number(location.hash.slice(-1))-1:work7.step;
 if(!stages7[i])i=0;
 stage7=work7.step=i;save7();
 const [title,desc,start,path,cmd,change,pass,results,skills,refs,question,answer]=stages7[i];
 document.title='LogWindow · '+title;
 $('intro').innerHTML='<div class="overline"><span>foxglove / mcap</span> C++ 17 · 智驾数据工具</div><h1>车端日志切片与回归</h1><p>从上游版本变更入手，用 LogWindow 提取故障片段，逐条验证写回结果。</p><div class="meta"><a class="start" href="LogWindow.zip" download>下载 LogWindow 源码</a><a class="ivExport" href="'+repo7+'/tree/'+measured7.source+'/cpp" target="_blank" rel="noopener">查看上游源码</a></div>';
 const passed=stages7.filter((s,j)=>work7.done[j]).length;
 const item=k=>{
 const [name,,,key]=lessons6[k], resource=({8:['Python · 子进程与退出码','https://docs.python.org/zh-cn/3/library/subprocess.html'],40:['MCAP 时间索引源码',source7+'cpp/mcap/include/mcap/reader.inl'],9:['MCAP 消息字段',source7+'cpp/mcap/include/mcap/types.hpp']})[k]??lib[key]??references5[key];
 return '<div class="skill6"><details><summary>'+name+'</summary><p>'+hints7[k]+'</p>'+link(resource[0],resource[1])+'</details><button class="pill6" onclick="known6['+k+']='+!learned6(k)+';save6();show7(true)">'+(learned6(k)?'重新学习':'已掌握')+'</button></div>'
 };
 const pending=skills.filter(k=>!learned6(k)),used=skills.filter(k=>learned6(k));
 const out=results.map(n=>measured7.checks.find(c=>c.name===n)).map(c=>c.name+'   exit '+c.exit+(c.output?'   '+c.output:'')).join('\n');
 const seq=[0,2,1,3,3,5,4,7,8,9];
 const play='<div class="fixture7"><div class="line"><b>官方样本 · TenMessages</b><small>文件顺序 / ns</small></div><div class="strip7">'+seq.map((t,j)=>'<span data-time="'+t+'"><small>#'+j+'</small><b>'+t+'</b></span>').join('')+'</div><div class="choose7">按时间截取 '+[[2,5],[3,4],[6,7],[9,2]].map(([a,b])=>'<button onclick="slice7('+a+','+b+',this)">['+a+', '+b+')</button>').join('')+'</div><div id="out7" aria-live="polite">先预测会保留几条消息，再点选区间核对。</div></div>';
 $('catalog').innerHTML='<section class="bar7"><div><b>参考实测</b> Windows x64 · MCAP 2.2.0</div><div>19 个上游用例　19 项命令行检查　4,541 条位姿</div><button class="jump" onclick="download(\'verified.json\',JSON.stringify(measured7,null,2))">下载实测报告</button></section>'+
 '<div class="workspace work7"><aside><div class="card nav7"><div class="line"><h2>工程任务</h2><span>'+passed+' / 5</span></div>'+stages7.map((s,j)=>'<a class="'+(i===j?'selected7':'')+'" href="#work-'+(j+1)+'"><b>'+(work7.done[j]?'✓':'0'+(j+1))+'</b>'+s[0]+'</a>').join('')+'</div>'+
 '<div class="card side7"><h3>我的验收记录</h3><p>在本机运行后，选择 build/report.json 与参考基线对照。文件只在浏览器里读取。</p><label class="soft">导入本地报告<input type="file" id="report7" accept=".json"></label><p id="reportStatus7" role="status">'+esc(work7.report||'尚未导入个人结果')+'</p><button class="jump" onclick="export7()">导出任务笔记</button></div>'+
 '<div class="card side7"><h3>按需补课</h3><button class="jump" onclick="manage6()">我的知识库</button><a href="#practice">原 5 个拓展项目与驱动练习</a><button class="jump" onclick="$(\'capZip\').click()">下载 DriveTrace 教学包</button><a href="#interview">岗位面试题库</a></div></aside>'+
 '<div class="card task7"><div class="line"><span class="tag">任务 0'+(i+1)+'</span><small>LogWindow / C++</small></div><h2>'+title+'</h2><p>'+desc+'</p><div class="refs7">'+refs.map(r=>link(...r)).join('')+'</div>'+
 (i<2?play:'')+
 '<h3>先运行</h3><p>'+start+'</p><details class="softbox7"><summary>首次运行 · Windows、源码构建和云端环境</summary><p>解压顶部源码包，在含 README.md 的 LogWindow 文件夹打开终端。需要 C++17、CMake、Ninja 和 Python。在 Windows 用 MinGW，或在 '+link('GitHub Codespaces','https://github.com/codespaces')+' 的空白环境解压源码包后进入 LogWindow 目录，先检查账户额度。Linux 可将 python 改为 python3。</p><pre>cmake -S . -B build -G Ninja -DCMAKE_BUILD_TYPE=MinSizeRel\ncmake --build build -j 2\nctest --test-dir build --output-on-failure</pre><p>请先生成 CTest 配置。网页只展示实测结果和交互示例，不编译整个工程。</p></details>'+
 '<div class="line filepath7"><code>'+path+'</code><button class="jump" id="copy7">复制命令</button></div><pre id="cmd7">'+esc(cmd)+'</pre>'+
 '<details class="softbox7"><summary>对照本次实测输出</summary><pre>'+esc(out+(i===3?'\nKITTI 00\n'+measured7.poses.full+'\n'+measured7.poses.slice:''))+'</pre><p>退出码 0 为成功，2 为参数错误，3 为文件或验证失败，4 为无匹配。负向测试需要对应的非零退出码。</p></details>'+
 '<h3>自己动手改</h3><p>'+change+'</p><div class="learn7"><div class="line"><b>待补知识 · '+pending.length+'</b><button class="jump" onclick="manage6()">管理已学内容</button></div>'+pending.map(item).join('')+(used.length?'<details><summary>已掌握 · '+used.length+' 项，自动跳过</summary>'+used.map(item).join('')+'</details>':'')+'</div>'+
 '<details class="softbox7"><summary>面试追问 · '+question+'</summary><p>'+answer+'</p></details>'+
 '<h3>验收与复盘</h3><p>'+pass+'</p><textarea id="proof7" aria-label="本任务的实测证据" placeholder="记录命令、输出、修改的文件和未验证项。自动保存到当前浏览器。"></textarea><div class="line"><label><input id="done7" type="checkbox" '+(work7.done[i]?'checked':'')+'> 我已完成本项验收</label>'+(i<4?'<a class="primary" href="#work-'+(i+2)+'">下一任务</a>':'<button class="primary" onclick="export7()">导出复盘</button>')+'</div>'+
 '<details class="softbox7"><summary>来源、适用范围和未验证项</summary><p>上游是 '+link('Foxglove MCAP',repo7)+'。LogWindow 是独立开发的离线切片工具，使用未压缩、有索引和统计信息的可信 MCAP。没有接入实车或 ROS 2 运行环境。合并记录属于上游维护者。</p><p>测试为 Windows x64、GCC 16.1、Catch2 2.13.8，排除压缩和 2 GiB 用例。Linux CI 配置已附，云端未执行。KITTI 位姿来自 '+link('序列 00',kit7)+'，时间按行号生成，未分发原始数据。</p></details></div></div>';
 $('proof7').value=work7.notes[i]||'';
 $('proof7').oninput=e=>{work7.notes[i]=e.target.value;save7()};
 $('done7').onchange=e=>{work7.done[i]=e.target.checked;save7();show7(true)};
 $('copy7').onclick=async e=>{try{await navigator.clipboard.writeText(cmd);e.target.textContent='已复制'}catch{e.target.textContent='请选中下方命令复制'}};
 $('report7').onchange=report7;
 mcap8(i);
 if(!keep)window.scrollTo(0,0)
}
function slice7(a,b,btn){
 let selected=[];
 document.querySelectorAll('.strip7 span').forEach((el,j)=>{const t=Number(el.dataset.time),hit=t>=a&&t<b;el.classList.toggle('hit7',hit);if(hit)selected.push([t,j])});
 document.querySelectorAll('.choose7 button').forEach(el=>el.setAttribute('aria-pressed',el===btn?'true':'false'));
 $('out7').textContent=a>b?'参数错误 · 旧版静默返回 0 条，新版报告 InvalidMessageReadOptions。':selected.length?'命中 '+selected.length+' 条 · 按时间输出 '+selected.sort((x,y)=>x[0]-y[0]).map(pair=>'#'+pair[1]).join('、'):'合法空结果 · 此区间没有消息。'
}
async function report7(e){
 const file=e.target.files[0];if(!file)return;
 try{
 if(file.size>1000000)throw Error();
 const r=JSON.parse(await file.text());
 if(r.project!==measured7.project||r.source!==measured7.source||!Array.isArray(r.checks))throw Error();
 const bad=measured7.checks.filter(c=>{const all=r.checks.filter(t=>t.name===c.name);return all.length!==1||all[0].exit!==c.exit||all[0].output!==c.output}).map(c=>c.name);
 if(r.upstream!==measured7.upstream)bad.push('上游用例');
 const poses=!r.poses?'未附 KITTI 结果':Object.keys(measured7.poses).every(k=>r.poses[k]===measured7.poses[k])?'KITTI 结果一致':'KITTI 数据或结果不同';
 work7.report=(bad.length?'差异项 · '+bad.join('、'):'19 项基线及上游摘要一致')+'。'+poses+'。仅比对报告内容。';
 save7();$('reportStatus7').textContent=work7.report
 }catch{$('reportStatus7').textContent='无法识别。请选择本版本 tools/verify.py 生成的 report.json。'}
}
