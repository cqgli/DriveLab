const $=id=>document.getElementById(id);
const icons={download:'M12 3v12m-5-5 5 5 5-5M4 15v3q0 3 3 3h10q3 0 3-3v-3',layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',code:'m7 6-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',test:'M8 4H5q-2 0-2 2v14q0 2 2 2h14q2 0 2-2V6q0-2-2-2h-3M8 2h8v5H8zM8 14l3 3 5-6',edit:'M13 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-7M9 15l1-4 10-10 3 3-10 10z',x:'M6 6l12 12M18 6 6 18',check:'m4 12 5 5L20 6'};
const icon=n=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[n]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
const tasks=[['找出错配','观察两路时间戳','哪一帧开始错配？'],['写匹配函数','最近时间与阈值','为一帧相机数据找定位'],['回放日志','文件读取与循环','把两份日志逐帧对齐'],['验证结果','故障注入与回归测试','丢帧和偏移都能处理吗？']];
/*@COURSES*/
const key='driveLabReplay-v1';
let state={step:0,done:[false,false,false,false],notes:['','','','']};
try{let old=JSON.parse(localStorage.getItem(key));if(old&&tasks[old.step]&&old.done.length===4&&old.notes.length===4)state=old}catch{}
let step=state.step, mode='row', threshold=15,offset=0,platform=0;
function save(){state.step=step;try{localStorage.setItem(key,JSON.stringify(state));$('storage').textContent='进度与笔记保存在本机'}catch{$('storage').textContent='浏览器未允许存储，请导出笔记'}}
function sidebar(){
 $('noteCount').textContent=state.notes.filter(v=>v.trim()).length+' 条';
}
function go(i,scroll=true){
 step=i;mode=i===0?'row':'time';threshold=15;offset=0;save();sidebar();
 $('lesson').innerHTML='<div class="heading"><span class="tag">TASK 0'+(step+1)+'</span><h2>'+tasks[step][2]+'</h2></div>'+[first,second,third,fourth][i]()+'<div id="feedback" role="status" class="feedback"></div><div class="actions" id="actions"></div>';
 if($('plot'))plot();
 if($('terminal'))terminal();

 if(project===0)refreshGuide();
 if(scroll){$('lesson').focus({preventScroll:true});if($('lesson').getBoundingClientRect().top<0||innerWidth<811)$('lesson').scrollIntoView({block:'start'})}
}
function feedback(ok,text){
 $('feedback').className='feedback'+(ok?' good':'');
 $('feedback').textContent=text;
 if(ok){state.done[step]=true;save();sidebar();refreshGuide()}
}
function chart(advanced=false){
 return '<div class="figure"><div class="tool"><div class="switch"><button id="row" onclick="changeMode(\'row\')">按序号配对</button><button id="time" onclick="changeMode(\'time\')">按时间配对</button></div><span>单位 · ms</span></div><div id="plot"></div>'+(advanced?'<div class="range"><label>阈值 <input type="range" min="0" max="120" value="15" oninput="threshold=+this.value;plot()"><output id="limit"></output></label><label>GPS 偏移 <input type="range" min="0" max="30" value="0" oninput="offset=+this.value;plot()"><output id="shift"></output></label></div><div id="stats" aria-live="polite"></div>':'')+'</div>'
}
function changeMode(n){mode=n;plot()}
function plot(){
 const cam=[0,100,200,300,400],gps=[3,98,301,399].map(t=>t+offset);
 const w=Math.max(300,$('plot').clientWidth),sm=w<525,h=sm?167:176,base=sm?62:104,span=w-base-(sm?23:43);
 const x=t=>base+t/430*span, y=sm?48:50, z=h-y;
 let valid=0,missing=0,wrong=0;
 let svg='<svg class="plot" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="上方相机时间 0、100、200、300、400，下方定位时间 '+gps.join('、')+'。当前按'+(mode==='row'?'序号':'时间')+'配对。">';
 const txt=(a,b,t,color,anchor='middle',size=sm?13:15)=>'<text x="'+a+'" y="'+b+'" fill="'+color+'" text-anchor="'+anchor+'" font-family="Segoe UI,Microsoft YaHei,sans-serif" font-size="'+size+'" font-weight="600">'+t+'</text>';
 [y,z].forEach((b,i)=>{
 svg+='<path d="M'+(base-14)+' '+b+'H'+(w-5)+'" stroke="'+(i?'#b2e7e1':'#b9d1ff')+'" stroke-width="2"/>'+txt(1,b+5,i?'GPS':'相机',i?'#07877b':'#245ee7','start');
 });
 cam.forEach((c,i)=>{
 let j=mode==='row'?i:gps.reduce((best,g,k)=>Math.abs(c-g)<Math.abs(c-gps[best])?k:best,0);
 let diff=Math.abs(c-gps[j]);
 if(j>=gps.length||(mode==='time'&&diff>threshold)){missing++;
 svg+='<path stroke="#a3b2c8" stroke-dasharray="4 4" d="M'+x(c)+' '+y+'v23"/>'+txt(x(c),y+40,'缺失','#708199','middle',12);return}
 const wrongFrame=j!==[0,1,-1,2,3][i];
 if(wrongFrame)wrong++;else valid++;
 const bad=diff>threshold||wrongFrame;
 svg+='<path d="M'+x(c)+' '+y+' L'+x(gps[j])+' '+z+'" stroke="'+(bad?'#f19a4c':'#729dfb')+'" stroke-width="2" stroke-dasharray="5 4"/>';
 });
 [cam,gps].forEach((arr,j)=>arr.forEach(t=>{
 let a=x(t),b=j?z:y,color=j?'#0ca892':'#316efb';
 svg+='<circle cx="'+a+'" cy="'+b+'" r="10" fill="'+color+'" opacity=".13"/><circle cx="'+a+'" cy="'+b+'" r="6" stroke="white" stroke-width="2" fill="'+color+'"/>'+txt(a,b+(j?29:-19),t,'#24385c')
 }));
 $('plot').innerHTML=svg+'</svg>';
 ['row','time'].forEach(k=>$(k).setAttribute('aria-pressed',mode===k));
 if($('stats')){
 $('limit').textContent=threshold+' ms';$('shift').textContent='+'+offset+' ms';
 $('stats').textContent='正确配对 '+valid+'　错配 '+wrong+'　缺失 '+missing+(mode==='row'?'　按序号时不使用阈值。':'');
 }
}
window.addEventListener('resize',()=>{if($('plot'))plot()});
function first(){
 return '<p>相机每 100 ms 拍一帧，GPS 中途少了一条记录。按序号一一配对时，哪一帧首次配到了错误的定位？</p>'+chart()+'<h3>选出这帧的相机时间</h3><div class="answers">'+[0,100,200,300,400].map(t=>'<button onclick="answer('+t+',this)">'+t+'<span> ms</span></button>').join('')+'</div>'
}
function answer(t,el){
 document.querySelectorAll('.answers button').forEach(e=>e.classList.toggle('chosen',e===el));
 if(t===200){changeMode('time');feedback(true,'答对了。200 ms 被配给了 301 ms，差了 101 ms。图中已切换为按时间配对，超过 15 ms 就留空，后面两帧恢复正常。')}
 else feedback(false,t<200?'前两帧只差 3 ms 和 2 ms。继续找第一条明显倾斜的连线。':'再往前找。对照上方第三个点和下方第三个点，算一算相差多少毫秒。')
}
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const code=(c,title='C++')=>'<div class="code"><div class="line">'+title+'<button onclick="copyCode(this)">复制</button></div><pre>'+esc(c)+'</pre></div>';
async function copyCode(b){
 const pre=b.parentElement.nextElementSibling;
 try{await navigator.clipboard.writeText(pre.textContent);b.textContent='已复制'}catch{const range=document.createRange();range.selectNodeContents(pre);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);b.textContent='已选中，请复制'}
 setTimeout(()=>b.textContent='复制',2000)
}
function terminal(){
 const win=platform===0;
 let commands=step===3&&!win?'bash check.sh':(win?'g++ -std=c++17 -static ':'g++ -std=c++17 ')+(step===2?'main.cpp -o replay':'tests.cpp -o tests')+(win?'.exe\n.\\':'\n./')+(step===2?'replay':'tests')+(win?'.exe':'')+['',' match',' camera.txt gps.txt',''][step];
 $('terminal').innerHTML='<div class="switch"><button aria-pressed="'+win+'" onclick="platform=0;terminal()">Windows · PowerShell</button><button aria-pressed="'+!win+'" onclick="platform=1;terminal()">Linux · Bash</button></div>'+code(commands,win?'MinGW g++':'Bash');
}
function checkBox(title){
 return '<h3>本地运行</h3><p>在解压后的 DriveLab 目录打开终端，逐行执行。编译成功后再运行。</p><div id="terminal"></div><h3>'+title+'</h3><p>使用上方代码台可自动评测。若在本机运行，可在此粘贴输出。</p><textarea aria-label="运行结果" id="output" placeholder="粘贴本次运行输出"></textarea><button class="primary" onclick="verify()">核对结果</button>'
}
function second(){
 return '<p>在线代码台已备好函数。使用入门包时，在 <code>replay.hpp</code> 里只改 <code>match</code>。其他函数留到下一步。</p><div class="actions" style="justify-content:start"><button class="soft" onclick="$(\'zip\').click()" data-icon="download">'+icon('download')+'下载入门包</button></div>'+code('int match(int camera, const Times& gps, int limit)')+'<p><code>Times</code> 是一组整数时间戳。对每个定位时间，计算它和相机时间的绝对差。返回差值最小的<b>定位时间</b>，同差选更早的。空序列或最小差值超过阈值时，返回 <code>-1</code>。</p><h3>先手算一个边界</h3><p>相机时间为 100，定位是 85、115，阈值为 15。两条都恰好在边界上，应返回 85。若只有 116，应返回 -1。</p><details><summary>卡住了？只看遍历与比较</summary>'+code('for (int t : gps) {\n    int d = t > camera ? t - camera : camera - t;\n    // d 比之前的最短距离小时，更新答案和最短距离\n}')+'<p>用两个变量分别记住最佳时间和最短距离。输入是升序，所以遇到相同距离时保留旧答案。第一次比较可把最短距离设为 limit + 1。</p></details>'+checkBox('检查 6 个匹配用例')
}
function third(){
 return '<p>用已有的 <code>match</code> 处理一整段日志。在同一个头文件补齐剩下的两个函数。</p><ol><li><b>read_times</b> 从输入流逐个读整数，依次放进数组。空文件应返回空数组。</li><li><b>replay</b> 遍历相机时间，每帧调用一次 match，按顺序保存返回值。缺失也要保留 -1，同一条定位可以复用。</li></ol><details><summary>只补这一点文件读取和 vector 操作</summary>'+code('int value;\nwhile (input >> value) {\n    times.push_back(value);\n}')+'<p>读取失败循环就停止。回放时也用 push_back 保存每一帧的结果，避免跳过缺失项后整体错位。</p></details>'+chart()+checkBox('检查五行定位时间')
}
function fourth(){
 return '<p>把 GPS 偏移调到 +20 ms，再试着放宽阈值。原始对应关系没有变，时间差却变了。试试阈值 120 ms，观察误配。</p>'+chart(true)+'<p>正确配对按原始帧的对应关系统计。橙色虚线表示错配或超限。放宽阈值可能让 200 ms 的空缺被其他帧填上。</p><h3>复现一次故障</h3><p>在 <code>tests.cpp</code> 里找到 <code>offset</code>。先预测 +20 ms、阈值 15 ms 时的结果，再跑全部测试。将一处期望值临时改错，确认对应测试会失败后还原。</p><details><summary>需要重复构建时再用 CMake</summary><p>已装好 CMake 和 Ninja 时，可以用项目自带的构建文件运行同一组测试。</p>'+code('cmake -S . -B build -G Ninja\ncmake --build build\nctest --test-dir build -V','CMake')+'</details>'+checkBox('核对 12 项回归测试')+'<details><summary>做完后，如何介绍项目？</summary><p>用一组模拟日志对比按序号和按时间匹配，展示缺失、同差、固定偏移三个反例。记录失败原因、修改与回归结果，说明离线配对允许使用未来数据。不要把离线结果当成实车验证。</p></details>'
}
function verify(){
 let input=$('output').value.trim();
 if(!input)return feedback(false,'先粘贴本次程序输出。');
 if(step===2){
 const rows=input.split(/\s+/),expected=['3','98','-1','301','399'];
 const i=expected.findIndex((t,k)=>rows[k]!==t);
 if(i>=0||rows.length!==5)return feedback(false,i<0?'只粘贴程序输出的五行时间戳。':'第 '+(i+1)+' 行不符合预期。请检查 '+(i*100)+' ms 的配对，缺失帧也要输出 -1。');
 return feedback(true,'五行输出一致。第三行保留了缺失标记，第四行已重新对齐。')
 }
 const n=step===1?6:12;
 let result=[...input.matchAll(/(?:^|\s)RESULT\s+(\d+)\/(\d+)\s*$/gm)].pop();
 if(!result||+result[2]!==n)return feedback(false,'请粘贴本次测试的 RESULT 汇总行，需要 '+n+' 项测试。');
 if(+result[1]!==n)return feedback(false,'还有未通过的测试。先找第一条 FAIL，在 tests.cpp 里查看同名的输入和预期。');
 feedback(true,n===6?'6 项匹配测试均显示通过。下一步读入两份日志。':'12 项测试均显示通过。试着在实验笔记中解释为什么不能只看匹配数量。')
}
function journal(){showNotes()}
$('notes').onclick=$('noteLink').onclick=journal;
$('close').onclick=$('done').onclick=()=>$('journal').close();
$('export').onclick=exportNotes;
/*@ROAD*/
