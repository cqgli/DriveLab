import {WASI,File,OpenFile,ConsoleStdout} from './shim/index.js';
let clang,ready=false,received=0;
self.localResource=async url=>{
 const count=url.pathname.endsWith('/llvm.core.wasm')?5:1;
 const parts=await Promise.all(Array.from({length:count},async(_,i)=>{
  let error;
  for(let a=0;a<3;a++){
   try{
    const res=await fetch(url.href+'.'+i+'.bin',{cache:'force-cache',credentials:'same-origin'});
    if(!res.ok)throw Error('HTTP '+res.status);
    const data=await res.arrayBuffer();
    received+=data.byteLength;
    postMessage({type:'progress',text:'加载编译器 '+Math.round(received/1e6)+' / 27 MB'});
    return data
   }catch(e){error=e}
  }
  throw error
 }));
 return new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip')),{headers:{'Content-Type':url.pathname.endsWith('.wasm')?'application/wasm':'application/octet-stream'}})
};
const codec=new TextEncoder();
self.onmessage=async({data:{source,inputs}})=>{
 let phase='init',diagnostics='',caseIndex=-1;
 try{
  if(!clang)clang=(await import('./bundle.js')).runClang;
  if(ready)postMessage({type:'progress',text:'正在编译 C++17…'});
  const decoder=new TextDecoder();
  const {app}=await clang(['clang++','-std=c++17','-fno-exceptions','-Wall','-ferror-limit=4','-Wl,--max-memory=67108864','exercise.cpp','-o','app'],typeof source==='string'?{'exercise.cpp':source}:source,{
   decodeASCII:false,fetchProgress:({doneLength,totalLength})=>{if(doneLength>=totalLength){ready=true;postMessage({type:'progress',text:'正在编译 C++17…'})}},
   stderr:bytes=>{phase='compile';if(bytes&&diagnostics.length<12000)diagnostics+=decoder.decode(bytes,{stream:true})},
   stdout:()=>{}
  });
  ready=true;phase='run';
  postMessage({type:'running'});
  const module=await WebAssembly.compile(app);
  const outputs=[];
  for(const input of inputs){
   caseIndex++;
   let text='',err='',size=0;
   const writer=isErr=>{const d=new TextDecoder();return new ConsoleStdout(bytes=>{
    size+=bytes.byteLength;if(size>65536)throw Error('单次输出超出 64 KB，请检查循环或调试输出');
    if(isErr)err+=d.decode(bytes,{stream:true});else text+=d.decode(bytes,{stream:true})
   })};
   const wasi=new WASI(['exercise'],[],[new OpenFile(new File(codec.encode(input))),writer(false),writer(true)],{debug:false});
   const inst=await WebAssembly.instantiate(module,{wasi_snapshot_preview1:wasi.wasiImport});
   const exit=wasi.start(inst);
   outputs.push({text,err,exit});
  }
  postMessage({type:'result',outputs,diagnostics});
 }catch(e){
  postMessage({type:'error',caseIndex,phase:phase==='init'&&ready?'compile':phase,message:(phase==='run'?String(e)+'\n'+diagnostics:diagnostics||String(e)).slice(0,12000)})
 }
}
