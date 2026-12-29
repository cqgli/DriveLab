// One editable implementation per problem, shared by lessons and the project.
const start11=['digit','number','strict','commit','bound','generic','tmpl'];
problem10('digit','判断数字字符','仅当字符位于 ASCII 的 0 到 9 之间才返回 true。','bool digit(char c)','char c;cin>>c;cout<<digit(c);',[['0',1],['9',1],['a',0],['/',0],[':',0],['5',1]],'return false;');
problem10('number','累积十进制数','输入保证是 1 到 6 个数字，允许前导零。把字符逐个转换并累积成整数。','int number(const string& s)','string s;cin>>s;cout<<number(s);',[['123',123],['0',0],['0012',12],['905',905],['999999',999999]]);
problem10('strict','拒绝非法文本','至多 6 个字符，仅非空纯数字串合法。返回解析值，非法返回 -1。','int strict(const string& s)','string s;getline(cin,s);cout<<strict(s);',[['12x',-1],['023',23],['',-1],['-1',-1],['1 1',-1],['0',0]],'return -1;');
problem10('commit','失败时保护原值','第一项是 out 的初值，下一行是至多 6 个字符的文本。非空纯数字串才写回整数并返回 true，失败时 out 必须保持原值。','bool commit(const string& s,int& out)','int n;string s;cin>>n;cin.ignore();getline(cin,s);bool ok=commit(s,n);cout<<ok<<" "<<n;',[['7\n12x','0 7'],['5\n12','1 12'],['98\n','0 98'],['0\n+2','0 0'],['20\n0','1 0']],'return false;');
problem10('bound','检查 16 位上界','给出当前值 v（0 到 65535）和下一位 d（0 到 9）。判断追加这一位后是否仍能放进 16 位无符号整数。','bool fits(unsigned v,unsigned d)','unsigned v,d;cin>>v>>d;cout<<fits(v,d);',[['6553 5',1],['6553 6',0],['65535 0',0],['0 9',1],['6552 9',1]],'return false;');
problem10('generic','让上界随类型变化','输入目标位宽、当前值和下一位数字。用函数模板和 numeric_limits 判断追加该位是否会越界，返回能否追加。','template<class T>\nbool fits(T v,unsigned d)','unsigned b,v,d;cin>>b>>v>>d;cout<<(b==16?fits((unsigned short)v,d):fits(v,d));',[['16 6553 6',0],['32 6553 6',1],['32 429496729 5',1],['32 429496729 6',0],['16 0 9',1]],'return false;');
const tips11={
 digit:["'0' 是字符，0 是数值。", "检查上下界，两项都要成立。","return c >= '0' && c <= '9';"],
 number:['处理 123 的前两位后，手里应该是 12。','旧值乘 10 后再加字符与 0 字符的差。',"int v=0; for(char c:s) v=v*10+(c-'0'); return v;"],
 strict:['空串不会进入循环。','先判空，遇到非数字立即返回。',"if(s.empty())return -1; int v=0; for(char c:s){if(c<'0'||c>'9')return -1; v=v*10+c-'0';}return v;"],
 commit:['12x 中读完 12 时可以改写 out 吗？','局部变量完成解析，最后再赋值。',"if(s.empty())return false; int n=0; for(char c:s){if(c<'0'||c>'9')return false;n=n*10+c-'0';}out=n;return true;"],
 bound:['6553 后面可以接 5，不能接 6。','把 v × 10 + d ≤ 65535 移项，避免先溢出。','return v<=(65535u-d)/10;'],
 generic:['对 16 位和 32 位分别预测同一组输入。','用 numeric_limits<T>::max() 取得类型上界。','return v<=(numeric_limits<T>::max()-d)/10;'],
 tmpl:['检查空串、非法字符和越界，每一种失败都要保护 out。','先看 v 是否大于 (最大值 - 下一位) / 10，再累积。',"if(s.empty())return false;\nT v=0;\nfor(char c:s){\n  if(c<'0'||c>'9')return false;\n  unsigned d=c-'0';\n  if(v>(numeric_limits<T>::max()-d)/10)return false;\n  v=T(v*10+d);\n}\nout=v;\nreturn true;"],
 vec:['数组的下标能替代原始 ID 吗？','每次从 in 中读一对，构造 Sample 后 push_back。','vector<Sample> r;Sample v;while(n-->0 && in>>v.id>>v.ms)r.push_back(v);return r;'],
 file:['末行可能没有换行符。','先吃掉表头，再按行取逗号右侧。','string s;vector<int> r;getline(in,s);while(getline(in,s)){istringstream row(s.substr(s.find(\',\')+1));int t;if(row>>t)r.push_back(t);}return r;'],
 d01:['从 1 计行，记住已经出现的 ID 和上一条时间。','先检查逗号、ID 字符和重复，再逐位累积，每次都检查上界。',`string s;set<string> ids;int last=-1,i=0;
while(getline(in,s)){
 ++i;auto p=s.find(',');string id=s.substr(0,p);
 if(!p||p==string::npos||p+1==s.size()||!ids.insert(id).second)return i;
 for(char c:id)if(!isalnum((unsigned char)c))return i;
 int t=0;
 for(char c:s.substr(p+1)){
   if(c<'0'||c>'9')return i;
   t=t*10+(c-'0');if(t>1000000)return i;
 }
 if(t<last)return i;
 last=t;
}return 0;`],
 d02:['排序后，目标的两侧各保留一个候选即可。','lower_bound 找右侧，检查左侧时同差选左。','auto it=lower_bound(gps.begin(),gps.end(),camera);int x=-1;if(it!=gps.end()&&*it-camera<=limit)x=*it;if(it!=gps.begin()){int t=*prev(it);if(camera-t<=limit&&(x<0||camera-t<=x-camera))x=t;}return x;'],
 d03:['失败返回非零，检查顺序有意义。','第一个非零就提前返回。','if(build)return 1;if(run)return 2;return compare?3:0;'],
 d04:['一次接收可能只有半条。','每次遇到分隔符才提交非空 tail，并清空它。',"vector<string> r;for(char c:block){if(c=='|'){if(!tail.empty())r.push_back(tail);tail.clear();}else tail+=c;}return r;"],
 d05:['容量为零时队列应该怎样？','每次压入后检查容量，超过就删除队首。','deque<int> q;for(int x:a){q.push_back(x);if(q.size()>size_t(cap))q.pop_front();}return {q.begin(),q.end()};'],
 d06:['输出要保留原始下标。','先收集符合区间的下标，再用对应时间稳定排序。','vector<int> r;for(int i=0;i<int(ts.size());++i)if(start<=ts[i]&&ts[i]<stop)r.push_back(i);stable_sort(r.begin(),r.end(),[&](int i,int j){return ts[i]<ts[j];});return r;'],
 d07:['两倍速时，实际等待是原来的一半。','先用 64 位计算时间差乘分母，再除分子。','if(stamp<start||num<=0||den<=0)return -1;return (stamp-start)*den/num+paused;'],
 d08:['输出顺序由哪份列表决定？','遍历 recorded，在 received 中查找每个元素。','vector<int> r;for(int v:recorded)if(find(received.begin(),received.end(),v)==received.end())r.push_back(v);return r;'],
 d09:['刚好等于阈值正常。','缺失和过大都立即返回当前下标。','for(int i=0;i<int(delta.size());++i)if(delta[i]<0||delta[i]>limit)return i;return -1;'],
 d10:['先排除负数，别让它抵消其他计数。','分成守恒、容量、错误三条断言。','return min({n,accepted,missing,dropped,peak,cap})>=0&&accepted+missing+dropped==n&&peak<=cap&&!wrong;'],
 e01:['第一帧发生在第 0 ms。','按序号、时间、数值连续追加。','vector<int> r;for(int i=0;i<int(raw.size());++i)r.insert(r.end(),{i,i*interval,raw[i]});return r;'],
 e02:['队满时是保留旧消息还是新消息？','取前 min(容量,总数) 个，再补上剩余数量。','int n=min(cap,int(ids.size()));vector<int> r(ids.begin(),ids.begin()+n);r.push_back(ids.size()-n);return r;'],
 e03:['满时即使写指针为零也不能写入。','用容量减占用量限制本次写入，对容量取模。','int w=min(cap-used,n);return {w,int((0LL+pos+w)%cap)};'],
 e04:['空载荷直接返回初始值。','右移之前先保留最低位。','unsigned v=0xffff;for(int b:bytes){v^=b;for(int i=0;i<8;++i)v=(v>>1)^((v&1)?0xa001:0);}return v;'],
 e05:['第一字节权重最低。','逐个向左移动 0、8、16、24 位再按位或。','return a|(b<<8)|(c<<16)|(d<<24);'],
 e06:['被丢弃的事件不能延长窗口。','只有结果非空时才访问 back。','vector<int> r;for(int t:times)if(r.empty()||t-r.back()>=window)r.push_back(t);return r;'],
 e07:['返回值为正仍可能是短传输。','只有期望为正且完全一致才写入。','bool ok=expected>0&&expected==actual;return {ok,ok?fresh:cached};'],
 e08:['先验证帧再访问载荷。','高字节乘 256 再加低字节。','return id==0x123&&len>=2?hi*256+lo:-1;'],
 e09:['两个会话中的相同序号算同一条吗？','用 set 的插入结果识别第一次出现的完整记录。','set<string> seen;vector<int> r;for(int i=0;i<int(rows.size());++i)if(seen.insert(rows[i]).second)r.push_back(i);return r;'],
 e10:['区间从 0 开始，最大值也在范围内。','集合大小是不同序号数，空集要单独处理。','set<int> a(seq.begin(),seq.end());int n=a.size();return {n,int(seq.size())-n,n?*a.rbegin()+1-n:0};']
};
// Alternate inputs for closed-book transfer tests.
const variants11={
 digit:['z',0],number:['80106',80106],strict:['4.2',-1],commit:['35\n0x2','0 35'],bound:['6553 4',1],generic:['32 400000000 9',1],tmpl:['16 00000065536','0 7'],vec:['2 Z 0 X 0','Z@0 X@0'],file:['id,t\nB,002\nA,9','2 9'],d01:['Z,1\nA,2\nZ,2',3],d02:['4 9 10 11 12 13 1',12],d03:['0 2 3',2],d04:['aa|\nbb|c','aa # bb # tail=c'],d05:['3 9 1 7 2','1 7'],d06:['4 4 3 4 1 1 5','3 1 0 2'],d07:['5 20 4 3 6',17],d08:['3 6 7 8 2 8 6','7'],d09:['2 0 0 0',-1],d10:['3 2 1 0 1 1 1',0],e01:['2 5 3 6','0 0 5 1 6 3'],e02:['2 8 9 1','8 1'],e03:['4 3 0 4','4 3'],e04:['2 1 2',crc9([1,2])],e05:['11 1 0 0',267],e06:['4 1 2 3 4 2','1 3'],e07:['1 0 3 4','0 3'],e08:['291 2 255 1',511],e09:['2\nx a z 1\nx a z 1',0],e10:['3 10 8 10','2 1 9']
};
const orders11=[
 ['日志缓存持续增长','d05','压测日志 · cap=3，输入 0 至 4 后 size=5。修复缓存上限并保证保留最新数据。','return a;'],
 ['关闭时消费者不退出','d05','本机复现 · 队列为空，stop 已设置，join 仍在等。修复等待谓词和退出通知。',''],
 ['大文件回放卡顿','d02','逐帧扫描整份 GPS 日志超时。利用有序性定位两侧候选，保留同差选早的语义。','int x=-1;for(int t:gps)if(abs(t-camera)<=limit&&(x<0||abs(t-camera)<=abs(x-camera)))x=t;return x;'],
 ['TCP 半包丢失','d04','抓包 · 同一连接先收到 G0, 后收到 3|。输出却只有 3，修复跨块状态。','tail.clear();vector<string> r;for(char c:block)if(c==\'|\'){r.push_back(tail);tail.clear();}else tail+=c;return r;'],
 ['环形缓冲区写越界','e03','串口突发 · 8 字节缓冲区已用 6 字节，请求写入 5 字节。修复写入量与回绕。','return {n,(pos+n)%cap};'],
 ['增加扩展帧','e08','在兼容旧帧的同时支持 0x124。新帧是大端，原始数值单位不变。','return id==0x123&&len>=2?hi*256+lo:-1;'],
 ['断线重连后重复入库','e09','两次上报的序号完全相同，设备或会话不同。修复仅按序号去重的问题。','set<string> s;vector<int> r;for(int i=0;i<int(rows.size());i++)if(s.insert(rows[i].substr(rows[i].rfind(\' \')+1)).second)r.push_back(i);return r;']
];
orders11.forEach(([name,key,desc,body],i)=>{
 const k='bug'+i,base=problems10[key];
 if(i===1){
 problem10(k,name,'用状态模型先验证退出规则。输入为停止标志和待消费数。未停止且为空时等待（0），有积压时消费（1），停止且已排空才退出（2）。完整线程故障在项目工单下载。','int decide(bool stop,int pending)','int s,n;cin>>s>>n;cout<<decide(s,n);',[['1 0',2],['0 0',0],['1 2',1],['0 1',1]],'return pending?1:0;');
 tips11[k]=['停止时还有积压怎么办？','先检查积压，再区分等待和退出。','return pending?1:(stop?2:0);'];
 }else{
 const cases=base.cases.map(x=>[...x]);
 if(i===5){cases[1][1]='0';cases.push(['292 1 9 0','-1'],['292 2 1 2','258'],['293 2 1 2','-1'])}
 problems10[k]={...base,id:k,name,desc:desc+' '+(i===5?'长度小于 2 或其他 ID 返回 -1。输入为 ID、长度、首字节、次字节。':base.desc),cases,code:replace11(base.code,body)};
 tips11[k]=i===5?['先验证长度再区分 ID。','新帧第一个字节是高位。','if(len<2)return -1;return id==0x123?hi*256+lo:id==0x124?lo*256+hi:-1;']:tips11[key]
 }
 variants11[k]=i===1?['1 1',1]:i===5?['292 2 3 4',772]:variants11[key];
});
function replace11(code,body){return code.slice(0,code.indexOf(' {\n',code.indexOf('using namespace std;'))+2)+'\n    '+body+'\n}\n'}
function solution11(k){return replace11(problems10[k].code,tips11[k][2])}
function question11(k,mode){
 const q=problems10[k];
 if(mode==='normal')return {...q,code:starter13(k)};
 // Remove the body even for faulty-code tickets.
 return {...q,cases:q.stage?[...q.cases].reverse():[...q.cases.slice(1),variants11[k].map(String),q.cases[0]],code:starter13(k,true)}
}

