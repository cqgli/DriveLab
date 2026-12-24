// Ordered by project stage. Every row has its own contract, fixtures and C++ solution.
// A fourth row simulates a maintenance ticket with a failing implementation.
const course12 = {};
function unit12(key,topic,concept,procedure,rows){
 const ids=[];
 rows.forEach(([title,desc,signature,tests,body,hint,bug],index)=>{
  const id=['base','step','move','fix'][index]+key;
  const name=signature.split('(')[0].split(' ').pop();
  const args=signature.split('(')[1].slice(0,-1).split(',').map(part=>part.trim().split(' ').at(-1));
  const vector=signature.startsWith('vector<int>');
  const list=signature.includes('vector<int>&');
  const str=signature.includes('string&');
  const inputs=args.map((arg,n)=>n===0&&list?'int count; cin>>count; vector<int> '+arg+'(count);for(int& v:'+arg+')cin>>v;':n===0&&str?'string '+arg+';getline(cin,'+arg+');':'int '+arg+';cin>>'+arg+';').join('\n    ');
  const cases=tests.split(';').map(x=>{
   const [input,want]=x.split('=');
   if(want===undefined)throw Error(id+' test format');
   return [input,want];
  });
  const info=(list?'输入先给序列长度和元素，再按接口顺序给其余参数。':str?'第一行原样读入字符串。':'输入按接口参数顺序给出。')+(vector?'按顺序输出返回的元素，空数组无输出。':'');
  const code=bug||'return {};';
  problem10(id,title,desc+' '+info,signature,inputs+'\n    auto result='+name+'('+args.join(',')+');'+(vector?' for(auto v:result)cout<<v<<" ";':' cout<<result;'),cases,code,'#include <set>\n#include <map>\n#include <deque>\n#include <optional>\n#include <memory>\n#include <sstream>\n#include <utility>\n');
  tips11[id]=[hint,concept,body];
  variants11[id]=cases.at(-1);
  if(index<2){
   const hole=body.match(/return ([^;]+);$/);
   fill11[id]=hole?hole[1]:body;
  }
  Object.assign(problems10[id],{stage:key,kind:['基础','进阶','知识迁移','故障工单'][index],original:bug});
  ids.push(id)
 });
 course12[key]={topic,concept,procedure,ids}
}
unit12('d01','从文本到有效记录','先验证完整字段，再修改已有记录。连续失败后仍要保留可追溯的行号。','给两路 CSV 注入空字段和回退时间，确认失败时旧文件未被覆盖。',[
 ['提取逗号前的 ID','恰好一个逗号，且前后非空，返回 ID 长度。否则返回 -1。','int width(const string& line)','AA,3=2;,1=-1;a,=-1;A,0,1=-1;x=-1;Z,0=1','auto p=line.find(\',\'); if(p==string::npos||p==0||p+1==line.size()||p!=line.rfind(\',\'))return -1;return int(p);','比较第一次和最后一次逗号的位置。'],
 ['拒绝重复序号','返回第二次出现的第一条序号的位置，从 0 开始，无重复返回 -1。','int repeated(const vector<int>& ids)','4 3 1 3 1=2;0=-1;2 7 7=1;3 2 0 1=-1;4 0 1 2 0=3','set<int> s;for(int i=0;i<int(ids.size());++i)if(!s.insert(ids[i]).second)return i;return -1;','第二次插入同一个键，insert 返回什么？'],
 ['坏行隔离后继续采集','需求改成容错导入。序列为已解析毫秒，负数代表非法行。拒绝非法和小于最近有效时间的行，返回所有拒绝行号，从 1 开始。','vector<int> rejects(const vector<int>& ms)','5 3 -1 2 3 9=2 3;3 -1 -1 0=1 2;4 10 4 7 8=2 3 4;0=;3 1 1 2=;4 3 2 4 1=2 4','vector<int> r;int prev=-1;for(int i=0;i<int(ms.size());i++){if(ms[i]<0||ms[i]<prev)r.push_back(i+1);else prev=ms[i];}return r;','拒绝一条记录后基准是否更新？'],
 ['字段截断后仍被接收','现场日志 12x 被读成 12。只有 1 至 6 位 ASCII 数字才合法，返回数值，非法返回 -1。','int field(const string& s)','12x=-1;004=4;= -1;0000000=-1;0=0;-7=-1;1 2=-1','if(s.empty()||s.size()>6)return -1;int n=0;for(char c:s){if(c<\'0\'||c>\'9\')return -1;n=n*10+c-48;}return n;','读取成功后仍要检查是否已消费整个字段。','int n=-1;istringstream(s)>>n;return n;']
]);
unit12('d02','二分与因果时间','lower_bound 找首个不小于目标的位置，upper_bound 找首个严格大于目标的位置。时间戳均为 0 至 1000000。','比较相同输入在离线匹配和在线匹配中的延迟、缺失数，记录未来帧泄漏的反例。',[
 ['找到右邻帧','有序时间中首个不小于 t 的下标，找不到返回序列长度。','int right_index(const vector<int>& a,int t)','3 3 5 5 5=1;0 9=0;2 5 7 8=2;3 1 2 3 0=0;3 1 5 8 6=2','return lower_bound(a.begin(),a.end(),t)-a.begin();','末尾迭代器也可以计算距离。'],
 ['同差优先较早帧','已知两候选时间 l、r，满足 l≤t≤r。返回较近时间，同差选 l。','int choose(int l,int r,int t)','2 6 4=2;1 3 3=3;4 4 4=4;5 10 6=5;0 99 70=99','return t-l<=r-t?l:r;','分别算到两侧的非负距离。'],
 ['在线系统禁止读取未来帧','离线系统改为实时系统。对有序 GPS 时间，只允许使用不晚于 t 且年龄不超过 age 的最新帧。返回原始下标，重复时间选最后一帧，无候选返回 -1。','int causal(const vector<int>& gps,int t,int age)','3 90 99 101 100 8=1;3 101 102 103 100 50=-1;3 10 10 10 10 0=2;2 8 20 15 7=0;0 12 1=-1;3 0 5 11 10 4=-1;2 99 100 100 0=1','auto i=upper_bound(gps.begin(),gps.end(),t);if(i==gps.begin())return -1;--i;return t-*i<=age?int(i-gps.begin()):-1;','最晚合法候选是首个未来帧的前驱。'],
 ['负偏移导致过滤失效','传感器偏移可正可负。校正后的时间 a+offset 与目标 t 的绝对差不大于 limit 时返回 1，否则 0。','int aligned(int a,int offset,int t,int limit)','90 -5 100 10=0;90 5 100 5=1;5 -5 0 0=1;110 1 100 10=0;20 0 20 0=1','return abs(a+offset-t)<=limit;','用两个方向的偏移做对照。','return a+offset-t<=limit;']
]);
unit12('d03','构建、调试与回归','构建和测试分别检查返回码。回归脚本必须保留失败来源和退出状态。','导出工程，执行 sh run.sh。改坏 data/0.out，复现红灯后还原。用 gdb 在 main 下断点并记录 bt。',[
 ['定位首个失败用例','0 表示成功。返回首个非零退出码本身，全部成功返回 0。','int status_code(const vector<int>& codes)','3 0 7 3=7;2 0 0=0;0=0;2 -1 4=-1;1 127=127','for(int c:codes)if(c)return c;return 0;','返回退出码本身，留给 Shell 判断。'],
 ['合并流水线状态','三个独立目标可能同时失败。编译失败置位 1，测试失败置位 2，打包失败置位 4，返回合并掩码。0 为成功。','int failures(int build,int test,int pack)','0 1 0=2;1 2 3=7;0 0 0=0;0 0 2=4;1 0 2=5','return (build?1:0)|(test?2:0)|(pack?4:0);','每个目标对应独立位。'],
 ['只重试临时错误','按时间给出多次运行退出码，75 表示临时故障。最多再试 retries 次，成功或其他错误立即停止。返回实际尝试数和最后退出码。没有记录时返回 0 和 -1。','vector<int> retry(const vector<int>& codes,int retries)','4 75 75 0 5 3=3 0;2 75 0 0=1 75;2 1 0 2=1 1;0 1=0 -1;3 75 75 75 1=2 75;2 75 0 5=2 0','int n=0;for(int c:codes){++n;if(c!=75||n>retries)break;}return {n,n?codes[n-1]:-1};','第一次运行不占用重试次数。'],
 ['空测试集被标绿','返回是否可发布。必须实际执行至少一项，执行数等于计划数，且失败数为零。','int tested(int planned,int ran,int failed)','0 0 0=0;2 2 0=1;3 1 0=0;1 1 1=0;1 0 0=0','return ran>0&&ran==planned&&failed==0;','无失败不一定代表执行过测试。','return !failed;']
]);
unit12('d04','连接所有权与拆包','独占资源用 unique_ptr 转移所有权。每条连接有自己的未完成消息，EOF 后销毁该状态。','用两条本地 TCP 连接交替写入，断开一条后复用连接编号，检查半包是否串线。',[
 ['用移动语义交接缓冲区','创建值为 n 的 unique_ptr<int>，将所有权移动到第二个指针。返回移动后原指针是否为空和新指针指向的值。','vector<int> handoff(int n)','9=1 9;0=1 0;-2=1 -2;100=1 100;1=1 1','auto src=make_unique<int>(n);auto dst=move(src);return {src==nullptr,*dst};','移动后只解引用新指针。'],
 ['找到未完成的包尾','以竖线作为分隔符。返回最后一个分隔符之后的字节数，没有分隔符则返回总长度。','int residual(const string& s)','a|bc=2;ab=2;||=0;=0;abc|d|e=1','auto i=s.rfind(\'|\');return i==string::npos?int(s.size()):int(s.size()-1-i);','空尾和没有分隔符不同。'],
 ['多连接交错收包','正数 n 表示连接 n 收到一个字节，负数 -n 表示连接 n 的一帧结束，0 表示所有连接重置。按提交顺序输出非空帧的连接号和长度，未结束的帧不输出。','vector<int> demux(const vector<int>& events)','5 1 2 1 -2 -1=2 1 1 2;4 1 0 1 -1=1 1;3 -1 2 2=;0=;6 3 3 -3 -3 3 -3=3 2 3 1;4 1 2 0 -2=','map<int,int> count;vector<int> r;for(int e:events){if(e==0)count.clear();else if(e>0)++count[e];else if(count[-e]){r.push_back(-e);r.push_back(count[-e]);count[-e]=0;}}return r;','用连接号做状态的键，分隔符只清理本连接。'],
 ['重复释放连接编号','0 也是合法文件描述符。忽略负数和重复编号，按关闭列表计算真正需要 close 的次数，本批无复用。','int closes(const vector<int>& ids)','3 0 0 -1=1;2 1 1=1;2 -2 -3=0;0=0;3 3 4 0=3','set<int> seen;for(int x:ids)if(x>=0)seen.insert(x);return seen.size();','文件描述符有效条件为非负。','return count_if(ids.begin(),ids.end(),[](int n){return n>0;});']
]);
unit12('d05','有界队列、等待谓词与排空','等待条件是停止请求或队列非空。持锁修改共享状态，释放锁后通知。停止后先排空旧数据，再退出并 join。','下载本机实验。复现生产者满队列、消费者空等、关闭时持有待办三种情形，用超时判断是否卡死。',[
 ['消费者什么时候能醒','stop 为 0 或 1，size 非负。返回条件变量的等待谓词，1 表示应结束等待。','int ready(int stop,int size)','0 0=0;0 3=1;1 0=1;1 2=1;0 1=1','return stop||size>0;','停止请求也应唤醒消费者。'],
 ['模拟有界 FIFO','正数为待入队消息，0 为消费一次。队满拒新，空读忽略。依次返回已消费数、拒绝数、遗留数。','vector<int> fifo(const vector<int>& ops,int cap)','5 1 2 3 0 0 2=2 1 0;3 0 1 0 0=0 1 0;0 1=0 0 0;4 1 0 2 3 1=1 1 1;2 1 2 4=0 0 2','int n=0,ok=0,drop=0;for(int x:ops)if(x){if(n==cap)++drop;else ++n;}else if(n){--n;++ok;}return {ok,drop,n};','核对成功生产量等于已消费加遗留。'],
 ['停机后排空，拒绝所有新写入','正数为消息 ID，0 消费最早一条，-1 关闭。关闭后拒绝新写入，结束时仅已关闭队列自动排空。仍采用队满拒新。按消费顺序输出 ID，最后追加拒绝总数。','vector<int> shutdown_queue(const vector<int>& events,int cap)','5 1 2 -1 3 0 2=1 2 1;4 1 2 3 -1 2=1 2 1;4 1 0 2 3 3=1 0;3 -1 -1 5 1=1;3 1 0 -1 0=1;0 5=0;6 9 8 0 7 -1 2 2=9 8 7 1','deque<int> q;vector<int> r;int lost=0;bool closed=false;for(int x:events){if(x==-1)closed=true;else if(!x){if(!q.empty()){r.push_back(q.front());q.pop_front();}}else if(closed||int(q.size())>=cap)++lost;else q.push_back(x);}if(closed)r.insert(r.end(),q.begin(),q.end());r.push_back(lost);return r;','关闭对生产者和消费者的语义不同。'],
 ['队列停止后丢失末帧','0 等待，1 取数据，2 退出。修复停止和积压同时出现时的行为。','int action(int stop,int left)','1 3=1;1 0=2;0 0=0;0 13=1;1 1=1','return left?1:(stop?2:0);','检查退出条件是否包含队列为空。','return stop?2:(left?1:0);']
]);

