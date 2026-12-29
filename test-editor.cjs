const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const edit = vm.runInNewContext(fs.readFileSync('editor.js','utf8')+'\nedit15');

// | denotes one caret or the two ends of a selected range.
function expect(input, key, output, lang='cpp') {
  const a=input.indexOf('|'),b=Math.max(a,input.lastIndexOf('|')-1);
  const code=input.replaceAll('|','');
  const e=edit(code,a,b,key,lang);
  if(output===null)return assert.equal(e,null);
  assert.ok(e,input);
  const value=e.move!==undefined?code:code.slice(0,e.start)+e.text+code.slice(e.end);
  const start=e.move??e.from,end=e.move??e.to;
  assert.equal(value.slice(0,start)+'|'+value.slice(start,end)+(start===end?'':'|')+value.slice(end),output);
}
expect('if (ok) {|}','Enter','if (ok) {\n    |\n}');
expect('    for (;;) {  |  }','Enter','    for (;;) {  \n        |\n    }');
expect('    if (ok) { // start|','Enter','    if (ok) { // start\n        |');
expect('    // 说明|','Enter','    // 说明\n    // |');
expect('    // |','Enter','    |');
expect('/// docs|','Enter','/// docs\n/// |');
expect('  /**|','Enter','  /**\n   * |\n   */');
expect('  /**\n   * 内容|','Enter','  /**\n   * 内容\n   * |');
expect('  /**\n   */|','Enter','  /**\n   */\n  |');
expect('const auto s = "https://site";|','Enter','const auto s = "https://site";\n|');
expect('  // test |','(',null);
expect('std::string s = "abc|";','(',null);
expect('(|)','Backspace','|');
expect('foo(|)','）',null);
expect('foo(|)',')','foo()|');
expect('    |','Backspace','|');
expect('    |\n}','}','}|');
expect('    |x|','(','    (|x|)');
expect('    |x|','block','    /*|x|*/');
expect('    /*|x|*/','block','    |x|');
expect('    x|','comment','    // x|');
expect('    // x|','comment','    x|');
expect('|a\nb\n|c','comment','// |a\n// b\n|c');
expect('|a\nb\n|c','Tab','    |a\n    b\n|c');
expect('    |a\n    b\n|c','outdent','|a\nb\n|c');
expect(' |','Tab','    |');
expect('if ok:|','Enter','if ok:\n    |','py');
expect('    # 中文|','Enter','    # 中文\n    # |','py');
expect('    ok|','comment','    # ok|','py');
console.log('Editor shortcuts, indentation, paired symbols and comments verified.');
