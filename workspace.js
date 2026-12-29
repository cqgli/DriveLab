const keys11=allStages9.map(t=>stageKey10(t.p,t.s));
function stage11(k){
 if(problems10[k]?.stage)k=problems10[k].stage;
 if(k.startsWith('bug'))k=orders11[Number(k.slice(3))][1];
 return stage10(k)||allStages9[0]
}
function parts11(k){
 const g=stage11(k);
 return [...(g.p?[]:['tmpl','vec','file']),...keys11.slice(g.p*10,g.p*10+g.s+1)]
}
const file11=k=>({tmpl:'number.hpp',vec:'samples.hpp',file:'csv.hpp',d01:'check.hpp',d02:'sync.hpp',d03:'exit.hpp',d04:'stream.hpp',d05:'queue.hpp',d06:'slice.hpp',d07:'clock.hpp',d08:'missing.hpp',d09:'fault.hpp',d10:'release.hpp',e01:'sample.hpp',e02:'fifo.hpp',e03:'ring.hpp',e04:'crc.hpp',e05:'endian.hpp',e06:'debounce.hpp',e07:'transfer.hpp',e08:'can.hpp',e09:'dedup.hpp',e10:'audit.hpp'})[k]||k+'.cpp';
const code11=k=>bank10.drafts[k]??starter13(k);
const root11='driveLab-course-11';
let school11={logs:{},proof:{},files:{},hints:{},gates:{},days:[],minutes:90,round:{},own:{},project:0};
try{Object.assign(school11,JSON.parse(localStorage.getItem(root11)||'{}'))}catch{}
function save11(){try{localStorage.setItem(root11,JSON.stringify(school11));return true}catch{$('storage').textContent='浏览器存储已满，请导出记录';return false}}
function invalidate11(k){
 for(const id of keys11)if(parts11(id).includes(k)){
  delete school11.gates[id];delete school11.native?.[id];delete school11.pack12?.[id];if(school11.proof[id])school11.proof[id].submitted=false
 }
 save11()
}
const valid11=k=>!!school11.gates[k]&&parts11(k).every(i=>bank10.passed[i]);
function status11(k){
 let g=stage11(k),n=count9(g.list);
 if(valid11(k))return (n===g.list.length&&school11.proof[k]?.submitted)?'工程已自验':'模块已通过';
 return bank10.passed[k]?parts11(k).every(i=>bank10.passed[i])?'待联测':'待补单题':n===g.list.length?'待编码':n+' / '+g.list.length+' 步'
}
function studioLink11(k){return `<a class="go11" href="#build-${k}">项目源码与联测 <small>${status11(k)}</small></a>`}
const glue11=String.raw`#include <set>
#include <sstream>
#include <cctype>
// 组装同一份有效数据，先完整审计再交给下游。
// TODO 实现分类规则。每个坏行只报告最先命中的原因。
string reason(const string& id,const string& ms,const set<string>& seen,int last){
    return "";
}
struct Stream { vector<Sample> rows; vector<int> times; int errors=0; };
Stream parse(istream& input,string name){
    Stream out;
    string row; getline(input,row);
    int line=0,last=-1;
    set<string> seen;
    ostringstream clean,pairs;
    clean<<"id,ms\n";
    while(getline(input,row)){
        ++line;
        auto p=row.find(',');
        string id=row.substr(0,p);
        string ms=p==string::npos?"":row.substr(p+1);
        string why=reason(id,ms,seen,last);
        unsigned t=0;
        if(!why.empty()){
            cout<<name<<" "<<line<<" "<<why<<"\n";
            ++out.errors;continue;
        }
        if(!parse_number(ms,t)){++out.errors;continue;}
        seen.insert(id);last=t;
        clean<<row<<"\n";pairs<<id<<" "<<t<<"\n";
    }
    istringstream csv(clean.str()),data(pairs.str());
    out.rows=collect(data,int(seen.size()));
    out.times=read_log(csv);
    if(out.rows.size()!=out.times.size())++out.errors;
    for(size_t i=0;i<out.rows.size()&&i<out.times.size();++i)
        if(out.rows[i].ms!=out.times[i])++out.errors;
    return out;
}`;
const reason11=`    if(id.empty()||id.find_first_not_of("0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ")!=string::npos)return "ID";
    if(seen.count(id))return "DUP";
    unsigned t=0;
    if(!parse_number(ms,t)||t>1000000)return "TIME";
    if(int(t)<last)return "ORDER";
    return "";`;
