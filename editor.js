// Keep the native textarea for selection, IME, undo, accessibility and grading.
// The highlighter is a read-only mirror. No markup from a draft is executed.
const indent15='    ';
const pairs15={'(':')','[':']','{':'}','"':'"',"'":"'"};
const keywords15=new Set(('alignas alignof auto bool break case catch char class const constexpr consteval constinit const_cast continue decltype default delete do double dynamic_cast else enum explicit extern false float for friend goto if inline int long mutable namespace new noexcept nullptr operator override private protected public register reinterpret_cast return short signed sizeof static static_assert static_cast struct switch template this throw true try typedef typename union unsigned using virtual void volatile while and or not '+
  'def elif in import from as None True False lambda raise except pass with yield is').split(' '));

function lex15(code,lang,emit=()=>{}) {
  let i=0,state='',start=0,delimiter='';
  const py=lang==='py';
  while(i<code.length){
    const ch=code[i],next=code[i+1];
    start=i;
    let type='';
    if((py && ch==='#') || (!py && ch==='/' && next==='/')){
      const end=code.indexOf('\n',i);
      type='comment';
      i=end<0?code.length:end;
      if(end<0)state='line';
    }else if(!py && ch==='/' && next==='*'){
      const end=code.indexOf('*/',i+2);
      type='comment';
      i=end<0?code.length:end+2;
      if(end<0)state='block';
    }else if(!py && ch==='R' && next==='"' && /^R"[^\\()\s]{0,16}\(/.test(code.slice(i,i+20))){
      const open=code.indexOf('(',i+2),close=')'+code.slice(i+2,open)+'"';
      const end=code.indexOf(close,open+1);
      type='string';i=end<0?code.length:end+close.length;
      if(end<0)state='raw';
    }else if(ch==='"'||ch==="'"){
      delimiter=ch;type='string';i++;
      state='quote';
      while(i<code.length){
        const x=code[i++];
        if(x==='\\'){if(i<code.length)i++;continue}
        if(x===ch||x==='\n'){state='';break}
      }
    }else if(/[a-zA-Z_]/.test(ch)){
      i++;while(i<code.length && /[\w]/.test(code[i]))i++;
      const name=code.slice(start,i);
      if(keywords15.has(name))type='keyword';
      else if(next && code[i]==='(')type='call';
      else if(name==='std'||name==='include')type='type';
    }else if(/\d/.test(ch)){
      i++;while(i<code.length && /[\w.']/.test(code[i]))i++;
      type='number';
    }else i++;
    if(type)emit(type,start,i);
  }
  return {state,start,delimiter};
}

function lines15(value,a,b,mode,lang){
  const start=a?value.lastIndexOf('\n',a-1)+1:0;
  const last=b>a && value[b-1]==='\n'?b-1:b;
  const limit=value.indexOf('\n',last);
  const end=limit<0?value.length:limit;
  const lines=value.slice(start,end).split('\n');
  const token=lang==='py'?'#':'//';
  const visible=lines.filter(s=>s.trim());
  const remove=visible.length && visible.every(s=>s.trimStart().startsWith(token));
  const margin=visible.length?visible.reduce((n,s)=>Math.min(n,s.search(/\S/)),Infinity):lines[0].length;
  let pos=start,from=a,to=b;
  const text=lines.map(line=>{
    let cut=0,add='',offset=0;
    if(mode==='indent')add=indent15;
    if(mode==='outdent')cut=(line.match(/^(?:\t| {1,4})/)||[''])[0].length;
    if(mode==='comment' && (line.trim()||lines.length===1)){
      if(remove){
        offset=line.search(/\S/);
        cut=token.length+Number(line[offset+token.length]===' ');
      }else{offset=margin;add=token+' '}
    }
    const at=pos+offset;
    const delta=x=>x<at?0:add.length-Math.min(cut,x-at);
    from+=delta(a);to+=delta(b);
    pos+=line.length+1;
    return line.slice(0,offset)+add+line.slice(offset+cut);
  }).join('\n');
  return {start,end,text,from,to};
}

function edit15(value,a,b,key,lang='cpp'){
  const before=value.slice(0,a),tail=value.slice(b),selection=value.slice(a,b);
  const line=before.slice(before.lastIndexOf('\n')+1);
  const pad=line.match(/^[ \t]*/)[0],prev=before.at(-1),next=tail[0];
  const change=(text,caret=text.length,start=a,end=b)=>({start,end,text,from:start+caret,to:start+caret});
  const surround=(left,right)=>({start:a,end:b,text:left+selection+right,from:a+left.length,to:b+left.length});
  if(key==='comment'||key==='outdent'||key==='indent')return lines15(value,a,b,key,lang);
  if(key==='block'){
    if(lang!=='cpp')return null;
    const wrapped=selection.startsWith('/*')&&selection.endsWith('*/');
    if(wrapped && selection.length>=4)return {start:a,end:b,text:selection.slice(2,-2),from:a,to:b-4};
    if(before.endsWith('/*') && tail.startsWith('*/'))return {start:a-2,end:b+2,text:selection,from:a-2,to:b-2};
    if(selection.includes('*/'))return null;
    return surround('/*','*/');
  }
  if(key==='Tab'){
    if(a!==b)return lines15(value,a,b,'indent',lang);
    const col=line.replace(/\t/g,indent15).length;
    return change(' '.repeat(4-col%4));
  }
  const {state,start,delimiter}=lex15(before,lang);
  if(key==='Enter'){
    if(state==='line' && !before.slice(0,start).split('\n').at(-1).trim()){
      const body=before.slice(start);
      const marker=body.match(lang==='py'?/^#+[ \t]*/:/^\/{2,}!?[ \t]*/)[0];
      if(!body.slice(marker.length).trim() && !tail.split('\n')[0].trim())return change('',0,start,b);
      return change('\n'+pad+marker.trimEnd()+' ');
    }
    if(state==='block'){
      const base=before.slice(0,start).split('\n').at(-1).match(/^[ \t]*/)[0];
      const prefix='\n'+base+' * ';
      const close=tail.match(/^[ \t]*\*\//);
      if(close)return change(prefix+'\n'+base+' ',prefix.length,a,b+close[0].length-2);
      if(!tail.includes('*/') && /^\/\*\*?\s*$/.test(before.slice(start)))return change(prefix+'\n'+base+' */',prefix.length);
      return change(prefix);
    }
    if(state==='raw'||state==='quote')return change('\n'+pad);
    if(lang==='cpp' && /^\s*\*\/\s*$/.test(line) && pad.endsWith(' '))return change('\n'+pad.slice(1));
    let code=line;
    if(state==='line')code=before.slice(0,start).split('\n').at(-1);
    const open=code.trimEnd().at(-1);
    const extra=(!!open && '({['.includes(open)) || (lang==='py'&&open===':');
    const prefix='\n'+pad+(extra?indent15:'');
    if(extra && pairs15[open] && tail.trimStart().startsWith(pairs15[open]) && /^[ \t]*[}\])]/.test(tail)){
      return change(prefix+'\n'+pad,prefix.length,a,b+tail.match(/^[ \t]*/)[0].length);
    }
    return change(prefix);
  }
  if(key==='Backspace'){
    if(a!==b)return null;
    if(next && Object.hasOwn(pairs15,prev) && pairs15[prev]===next && (!state || (state==='quote' && start===a-1)))return change('',0,a-1,b+1);
    if(line && !line.trim() && prev===' ')return change('',0,a-(line.match(/ +$/)[0].length%4||4),a);
    return null;
  }
  if(state==='line'||state==='block'||state==='raw')return null;
  if(state==='quote' && (key!==delimiter || /(?:^|[^\\])(?:\\\\)*\\$/.test(before)))return null;
  if(a===b && key===next && ')]}\'"'.includes(key))return {move:b+1};
  if(a===b && ')]}'.includes(key) && !line.trim() && pad.endsWith(indent15)){
    const closing=/^[ \t]*\n([ \t]*)([}\])])/.exec(tail);
    if(closing && closing[2]===key && closing[1]===pad.slice(0,-4)){
      return change(key,1,a-4,b+closing[0].length);
    }
    return change(key,1,a-4,b);
  }
  if(!state && Object.hasOwn(pairs15,key)){
    if(a!==b)return surround(key,pairs15[key]);
    if((key==='"'||key==="'") && /\w/.test(prev||'') && !/(?:^|\W)(?:u8|u|U|L)$/.test(before))return null;
    if(!next || /[\s;,.:)\]}]/.test(next))return surround(key,pairs15[key]);
  }
  return null;
}