unit12('d06','MCAP 时间索引与稳定排序','文件顺序和消息时间可能不同。索引保留原下标，同时间戳不能合并。','用 LogWindow 对同一时间窗口切片两次，比较序号、消息正文和起止边界。',[
 ['定位块内起点','有序时间戳中有几条严格早于 start？','int skip_count(const vector<int>& times,int start)','4 1 2 2 3 2=1;0 4=0;2 1 1 2=2;2 1 3 0=0;3 0 2 2 3=3','return lower_bound(times.begin(),times.end(),start)-times.begin();','目标时间本身应保留。'],
 ['构建回放索引','返回时间从小到大排列的原始下标，同时间按原顺序。','vector<int> index_by_time(const vector<int>& times)','3 3 1 1=1 2 0;0=;1 7=0;4 2 0 1 0=1 3 2 0;3 3 2 1=2 1 0','vector<int> r;for(int i=0;i<int(times.size());i++)r.push_back(i);stable_sort(r.begin(),r.end(),[&](int i,int j){return times[i]<times[j];});return r;','对下标排序，别改变原数组。'],
 ['只裁剪指定话题','每条记录用 10 × 时间 + 话题号编码，话题为个位数。返回目标话题在 [lo,hi) 的原始下标，按时间稳定排序。反向区间返回空。','vector<int> by_topic(const vector<int>& rows,int topic,int lo,int hi)','5 41 21 22 31 21 1 2 4=1 4 3;3 11 12 13 4 0 9=;0 1 1 2=;2 21 31 1 4 2=;3 1 11 21 1 0 2=0 1;4 42 22 42 12 2 2 5=1 0 2','vector<int> r;for(int i=0;i<int(rows.size());++i)if(rows[i]%10==topic&&rows[i]/10>=lo&&rows[i]/10<hi)r.push_back(i);stable_sort(r.begin(),r.end(),[&](int x,int y){return rows[x]<rows[y];});return r;','先按话题和区间过滤，再保留顺序关系。'],
 ['相同时间戳覆盖消息','日志中允许重复时间。求闭区间 [a,b] 内实际消息数，保留所有重复项。','int messages(const vector<int>& ts,int a,int b)','3 1 1 2 1 1=2;0 0 0=0;2 2 3 4 1=0;3 1 2 1 0 3=3;1 0 0 0=1','return count_if(ts.begin(),ts.end(),[&](int t){return t>=a&&t<=b;});','索引键不能充当消息总数。','set<int> s;for(int t:ts)if(t>=a&&t<=b)s.insert(t);return s.size();']
]);
unit12('d07','回放时钟与跳转代次','相对时间由录制时钟和倍速决定。每次 seek 都要使旧的定时回调失效。','先暂停后连续跳转两次，观察恢复后第一帧的代次和时间戳。',[
 ['检查播放参数','起点和时间戳非负，仅 stamp 不早于 start 且速度分子分母均为正时返回 1。','int playable(int stamp,int start,int num,int den)','5 5 1 1=1;4 5 1 1=0;4 3 0 1=0;2 2 1 0=0;2 1 -1 3=0','return stamp>=start&&num>0&&den>0;','先排除除零与倒放。'],
 ['计算剩余等待时间','录制间隔 delta，整数倍速 speed，已过 elapsed。返回尚需等待的毫秒数，除法向上取整，逾期返回 0，倍速非正返回 -1。','int remaining(int delta,int speed,int elapsed)','5 2 1=2;0 1 0=0;5 0 2=-1;10 2 9=0;7 3 1=2','if(speed<=0)return -1;return max(0,int((0LL+delta+speed-1)/speed)-elapsed);','向上取整可避免提前发帧。'],
 ['跳转后过滤旧回调','当前代次从 0 开始。事件 -1 表示跳转并递增代次，-2 暂停，-3 恢复。其他非负数是回调携带的代次。仅输出未暂停且代次匹配的事件下标。','vector<int> dispatch(const vector<int>& ev)','6 0 -1 0 1 -1 1=0 3;5 -2 0 -1 -3 1=4;0=;4 -1 -1 1 2=3;3 2 0 0=1 2;4 -2 -2 -3 0=3','int epoch=0;bool paused=false;vector<int> r;for(int i=0;i<int(ev.size());++i){int x=ev[i];if(x==-1)++epoch;else if(x==-2)paused=true;else if(x==-3)paused=false;else if(!paused&&x==epoch)r.push_back(i);}return r;','跳转和暂停是两种独立状态。'],
 ['慢放时长溢出','录制间隔与慢放倍数均在 0 到 1000000 内，返回精确乘积。','long long delay_ms(int delta,int factor)','1000000 1000000=1000000000000;0 6=0;5 8=40;50000 50000=2500000000;1 3=3','return 1LL*delta*factor;','运算之前就要提升到 64 位。','return unsigned(delta)*unsigned(factor);']
]);
unit12('d08','ROS 2 交付与 QoS','在简化的可靠性模型中，订阅端请求的可靠性不能高于发布端提供的等级。序列完整性还要独立检查。','录制短 bag，分别改变发布和订阅可靠性。对照 ros2 topic info -v 和实际收到的序号。',[
 ['检查可靠性兼容','发布和订阅均用 0 表示尽力而为、1 表示可靠。仅判断此项是否兼容。','int compatible(int offered,int requested)','0 1=0;1 0=1;1 1=1;0 0=1','return offered>=requested;','发布端提供的等级要满足订阅端。'],
 ['检测重复投递','按到达顺序输出重复序号，每次额外出现都输出一次。','vector<int> duplicates(const vector<int>& seq)','5 2 1 2 2 1=2 2 1;1 0=;0=;3 0 1 2=;4 9 8 8 9=8 9','set<int> seen;vector<int> r;for(int x:seq)if(!seen.insert(x).second)r.push_back(x);return r;','比较插入集合前后的变化。'],
 ['多话题分别核对丢帧','编码为 100 × 话题号 + 序号。每个话题预期序号为 0 到 n-1，n 至多 100。仅检查目标话题，忽略额外序号和重复，输出缺失序号。','vector<int> gaps(const vector<int>& rows,int topic,int n)','5 100 101 202 101 103 1 4=2;0 3 3=0 1 2;3 100 102 103 1 0=;3 200 201 202 2 3=;2 99 1 0 2=0;3 100 201 102 2 2=0','set<int> seen(rows.begin(),rows.end());vector<int> r;for(int i=0;i<n;i++)if(!seen.count(topic*100+i))r.push_back(i);return r;','业务标识必须包含话题号。'],
 ['队列深度统计反了','模拟 KEEP_LAST，仅返回积压后保留的最后 depth 条消息，depth 非负。','vector<int> last_n(const vector<int>& ids,int depth)','4 0 1 2 3 2=2 3;1 5 0=;0 1=;2 4 4 8=4 4;3 9 0 7 1=7','int n=min(depth,int(ids.size()));return {ids.end()-n,ids.end()};','保留最新消息需要从尾部取。','return {ids.begin(),ids.begin()+min(depth,int(ids.size()))};']
]);
unit12('d09','故障定位与统计','缺失标记 -1 必须与合法时间差零分开统计。先定义统计口径，再查看曲线。','对照正常与故障窗口，手算异常起点和 P95，保存原始帧证据。',[
 ['统计有效样本','非负值有效。返回有效样本数。','int valid_count(const vector<int>& a)','4 0 -1 2 -1=2;0=0;1 -1=0;3 0 0 0=3;2 7 9=2','return count_if(a.begin(),a.end(),[](int x){return x>=0;});','零时差也是有效样本。'],
 ['计算最近秩 P95','去掉负数后排序，选择第 ceil(0.95 × n) 项，排名从 1 开始。无有效值返回 -1。','int percentile(const vector<int>& data)','4 4 -1 1 2=4;0=-1;2 -1 -1=-1;1 0=0;20 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20=19','vector<int> r;for(int x:data)if(x>=0)r.push_back(x);if(r.empty())return -1;sort(r.begin(),r.end());return r[(95*r.size()-1)/100];','先过滤再决定排名。'],
 ['连续异常才报警','负数或大于阈值算异常。要求连续 n 次才触发，返回第一段达标区间的起始下标，无则 -1，n 至少为 1。','int burst(const vector<int>& a,int limit,int n)','5 9 0 8 -1 9 7 2=2;3 5 6 5 5 2=-1;0 0 1=-1;3 -1 -1 0 1 2=0;4 1 2 3 4 2 1=2;3 2 2 3 1 3=0','int run=0;for(int i=0;i<int(a.size());++i){run=(a[i]<0||a[i]>limit)?run+1:0;if(run==n)return i-n+1;}return -1;','一次正常观测应清零连续计数。'],
 ['缺帧被当成零延迟','返回非负样本的整数平均值，向下取整，空结果返回 -1，样本不超过一百万。','int average(const vector<int>& a)','3 3 -1 5=4;1 -1=-1;0=-1;2 0 1=0;4 0 0 -1 6=2','long long s=0;int n=0;for(int x:a)if(x>=0){s+=x;n++;}return n?int(s/n):-1;','分母也要排除缺失值。','if(a.empty())return -1;int s=0;for(int x:a)s+=max(x,0);return s/int(a.size());']
]);
unit12('d10','版本发布与回退','提交、测试报告和产物要指向同一版本。发布失败时只能回退到有验证记录的版本。','在独立分支上提交一次功能变更，记录版本、执行时间和测试数，再切回上个版本复现。',[
 ['核对版本','三个参数为正整数版本号。源码、产物、报告完全一致才返回 1。','int same(int source,int artifact,int report)','1 1 1=1;2 1 1=0;2 2 1=0;1 2 1=0;9 9 9=1','return source==artifact&&artifact==report;','比较相邻版本。'],
 ['检查丢弃预算','总数与丢弃数在 0 到 1000000 内，预算为千分数。总数须为正，丢弃不能超过总数。返回丢弃率是否不超过预算。','int budget(int n,int lost,int permille)','1000 1 1=1;0 0 0=0;1000 2 1=0;3 1 333=0;3 1 334=1','return n>0&&lost<=n&&1000LL*lost<=1LL*n*permille;','交叉相乘避免提前取整。'],
 ['按验证历史回退','正数表示该版本验证通过，负数撤销对应版本。按时间顺序处理，选择小于 current 的最大有效版本，无可用版本返回 -1。','int rollback(const vector<int>& log,int current)','5 2 3 4 -4 6 5=3;2 5 7 5=-1;3 1 -1 1 3=1;0 7=-1;4 4 3 2 1 4=3;3 2 2 -2 5=-1','set<int> s;for(int v:log){if(v>0)s.insert(v);else s.erase(-v);}auto it=s.lower_bound(current);return it==s.begin()?-1:*prev(it);','验证通过后仍可能被撤销。'],
 ['漏检重复投递','返回能否发布。总数正，唯一接收与丢失之和等于总数，且重复为零。参数非负。','int publish(int total,int unique_count,int lost,int duplicate)','4 3 1 1=0;4 3 1 0=1;0 0 0 0=0;1 1 0 0=1;3 1 1 0=0','return total>0&&total==unique_count+lost&&!duplicate;','重复计数是独立约束。','return total==unique_count+lost;']
]);

