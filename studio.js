const lessons4=[["时间轴与采样率","把相机和 GPS 看作两列独立观测。100 ms 的间隔对应每秒 10 帧，定位缺一行不应改变其他帧的身份。","把相机第 3 帧删掉再推一遍，标记谁缺失。","vector","6.0"],["引用、绝对差与候选状态","const Times& 只借用数据。比较时保留当前答案与最小距离两个变量，相等时不覆盖更早的候选。","把同差策略改为取较晚，解释哪条单测应该改变。","vector","0.0"],["输入流和 vector","提取成功后才追加数据。每个相机帧都占一个输出位置，未找到也写 -1。把解析和匹配分开，方便复用。","给空 GPS 输入和空相机输入各补一条测试。","file","0.1"],["独立真值与边界","精确命中、刚好等于阈值、超过 1 ms 和空输入是四条独立路径。用事先写好的预期判错。","故意把 ≤ 写成 <，确认先变红再修复。","vector","1.0"],["CMake 目标与编译链","头文件是声明，目标文件才参与链接。把可复用逻辑放进 core 库，程序和单测链接同一个目标。","删掉临时分支中的 core 链接声明，判断错误出在哪一层。","cmake","5.0"],["Shell、Git 和退出码","把机器可读结果写到标准输出，诊断放到标准错误。将构建、运行和 diff 依次串起来，上一步失败就停止。","让路径包含空格并用一个错误期望文件验收。","shell","5.2"],["断点和最小复现","把大场景缩小到一个相机时间和两个候选，固定编译选项。先比较变量，再回到版本差异。","用同一个失败命令记录修复前后的结果。","debug","5.3"],["CSV 模式与帧 ID","时间可重复，主键要稳定。使用流内唯一 ID 比较算法输出与真值，禁止把行号当作帧身份。","增加重复 ID 样例，检查程序能否报告行号。","csv","6.2"],["故障注入与脚本批跑","固定一份输入，单独保存删除列表、偏移和阈值。结果按原始 ID 打分，区分错误关联与未匹配。","在相同数据上比较 15 和 120 ms 两种阈值。","csv","6.4"],["时间单位和共同原点","转换时保留纳秒原值，先减同一参考时间，再转毫秒。各自归零会把时钟偏移抵消。","检查第一对和最后一对残差，判断是否随时间增长。","kitti","6.1"],["分块解析与上限","把字节追加到缓冲区，逐条提取换行前的完整记录。没有分隔符就等待下一块，单条超限立刻报错。","把每个字节单独喂入，结果应与整块相同。","linux","3.0"],["poll 和连接状态","可读、超时和断开各自走一条路径。超时不能当作 EOF，重连不能继承旧连接的半行。","构造暂停后续传及暂停后断开两个时序。","linux","3.1"],["RAII 与移动","让一个对象负责一个描述符，禁止复制。移动后原对象置为无效值，异常和早返回时自动释放。","比较接入前与 30 次断连后的打开描述符数。","raii","0.2"],["deque 与容量不变量","先定义满载行为，再实现 push 和 pop。容量为 3 时第四个输入淘汰最早的元素，并更新计数。","手写一个容量为 1 的变式，比较丢旧与拒新。","template","1.3"],["条件变量与关闭协议","持同一把锁修改队列和关闭状态。等待条件是已关闭或队列非空，先排空后退出，锁外执行耗时工作。","关闭空队列时让正在等待的线程顺利返回。","thread","4.1"],["单调时钟与分位数","排队时间由出队减入队得到。排序取上取整的第 95 百分位，同时报告样本量与丢帧数。","先用参考工程的 60 帧快速测试，再改成 300 帧重复实验。","debug","4.4"],["ROS 2 节点和消息契约","每条消息保留传感器 ID 与采集时间。订阅端记录到达时间，不能用到达时间覆盖采集时间。","把两个话题导出为核心可读的两份 CSV。","pub","7.0"],["发现、QoS 与录制","先确认端点互相发现，再送短序列。记录两路消息数、可靠性和队列深度，播放前关闭原发布者。","漏掉首帧时，分别验证订阅建立时间和输入数量。","bag","7.1"],["回灌一致性","输入一致要先比较 ID 序列、采集时间与规则版本。分离离线算法输出差异和调度导致的队列差异。","比较两种播放速度，保存首个不一致 ID。","source","7.3"],["分层接口与依赖隔离","文件、TCP 和 bag 都先转换为统一 Event，再交给核心。核心不依赖 ROS，便于在云端独立测试。","移除所有外设和 ROS，让核心示例依然能构建。","cmake","5.1"],["CI 门禁与制品","用同一脚本作为本地和 CI 入口。单测或场景失败时返回非零，保存失败日志、版本和输入。","让一个错误期望值阻止发布，恢复后复跑。","ci","5.5"],["版本交付与事故复盘","按影响、输入、定位、修复、回归、剩余限制讲清贡献。版本号要能定位到报告与命令。","让另一人仅依赖 README 复现，再按反馈改文档。","git","6.5"],["Kbuild 与目标内核","内核模块用 C 实现。模块、板卡架构、运行内核和构建配置要匹配，先记录环境再装载。","保存成功加载与卸载日志，不能用用户态运行替代。","kbuild","8.1"],["等待队列与设备接口","设备保持就绪状态，读端取出记录，poll 报告是否值得尝试读取。多读者需重新检查资源。","构造两个读端竞争同一事件，观察空读行为。","driver","8.0"],["设备树和事件时钟","设备树描述硬件资源，驱动采集事件，用户态转换成统一日志。分别记录事件时间与读取时间。","对照模拟事件、驱动计数和用户态计数。","gpio","8.3"],["信号编码与字节序","小端两字节信号按低字节加高字节乘 256 解释，再按协议换算工程量。先验长度和 ID。","输入 10 0E 后应得到 36 km/h。","can","8.4"],["SocketCAN 与过滤","在虚拟接口验证消息 ID、字节数和记录器。日志保留原始字节以便重新解释。","对照 candump 记录找出被过滤的 ID。","canutils","8.5"],["因果匹配与过期","只允许过去或相同时刻的定位，且帧龄不能越过阈值。离线最近邻可能用到未来帧。","相机 100 ms 对照定位 85 和 102，比较两种策略。","can","1.5"],["张量布局与输入一致性","检查 dtype、形状、通道顺序与归一化规则。维度重排与改变形状不是同一个操作。","用同一张图核对各通道的首个值。","np","9.2"],["输出对齐与误差","保持输入数组固定，先比较输出形状和逐元素误差，再看最终类别。区分预处理错误与推理差异。","交换两个输入通道作为反例。","torch","9.1"],["计时边界与硬件环境","分开测预处理、推理与后处理。预热后固定批量和线程数，GPU 异步执行时确认同步边界。","给每条耗时加帧 ID，接入积压报告。","ort","9.3"]];
const [baseHeader,baseTests]=@STARTER@;
const workshops=[
['01','最近时间匹配','C++','先改 TODO 2。遍历候选，返回最接近的时间。超限返回 -1，同差选早。',baseHeader,'RESULT 6/6'],
['01','读取与回放','C++','继续改同一份草稿，完成 TODO 3a 和 3b。用内存中的两组输入代替文件，输出五行。',baseHeader,'3 98 -1 301 399'],
['01','完整单测','C++','用同一份代码执行全部单测。先看第一条 FAIL，再对照下方测试入口。',baseHeader,'RESULT 12/12'],
...[["02","定位首条错误","C++","检查单调时间。找到第一条逆序记录，输出从 1 起算的行号，否则输出 0。","#include <iostream>\n#include <vector>\nint bad_row(const std::vector<int>& times) {\n    // TODO 允许相同时间，遇到时间回退时返回当前行号\n    return 0;\n}\nint main() {\n    std::cout << bad_row({10,10,90,2}) << \" \" << bad_row({1,2,2}) << \"\\n\";\n}","4 0"],["03","独立 ID 评测","Python","对比真实 ID 和预测 ID，输出正确、错误、缺失三列。","truth = ['G0','G1','G2','G3','G4']\npred = ['G0','G1','G3','G4',None]\ncorrect = wrong = missing = 0\nfor target, actual in zip(truth, pred):\n    # TODO 先判断缺失，再判断是否与真值一致\n    pass\nprint(correct, wrong, missing)","2 2 1"],["04","字节流拼接","C++","将残留半行留给下一块。每次只打印已经完整的记录。","#include <iostream>\n#include <string>\n#include <vector>\nint main() {\n    std::string pending;\n    std::vector<std::string> blocks{\"G0,\", \"3\\nG1,9\", \"8\\nG3,301\\nG4,\", \"399\\n\"};\n    for (const auto& chunk : blocks) {\n        // TODO 追加 chunk，再按换行符切出完整的行\n    }\n}","G0,3\nG1,98\nG3,301\nG4,399"],["05","有界队列","C++","容量为 3。队满则丢最早的元素，最后输出剩余元素和丢弃数。","#include <iostream>\n#include <deque>\nint main() {\n    std::deque<int> q;\n    int dropped=0;\n    for (int n=0; n<5; ++n) {\n        // TODO 满时淘汰最早的元素，再加入 n\n    }\n    for (int v:q) std::cout<<v<<\" \";\n    std::cout<<\"dropped=\"<<dropped<<\"\\n\";\n}","2 3 4 dropped=2"],["06","诊断回灌缺帧","Python","按原始帧顺序找出所有未回放的 ID。此题模拟消息导出结果。","recorded=['C0','C1','C2','C3','C4']\nreceived=['C1','C0','C4']\nmissing=[]\n# TODO 比较两组 ID，保持原始顺序\nprint(*missing)","C2 C3"],["07","发布门禁","Python","只有计数守恒、峰值不超过容量且没有误配，才准许通过本次样例验收。","def gate(n, accepted, missing, dropped, peak, cap, wrong):\n    # TODO 检查三个条件\n    return 'FAIL'\nfor case in [(5,4,1,0,3,3,0),(5,4,1,0,4,3,0),(5,5,0,0,3,3,1),(5,4,0,0,3,3,0)]:\n    print(gate(*case))","PASS\nFAIL\nFAIL\nFAIL"],["A","事件消抖","C++","模拟事件时间以毫秒计，相距上次接纳事件至少 10 ms 才输出。","#include <iostream>\nint main() {\n    int last=-10;\n    for(int t:{0,2,5,12,18,22}) {\n        // TODO 接纳后打印 t 并更新 last\n    }\n}","0 12 22"],["B","车速信号解码","C++","将两个字节按小端解释，缩放 0.01，并打印 km/h。","#include <iostream>\nint main() {\n    unsigned int low=0x10,high=0x0E;\n    double speed=0; // TODO 先拼整数再换算\n    std::cout<<speed;\n}","36"],["C","推理误差","Python","输出最大绝对误差和平均绝对误差，均保留三位小数。","ref=[0.2,0.4,0.6]\nout=[0.21,0.38,0.6]\nerrors=[0] # TODO 逐元素求绝对差\nprint(f'{max(errors):.3f} {sum(errors)/len(errors):.3f}')","0.020 0.010"]]];
const release4=[
['R01','core.cpp · select','给每个观测分配稳定 ID，选取最近或过去的记录。','用手写遍历替换参考二分实现，对照同距、重复、空流。','核心逻辑'],
['R02','tests/unit.cpp · demo.sh','在新目录构建并让坏输入可定位，失败时阻断后续发布。','新增一条含非法时间的负例，保留第一次失败和修复后日志。','构建与测试'],
['R03','tools/regression.py','从原始 ID 产生独立真值，验证删帧、偏移、乱序。','把固定 5 帧扩到真实短序列，保存配置、版本和首个错配 ID。','回放评测'],
['R04','tools/tcp_demo.py','用回环连接证明任意分块与原始文件得到相同结果。','把 Python 示范换成 C++ poll 接收器，补超时、截断、重连。','采集服务'],
['R05','include/core.hpp · Queue','模拟消费者滞后，选择在容量耗尽时淘汰哪一个观测。','在现有丢旧策略旁实现拒新策略，对比处理数、丢弃数和 P95。','性能治理'],
['R06','adapters/ros2 · 待实现','为 ROS 2 增加输入适配层。保持核心不依赖中间件。','两种速度回放同一段 bag，分别保存采集时刻和接收时刻。','系统集成'],
['R07','ci.yml · build/reports','定义一个可回退的候选版本，跑通发布门禁。','将 CI 示例接入自己的仓库，留存失败日志和前一稳定版本的回退演示。','版本发布'],
['A','adapters/pi · 待实现','把设备事件适配成统一时间记录。','先验证虚拟设备，再接板级资源。','树莓派 4B'],
['B','adapters/can · 待实现','为模拟车速增加因果匹配规则。','文本和虚拟接口的 ID、时间与工程量必须能互相核对。','虚拟总线'],
['C','adapters/vision · 待实现','跟踪同一帧在两套推理环境里的数值与耗时。','先对齐相同输入，再给出与回放 ID 关联的误差表。','视觉部署']
];
const cloudURL='https://github.com/codespaces';
function cloudSteps(){return '<details class="cloud"><summary>教学包怎么在云端运行？</summary><p><button class="jump" onclick="$(\'capZip\').click()">下载 DriveTrace.zip</button>，登录 '+link('GitHub Codespaces',cloudURL)+'，从 Blank 模板新建空白环境。把 ZIP 拖入文件区，在包含 ZIP 的目录里逐行执行下方命令。先确认账户额度和计费，结束后停止实例。</p>'+code('python3 -m zipfile -e DriveTrace.zip work\ncd work/DriveTrace\ng++ --version\ncmake --version\nbash demo.sh','云端 Linux · Bash')+'<p>需要 C++17、Python 3.9+、CMake 3.16+ 和可用的构建工具。预期看到 UNIT 19/19、REGRESSION 11/11、TCP 6/6、SEEK 8/8 和 incident 场景通过。打开 build/reports 查看 CSV 与压力测试报告。'+link('空白环境说明','https://docs.github.com/en/codespaces/developing-in-a-codespace/creating-a-codespace-from-a-template')+'</p></details>'}
function mapStudio(current){
 $('intro').querySelector('h1').textContent='智驾数据回放与故障诊断';
 $('intro').querySelector('p').textContent='一个 C++ 工程，七次迭代。从定位丢帧到自动回归和版本交付。';
 $('intro').querySelector('.meta span').innerHTML='<button class="ivExport" onclick="studioFor('+current+',0)">进入在线代码台</button>';
 $('intro').querySelector('.start').textContent=(score(current)?'继续阶段 ':'开始阶段 ')+ids[current];
 const extra=document.createElement('section');extra.className='card spec';
 extra.innerHTML='<div class="line"><h2>DriveTrace 工程任务书</h2><span class="tag">C++17 / Linux</span></div><p>一次定位丢帧让后续相机画面持续错位。团队需要一套离线工具，复现问题、比较策略，并在发布前拦住退化。</p><div class="pipeline">'+['输入校验','时间对齐','有界队列','回归评分','交付报告'].map((s,i)=>'<button onclick="openProject('+[2,0,4,2,6][i]+')">'+s+'</button>').join('')+'</div><details><summary>接口、指标与发布标准</summary><p><b>输入契约</b>　相机与定位分别使用 camera_id,time_ms 和 gps_id,time_ms 两列。流内 ID 唯一，时间非负、非递减且共用原点。重复 ID 或时间倒退时拒绝输入并定位行号。</p><p><b>输出契约</b>　每个已处理帧输出 ID、两路时间、有符号时差和等待微秒。未匹配的定位字段留空。过载淘汰单独计数。按时间匹配允许复用，等距取早，同一时刻取第一条。</p><p><b>发布门禁</b>　验证输入数等于接受、缺失、丢弃之和。用独立 ID 核对接受中有多少错配。运行 19 项单元检查、11 项回归和 6 项 TCP 验证。任何一项失败，先保留失败输入，再退回上个稳定版本。</p><p><b>实测对照</b>　在一次 60 帧模拟中，容量 60 时等待 P95 约 863 ms，未丢帧。容量 3 时约 77 ms，丢了 27 帧。实际数值受运行环境影响。不要将此结果当作实车表现。</p></details>'+cloudSteps()+'<details><summary>参考实现与独立开发的分工</summary><p>下载包已含 C++ 核心、线程队列、Python 回环适配器、独立 ID 评测、测试和 CI 示例。先在代码台完成小任务，再读对应源码。C++ 网络服务、真实数据接入、ROS 2、板端驱动和视觉部署由你分期实现。</p><p>这是按企业研发流程设计的练习工程。仅使用有限规模的离线文件和本机回环，不满足生产部署或车辆安全要求。</p><button class="soft" onclick="$(\'zip\').click()">下载入门练习包</button></details>';
 $('catalog').prepend(extra);
 $('catalog').querySelector('.courses h2').textContent='阶段与知识点'
}
let return8=null;
function studioFor(i,j){
 return8={i,j};
 const n=i?i+2:Math.max(0,j-1);
 location.hash='lab-'+n
}
function teachStep(i,j){
 const k=i?1+3*i+j:j;
 const [name,concept,drill,key,quiz]=lessons4[k], [a,b]=quiz.split('.').map(Number);
 const q=bank[a*6+b],r=release4[i];
 const course=route[i].refs.find(x=>(Array.isArray(x)?x[0]:x)===key)||key;
 const [source,url,focus]=ref(course);
 const box=document.createElement('div');box.className='lessonMini';
 box.innerHTML='<div class="line"><strong>本步只学 · '+name+'</strong><button class="soft quickLab" onclick="studioFor('+i+','+j+')">'+(i?'练核心逻辑':'在线写 C++')+'</button></div><p>'+concept+'</p><details><summary>看课、变式与面试追问</summary><p>'+link(source,url)+'　'+(focus||'按本步主题定位小节。')+'</p><p><b>独立变式</b>　'+drill+'</p><details><summary>'+q.q+'</summary><p>'+q.a+'</p><p>'+q.f+' '+q.b+'</p></details></details>';
 $('lesson').querySelector('.lessonMini')?.remove();
 if(learned6(k)){
  const review=document.createElement('details');review.className='lessonMini';
  review.innerHTML='<summary>已掌握 · '+name+'（展开复习）</summary>';
  box.className='review6';review.append(box);
  $('lesson').querySelector('.heading').after(review)
 }else{
  const skip=document.createElement('button');skip.className='jump';skip.textContent='已掌握，跳过讲解';
  skip.onclick=()=>record6(k,true);box.append(skip);
  $('lesson').querySelector('.heading').after(box)
 }
 const side=document.createElement('div');side.className='card contract';side.innerHTML='<small>'+r[0]+' · '+r[4]+'</small><h3>'+r[1]+'</h3><p>'+r[2]+'</p><b>你的改动</b><p>'+r[3]+'</p>';
 $('project').querySelector('.contract')?.remove();$('project').querySelector('aside').append(side);
 if(i===0&&j>0){
 const terminalEl=$('terminal');if(terminalEl){const h=terminalEl.previousElementSibling.previousElementSibling;h.textContent='运行方式';terminalEl.previousElementSibling.textContent='点上方“在线写 C++”，在站内运行并评测。已有本地环境时，也可在入门包目录逐行执行以下命令。';}
 }
}
const labKey='dl-studio-drafts-1';
let scratch4={last:0,code:{},checks:{}};
try{const v=JSON.parse(localStorage.getItem(labKey));if(v?.code&&v?.checks&&workshops[v.last])scratch4=v}catch{}
function saveLab(){try{localStorage.setItem(labKey,JSON.stringify(scratch4));$('draftInfo').textContent='草稿已保存在本机'}catch{$('draftInfo').textContent='无法保存，请下载草稿'}}
function renderStudio(){
 project=-1;
 for(const id of ['home','resume','ivBtn'])$(id).classList.remove('active');
 for(const id of ['catalog','project','interview'])$(id).hidden=true;
 $('labTab').classList.add('active');$('labView').hidden=false;
 const found=Number(location.hash.split('-')[1]),n=Number.isInteger(found)&&workshops[found]?found:scratch4.last;
 scratch4.last=n;
 const [stage,title,lang,job,start,want]=workshops[n],slot=n<3?'first':stage;
 const i=ids.indexOf(stage);
 const url=lang==='C++'?'https://www.programiz.com/cpp-programming/online-compiler/':'https://www.programiz.com/python-programming/online-compiler/';
 const suffix=n<3?'\n\n// ---- 测试入口，随关卡切换 ----\n'+baseTests[n]:'';
 document.title='代码台 · '+title;
 $('intro').innerHTML='<div class="overline"><span>'+lang+'</span> 在线练习 · '+stage+'</div><h1>'+title+'</h1><p>'+job+'</p><div class="meta"><button class="start" id="backTask">返回阶段 '+stage+'</button><span>单文件练习</span></div>';
 $('labView').innerHTML='<div class="desk"><aside class="card labMenu"><h2>练习列表</h2>'+workshops.map(([id,t],idx)=>'<button class="labItem" aria-current="'+(idx===n)+'" onclick="location.hash=\'lab-'+idx+'\'"><span>'+id+'</span>'+t+(scratch4.checks[idx]?' ✓':'')+'</button>').join('')+'</aside><section class="card labMain"><div class="line"><h2>在线代码台</h2><small id="draftInfo"></small></div><p>在这里修改代码，复制后到 Programiz 全选替换示例，点击 Run。把输出贴到下方核对。只粘贴可公开的练习代码。</p><div class="labBar"><span>'+(lang==='C++'?'main.cpp':'main.py')+'</span><button id="getFile">下载代码</button><button id="resetLab">还原模板</button></div><textarea spellcheck="false" wrap="off" id="labCode" aria-label="编辑代码"></textarea><div class="labActions"><button class="primary" id="copyLab">复制完整代码</button><a class="soft" target="_blank" rel="noopener noreferrer" href="'+url+'">打开 '+lang+' 在线编译器</a><span role="status" id="copyHint"></span></div><div id="fallback"></div>'+(suffix?'<details><summary>查看复制时自动附加的测试入口</summary><p>前 3 关共用同一份代码。只修改上方函数，切换关卡时会自动替换测试入口。</p><pre>'+esc(suffix)+'</pre></details>':'')+'<h3>核对本次输出</h3><textarea id="labResult" placeholder="粘贴程序输出，不含平台提示。" aria-label="输出"></textarea><button class="primary" id="verifyLab">核对输出</button><div class="feedback" role="status" id="labFeedback"></div><div id="labNext" class="actions"></div><details><summary>查看期望输出</summary><pre>'+esc(want)+'</pre></details><p class="limit">这里按文本比较样例，不执行或上传你的代码。编译由外部网站完成。单文件结果不代替多文件、网络、ROS 或板端验收。</p>'+cloudSteps()+'</section></div>';
 const area=$('labCode');
 area.value=scratch4.code[slot]??start;
 const full=()=>area.value+suffix;
 $('backTask').onclick=()=>{if(return8?.i===i){const j=return8.j;return8=null;select8(i,j)}else select8(i,i?book.where[i]??0:n+1)};
 $('getFile').onclick=()=>download('main.'+(lang==='C++'?'cpp':'py'),full());
 function changed(){
     scratch4.code[slot]=area.value;
     (n<3?[0,1,2]:[n]).forEach(k=>{delete scratch4.checks[k];const el=$('labView').querySelectorAll('.labItem')[k];if(el.lastChild.nodeType===3)el.lastChild.nodeValue=workshops[k][1]});
     saveLab();$('copyHint').textContent='';$('labFeedback').textContent='';$('labNext').replaceChildren();$('labResult').value='';$('fallback').replaceChildren()
 }
 area.oninput=changed;
 const refreshEditor=bindEditor15(area,lang==='C++'?()=>{if(!busy10)document.querySelector('.labActions .primary')?.click()}:null,lang==='C++'?'cpp':'py');
 $('resetLab').onclick=()=>{if(area.value===start||confirm('还原本练习的初始模板？'+(n<3?'前三关共用同一份草稿。':''))){area.value=start;refreshEditor();changed()}};
 $('copyLab').onclick=async()=>{
    try{await navigator.clipboard.writeText(full());$('copyHint').textContent='已复制，请打开编译器并粘贴。'}
    catch{const tmp=document.createElement('textarea');tmp.readOnly=true;tmp.value=full();$('fallback').replaceChildren(tmp);tmp.select();$('copyHint').textContent='完整代码已选中，请手动复制。'}
 };
 $('verifyLab').onclick=()=>{
    const text=$('labResult').value.trim().replace(/\r/g,'');
    const good=n===0||n===2?text.split('\n').at(-1).trim()===want&&!/^FAIL\b/m.test(text):text.split(/\s+/).join(' ')===want.split(/\s+/).join(' ');
    const status=$('labFeedback');status.className=good?'feedback good':'feedback';
    status.textContent=good?'示例输出一致。再试一个边界输入，确认能解释结果。':'输出不一致。检查首条 FAIL 或逐项对比下方期望。';
    $('labNext').replaceChildren();
    if(good){
        scratch4.checks[n]=true;
        if(n<3){state.done[n+1]=true;save()}
        const btn=$('labView').querySelector('.labItem[aria-current=true]');if(!btn.textContent.includes('✓'))btn.append(' ✓');
        const nextBtn=document.createElement('button');nextBtn.className='primary';nextBtn.textContent=n<2?'下一关':'回到阶段验收';
        nextBtn.onclick=()=>{if(n<2)location.hash='lab-'+(n+1);else $('backTask').click()};$('labNext').append(nextBtn);saveLab()
    }
 };
 saveLab();if(lang==='C++')classic10(n,full,want)
}
$('labTab').onclick=()=>{if(project>=0)studioFor(project,project===0?step:book.where[project]);else location.hash='lab-'+scratch4.last};