function bindEditor15(area,run,lang='cpp'){
  const shell=document.createElement('div');
  shell.className='editor15';
  shell.innerHTML=`<div class="frame15"><div class="nums15" aria-hidden="true"></div><div class="viewport15" aria-hidden="true"><div class="paint15"></div></div></div>
    <div class="bar15"><span class="position15"></span><button type="button" data-action="comment" title="Ctrl + /">注释</button><button type="button" data-action="indent" title="Tab">缩进</button><button type="button" data-action="outdent" title="Shift + Tab">减少缩进</button><button type="button" data-action="help" aria-expanded="false">快捷键</button></div>
    <div class="help15" hidden></div>`;
  area.before(shell);
  const get=s=>shell.querySelector(s),frame=get('.frame15'),view=get('.viewport15'),paint=get('.paint15'),nums=get('.nums15');
  frame.append(area);
  area.wrap='off';
  area.setAttribute('autocapitalize','off');
  area.setAttribute('autocomplete','off');
  area.setAttribute('autocorrect','off');
  area.spellcheck=false;
  let cached=null,active=-1,escapeTab=false,composing=false;
  function scroll(){
    paint.style.transform='translate('+-area.scrollLeft+'px,'+-area.scrollTop+'px)';
    nums.scrollTop=area.scrollTop;
  }
  function position(){
    const caret=area.selectionDirection==='backward'?area.selectionStart:area.selectionEnd;
    const left=area.value.slice(0,caret),row=left.split('\n').length;
    const column=left.slice(left.lastIndexOf('\n')+1).replace(/\t/g,indent15).length+1;
    get('.position15').textContent='行 '+row+'，列 '+column;
    if(active!==row){
      nums.children[active-1]?.classList.remove('current15');
      nums.children[row-1]?.classList.add('current15');
      active=row;
    }
    scroll();
  }
  function refresh(nextLang=lang){
    if(nextLang!==lang)cached=null;
    lang=nextLang;
    const code=area.value;
    if(cached!==code){
      cached=code;
      const total=code.split('\n').length;
      if(total!==nums.childElementCount){
        nums.replaceChildren();
        const fragment=document.createDocumentFragment();
        for(let n=1;n<=total;n++){
          const node=document.createElement('div');
          node.textContent=n;
          fragment.append(node);
        }
        nums.append(fragment);active=-1;
        shell.style.setProperty('--gutter15',Math.max(4,String(total).length+2)+'ch');
      }
      const parts=document.createDocumentFragment();
      let last=0;
      if(lang!=='text' && code.length<80000)lex15(code,lang,(type,start,end)=>{
        if(start>last)parts.append(code.slice(last,start));
        const span=document.createElement('span');
        span.className=type+'15';span.textContent=code.slice(start,end);
        parts.append(span);last=end;
      });
      parts.append(code.slice(last)+'\n');
      paint.replaceChildren(parts);
    }
    shell.classList.toggle('plain15',lang==='text');
    get('.help15').textContent='Enter 自动缩进并续写注释，空注释行再按一次结束。Tab 缩进，Shift + Tab 反向缩进，Ctrl + / 切换行注释。'+(lang==='cpp'?'Shift + Alt + A 切换块注释。':'')+(run?'Ctrl + Enter 运行。':'')+'Esc 后按 Tab 离开编辑器。Mac 可用 ⌘ 代替 Ctrl。';
    position();
  }
  function apply(key){
    if(area.readOnly||area.disabled||lang==='text'||composing)return false;
    const edit=edit15(area.value,area.selectionStart,area.selectionEnd,key,lang);
    if(!edit)return false;
    if(edit.move!==undefined){area.setSelectionRange(edit.move,edit.move);position();return true}
    const {start,end,text,from,to}=edit;
    if(area.value.slice(start,end)===text)return true;
    const direction=area.selectionDirection;
    const old=area.value;
    area.setSelectionRange(start,end);
    // Chromium's native editing transaction preserves the textarea undo stack.
    // Other engines can still save, validate and select the changed range.
    try{document.execCommand(text?'insertText':'delete',false,text)}catch{}
    if(area.value===old){
      area.setRangeText(text,start,end,'end');
      area.dispatchEvent(new Event('input',{bubbles:true}));
    }
    area.setSelectionRange(from,to,direction);
    const row=area.value.slice(0,to).split('\n').length;
    const h=parseFloat(getComputedStyle(area).lineHeight);
    const top=(row-1)*h;
    if(top<area.scrollTop)area.scrollTop=top;
    else if(top+h>area.scrollTop+area.clientHeight-24)area.scrollTop=top+h+24-area.clientHeight;
    position();
    return true;
  }
  area.addEventListener('keydown',e=>{
    if(e.isComposing || composing || e.keyCode===229 || area.readOnly || area.disabled || e.defaultPrevented)return;
    const mod=e.ctrlKey||e.metaKey;
    if(mod && e.key==='Enter' && run){e.preventDefault();run();return}
    if(lang==='text')return;
    if(e.key==='Escape'){escapeTab=true;return}
    if(escapeTab && e.key!=='Shift'){escapeTab=false;if(e.key==='Tab')return}
    let key=e.key;
    if(mod && (e.code==='Slash'||key==='/') && !e.altKey)key='comment';
    else if(e.altKey&&e.shiftKey&&e.code==='KeyA')key='block';
    else if(mod||e.altKey)return;
    else if(key==='Tab'&&e.shiftKey)key='outdent';
    else if(!['Tab','Enter','Backspace'].includes(key) && !(key.length===1 && '()[]{}\'"'.includes(key)))return;
    if(apply(key))e.preventDefault();
  });
  area.addEventListener('compositionstart',()=>{composing=true;shell.classList.add('ime15')});
  area.addEventListener('compositionend',()=>{composing=false;shell.classList.remove('ime15');refresh()});
  area.addEventListener('beforeinput',e=>{
    if(e.cancelable && !e.isComposing && e.inputType==='insertLineBreak' && apply('Enter'))e.preventDefault();
  });
  area.addEventListener('input',()=>refresh());
  area.addEventListener('blur',()=>{escapeTab=false});
  area.addEventListener('scroll',scroll);
  for(const ev of ['focus','keyup','click','select','selectionchange'])area.addEventListener(ev,position);
  for(const button of shell.querySelectorAll('[data-action]')){
    button.onmousedown=e=>e.preventDefault();
    button.onclick=()=>{
      const action=button.dataset.action;
      if(action==='help'){
        const help=get('.help15');
        help.hidden=!help.hidden;
        button.setAttribute('aria-expanded',String(!help.hidden));return;
      }
      area.focus({preventScroll:true});apply(action);
    };
  }
  refresh();
  return refresh;
}