unit12('e01','STM32 采样与计数器回绕','硬件计数器位宽有限。先把原始值映射到单调时间，再计算间隔。','用 4 个模拟样本复现一次回绕，再记录板上时钟频率和两次采样的真实间隔。',[
 ['ADC 转毫伏','12 位 ADC 读数在 0 到 4095 之间。参考电压 3300 mV，返回向下取整毫伏数。','int voltage(int raw)','4095=3300;0=0;1=0;2048=1650;4094=3299','return raw*3300/4095;','先乘再除。'],
 ['16 位计数器差值','前后读数间至多经过 65535 个 tick。返回实际 tick 差。','int elapsed(int prev,int now)','65535 0=1;0 0=0;5 7=2;65000 100=636;1 0=65535','return (now-prev+65536)%65536;','注意回绕点 65535 后是 0。'],
 ['重建跨多次回绕的时间轴','连续 8 位读数相邻间隔小于 256，首条时间记作 0。返回每次采样的累计相对时间。','vector<int> timeline(const vector<int>& raw)','4 254 255 2 4=0 1 4 6;0=;4 250 1 250 1=0 7 256 263;1 5=0;3 3 3 4=0 0 1;3 0 255 0=0 255 256','vector<int> r;int sum=0;for(int i=0;i<int(raw.size());i++){if(i)sum+=(raw[i]-raw[i-1]+256)%256;r.push_back(sum);}return r;','相邻样本之差才能判断这一段的回绕。'],
 ['满量程校准错误','8 位传感器读数按 0 到 255 线性映射到 0 到 100，四舍五入。','int percent(int v)','255=100;128=50;0=0;2=1;254=100','return (v*100+127)/255;','检查分母和取整策略。','return v*100/256;']
]);
unit12('e02','实时任务与背压','生产者不能无限等待。统计截止期违约次数，先区分突发输入和稳定过载。','暂停串口消费者，观测队列峰值与拒绝数。恢复后验证每条已接受消息只发一次。',[
 ['计算调度抖动','实际触发时刻与理想时刻的绝对差。','int jitter(int actual,int planned)','99 100=1;0 0=0;102 100=2;200 0=200;17 18=1','return abs(actual-planned);','提前触发也有抖动。'],
 ['累计超期任务','输入每个周期内的处理时间，处理时间严格大于 period 的任务算超期。返回数量。','int misses(const vector<int>& times,int period)','4 5 8 10 11 8=2;0 1=0;3 1 1 1 1=0;2 1 2 0=2;3 3 2 1 2=1','return count_if(times.begin(),times.end(),[&](int t){return t>period;});','恰好用完预算不算超期。'],
 ['紧急消息抢占普通消息','正数为普通消息，负数为紧急消息，绝对值为 ID。队满时紧急消息淘汰最早的普通消息，若无普通消息则拒绝。最终按到达顺序输出剩余带符号消息，最后追加总损失数。容量非负。','vector<int> priority_fifo(const vector<int>& input,int cap)','4 1 2 -3 -4 2=-3 -4 2;3 -1 -2 -3 2=-1 -2 1;3 1 -2 3 2=1 -2 1;0 2=0;2 -1 3 0=2;4 -1 2 3 -4 3=-1 3 -4 1','vector<int> q;for(int v:input){if(int(q.size())==cap){auto it=find_if(q.begin(),q.end(),[](int n){return n>0;});if(v>0||it==q.end())continue;q.erase(it);}q.push_back(v);}q.push_back(input.size()-q.size());return q;','先找可淘汰对象，不能误删紧急消息。'],
 ['积压统计忽略在途数据','已接收等于已发送、队列遗留、发送中、丢弃之和时返回 1。参数均非负。','int balanced(int rx,int tx,int queued,int busy,int lost)','4 1 1 1 1=1;3 1 1 1 1=0;0 0 0 0 0=1;2 2 0 0 0=1','return rx==tx+queued+busy+lost;','DMA 占用的消息不一定还在队列里。','return rx==tx+queued+lost;']
]);
unit12('e03','UART、DMA 与缓冲区所有权','发送完成回调前禁止覆盖 DMA 持有的缓冲区。写入跨尾部时拆为两段。','使用短缓冲区，交错触发忙和完成回调。比对每次发送的内容与原始序号。',[
 ['首段连续空间','总容量 cap 为正，写指针 pos 合法，待写 n 非负且不超过容量。返回到末尾前可连续写的长度。','int contiguous(int cap,int pos,int n)','8 6 5=2;8 0 3=3;8 7 0=0;2 1 2=1;9 0 9=9','return min(cap-pos,n);','第一个不可写下标为 cap。'],
 ['拆成两次 DMA 写入','合法写指针，实际可写入长度仅受剩余空间和请求长度限制。返回尾段长度、从头写入长度。','vector<int> segments(int cap,int pos,int used,int n)','8 6 1 6=2 4;8 0 8 9=0 0;8 3 1 3=3 0;4 3 1 7=1 2;1 0 0 1=1 0','int w=min(n,cap-used);int first=min(w,cap-pos);return {first,w-first};','先确定总长度再分段。'],
 ['双缓冲发送状态机','正数是提交请求，0 和 -1 分别表示缓冲区 0、1 完成。总选空闲编号较小的缓冲区，忙时拒绝。仅为每次提交输出分配编号，拒绝输出 -1。','vector<int> assign_dma(const vector<int>& events)','6 1 2 3 -1 4 0=0 1 -1 1;4 1 0 3 4=0 0 1;0=;4 0 -1 0 5=0;5 1 2 0 3 4=0 1 0 -1;3 9 8 7=0 1 -1','bool busy[2]={};vector<int> r;for(int x:events)if(x<=0)busy[-x]=false;else{int i=!busy[0]?0:!busy[1]?1:-1;r.push_back(i);if(i>=0)busy[i]=true;}return r;','完成事件释放指定编号，不能直接交换读写索引。'],
 ['环形缓冲把满当空','读写指针相同时用 full 标志区分满和空。返回当前字节数，cap 为正。','int used_bytes(int cap,int read,int write,int full)','8 2 2 1=8;8 2 2 0=0;8 6 1 0=3;4 2 3 0=1','return full?cap:(write-read+cap)%cap;','回绕后写指针可能更小。','return (write-read+cap)%cap;']
]);
unit12('e04','分帧与错误恢复','校验失败时只丢弃确定无效的前缀，保留可能成为下一帧头的字节。','对 V1 样本做逐字节、随机分块、损坏后接好帧三种测试。在线小题采用简化协议。',[
 ['识别相邻帧头','字节以十进制表示。返回第一次 AA 55 的下标，找不到返回 -1。','int sync_pos(const vector<int>& bytes)','3 1 170 85=1;1 170=-1;0=-1;3 170 170 85=1;2 170 85=0','for(int i=1;i<int(bytes.size());++i)if(bytes[i-1]==170&&bytes[i]==85)return i-1;return -1;','不要越过最后一个字节。'],
 ['提取完整定长载荷','首字节是 payload 长度，后面紧跟负载。仅返回第一帧载荷，数据不足或空输入返回空。','vector<int> payload(const vector<int>& bytes)','4 2 9 8 7=9 8;2 3 1=;0=;3 0 1 2=;3 2 0 1=0 1','if(bytes.empty()||int(bytes.size())<=bytes[0])return {};return {bytes.begin()+1,bytes.begin()+1+bytes[0]};','长度字段不算在 payload 内。'],
 ['损坏帧后重新同步','简化协议每帧是 170、值、校验三字节，校验等于值异或 255。按顺序输出合法值。失败仅跳一个字节，成功跳整帧，残片忽略。','vector<int> recover(const vector<int>& a)','6 170 1 1 170 0 255=0;4 170 170 3 252=3;2 170 3=;0=;7 0 170 1 254 170 2 253=1 2;3 170 255 0=255','vector<int> r;for(int i=0;i+2<int(a.size());){if(a[i]==170&&(a[i+1]^255)==a[i+2]){r.push_back(a[i+1]);i+=3;}else ++i;}return r;','一个失败候选可能和正确帧重叠。'],
 ['16 位校验码被交换','串口传输低字节在前。将 16 位值拆成两个字节。','vector<int> pack_crc(int crc)','4660=52 18;255=255 0;0=0 0;65535=255 255;256=0 1','return {crc&255,crc>>8};','用 0x1234 验证顺序。','return {crc>>8,crc&255};']
]);
unit12('e05','跨架构二进制解析','主机与目标机的对齐、符号和字节序可能不同。使用掩码和显式移位提取字段。','在主机与树莓派 4B 使用同一份字节样本，分别记录编译器目标架构与解码结果。',[
 ['字节符号扩展','输入 0 到 255 的无符号字节，按有符号 8 位补码解释。','int signed_byte(int b)','255=-1;127=127;128=-128;0=0;254=-2','return b>=128?b-256:b;','最高位是符号位。'],
 ['小端有符号温度','两个无符号字节，小端 16 位补码，返回有符号整数。','int temperature(int lo,int hi)','255 255=-1;0 128=-32768;255 127=32767;2 1=258;0 0=0','int v=lo+(hi<<8);return v>=32768?v-65536:v;','完成拼接后再解释符号。'],
 ['兼容两种板卡格式','收到了连续两个字节一组的 16 位无符号样本。big 为 1 时高字节在前，否则低字节在前。忽略残留单字节，按原顺序返回。','vector<int> decode_batch(const vector<int>& bytes,int big)','5 1 2 3 4 9 1=258 772;4 1 2 3 4 0=513 1027;1 255 1=;0 0=;2 255 255 1=65535;3 0 128 1 0=32768','vector<int> r;for(int i=1;i<int(bytes.size());i+=2){int a=bytes[i-1],b=bytes[i];r.push_back(big?a*256+b:b*256+a);}return r;','按完整组读取，不依赖机器内存布局。'],
 ['解码器接受了截断头部','偏移 off 与字段长度 len 非负，且可能接近 INT_MAX。判断整个字段是否落在大小 size 的缓冲区，允许空字段在末尾。','int in_bounds(int size,int off,int len)','8 7 2=0;8 8 0=1;8 9 0=0;16 2147483647 1=0;3 0 3=1','return off<=size&&len<=size-off;','避免通过 off+len 做可能溢出的判断。','return off<=size;']
]);