// Short prediction and fill-in activities never grant a full exercise pass.
const fill11={
 digit:"c >= '0' && c <= '9'",number:"v*10+(c-'0')",strict:"c<'0'||c>'9'",commit:"out=n",bound:'(65535u-d)/10',generic:'numeric_limits<T>::max()',tmpl:'v>(numeric_limits<T>::max()-d)/10',
 vec:'r.push_back(v)',file:"s.substr(s.find(',')+1)",d01:'!ids.insert(id).second',d02:'lower_bound(gps.begin(),gps.end(),camera)',d03:'compare?3:0',d04:'tail.clear()',d05:'q.pop_front()',d06:'start<=ts[i]&&ts[i]<stop',d07:'(stamp-start)*den/num+paused',d08:'find(received.begin(),received.end(),v)==received.end()',d09:'delta[i]<0||delta[i]>limit',d10:'accepted+missing+dropped==n',
 e01:'i*interval',e02:'min(cap,int(ids.size()))',e03:'min(cap-used,n)',e04:'(v>>1)^((v&1)?0xa001:0)',e05:'a|(b<<8)|(c<<16)|(d<<24)',e06:'r.empty()||t-r.back()>=window',e07:'expected>0&&expected==actual',e08:'id==0x123&&len>=2',e09:'seen.insert(rows[i]).second',e10:'n?*a.rbegin()+1-n:0'
};
function practice11(k){
 const q=problems10[k],input=q.cases[1][0],value=q.cases[1][1];
 const anchor=$('code10').closest('.judge10').querySelector('details');
 if(!fill11[k])return;
 anchor.insertAdjacentHTML('beforebegin',`<details class="warm11"><summary>分步练习 · 先预测，再填空</summary>
 <h3>1　观察一个例子</h3><p>${esc(tips11[k][0])}</p><pre>输入\n${esc(q.cases[0][0]||'（空输入）')}\n输出\n${esc(q.cases[0][1]||'（无输出）')}</pre>
 <h3>2　预测第二组输出</h3><pre>${esc(input||'（空输入）')}</pre>
 <div class="actions"><input id="guess11" aria-label="预测第二组输出" placeholder="没有输出时留空"><button class="soft" id="check11">核对预测</button></div><p role="status" id="guessMsg11"></p>
 <h3>3　补全关键语句</h3><p>展开填空会显示部分实现，草稿与项目分开保存。</p><button id="startFill11" class="soft">开始填空</button><div id="fillHost11"></div></details>`);
 const status=$('guessMsg11');
 $('check11').onclick=()=>{
  if(norm10($('guess11').value)===norm10(value)){
   school11.own[k]=true;save11();status.textContent='预测正确。试试下面的填空，或直接独立编码。'
  }else status.textContent='再推演一次。'+tips11[k][1]
 };
 if(school11.own[k])status.textContent='此前已正确预测。';
 $('startFill11').onclick=e=>{
  e.currentTarget.hidden=true;
  $('fillHost11').innerHTML='<textarea class="mini11" spellcheck="false" aria-label="填空练习"></textarea><div class="actions"><button class="primary" id="try11">编译填空</button><small>替换 __TODO__ 后运行</small></div><pre id="miniLog11" role="status"></pre>';
  const area=$('fillHost11').querySelector('textarea'),btn=$('try11'),log=$('miniLog11');
  const slot='fill-'+k;
  const trace=document.createElement('div');
  log.after(trace);
  area.value=bank10.drafts[slot]??example13(k,true);
  bindEditor15(area,()=>btn.click());
  area.oninput=()=>{trace.replaceChildren();bank10.drafts[slot]=area.value;delete bank10.passed[slot];save10();log.textContent=''};
  log.textContent=bank10.passed[slot]?'填空通过':'请补充缺失的表达式或语句。';
  btn.onclick=()=>{
   if(busy10){log.textContent='请等当前编译结束。';return}
   if(area.value.includes('__TODO__')){log.textContent='请先替换 __TODO__。';return}
   const source=area.value;trace.replaceChildren();
   clearTimeout(delay10);btn.disabled=true;$('run10').disabled=true;$('code10').readOnly=true;
   run10(source+q.driver,q.cases.map(c=>c[0]),x=>log.textContent=x,v=>{
    btn.disabled=false;$('run10').disabled=false;$('code10').readOnly=false;
    if(source!==area.value){log.textContent='代码已修改，请重新编译';return}
    const explain=first=>{
      const r=feedback13(k,source,v,q.cases,first);
      return [r.title+(r.line?' · 第 '+r.line+' 行':''),r.snippet,r.evidence,r.why,r.fix].filter(Boolean).join('\n');
    };
    if(v.type==='error'){log.textContent=(['compile','run'].includes(v.phase)?explain(-1)+'\n':'')+v.message;return}
    const fail=v.outputs.findIndex((o,i)=>o.exit||norm10(o.text)!==norm10(q.cases[i][1]));
    if(fail<0){bank10.passed[slot]=true;save10();log.textContent='填空通过。收起这里，在下面独立写完整函数。'}
    else {
      log.textContent=explain(fail);
      replay14({host:trace,area,q,source,result:v,first:fail,automatic:false});
    }
   })
  }
 }
}

