// Compile every teaching example in one native harness, including the faulty versions.
const fs=require('node:fs'),vm=require('node:vm');
const path=fs.readFileSync('path.js','utf8');
const src=[path.slice(path.indexOf('function crc9'),path.indexOf('function binary9')), ...['exercises.js','coaching.js','curriculum.js','examples.js','feedback.js','analyzer.js'].map(f=>fs.readFileSync(f,'utf8'))].join('\n');
const tasks=vm.runInNewContext(src+'\n Object.values(problems10).map(q=>({...q,solution:solution11(q.id),starter:starter13(q.id),reference:example13(q.id),mini:fill11[q.id]?example13(q.id,true):null,hole:references13[q.id][1],extra:variants11[q.id],fill:fill11[q.id]}))',{TextEncoder});
const trace=vm.runInNewContext(src+'\n({instrument14,readEvents14,explain14})',{TextEncoder,norm10:s=>s.trim()});
let out='#include <sstream>\n',main='int main(){\nint errors=0;\n',count=0;
const quote=x=>JSON.stringify(String(x));
for(const q of tasks){
 const k=q.id;
 if(q.fill&&!q.solution.includes(q.fill))throw Error(k+' missing fill text');
 const cases=[...q.cases,q.extra];
 count+=q.cases.length;
 if(q.fill && (!q.hole || q.mini.split('__TODO__').length!==2 || q.mini.replace('__TODO__',q.hole)!==q.reference))throw Error(k+' invalid warmup');
 if(q.reference.includes('using namespace std;'))throw Error(k+' global namespace import');
 const plan=trace.instrument14(q.reference);
 if(!plan)throw Error(k+' reference cannot be traced');
 for(const version of ['original','example','traced',...(q.original||k.startsWith('bug')?['bad']:[])]){
 const bad=version==='bad';
 const ns=k+version;
 const code=version==='traced'?plan.code.replace('recorded < 120','false'):version==='example'?q.reference:bad?q.starter:q.solution;
 const headers=code.match(/^#include .+$/gm).join('\n');
 const body=code.replace(/^#include .+$/gm,'');
 const driver=q.driver.split('int main(){')[1].replace(/using std::\w+;/g,'').replace('result=::messages(', 'result=messages(').trim().slice(0,-1);
 out+=headers+'\nnamespace '+ns+'{\n'+body+'\nusing namespace std;\nstring run(string test_input){istringstream cin(test_input);ostringstream cout;\n'+driver+'\nreturn cout.str();}}\n';
 main+='{int fail=0;\n';
 for(const [input,want] of cases){
 main+='if(!same('+ns+'::run('+quote(input)+'),'+quote(want)+')){++fail;'+(bad?'':'std::cerr<<'+quote(k+' failed '+input+' expected '+want)+'<<"\\n";')+'}\n';
 }
 main+='if('+(bad?'!':'')+'fail){++errors;std::cerr<<"check '+ns+'\\n";}}\n';
 }
}
out+='\nbool same(std::string a,std::string b){std::istringstream x(a),y(b);while(true){std::string s,t;bool u=bool(x>>s),v=bool(y>>t);if(u!=v||s!=t)return false;if(!u)return true;}}\n';
out+=main+'std::cout<<"'+tasks.length+' problems, '+count+' base cases, '+tasks.filter(q=>q.original||q.id.startsWith('bug')).length+' faulty versions. Errors: "<<errors<<"\\n";return errors!=0;}';
fs.mkdirSync('build',{recursive:true});
fs.writeFileSync('build/test-course.cpp',out);

// Regressions for the first mismatch, source locations and non-destructive trials.
const assert=require('node:assert/strict');
const review=vm.runInNewContext(src+'\nfeedback13',{TextEncoder});
const wrong=(k,source,input,want,text)=>review(k,source,{outputs:[{text,exit:0}]},[[input,want]],0);
const bound=wrong('bound','#include <limits>\n// v < 65535\nreturn v < (65535u-d)/10;','6553 5','1','0');
assert.equal(bound.line,3);
assert.equal(bound.patch.to,'<=');
assert.match(bound.why,/65535/);
const digit=wrong('digit',"return c >= '0' || c <= '9';",'a','0','1');
assert.equal(digit.patch.to,'&&');
assert.match(wrong('commit','out = 0;','7\n12x','0 7','0 12').why,/写回/);
assert.match(wrong('tmpl','for(char c:s) {}','16','0 7','1 0').why,/空文本/);
assert.match(wrong('moved02','auto it = std::lower_bound(gps.begin(),gps.end(),t);','3 10 10 10 10 0','2','0').why,/同时间/);
assert.match(wrong('fixe05','return off + len <= size;','1 1 2147483647','0','1').why,/int/);
assert.match(wrong('d05','q.pop_back();','3 1 2 3 2','2 3','2').evidence,/第 2 项/);
assert.equal(wrong('digit','// if (x = 1)\nreturn false;','0','1','0').patch,null);
assert.equal(review('digit','bool f(){\nreturn x;\n}',{phase:'compile',message:'exercise.cpp:2:8: error: undeclared identifier'},[],-1).line,2);
assert.equal(review('digit','bool f(){}',{phase:'compile',message:'tests.cpp:2:8: error: bad signature'},[],-1).line,0);
assert.match(review('digit','while(true){}',{type:'error',message:'运行超时'},[],-1).title,/中断/);
assert.match(review('digit','bool digit(char c){return true;}',{diagnostics:'exercise.cpp:1:5: warning: example'},[],-1).title,/警告/);
for(const q of tasks) {
  assert.ok(!q.starter.includes('using namespace std;'));
  assert.ok(q.starter.includes('{') && q.starter.includes('return'));
  const [input,want]=q.cases[0];
  assert.ok(wrong(q.id,q.starter,input,want,'?').why);
}
console.log('Feedback, starters and fill-in examples verified.');

const traced=trace.instrument14("bool digit(char c){\n// if(c) return true;\nreturn c >= '0' || c <= '9';\n}");
assert.equal(traced.sites.length,3);
assert.equal(traced.sites[0].line,3);
assert.match(traced.code,/return dl_watch14::value/);
const output={text:'1',exit:0,err:'@dl14/0/true\n@dl14/2/true\n'};
const events=trace.readEvents14(traced,output,output);
assert.equal(events.length,2);
assert.match(trace.explain14('digit','a','0',events),/短路/);
assert.equal(trace.readEvents14(traced,output,{...output,text:'0'}).length,0);
assert.equal(trace.instrument14('#define N 1\nint f(){return N;}'),null);
const steps=[49,540,5451].map(value=>({kind:'赋值',text:'ans=ans*10+c',value:String(value),line:4,id:0}));
assert.match(trace.explain14('number','123','123',steps),/第 4 行第 1 次赋值却得到 49/);
console.log('Execution trace and replay safeguards verified.');