unit12('e06','字符设备、poll 与卸载','非阻塞读暂时无数据时返回 EAGAIN，设备移除和队列排空需要独立判定。本阶段按题内约定模拟驱动。','先在本机用非阻塞管道验证 EAGAIN、poll 和挂断，再在 4B 上对自己的字符设备记录 open、read、poll、卸载顺序。',[
 ['区分空读与等待','count 为可读条数。有数据返回 1，无数据且非阻塞返回 -11，否则返回 0 表示等待。','int read_state(int count,int nonblock)','0 1=-11;0 0=0;1 1=1;2 0=1','return count?1:nonblock?-11:0;','先检查是否已有数据。'],
 ['构造就绪掩码','数据可读置位 1，移除置位 16，错误置位 8。各标志可同时出现。','int poll_mask(int count,int gone,int error)','0 0 0=0;3 1 0=17;1 0 1=9;0 1 1=24;1 1 1=25','return (count?1:0)|(gone?16:0)|(error?8:0);','用位或合并就绪状态。'],
 ['热拔插后排空事件','正数为中断事件，0 为一次非阻塞读取，-1 为移除。移除后忽略新事件，旧事件按 FIFO 读完。每次读输出事件值，空且在线输出 -11，空且已移除输出 -19。','vector<int> unplug(const vector<int>& ev)','6 2 3 -1 0 0 0=2 3 -19;5 0 -1 2 0 0=-11 -19 -19;0=;4 1 0 0 -1=1 -11;5 -1 -1 0 9 0=-19 -19;4 5 6 0 0=5 6','deque<int> q;bool live=true;vector<int> r;for(int x:ev){if(x==-1)live=false;else if(x==0){if(q.empty())r.push_back(live?-11:-19);else{r.push_back(q.front());q.pop_front();}}else if(live)q.push_back(x);}return r;','移除影响新写入和空读，不影响历史数据。'],
 ['重复中断导致误唤醒','只在队列从空变成非空时发一次唤醒。1 为写，0 为读一条，空读无效。返回唤醒次数。','int wakeups(const vector<int>& ops)','5 1 1 0 0 1=2;3 1 1 1=1;0=0;4 0 1 0 1=2;2 0 0=0','int n=0,w=0;for(int x:ops)if(x){if(n++==0)++w;}else if(n)--n;return w;','检测状态边沿。','return count(ops.begin(),ops.end(),1);']
]);
unit12('e07','总线事务、错误传播与缓存','I2C 组合读取按完成的消息数判断。SPI 全双工可能先收到命令阶段无效字节。失败不得伪造新数据。','把离线事务记录和真实总线日志分开，注明设备型号、地址、寄存器、时钟极性和错误码。',[
 ['映射短传输','期望 I2C 完成 2 个消息。返回值为 2 表示成功，输出 0。负错误码原样返回，其他值返回 -5。','int transfer_status(int got)','2=0;1=-5;0=-5;-6=-6;3=-5','return got==2?0:got<0?got:-5;','不要吞掉原始负错误码。'],
 ['跳过 SPI 命令回读','前 skip 个字节无效，之后取两个字节按大端解码，不足返回 -1。skip 非负且小于 256。','int read_spi(const vector<int>& rx,int skip)','3 0 1 2 1=258;2 3 4 1=-1;0 0=-1;4 9 9 3 2 2=770;2 255 255 0=65535','if(int(rx.size())<skip+2)return -1;return rx[skip]*256+rx[skip+1];','先确定两个有效字节的位置。'],
 ['多次读取与缓存失效','输入为交替的完成数和新值。完成数等于 2 才更新缓存，连续两次失败后缓存失效，初始也无效。每次完整事务输出当前缓存，无效输出 -1，忽略尾部残片。','vector<int> cached_reads(const vector<int>& a)','8 2 8 1 9 -5 3 2 0=8 8 -1 0;4 0 7 1 9=-1 -1;0=;3 2 5 1=5;6 2 1 -1 2 2 3=1 1 3;8 2 7 1 9 1 8 0 4=7 7 -1 -1','optional<int> v;int bad=0;vector<int> r;for(int i=1;i<int(a.size());i+=2){if(a[i-1]==2){v=a[i];bad=0;}else if(++bad>=2)v.reset();r.push_back(v.value_or(-1));}return r;','用 optional 区分零读数与无值。'],
 ['探测失败仍注册设备','总线读成功且芯片 ID 与预期相同时才能注册，ok 是布尔值。','int probe_ok(int ok,int id,int wanted)','0 0 0=0;1 0 0=1;1 3 4=0;1 42 42=1;0 4 5=0','return ok&&id==wanted;','先判断读取是否成功。','return id==wanted;']
]);
unit12('e08','虚拟 CAN 与数据新鲜度','过滤帧类型和长度，再解码信号。最后有效时刻用于判定过期，过期后不能继续输出旧车速。','只在 vcan 或离线样本上重放帧，覆盖错误帧、短帧与超时，核对实际接收日志。',[
 ['过滤帧头','仅接收标准数据帧 ID 291，长度 2 到 8。flags 非零表示不支持的类型。','int accepted(int id,int len,int flags)','291 2 0=1;291 8 1=0;292 2 0=0;291 9 0=0;291 1 0=0','return id==291&&len>=2&&len<=8&&!flags;','必须同时检查标志和有效字节数。'],
 ['过期检查','仅当时间戳不晚于当前时刻且年龄不超过 ttl 时返回原始值，否则返回 -1。','int fresh(int stamp,int now,int ttl,int value)','10 20 10 50=50;11 10 1 1=-1;0 2 1 7=-1;0 0 0 0=0;4 5 2 6=6','return stamp<=now&&now-stamp<=ttl?value:-1;','未来的时间戳也不可信。'],
 ['异步车速对齐','输入为交替的时间与车速，时间可能乱序。忽略负车速和未来帧，选择不晚于 now 的最新有效车速，同时间选最后到达者。超过 ttl、无有效帧时返回 -1。','int latest(const vector<int>& pairs,int now,int ttl)','6 8 80 11 99 7 70 10 2=80;4 9 5 9 8 9 0=8;4 8 77 9 -1 10 1=-1;0 0 0=-1;4 4 3 5 0 6 2=0;2 11 4 10 3=-1','int t=-1,v=-1;for(int i=1;i<int(pairs.size());i+=2){int s=pairs[i-1];if(s<=now&&s>=t&&pairs[i]>=0){t=s;v=pairs[i];}}return t>=0&&now-t<=ttl?v:-1;','比较时间而非读取顺序。'],
 ['车速缩放丢失精度','原始单位为 0.01 km/h，转换为整数 mm/s，向下取整。raw 在 0 到 65535 之间。','int mmps(int raw)','3600=10000;36=100;1=2;0=0;18=50','return raw*25/9;','保留小数精度到最后一步。','return raw/100*2500/9;']
]);
unit12('e09','幂等重发与断线恢复','断连时需控制缓存上限。去重既要考虑设备会话，也要约定服务端确认时机。','断开连接两秒，抓取缓存峰值、重连后第一条序号、已确认与重复记录。',[
 ['重连退避','第 n 次等待为 100 × 2 的 n 次方毫秒，上限 3200。n 从 0 到 60。','int backoff(int n)','0=100;1=200;5=3200;60=3200;4=1600','return 100<<min(n,5);','先限制移位数。'],
 ['累计确认','队列按序号非递减排列，确认编号 ack 表示不大于它的消息都已到达，返回待发送列表。','vector<int> pending(const vector<int>& ids,int ack)','4 1 2 2 3 2=3;3 1 3 5 0=1 3 5;0 0=;2 2 3 5=;3 0 1 2 0=1 2','return {upper_bound(ids.begin(),ids.end(),ack),ids.end()};','恰好等于确认号的也要删除。'],
 ['有限窗口去重','只记住最近 cap 条已接受消息，重复消息不刷新窗口。输出每次接受的 ID。cap 为 0 时接受全部。','vector<int> windowed(const vector<int>& ids,int cap)','5 1 2 1 3 1 2=1 2 3 1;3 4 4 4 0=4 4 4;0 1=;4 1 1 2 1 1=1 2 1;4 8 7 8 7 3=8 7;6 1 2 1 3 1 2 2=1 2 3 1 2','deque<int> q;vector<int> r;for(int x:ids)if(find(q.begin(),q.end(),x)==q.end()){r.push_back(x);q.push_back(x);if(int(q.size())>cap)q.pop_front();}return r;','窗口由已经接受的消息推进。'],
 ['重连后序号从零被误删','-1 表示开启新会话。只在本会话内去重，返回接受记录数。','int session_count(const vector<int>& ids)','5 0 1 -1 0 1=4;0=0;4 1 1 1 1=1;3 -1 -1 -1=0;3 1 -1 1=2','set<int> s;int n=0;for(int x:ids)if(x==-1)s.clear();else n+=s.insert(x).second;return n;','重连后清理会话内状态。','set<int> s(ids.begin(),ids.end());s.erase(-1);return s.size();']
]);
unit12('e10','联合验收与序号回绕','序号回绕和设备重启是不同事件。先区分会话，再进行守恒核对，不能用最大序号直接推断跨回绕的丢帧数。','在两端记录设备、会话、序号和采集时间。用模拟故障和实机结果分别输出缺失、重复、乱序统计。',[
 ['16 位下一序号','返回当前 uint16 序号的后继。','int next_seq(int seq)','65535=0;0=1;1=2;65534=65535;20=21','return (seq+1)%65536;','从最大值回到零。'],
 ['缺口与重复','给定两个 8 位序号，假定只前进或重复，跨度小于 256。重复返回 -1，否则返回间隔中缺失的条数。','int gap(int last,int now)','255 0=0;254 1=2;0 0=-1;4 7=2;3 4=0','return (now-last+256)%256-1;','先计算模差再扣除当前包。'],
 ['跨会话审计 8 位序号','-1 开始新会话，首包不补历史。模差 0 算重复，1 至 127 算前进并累计缺失，128 至 255 算乱序且不推进基准。依次返回缺失、重复和乱序数。','vector<int> inspect(const vector<int>& seq)','6 254 255 1 1 0 2=1 1 1;5 1 3 -1 9 9=1 1 0;0=0 0 0;4 0 128 127 128=126 0 1;4 7 6 5 8=0 0 2;4 255 0 -1 200=0 0 0','int last=-1,lost=0,dup=0,old=0;for(int x:seq){if(x<0||last<0){last=x;continue;}int d=(x-last+256)%256;if(!d)++dup;else if(d>=128)++old;else{lost+=d-1;last=x;}}return {lost,dup,old};','回退的包不能改写当前基准。'],
 ['跨设备总量相等掩盖丢包','输入按设备给出交替的发送数、接收数，返回首个不相等的设备下标。全部一致返回 -1，输入长度为偶数。','int mismatch(const vector<int>& counts)','4 1 2 2 1=0;0=-1;4 1 1 0 1=1;2 3 3=-1;6 0 0 1 1 9 3=2','for(int i=0;i<int(counts.size());i+=2)if(counts[i]!=counts[i+1])return i/2;return -1;','每个来源要单独核对。','int d=0;for(int i=0;i<int(counts.size());i+=2)d+=counts[i]-counts[i+1];return d?0:-1;']
]);