const harness11=[
 `istringstream cam(camText),gps(gpsText);
 auto c=parse(cam,"C"),g=parse(gps,"G");
 if(c.errors+g.errors)return 2;
 for(auto row:c.rows)cout<<row.id<<"@"<<row.ms<<" ";
 for(auto row:g.rows)cout<<row.id<<"@"<<row.ms<<" ";
 cout<<"\\n";`,
 `vector<int> diffs;
 for(auto row:c.rows){
   int t=nearest(g.times,row.ms,15);
   auto i=find(g.times.begin(),g.times.end(),t);
   if(i==g.times.end()){cout<<row.id<<"=- ";diffs.push_back(-1);}
   else{cout<<row.id<<"="<<g.rows.at(i-g.times.begin()).id<<":"<<t-row.ms<<" ";diffs.push_back(abs(t-row.ms));}
 }`,
 'cout<<" gate="<<first_failure(0,0,diffs.size()!=c.rows.size());',
 'string tail;feed(tail,"a");auto frames=feed(tail,"|b|x");cout<<" rx="<<frames.size()<<tail;',
 'auto queue=keep(c.times,3);cout<<" queue";for(int t:queue)cout<<" "<<t;',
 'auto ids=slice(queue,200,400);cout<<" slice";for(int i:ids)cout<<" "<<queue.at(i);',
 'cout<<" delay";for(int i:ids)cout<<" "<<target(0,queue.at(i),2,1,5);',
 'auto lost=missing(ids,{0});cout<<" lost";for(int i:lost)cout<<" "<<i;',
 'cout<<" fault="<<first_fault(diffs,15);',
 'cout<<" ok="<<release_ok(c.rows.size(),queue.size(),0,c.rows.size()-queue.size(),queue.size(),3,0);',
 'vector<int> raw;int x;while(cin>>x)raw.push_back(x);auto data=sample(raw,10);vector<int> seq;for(size_t i=0;i<data.size();i+=3)seq.push_back(data[i]);for(int v:data)cout<<v<<" ";',
 'auto q=enqueue(seq,2);cout<<" fifo";for(int v:q)cout<<" "<<v;',
 'auto w=push_bytes(8,7,2,int(q.size())-1);cout<<" ring="<<w.at(0)<<","<<w.at(1);',
 'vector<int> payload(q.begin(),q.end()-1);cout<<" crc="<<checksum(payload);',
 'cout<<" ms="<<decode_ms(data.at(4),0,0,0);',
 'auto events=debounce({0,2,data.at(4),11,20},10);cout<<" events="<<events.size();',
 'auto read=update(2,1,raw.front(),99);cout<<" cache="<<read.at(1);',
 'cout<<" can="<<decode_speed(291,2,16,14);',
 'auto idx=unique_rows({"pi a imu 0","pi a imu 0","pi a imu 1"});cout<<" unique="<<idx.size();',
 'auto totals=audit(seq);cout<<" audit";for(int v:totals)cout<<" "<<v;'
];
const tails11=['','C0=G0:3 C1=G1:-2 C2=- C3=G3:1 C4=G4:-1','gate=0','rx=2x','queue 200 300 400','slice 200 300','delay 105 155','lost 1','fault=2','ok=1','','fifo 0 1 1','ring=2,1','crc='+crc9([0,1]),'ms=10','events=3','cache=','can=3600','unique=2','audit 3 0 0'];
function fixture11(k){
 const g=stage11(k),n=g.s;
 if(g.p)return [[11,12,13],[0,99,7]].map(a=>[a.join(' '),[a.flatMap((v,i)=>[i,i*10,v]).join(' '),...tails11.slice(11,11+n).map(t=>t==='cache='?t+a[0]:t)].join(' '),0]);
 const cam=samples['dataset.csv'],gps=samples['gps.csv'];
 return [[cam+'---\n'+gps,['C0@0 C1@100 C2@200 C3@300 C4@400 G0@3 G1@98 G3@301 G4@399',...tails11.slice(1,1+n)].join(' '),0],
 [cam+'---\n'+gps+'G4,402\nK,12x\nK,40\n\n','G 5 DUP\nG 6 TIME\nG 7 ORDER\nG 8 ID',2],
 ['id,ms\n_X,0\nA,1000001\nZ,0\nZ,3\n---\nid,ms\nG,1\nH,2,3\n','C 1 ID\nC 2 TIME\nC 4 DUP\nG 2 TIME',2]]
}
function main11(k){
 let g=stage11(k);
 return [...parts11(k).map(i=>'#include "'+file11(i)+'"'),'using namespace std;',g.p?'':'#include "parse.cpp"','int main(){',g.p?'':String.raw`string row,camText,gpsText;bool second=false;
 while(getline(cin,row)){
   if(row=="---"){second=true;continue;}
   (second?gpsText:camText)+=row+"\n";
 }`,...harness11.slice(g.p*10,g.p*10+g.s+1),'return 0;\n}'].join('\n')
}
const parse11=()=>school11.files.parse??glue11;
function sources11(k){
 const parts=Object.fromEntries(parts11(k).map(i=>[file11(i),code11(i)]));
 if(!stage11(k).p)parts['parse.cpp']=parse11();
 parts['exercise.cpp']=main11(k);
 return parts
}
const thread11=String.raw`#include <mutex>
#include <thread>
#include <condition_variable>
#include <iostream>
std::mutex m;
std::condition_variable cv;
bool stop=false;
int pending=0;
int main(){
 std::thread consumer([](){
  std::unique_lock<std::mutex> lk(m);
  while(true){
   cv.wait(lk,[]{return pending>0;}); // BUG: stop?
   if(!pending && stop)break;
   --pending;
  }
 });
 {std::lock_guard<std::mutex> lock(m);stop=true;}
 // BUG: notify?
 consumer.join();
 std::cout<<"drained\n";
}
`;
// POSIX ustar export with UTF-8 content, no network dependency.
function tar11(name,files){
 const chunks=[],enc=new TextEncoder();
 for(const [path,content] of Object.entries(files)){
  const bytes=enc.encode(content),h=new Uint8Array(512),put=(i,x)=>h.set(enc.encode(x),i);
  put(0,name+'/'+path);put(100,'0000644');put(108,'0000000');put(116,'0000000');
  put(124,bytes.length.toString(8).padStart(11,'0'));put(136,'00000000000');put(148,'        0');
  put(257,'ustar\0'+'00');put(148,h.reduce((a,b)=>a+b,0).toString(8).padStart(6,'0')+'\0 ');
  chunks.push(h,bytes,new Uint8Array((512-bytes.length%512)%512))
 }
 download(name+'.tar',new Blob([...chunks,new Uint8Array(1024)]))
}
function bundle11(k){
 const g=stage11(k),name=tracks9[g.p][0]+'-'+k,src=sources11(k),all={};
 for(const [path,data] of Object.entries(src))all['src/'+(path==='exercise.cpp'?'main.cpp':path)]=data;
 let cmake='cmake_minimum_required(VERSION 3.16)\nproject(DriveLab LANGUAGES CXX)\nset(CMAKE_CXX_STANDARD 17)\nif(MINGW)\n  add_link_options(-static)\nendif()\nenable_testing()\nadd_executable(pipeline src/main.cpp)\n';
 let tests=fixture11(k).map((v,i)=>['pipeline',...v]);
 for(const id of parts11(k)){
  all['tests/'+id+'.cpp']='#include "'+file11(id)+'"\n'+problems10[id].driver;
  cmake+='add_executable('+id+' tests/'+id+'.cpp)\ntarget_include_directories('+id+' PRIVATE src)\n';
  tests.push(...problems10[id].cases.map(x=>[id,...x,0]))
 }
 tests.forEach(([id,input,want,exit],i)=>{
  all['data/'+i+'.in']=input;all['data/'+i+'.out']=want;
  cmake+='add_test(NAME '+id+'_'+i+' COMMAND "${CMAKE_COMMAND}" -DAPP=$<TARGET_FILE:'+id+'> -DCASE='+i+' -DEXIT='+exit+' -P "${CMAKE_SOURCE_DIR}/test.cmake")\n'
 });
 all['CMakeLists.txt']=cmake;
 all['test.cmake']=String.raw`execute_process(COMMAND "@{APP}" INPUT_FILE "@{CMAKE_CURRENT_LIST_DIR}/data/@{CASE}.in" OUTPUT_VARIABLE actual RESULT_VARIABLE status TIMEOUT 5)
file(READ "@{CMAKE_CURRENT_LIST_DIR}/data/@{CASE}.out" expected)
foreach(v actual expected)
 string(REGEX REPLACE "[ \t\r\n]+" " " @{v} "@{@{v}}")
 string(STRIP "@{@{v}}" @{v})
endforeach()
if(NOT "@{actual}" STREQUAL "@{expected}" OR NOT "@{status}" STREQUAL "@{EXIT}")
 message(FATAL_ERROR "Got [@{actual}] exit @{status}, expected [@{expected}] exit @{EXIT}")
endif()`.replaceAll('@','$');
 all['run.sh']='#!/bin/sh\nset -eu\ncmake -S . -B build -DCMAKE_BUILD_TYPE=Debug\ncmake --build build -j 2\n(cd build && ctest --output-on-failure)\n';
 all['README.md']='# '+name+'\n\n从本目录运行 sh run.sh。需要 CMake 3.16+ 与 C++17。单独运行 ./build/pipeline < data/0.in\n\n'+g.goal+'\n\n当前压缩包是可移植的算法模块及测试，平台集成需要另行实现。工程验收要求：'+g.gate+'\n\n'+(school11.proof[k]?.notes||'');
 if(!g.p){all['data/camera.csv']=samples['dataset.csv'];all['data/gps.csv']=samples['gps.csv'];all['tickets/stop.cpp']=thread11}
 for(const id of parts11(k))if(school11.files[id])all['integration/'+id+'.txt']=school11.files[id];
 for(const id of parts11(k))if(school11.files['own-'+id])all['independent/'+id+'.cpp']=school11.files['own-'+id];
 all['NOTICE.txt']='DriveLab · PolyForm Noncommercial License 1.0.0\nhttps://polyformproject.org/licenses/noncommercial/1.0.0\nhttps://github.com/cqgli/DriveLab\n';
 exportChecks12(k,all);
 tar11(name,all)
}

