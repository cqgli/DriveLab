// Compile every teaching example in one native harness, including the faulty versions.
const fs=require('node:fs'),vm=require('node:vm');
const path=fs.readFileSync('path.js','utf8');
const src=[path.slice(path.indexOf('function crc9'),path.indexOf('function binary9')), ...['exercises.js','coaching.js','curriculum.js'].map(f=>fs.readFileSync(f,'utf8'))].join('\n');
const tasks=vm.runInNewContext(src+'\n Object.values(problems10).map(q=>({...q,solution:solution11(q.id),extra:variants11[q.id],fill:fill11[q.id]}))',{TextEncoder});
let out='#include <sstream>\n',main='int main(){\nint errors=0;\n',count=0;
const quote=x=>JSON.stringify(String(x));
for(const q of tasks){
 const k=q.id;
 if(q.fill&&!q.solution.includes(q.fill))throw Error(k+' missing fill text');
 const cases=[...q.cases,q.extra];
 count+=q.cases.length;
 for(const bad of (q.original||k.startsWith('bug'))?[false,true]:[false]){
 const ns=k+(bad?'bad':'');
 const [headers,body]=(bad?q.code:q.solution).split('using namespace std;');
 const driver=q.driver.split('int main(){')[1].trim().slice(0,-1);
 out+=headers+'\nnamespace '+ns+'{\nusing namespace std;\n'+body+'\nstring run(string test_input){istringstream cin(test_input);ostringstream cout;\n'+driver+'\nreturn cout.str();}}\n';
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