// Timed tasks change the contract once more. The student sees only the specification and interface.
function assessment12(key,title,desc,sig,cases,answer){
 const args=sig.slice(sig.indexOf('(')+1,-1).split(',').map(v=>v.split(' ').at(-1));
 const fn=sig.split('(')[0].split(' ').at(-1);
 const main=args.map((x,i)=>i===0?'int n;cin>>n;vector<int> '+x+'(n);for(int& elem:'+x+')cin>>elem;':'int '+x+';cin>>'+x+';').join(' ');
 const id='exam'+key;
 problem10(id,title,desc+' 输入先给数组长度和元素，再按接口顺序给其他参数。下标从 0 开始。输出按空白分隔，空数组不输出。',sig,main+' auto ans='+fn+'('+args.join(',')+'); '+(sig.startsWith('int ')?'cout<<ans;':'for(int x:ans)cout<<x<<" ";'),cases.split(';').map(c=>c.split('=')),'return {};','#include <set>\n#include <deque>\n#include <map>\n');
 tips11[id]=['','',''+answer];variants11[id]=problems10[id].cases[0];problems10[id].stage=key
}
assessment12('d01','按设备分别校验时间','每两个元素是一组设备号和非负时间。按设备单独判断回退，拒绝后保持旧基准。输出被拒绝的组下标，忽略残缺组。','vector<int> audit_clocks(const vector<int>& a)','8 1 7 2 3 1 5 2 4=2;6 0 8 0 2 0 4=1 2;0=;3 1 1 3=;4 1 2 1 2=;6 2 0 1 0 2 1=','map<int,int> last;vector<int> r;for(int i=0;i+1<int(a.size());i+=2){int& x=last[a[i]];if(a[i+1]<x)r.push_back(i/2);else x=a[i+1];}return r;');
assessment12('d02','找插值区间','有序时间轴中返回最后一个不晚于 t 和第一个严格晚于 t 的下标。缺少任何一侧或两端间隔超过 span 时返回空。','vector<int> bracket(const vector<int>& a,int t,int span)','4 1 3 3 7 3 4=2 3;0 1 2=;2 1 6 3 4=;2 1 2 2 4=;2 3 4 2 4=;3 1 2 3 1 2=0 1','int i=upper_bound(a.begin(),a.end(),t)-a.begin();if(!i||i==int(a.size())||a[i]-a[i-1]>span)return {};return {i-1,i};');
assessment12('d03','找出不稳定的测试','按编号依次记录第一次和第二次运行的退出码，每两项代表一个测试。返回首次失败、复跑成功的测试编号，忽略末尾单项。','vector<int> flaky(const vector<int>& codes)','6 1 0 0 0 2 0=0 2;2 0 2=;3 9 1 9=;0=;4 -1 0 0 1=0','vector<int> r;for(int i=1;i<int(codes.size());i+=2)if(codes[i-1]&&!codes[i])r.push_back(i/2);return r;');
assessment12('d04','恢复长度前缀消息','按字节读取。每帧首字节表示后面有多少载荷字节。输出每帧载荷字节之和，空帧输出 0，残缺的最后一帧忽略。','vector<int> sums(const vector<int>& stream)','6 2 1 2 0 1 9=3 0 9;2 3 1=;0=;4 1 9 2 8=9;4 3 0 1 0=1','vector<int> r;for(int i=0;i<int(stream.size());){int n=stream[i++],s=0;if(i+n>int(stream.size()))break;while(n--)s+=stream[i++];r.push_back(s);}return r;');
assessment12('d05','按字节限制积压','输入依次是消息大小，均为正数。队列总字节不能超过 cap。新消息过大则直接拒绝，否则先淘汰最老消息直到放得下。输出剩余消息大小，最后追加损失条数。','vector<int> limit_bytes(const vector<int>& sizes,int cap)','4 2 3 9 2 5=3 2 2;3 1 2 3 3=3 2;0 0=0;2 1 2 0=2;4 1 1 2 3 5=2 3 2;3 5 7 2 6=2 2','deque<int> q;int n=0;for(int x:sizes)if(x<=cap){while(!q.empty()&&n+x>cap){n-=q.front();q.pop_front();}q.push_back(x);n+=x;}vector<int> r(q.begin(),q.end());r.push_back(sizes.size()-q.size());return r;');
assessment12('d06','合并重复的索引范围','输入为一系列半开区间的左、右端点。忽略空、反向和不完整区间。将相交或首尾相接的区间合并，输出按升序排列的端点。','vector<int> merge_ranges(const vector<int>& bounds)','6 4 6 1 4 8 10=1 6 8 10;0=;5 3 1 5 5 6=;6 1 5 2 3 4 9=1 9;4 5 6 0 2=0 2 5 6','vector<pair<int,int>> p;for(int i=1;i<int(bounds.size());i+=2)if(bounds[i-1]<bounds[i])p.emplace_back(bounds[i-1],bounds[i]);sort(p.begin(),p.end());vector<int> r;for(auto [a,b]:p)if(r.empty()||r.back()<a){r.push_back(a);r.push_back(b);}else r.back()=max(r.back(),b);return r;');
assessment12('d07','按不同倍率分段播放','每对数字表示一段录制时长和整数倍速，实际等待为时长除速度向上取整。速度非正整段跳过。输出每个有效段结束时的累计等待，忽略残片。','vector<int> schedule(const vector<int>& segments)','6 5 2 8 4 7 0=3 5;3 0 1 5=0;2 1 -1=;0=;4 7 3 9 2=3 8','vector<int> r;int t=0;for(int i=1;i<int(segments.size());i+=2){int s=segments[i];if(s>0){t+=(segments[i-1]+s-1)/s;r.push_back(t);}}return r;');
assessment12('d08','识别最先发生的乱序','接收端允许连续重复。返回首次小于此前最大序号的消息下标，无乱序返回 -1。序列中 -1 表示会话重新开始。','int disorder(const vector<int>& ids)','5 2 2 3 1 4=3;4 9 -1 0 0=-1;0=-1;2 1 0=1;5 -1 2 -1 3 2=4','int prev=-1;for(int i=0;i<int(ids.size());i++){if(ids[i]>=0&&ids[i]<prev)return i;prev=ids[i];}return -1;');
assessment12('d09','找到最差时间窗','大小为 w 的滑动窗口中统计负数个数。找负数最多窗口的起始下标，同分取最早，无完整窗口或 w 非正返回 -1。','int worst_window(const vector<int>& a,int w)','5 1 -1 -1 0 0 2=1;3 0 0 0 1=0;2 0 0 3=-1;0 0=-1;4 -1 0 0 -1 2=0;3 1 1 -1 1=2','if(w<=0)return -1;int x=0,b=-1,j=-1;for(int i=0;i<int(a.size());i++){x+=a[i]<0;if(i>=w)x-=a[i-w]<0;if(i+1>=w&&x>b){b=x;j=i-w+1;}}return j;');
assessment12('d10','版本的全量放行检查','每两个数字是版本号和退出码。仅当某版本至少执行 n 次且从未失败才可发布，返回最大的可发布版本号，无则 -1。版本号为正，忽略残片。','int release_version(const vector<int>& a,int ntests)','8 1 0 2 1 1 0 2 0 2=1;4 3 0 2 0 1=3;0 1=-1;4 2 0 2 1 1=-1;5 1 0 1 0 3 2=1','map<int,int> count;set<int> bad;for(int i=1;i<int(a.size());i+=2){count[a[i-1]]++;if(a[i])bad.insert(a[i-1]);}int best=-1;for(auto [v,c]:count)if(c>=ntests&&!bad.count(v))best=v;return best;');
assessment12('e01','对采样做中值降噪','对每个连续三个采样取中位数。按窗口开始顺序输出所有结果，长度不足三返回空。','vector<int> denoise(const vector<int>& a)','5 1 9 2 3 4=2 3 3;0=;2 7 8=;3 5 5 1=5;4 -9 2 1 -1=1 1','vector<int> r;for(int i=2;i<int(a.size());++i){vector<int> v{a[i-2],a[i-1],a[i]};sort(v.begin(),v.end());r.push_back(v[1]);}return r;');
assessment12('e02','处理累计积压','每个周期先收到指定数量的消息，再最多处理 service 条。返回最大周期末积压和最后周期末积压。初始为空，所有数量非负。','vector<int> backlog(const vector<int>& incoming,int service)','3 5 0 0 2=3 0;0 2=0 0;3 1 1 1 0=3 3;4 2 2 6 3 3=3 3;3 4 4 0 1=6 5','int pending=0,peak=0;for(int n:incoming){pending=max(0,pending+n-service);peak=max(peak,pending);}return {peak,pending};');
assessment12('e03','核对 DMA 完成通知','正数为开始发送的唯一批次 ID，负数为对应完成通知。单通道忙时忽略新开始。无在途或批次不符算一次无效通知且不能清空在途。返回无效数、最后在途 ID，空闲为 0。','vector<int> complete(const vector<int>& events)','4 4 5 -5 -4=1 0;3 -1 2 -3=2 2;0=0 0;4 1 -1 -1 2=1 2;3 1 2 3=0 1','int active=0,bad=0;for(int e:events){if(e>0){if(!active)active=e;}else if(active==-e)active=0;else ++bad;}return {bad,active};');
assessment12('e04','转义帧编码','帧首尾各添加 126。载荷中的 125 和 126 编码为 125 后跟原值异或 32，其他字节不变。返回编码字节。','vector<int> stuff(const vector<int>& data)','3 1 126 125=126 1 125 94 125 93 126;0=126 126;1 0=126 0 126;2 125 125=126 125 93 125 93 126;2 255 1=126 255 1 126','vector<int> r{126};for(int x:data){if(x==125||x==126){r.push_back(125);x^=32;}r.push_back(x);}r.push_back(126);return r;');
assessment12('e05','解析 12 位带符号采样','每两字节为一个小端存储单元。只保留低 12 位，按 12 位补码解码，丢弃尾部单字节。','vector<int> adc12(const vector<int>& bytes)','4 255 15 0 8=-1 -2048;2 255 7=2047;0=;3 1 240 9=1;2 0 0=0','vector<int> r;for(int i=1;i<int(bytes.size());i+=2){int v=bytes[i-1]+((bytes[i]&15)<<8);r.push_back(v>=2048?v-4096:v);}return r;');
assessment12('e06','模拟批量非阻塞读取','正数事件向设备加入相应数量字节。负数请求读取绝对值个字节，读出不超过现有数量，空时返回 -11。依次输出每次读的返回值。','vector<int> read_many(const vector<int>& ops)','5 4 -2 -5 -1 8=2 2 -11;0=;2 2 5=;3 -1 5 -5=-11 5;4 1 2 -1 -2=1 2','int n=0;vector<int> r;for(int x:ops)if(x>0)n+=x;else{int take=min(n,-x);n-=take;r.push_back(take?take:-11);}return r;');
assessment12('e07','设备初始化回滚','序列为按顺序初始化各资源的状态码。遇第一个非零就终止，按释放顺序输出此前成功初始化的资源下标，全部成功不释放。','vector<int> unwind(const vector<int>& rc)','4 0 0 -5 0=1 0;2 1 0=;0=;3 0 0 0=;4 0 0 0 1=2 1 0','vector<int> r;for(int i=0;i<int(rc.size());i++)if(rc[i]){while(i>0)r.push_back(--i);break;}return r;');
assessment12('e08','变化率异常过滤','首个非负车速总是有效。后续非负车速与上次有效值相差不超过 limit 才接收。返回所有接收值的下标。','vector<int> plausible(const vector<int>& speed,int limit)','5 -1 1 12 2 5 2=1 3;3 2 2 2 0=0 1 2;0 1=;3 -1 -1 -2 2=;4 4 7 1 0 3=0 1','int last=-1;vector<int> r;for(int i=0;i<int(speed.size());++i)if(speed[i]>=0&&(last<0||abs(speed[i]-last)<=limit)){last=speed[i];r.push_back(i);}return r;');
assessment12('e09','多设备最新值合并','输入交替为设备号和值。按设备首次出现的顺序输出每个设备最后一次的值，忽略不完整的末对。','vector<int> latest_by_device(const vector<int>& a)','6 3 1 1 4 3 2=2 4;0=;3 7 0 5=0;4 5 9 5 7=7;4 1 2 0 4=2 4','map<int,int> idx;vector<int> r;for(int i=1;i<int(a.size());i+=2){int k=a[i-1];if(!idx.count(k)){idx[k]=r.size();r.push_back(a[i]);}else r[idx[k]]=a[i];}return r;');
assessment12('e10','端到端在途清单','正数表示发送 ID，负数表示收到该 ID 的确认。重复发送合并，只确认当前在途的消息，允许确认后重新发送同一 ID。输出最后仍在途的 ID，升序。','vector<int> transit(const vector<int>& events)','6 3 1 3 -3 -2 4=1 4;0=;3 1 -1 1=1;2 -2 2=2;4 2 2 -2 -2=;3 3 2 1=1 2 3','set<int> s;for(int x:events)if(x>0)s.insert(x);else s.erase(-x);return {s.begin(),s.end()};');
