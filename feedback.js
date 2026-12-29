// Keep positions stable while ignoring comments and literals during pattern checks.
function mask13(source) {
  return source.replace(/^[ \t]*#\s*include[^\n]*|\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/gm,
    token => /^'[09]'$/.test(token) ? token : token.replace(/[^\n]/g, ' '));
}
function feedback13(k, source, result, cases, first) {
  const lines = source.split('\n');
  const clean = mask13(source);
  const lineAt = index => clean.slice(0, index).split('\n').length;
  const note = (title, why, fix, line, evidence = '', patch = null) => ({
    title, why, fix, evidence, patch,
    line: lines[line - 1] !== undefined ? line : 0,
    snippet: lines[line - 1]?.trim().slice(0, 240) || ''
  });
  const message = result.message || result.diagnostics || '';
  const diagnostic = message.match(/(exercise|tests)\.cpp:(\d+):(\d+): (?:fatal )?error: (.+)/);
  if (result.phase === 'compile' || diagnostic) {
    const text = diagnostic?.[4] || message.split('\n')[0];
    if (diagnostic?.[1] === 'tests') {
      return note('测试入口无法调用你的函数', text, '对照题目模板检查函数名、参数类型和顺序，确认函数已闭合。系统会追加 main，无需再定义它。');
    }
    let why = '先修复第一条报错，后面的错误可能由它引起。';
    if (/expected ';'/.test(text)) why = '编译器在这里还在等语句结束。检查这一行末尾和上一条语句，结构体定义结束后也需要分号。';
    else if (/undeclared|unknown type|no member named/.test(text)) why = '编译器在当前作用域找不到这个名字。检查大小写、声明位置、头文件和 std:: 前缀。';
    else if (/expected .*[\)\]}]/.test(text)) why = '从这里向前配对括号，特别留意最后一个 if、循环或函数的结束位置。';
    else if (/no matching|cannot initialize|cannot bind|no viable|invalid operands/.test(text)) why = '写下表达式两侧的实际类型，再核对接口。非常量左值引用需要可修改的变量。';
    else if (/return/.test(text)) why = '核对函数声明的返回类型，逐一检查成功与失败分支返回的值。';
    else if (/redefinition/.test(text)) why = '同一作用域出现了重复定义。只保留一份实现，系统已提供 main。';
    return note('编译器首个错误', text, why, Number(diagnostic?.[2]), diagnostic ? '第 '+diagnostic[3]+' 列是编译器发现问题的位置，根因可能在前面。' : '');
  }
  const warning = message.match(/exercise\.cpp:(\d+):\d+: warning: (.+)/);
  if (first < 0 && result.type !== 'error' && !result.message) {
    if (warning) return note('通过后再看一条编译警告', warning[2], '检查这条警告指向的分支或变量，修改后再跑全部测试。', +warning[1]);
    const style = [
      [/\b(?:strcpy|sprintf|gets)\s*\(/, '这里的写入接口没有显式的目标容量。', '优先用 std::string 组织文本，确保写入前已检查容量。'],
      [/\bnew\s+\w+/, '这段代码直接分配了内存。', '检查每一条提前返回路径的释放责任，优先用容器或智能指针表达所有权。'],
      [/\b(?:if|for|while)\s*\([^()\n]*\)\s*(?:return\b|break\b|continue\b)/, '单行分支没有花括号，以后加一行时容易改变执行范围。', '给分支加上花括号，并把每条语句单独放一行。'],
      [/^using\s+namespace\s+std\s*;/m, '全局 using namespace std 会把标准库名字引入包含它的文件。', '项目头文件中使用 std:: 前缀。练习允许旧模板，参考实现展示了迁移后的写法。']
    ];
    for (const [pattern, why, fix] of style) {
      const match = pattern.exec(clean);
      if (match) return note('通过后的代码审查', why, fix, lineAt(match.index));
    }
    return note('通过后的自测', '当前测试全部通过。', '再构造一组边界输入，解释每个提前返回的条件，确认没有依赖样例常量。');
  }

  const runtime = first < 0 || result.outputs?.[first]?.exit;
  const [input, want] = cases[first] || [];
  const actual = result.outputs?.[first]?.text || '';
  const tokens = s => String(s).match(/\S+/g) || [];
  let evidence = '';
  if (result.phase==='run' && cases[result.caseIndex]) {
    evidence = '运行中断于测试 '+(result.caseIndex+1)+' · 输入 '+(cases[result.caseIndex][0]||'（空）').slice(0,110);
  }
  if (first >= 0) {
    const expected = tokens(want), got = tokens(actual);
    let pos = 0;
    while (pos < expected.length && expected[pos] === got[pos]) pos++;
    const short = x => x === undefined ? '（没有这一项）' : x.slice(0, 60);
    evidence = '测试 '+(first+1)+' · 输入 '+(input || '（空）').slice(0, 110);
    if (!runtime) evidence += '。第 '+(pos+1)+' 项应为 '+short(expected[pos])+'，实际为 '+short(got[pos])+'。';
    else evidence += '，程序退出码 '+result.outputs[first].exit+'。';
  }
  const suspect = (match, why, fix, pair, title = '优先排查') => {
    const index = match.index + (pair ? match[0].indexOf(pair[0]) : 0);
    const patch = pair && index >= match.index ? {index, from:pair[0], to:pair[1]} : null;
    return note(title, why, fix, lineAt(index), evidence, patch);
  };
  let m;
  if ((m = /\b(?:for|while)\s*\([^;\n)]*(?:;[^;\n]*)?<=\s*\w+\.size\(\)/.exec(clean))) {
    return suspect(m, '长度为 N 的容器最后一个合法下标是 N−1。等于 size() 时若仍用下标访问，就会越界。', '拿空容器和单元素容器追踪最后一轮，确认循环体是否需要执行。', ['<=','<']);
  }
  if ((m = /\bif\s*\(\s*\w+\s*=(?!=)/.exec(clean))) {
    return suspect(m, '单个等号会写入变量，然后用赋值结果判断真假。', '若意图是比较两个值是否相等，应使用 ==。', ['=','==']);
  }
  if (runtime) {
    const timeout = /超时|64 KB/.test(message);
    const risk = timeout ? /\b(?:while|for)\s*\(/ : /\.(?:front|back|pop_front|pop_back|at)\s*\(|\w+\[[^\]\n]+\]/;
    m = risk.exec(clean);
    return note(timeout ? '运行被中断' : '程序未正常结束', timeout ? '检查每次循环能否推进，特别是 continue 前是否更新了下标。' : '先检查空容器、下标和整数除数。运行环境没有提供精确的崩溃行号。',
      '缩小输入，用 std::cerr 输出进入和离开可疑分支时的状态。'+(m?'下面定位的是排查起点。':''), m && lineAt(m.index), evidence);
  }
  const q = problems10[k];
  if (!q.original && !k.startsWith('bug') && (clean.trim() === mask13(q.code).trim() || clean.trim() === mask13(starter13(k)).trim()) && (m=/return\b/.exec(clean))) {
    return suspect(m, '当前仍是模板里的占位返回值，输入变化时结果不会变。', tips11[k][0]+' 先写出这组输入应该进入的分支。');
  }
  if ((m = /(?:'0'|\b0)\s*<=?\s*\w+\s*<=?\s*(?:'9'|9\b)/.exec(clean))) {
    return suspect(m, 'C++ 会先算左侧比较，得到 0 或 1，再拿这个结果和右端比较，原字符已经丢失。', '拆成两次独立比较，用 && 连接。用字符 /、0 和 : 验证。');
  }
  if (['digit','number','strict','commit','tmpl','fixd01'].includes(k)) {
    if ((m = /\b\w+\s*(?:>=?|<=?)\s*(?:0|9)\b(?!\.)/.exec(clean)) && k==='digit') {
      return suspect(m, '输入是字符。ASCII 中字符 0 的编码是 48，和整数 0 不相等。', "界限用字符常量 '0'、'9'。先预测字符 0 代入两次比较的结果。");
    }
    for (const [pattern, pair, why] of [
      [/>=?\s*'0'\s*\|\|\s*\w+\s*<=?\s*'9'/, ['||','&&'], '用或连接两个区间内条件时，字母 a 也满足左侧。合法字符必须同时满足两个边界。'],
      [/<\s*'0'\s*&&\s*\w+\s*>\s*'9'/, ['&&','||'], '字符不可能同时小于 0 又大于 9。任一方向越界就应拒绝。']
    ]) if ((m=pattern.exec(clean))) return suspect(m, why, '把两侧条件分别写成真假值，再检查连接方式。', pair);
    if (k==='digit' && (input==='0'||input==='9')) {
      const low = input==='0';
      m=(low?/\w+\s*>\s*'0'/ : /\w+\s*<\s*'9'/).exec(clean);
      if(m) return suspect(m,'严格比较会排除字符 '+input+' 本身。','画出闭区间，并测试两个端点及其相邻字符。',low?['>','>=']:['<','<=']);
    }
    if (['commit','tmpl'].includes(k) && want.startsWith('0 ') && tokens(actual)[1]!==tokens(want)[1] &&
        (m=/\bout\s*(?:[+*]?=(?!=)|\+\+)/.exec(clean))) {
      return suspect(m,'失败时 out 应保持 '+tokens(want)[1]+'。检查这里是否在所有校验结束前就写回了部分结果。','先用局部变量累积，成功后只写回一次。用末尾有 x 的输入复测。');
    }
    if (['number','strict','commit','tmpl'].includes(k) && (m=/\*\s*10\s*\+\s*([a-zA-Z_]\w*)\s*;/.exec(clean)) &&
        new RegExp('\\bchar\\s+'+m[1]+'\\b').test(clean)) {
      return suspect(m,'这里把字符直接加到了累积值上。若它仍是原始字符，字符 1 会贡献 49。',"确认字符合法后减去 '0'。用 12 手推每次循环的结果，应依次为 1 和 12。");
    }
  }
  if (['strict','commit','tmpl'].includes(k)) {
    const empty = k==='strict' ? !input : k==='commit' ? input.endsWith('\n') : !/\s/.test(input);
    if (empty && !/\.empty\s*\(|\.size\s*\(|\.length\s*\(/.test(clean) && (m=/\b(?:for|while)\s*\(/.exec(clean))) {
      return suspect(m,'空文本不会进入循环，循环体里的校验也不会执行。','手推零次迭代后的返回路径，在循环前处理空输入。');
    }
  }
  if (['bound','generic','tmpl'].includes(k)) {
    const parts = tokens(input), bits = k==='bound' ? 16 : Number(parts.shift());
    const digits = parts.join(''), max = 2 ** bits - 1;
    if (/^\d+$/.test(digits)) {
      const value = Number(digits);
      const why = bits+' 位上限为 '+max+'，'+digits+(value===max?' 恰好到达上限，仍然合法。':value>max?' 已超出上限。':' 在范围内。');
      if (bits===32 && (m=/\b65535[uU]?\b/.exec(clean))) return suspect(m,why+' 代码里出现了固定的 16 位上限。','用 std::numeric_limits<T>::max() 取得目标类型上限。');
      if (value===max) {
        const comparison=k==='tmpl'?/>=\s*\(?\s*(?:std::)?(?:numeric_limits|kMaxValue|max|limit|65535|4294967295)/:/<\s*\(?\s*(?:std::)?(?:numeric_limits|kMaxValue|max|limit|65535|4294967295)/;
        if ((m=comparison.exec(clean))) return suspect(m, why, '区分“达到上限”和“超出上限”。分别代入上限和上限加一。',k==='tmpl'?['>=','>']:['<','<=']);
      }
      if (value>max && (m=/\w+\s*\*\s*10[uU]?\s*\+/.exec(clean))) return suspect(m,why+' 如果先用目标类型乘加再比较，结果可能已经回绕。','在乘法前用 (上限 − 下一位) / 10 判断当前值。');
      evidence += ' '+why;
    }
  }

  const rules = [
    [['bug0'],/\breturn\s+a\s*;/,'函数直接返回了全部输入，容量没有影响输出。','用容量为 0 和 1 的情况推演该留下哪几条消息。'],
    [['bug1'],/pending\s*\?\s*1\s*:\s*0/,'这个返回值只有两种可能，无法表示“已排空并退出”。','先判断是否仍有积压，再区分等待和退出。'],
    [['bug2'],/<=\s*(?:std::)?abs\s*\(/,'距离相同时，后来的候选会覆盖前面的候选。','按时间升序遍历时，只有距离更小才需要更新。',['<=','<']],
    [['bug5'],/id\s*==\s*0x123/,'此处只识别 0x123，另一个帧标识的字节顺序不同。','先统一检查长度，再按帧标识分别解释字节序。'],
    [['bug6'],/\.substr\s*\(/,'截取行尾字段后，来源不同的消息可能得到相同的键。','先写下完整的去重键，再看应该保存整行还是一个字段。'],
    [['fixd01'],/\bistringstream\s*\(/,'流提取允许前导空格，也可能只消费合法前缀。','用 12x 和带空格的数字检查是否验证了全部字符。'],
    [['fixd02'],/\boffset\s*-\s*t\s*<=/,'负偏差即使绝对值很大也能通过单侧比较。','用同样大小的正负偏差各测一次。'],
    [['fixd03'],/return\s+!failed\s*;/,'零失败也可能是根本没跑测试。','检查计划数、实际执行数和失败数三者的关系。'],
    [['fixd05'],/return\s+stop\s*\?/,'先检查停止标志可能直接跳过尚未消费的任务。','同时令 stop 和 left 非零，先判断队列能否退出。'],
    [['fixd07'],/unsigned\s*\(\s*delta/,'转换为 unsigned 会改变负数的含义，乘法也可能在提升到 long long 前回绕。','在乘法之前把一个操作数提升为有符号的 long long。'],
    [['fixd08'],/return\s*\{\s*ids\.begin\(/,'返回范围从开头起算，保留的是最旧记录。','从末尾反推起点，保留数量最多等于现有长度。'],
    [['fixd09'],/\/\s*(?:static_cast<int>|int)\s*\(\s*a\.size/,'把无效样本计入分母会拉低平均值。','分别维护有效样本的总和与数量，检查没有有效值的分支。'],
    [['fixe04'],/return\s*\{\s*crc\s*>>/,'右移 8 位先取出了高字节。','用 0x1234 检查协议要求先发送 0x34 还是 0x12。'],
    [['fixe05'],/return\s+off\s*<=\s*size\s*;/,'偏移合法只能说明起点在边界内，字段末尾仍可能越界。','当 off 等于 size 时，分别试试长度 0 和 1。'],
    [['fixe06'],/\bcount\s*\(\s*ops/,'写入次数和从空队列变为非空的次数不同。','记录写入前的队列长度，用连续两次写入验证唤醒次数。'],
    [['fixe07'],/return\s+id\s*==\s*wanted\s*;/,'读取失败时，旧的设备 ID 也可能恰好匹配。','测试 ID 相同但读操作失败的情况。'],
    [['fixe09'],/\.erase\s*\(\s*-1/,'最后删除标记无法恢复不同会话的边界。','顺序处理每一项，在会话切换时重置去重集合。'],
    [['fixe10'],/\+=\s*counts\s*\[/,'不同设备的正负差值可能相互抵消。','用两组偏差分别为 1 和 −1 的记录检查，逐组比对并报告最早异常。'],
    [['d05','bug0'],/\.pop_back\s*\(/,'从队尾移除会丢掉刚到的消息。','按顺序画出入队前后的元素，容量超限时应从最早的一端移除。',['pop_back','pop_front']],
    [['d06','moved06'],/<=\s*(?:stop|hi)\b/,'半开区间不包含终点，等于终点的帧会多选。','用时间恰好等于 stop 的单帧测试。',['<=','<']],
    [['d06','stepd06','moved06'],/\bsort\s*\(/,'普通排序不保证相同时间的帧维持原顺序。','检查排序比较器与相同时间的处理。',['sort','stable_sort']],
    [['moved02'],/\blower_bound\s*\(/,'lower_bound 停在第一条大于等于目标时间的帧，直接取前一帧会漏掉所有同时间帧。','用三条相同时间戳验证。要找最后一条不晚于目标的帧，先定位第一条更晚的帧，再检查能否回退。',['lower_bound','upper_bound']],
    [['d04','bug3'],/\btail\s*\.\s*clear\s*\(/,'如果在每次进入函数时清空 tail，会丢失跨块的半条消息。','分两次喂入 a 和 b|，应拼成 ab。只在确认边界后清空。'],
    [['e06'],/>\s*window\b/,'间隔刚好等于窗口也应接受。','将相邻两次事件的间隔设为窗口值，再缩短一个单位。',['>','>=']],
    [['fixe05'],/\boff\s*\+\s*len\b/,'偏移和长度相加可能超出 int 的范围，导致比较失去意义。','先检查偏移，再比较长度和剩余容量。'],
    [['fixd06'],/\bset\s*</,'集合会合并重复时间戳，但同一时刻可能有多条消息。','分别统计每条落在闭区间内的记录。'],
    [['fixe03'],/\bwrite\s*-\s*read\b/,'读写位置相等既可能是空，也可能是满。','在两个指针相等时，分别令 full 为 0 和 1 验算。'],
    [['e03','bug4'],/\bpos\s*\+\s*n\b/,'请求字节数可能大于剩余空间。','只按实际写入量推进写指针，然后按容量取模。'],
    [['fixe08'],/\braw\s*\/\s*100\b/,'整数除法提前截断了不足 100 的部分。','先约分，再用足够宽的整数做乘法，最后除。']
  ];
  for (const [ids, pattern, why, fix, pair] of rules) {
    if (ids.includes(k) && (m=pattern.exec(clean))) return suspect(m, why, fix, pair);
  }
  if (warning && !/unused/.test(warning[2])) return note('检查编译警告', warning[2], '确认这条警告是否改变了当前用例的执行路径。'+tips11[k][0], +warning[1], evidence);
  if ((m=/\bcout\s*<</.exec(clean))) return suspect(m,'标准输出也参与判分。额外的调试输出会改变结果项的位置。','尝试将调试输出改到 std::cerr，保留测试入口负责打印结果。',['cout','cerr']);
  // Only offer a controlled experiment when the comparison is unambiguous.
  const ops = [...clean.matchAll(/(?<![<>=!])(?:<=|>=|==|!=|&&|\|\||[<>](?![<>=]))/g)]
    .filter(op => /\b(?:if|return|while)\b/.test(clean.slice(Math.max(0,op.index-90),op.index).split(/[;{}\n]/).at(-1)) &&
      !/^(?:vector|set|map|optional|numeric_limits|static_cast)\s*$/.test(clean.slice(0,op.index).split(/\W/).at(-1)));
  if (ops.length===1) {
    const flip={'<':'<=','>':'>=','<=':'<','>=':'>','==':'!=','!=':'==','&&':'||','||':'&&'};
    const op=ops[0];
    return suspect(op, '找到一处可单独验证的条件 '+op[0]+'，仅凭输出还不能确定它是根因。',tips11[k][0]+' 先代入失败输入，比较修改前后条件的真假。',[op[0],flip[op[0]]],'条件验证');
  }
  const returns = [...clean.matchAll(/\breturn\s+[^;]+;/g)];
  const anchor = returns.length===1 ? lineAt(returns[0].index) : 0;
  return note('从首个差异反推', anchor?'从唯一的返回语句向前追踪，检查它依赖的变量。':'这组结果还不足以锁定具体语句。',
    tips11[k][0]+' 用 std::cerr 打印第一次出现差异前的中间值，逐步缩小范围。',anchor,evidence);
}

function renderFeedback13(report, source, q, passed) {
  const host = $('why11');
  host.replaceChildren();
  host.classList.toggle('reviewPass13',passed);
  function add(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    host.append(node);
    return node;
  }
  add('strong',report.title+(report.line?' · 第 '+report.line+' 行':''));
  if(report.evidence) add('p',report.evidence);
  if(report.snippet) add('pre',report.snippet);
  add('p',report.why);
  add('p','建议练习　'+report.fix);
  const area = $('code10');
  if(report.line) add('button','定位到第 '+report.line+' 行').onclick = () => {
    if(area.value!==source)return;
    const lines = source.split('\n');
    const start = lines.slice(0,report.line-1).reduce((n,s)=>n+s.length+1,0);
    area.focus();
    area.setSelectionRange(start,start+lines[report.line-1].length);
    area.scrollTop = Math.max(0,(report.line-3)*parseFloat(getComputedStyle(area).lineHeight));
  };
  if(!report.patch) return;
  const {index,from,to} = report.patch;
  if(source.slice(index,index+from.length)!==from)return;
  const check = add('button','试验 '+from+' → '+to+'（保留原稿）');
  const status = add('p','仅在副本中复跑本题测试，不计分。');
  check.onclick = () => {
    if(busy10 || area.value!==source || !check.isConnected)return;
    const trial = source.slice(0,index)+to+source.slice(index+from.length);
    clearTimeout(delay10);
    check.disabled = true;
    $('run10').disabled=true;
    const update = text => {status.textContent = text};
    run10(trial+q.driver,q.cases.map(c=>c[0]),update,v=>{
      if(!check.isConnected || area.value!==source)return;
      $('run10').disabled=false;
      check.disabled=false;
      if(v.type==='error'){update('这项改动未能完成测试，不能据此判断。原稿未改动。');return}
      const failed = v.outputs.flatMap((o,i)=>!o.exit && norm10(o.text)===norm10(q.cases[i][1])?[]:[i+1]);
      const count = q.cases.length-failed.length;
      update('副本通过 '+count+' / '+q.cases.length+' 组。'+(count===q.cases.length?'只改这一处就通过了现有用例。请解释原因并自己修改原稿，重新提交。':'测试 '+failed.join('、')+' 仍未通过，不能将这项改动直接当作答案。'));
    });
  };
}