const evidence11=['混合 CSV 的行号和原因、进程退出码、旧文件对比','错配、缺失、偏移前后同一帧的 ID','构建命令、失败断言、修复后的 CTest 输出与 Git 版本','两路连接的收发记录和重连边界','线程退出日志、队列峰值、吞吐与 P95','MCAP 话题、起止时间和切片序号','暂停与跳转的实测时间线','bag 路径、QoS 和丢帧序号','异常时间与原始帧对照','从空目录构建的命令和 V1 联调结果','芯片、总线参数、100 条采样记录摘要','采样总量、消费、遗留、丢弃与时钟','TX 忙、回绕、完成回调和未覆盖证明','整帧与分段结果、CRC 错误恢复记录','主机与 4B 的架构、版本与解码对照','内核版本、模块、阻塞和卸载日志','设备地址、短传输与移除结果','虚拟 CAN 帧和过滤结果','断网时长、峰值与去重结果','脚本版本、运行时长、异常和未验证项'];
function studio11(k){
 const g=stage11(k),ids=parts11(k),todo=ids.filter(i=>!bank10.passed[i]);
 const proof=school11.proof[k]??={};
 const entries=[...ids,...(!g.p?['parse']:[]),'main','own','extra'];
 let standalone=false;
 const current=todo[0]||(!g.p&&!school11.files.parse?'parse':k);
 const filename=i=>i==='own'?'independent.cpp':i==='main'?'main.cpp':i==='parse'?'parse.cpp':i==='extra'?'integration/'+k+'.txt':file11(i);
 const brief=()=>!g.p?`<details class="notice11" ${!g.s?'open':''}><summary>解析器接口 · 完成 parse.cpp 里的 reason</summary><p>第一行表头不计行号。按顺序判断并返回字符串。ID 为空或含非字母数字字符返回 ID，已成功接收过的 ID 返回 DUP，非十进制或大于 1000000 返回 TIME，比上一条有效时间小返回 ORDER。合法时返回空串。只接受 ASCII，时间可相等。</p><p>调用你写的 parse_number，seen 只含有效 ID。两份 CSV 在标准输入中用单行 --- 分隔。错误退出码为 2，出错只输出拒绝清单。</p><details><summary>展开分类提示</summary><p>先判 ID，再查 seen.count(id)。用 unsigned t 接收时间，和 last 比较时先将 t 转为 int。last 初值为 -1。</p></details></details>`:'';
 page11('home',g.title,'项目工作台 · '+tracks9[g.p][0]+' / '+two9(g.s+1),g.goal);
 $('catalog').innerHTML=`<div class="line strip11"><a href="${g.hash}">阶段目录</a><a href="#judge-${k}">本阶段编程题</a><button class="soft" id="bundle11">下载工程 .tar</button></div>
 <div class="split11"><aside class="card block11"><h2>项目文件</h2><p>${ids.length-todo.length} / ${ids.length} 个函数已通过</p><button class="soft" id="ownBtn11">从零独立开发</button><div class="files11">${entries.map(i=>`<button data-file="${i}">${filename(i)}<small>${bank10.passed[i]?'✓':i==='main'?'只读':''}</small></button>`).join('')}</div><p>打开 independent.cpp 可从零独立写完整程序。训练和项目共用源码。修改后需重测，导出包含当前阶段及之前的模块。</p></aside>
 <section class="card block11">${brief()}<div class="tools10"><span id="fileName11"></span><span id="saved11"></span></div><textarea id="editor11" aria-label="项目文件" wrap="off" spellcheck="false"></textarea>
 <div class="actions"><button class="primary" id="test11">运行模块联测</button><a id="unit11" class="soft"></a></div><div id="log11" role="status"></div>
 <details><summary>测试样本与预期</summary>${fixture11(k).map(([input,text,exit],i)=>`<h3>样本 ${i+1} · 退出码 ${exit}</h3><pre>${esc(input)}\n预期输出\n${esc(text)}</pre>`).join('')}</details>
 <details><summary>下载后如何复现</summary><p>解包进入项目目录，运行 sh run.sh。需要 CMake 和 C++17 编译器。测试入口为 src/main.cpp，单题和联测都注册到 CTest。integration 下的个人平台代码单独保存，不参与便携测试。</p></details></section></div>
 ${nativeHTML12(k)}<section class="card block11 bottom11"><div class="line"><h2>工程自验 · ${g.file}</h2><span id="state11" class="tag"></span></div><p>${g.gate}</p><p>浏览器仅联测可移植 C++ 模块。以下为本人记录，网站无法核验外部设备或日志真实性。</p>
 <label>验证环境 <select id="env11">${['请选择','电脑模拟','虚拟 CAN','本机 Linux','树莓派 4B','STM32 开发板','双端真机联调'].map(x=>'<option>'+x+'</option>').join('')}</select></label>
 <label>复现命令或操作<input id="cmd11" placeholder="包括代码路径或提交版本"></label>
 <label>记录 ${evidence11[keys11.indexOf(k)]}<textarea id="proof11" placeholder="写出预期、实测结果、未完成项，或导入文本日志。"></textarea></label>
 <div class="actions"><label class="soft">导入文本日志<input type="file" hidden id="import11" accept=".txt,.log,.csv,.md"></label><button class="primary" id="confirm11">提交自验记录</button><button class="jump" id="del11">撤销自验</button></div><div id="proofMsg11" role="status"></div></section>`;
 const area=$('editor11'),run=$('test11'),result=$('log11');
 function update(){
  $('state11').textContent=status11(k);
  $('del11').hidden=!proof.submitted;
  if(standalone){result.textContent=school11.own['app-'+k]?'独立程序已通过样本验收':'不引用项目文件，自己设计接口。输入输出见下方测试样本。此成绩单独保存。';return}
  const missing=ids.filter(id=>!bank10.passed[id]);
  result.innerHTML=missing.length?'请先通过单题　'+missing.map(i=>`<a href="#judge-${i}">${filename(i)}</a>`).join(' / '):valid11(k)?'本版本已通过联测 · '+esc(String(school11.gates[k])):'准备好后运行整组样本。请确保上游阶段与本阶段都已经写入代码。'
 }
 const refreshEditor=bindEditor15(area,()=>{if(!busy10)run.click()});
 function change(i){
  if(busy10)unload10();standalone=i==='own';run.textContent=standalone?'独立程序验收':'运行模块联测';update();
  const unit=$('unit11');
  $('fileName11').textContent=filename(i);area.readOnly=i==='main';
  document.querySelectorAll('[data-file]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.file===i));
  area.value=i==='main'?main11(k):i==='parse'?parse11():i==='own'?school11.files['own-'+k]||'':i==='extra'?school11.files[k]||'':code11(i);
  refreshEditor(i==='extra'?'text':'cpp');
  area.placeholder=i==='own'?'从空白开始写一个完整的 C++17 程序，包含 main，通过标准输入输出处理下方全部样本，可直接运行独立验收。':i==='extra'?'在这里保存本阶段的 Linux / 硬件实现、配置或脚本。随工程导出。':'';
  unit.hidden=!ids.includes(i);unit.href='#judge-'+i;unit.textContent='单题评测';
  area.oninput=()=>{
   if(i==='main')return;
   if(busy10){unload10();run.textContent=standalone?'独立程序验收':'运行模块联测'}
   let ok=true;
   if(i==='own'){school11.files['own-'+k]=area.value;delete school11.own['app-'+k]}
   else if(i==='extra'){school11.files[k]=area.value;proof.submitted=false}
   else if(i==='parse'){school11.files.parse=area.value;invalidate11('d01')}
   else{bank10.drafts[i]=area.value;delete bank10.passed[i];invalidate11(i);ok=save10();document.querySelector('[data-file="'+i+'"] small').textContent=''}
   $('saved11').textContent=save11()&&ok?'已保存':'保存失败';update()
  }
 }
 document.querySelectorAll('[data-file]').forEach(b=>b.onclick=()=>change(b.dataset.file));
 $('ownBtn11').onclick=()=>{change('own');area.focus()};change(current);update();$('bundle11').onclick=()=>bundle11(k);
 run.onclick=()=>{
  if(busy10){unload10();run.textContent=standalone?'独立程序验收':'运行模块联测';update();return}
  if(standalone&&!area.value.trim()){result.textContent='请先写出完整程序';return}
  if(!standalone&&ids.some(i=>!bank10.passed[i])){update();result.scrollIntoView({block:'center'});return}
  run.textContent='停止';const cases=fixture11(k);
  run10(standalone?area.value:sources11(k),cases.map(t=>t[0]),x=>result.textContent=x,v=>{
   run.textContent=standalone?'独立程序验收':'运行模块联测';
   if(v.type==='error'){result.textContent=v.message;return}
   const errors=v.outputs.map((o,i)=>o.exit===cases[i][2]&&norm10(o.text)===norm10(cases[i][1])?'':`样本 ${i+1}　退出码 ${o.exit} / 预期 ${cases[i][2]}\n实际\n${o.text}\n预期\n${cases[i][1]}`).filter(Boolean);
   if(standalone){school11.own['app-'+k]=!errors.length;save11();update();if(errors.length)result.textContent=errors.join('\n');return}
   if(errors.length){delete school11.gates[k];proof.submitted=false;save11();update();result.textContent=errors.join('\n');return}
   school11.gates[k]=day11();save11();update();result.innerHTML=`<b class="pass10">${cases.length} 组联测通过</b>　<a href="${g.hash}">回到阶段</a>　<a href="#today">继续今日任务</a><pre>${esc(v.outputs[0].text)}</pre>`
  })
 };
 $('env11').value=proof.env||'请选择';$('cmd11').value=proof.cmd||'';$('proof11').value=proof.notes||'';
 function record(){Object.assign(proof,{env:$('env11').value,cmd:$('cmd11').value.trim(),notes:$('proof11').value.trim(),submitted:false});save11();update();$('proofMsg11').textContent='自验草稿已更新'}
 for(const id of ['env11','cmd11','proof11'])$(id).oninput=record;
 $('import11').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>64000){$('proofMsg11').textContent='请截取 64 KB 以内的关键日志';return}$('proof11').value+='\n'+await f.text();record()};
 $('confirm11').onclick=()=>{
  const need=g.list.filter(id=>!finished9(id)),msg=$('proofMsg11');
  if(!valid11(k)){msg.textContent='请先完成当前版本的模块联测。';return}
  if(need.length){msg.innerHTML='还有训练待完成　'+need.map(i=>`<a href="${location9(i)}">${label9(i)}</a>`).join(' / ');return}
  if(!$('env11').selectedIndex||!proof.cmd||!proof.notes){msg.textContent='请填写环境、复现操作和实测结果。';return}
  proof.submitted=day11();save11();update();msg.textContent='已记录 · '+proof.env+' · 仅为自验'
 };
 $('del11').onclick=record;bindNative12(k)
}

