(async()=>{
const {parseHTML}=await import('./tooling/node_modules/linkedom/esm/index.js');
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const stamp=process.argv[2]||'09-11-2026_00-01';
const read=(role,version=stamp)=>fs.readFileSync(`FluxoLab-Educador_${version}/FluxoLab-${role}_${version}.html`,'utf8');
function harness(role,mode='challenge'){
 const teacher=role==='Educador',html=read(role),{document,window:dom}=parseHTML(html);
 const rect=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height});
 dom.HTMLElement.prototype.getBoundingClientRect=function(){
  if(this.id==='canvas')return rect(330,180,900,650);
  if(this.id==='teacherPool'||this.classList.contains('pool-panel'))return rect(10,180,280,650);
  if(this.classList.contains('pool-piece'))return rect(90,210,180,70);
  return rect(parseFloat(this.style.left)||0,parseFloat(this.style.top)||0,200,80);
 };
 Object.defineProperty(dom.HTMLElement.prototype,'clientWidth',{configurable:true,get(){return this.getBoundingClientRect().width}});
 Object.defineProperty(dom.HTMLElement.prototype,'clientHeight',{configurable:true,get(){return this.getBoundingClientRect().height}});
 Object.defineProperty(dom.HTMLElement.prototype,'offsetWidth',{configurable:true,get(){return this.getBoundingClientRect().width}});
 Object.defineProperty(dom.HTMLElement.prototype,'offsetHeight',{configurable:true,get(){return this.getBoundingClientRect().height}});
 dom.HTMLElement.prototype.scrollTo=function(options){this.lastScroll=options;this.scrollTop=options.top};
 dom.HTMLElement.prototype.setPointerCapture=function(){};
 const handlers={},timers=new Map(),frames=[];let nextTimer=0;
 const data={title:'Teste',layoutMode:mode,nodes:[{id:1,type:'start',text:'Início',x:50,y:60},{id:2,type:'process',text:'Processo 10',x:300,y:60},{id:3,type:'process',text:'Processo 2',x:500,y:60},{id:4,type:'input',text:'Ler valor',x:50,y:230},{id:5,type:'end',text:'Fim',x:300,y:230}],solutionEdges:[{from:1,to:3},{from:3,to:2},{from:2,to:4},{from:4,to:5}]};
 const ctx=vm.createContext({document,window:{addEventListener(name,fn){(handlers[name]??=[]).push(fn)},innerWidth:1400,innerHeight:1000},localStorage:{getItem(){return null},setItem(){}},TextDecoder,Uint8Array,atob:s=>Buffer.from(s,'base64').toString('binary'),setTimeout:fn=>{timers.set(++nextTimer,fn);return nextTimer},clearTimeout:id=>timers.delete(id),requestAnimationFrame:fn=>frames.push(fn),confirm:()=>true,prompt:()=> 'V',console,Blob,URL});
 let script=html.match(/<script>([\s\S]*?)<\/script>/)[1].replace('__FLUXOLAB_DATA__',JSON.stringify(data));
 const hook=teacher?`globalThis.app={get state(){return {nodes,edges,poolItems,selected,drag,poolDrag,zoom,panX,panY}},addNode,placePoolPiece,undo,redo,openNodeContextMenu,openContextMenuAt,cancelLibraryDrag,setView(z,x,y){zoom=z;panX=x;panY=y},putConnection};`:`globalThis.app={get state(){return{nodes,edges,poolItems,selectedNode}},placePoolPiece,removeNodeToPool,putConnection};`;
 script=script.replace(/\}\)\(\);\s*$/,hook+'})();');
 vm.runInContext(script,ctx);function flush(){while(frames.length)frames.shift()()}
 function event(type,props={}){const e=new dom.Event(type,{bubbles:true,cancelable:true});Object.assign(e,props);return e}
 const send=(el,type,props)=>el.dispatchEvent(event(type,props));
 const windowEvent=(name,props)=>{const e={button:0,clientX:0,clientY:0,pointerId:1,preventDefault(){},stopPropagation(){},...props};for(const fn of handlers[name]||[])fn(e);flush()};
 const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
 const copy=x=>JSON.parse(JSON.stringify(x));
 flush();return{app:ctx.app,document,q,qa,send,windowEvent,timers,flush,copy};
}
let count=0;function test(name,fn){fn();console.log('OK '+name);count++}
test('menus e biblioteca do aluno preservados no código',()=>{
 const before=read('Educador','08-11-2026_23-16'),after=read('Educador');
 const menu=s=>s.slice(s.indexOf('<div id="contextMenu"'),s.indexOf('<script>'));
 const logic=s=>s.slice(s.indexOf("const contextMenu=$('#contextMenu')"),s.indexOf('applyViewport();\n',s.indexOf("const contextMenu=$('#contextMenu')")));
 assert.equal(menu(after),menu(before));assert.equal(logic(after),logic(before));
 const a=read('Aluno'),b=read('Aluno','08-11-2026_23-16');
 const library=s=>s.slice(s.indexOf('function renderPool('),s.indexOf('function render(){'));
 assert.equal(library(a),library(b));assert.equal(a.match(/<style>([\s\S]*?)<\/style>/)[1],b.match(/<style>([\s\S]*?)<\/style>/)[1]);
});
test('Educador inicializa com seis categorias e seis atalhos, sem índices',()=>{
 const h=harness('Educador');assert.equal(h.qa('.pool-piece').length,6);assert.equal(h.qa('#poolCategoryNav button').length,6);assert.equal(h.qa('.pool-index').length,0);
 assert.deepEqual(h.qa('.pool-piece').map(el=>el.textContent),['Início','Processo','Entrada de Dados','Saída de Dados','Decisão','Fim']);
});
test('inclusões ilimitadas geram IDs independentes sem consumir protótipos',()=>{
 const h=harness('Educador');for(let i=0;i<20;i++)h.app.placePoolPiece('input',600,400);h.flush();const nodes=h.app.state.nodes.filter(n=>n.type==='input');
 assert.equal(nodes.length,20);assert.equal(new Set(nodes.map(n=>n.id)).size,20);assert.ok(nodes.every(n=>n.text==='Entrada de Dados'));assert.equal(h.app.state.poolItems.length,6);assert.equal(h.qa('.pool-piece').length,6);
 h.send(h.q('.pool-piece.start'),'keydown',{key:'Enter'});assert.equal(h.app.state.nodes.filter(n=>n.type==='start').length,2);
});
test('arraste de inclusão tem fantasma e landing; cancelamento não cria peça',()=>{
 const h=harness('Educador'),initial=h.app.state.nodes.length;
 h.send(h.q('.pool-piece.process'),'pointerdown',{button:0,clientX:120,clientY:250,pointerId:1});assert.equal(h.qa('.drag-ghost').length,1);
 h.windowEvent('pointermove',{clientX:600,clientY:400});assert.ok(h.q('#canvas').classList.contains('receiving-piece'));
 h.windowEvent('pointerup',{clientX:600,clientY:400});assert.equal(h.app.state.nodes.length,initial+1);assert.equal(h.qa('.drag-ghost').length,0);assert.equal(h.qa('.node.landing').length,1);
 h.send(h.q('.pool-piece.end'),'pointerdown',{button:0,clientX:120,clientY:250,pointerId:2});h.windowEvent('pointerup',{clientX:20,clientY:20});assert.equal(h.app.state.nodes.length,initial+1);assert.equal(h.qa('.drag-ghost').length,0);
});
test('Delete no Educador remove peça e conexões; undo/redo restauram operação',()=>{
 const h=harness('Educador');const n=h.app.addNode('process');h.app.putConnection({from:1,to:n.id});h.send(h.q('.node[data-id="'+n.id+'"]'),'click');
 h.send(h.document.body,'keydown',{key:'Delete'});h.flush();assert.equal(h.app.state.nodes.length,1);assert.equal(h.app.state.edges.length,0);assert.equal(h.app.state.poolItems.length,6);
 h.app.undo();assert.equal(h.app.state.nodes.length,2);assert.equal(h.app.state.edges.length,1);h.app.redo();assert.equal(h.app.state.nodes.length,1);
});
test('exclusão por arraste usa fantasma, mantém protótipo e desfaz até posição anterior',()=>{
 const h=harness('Educador'),n=h.app.addNode('output',{x:400,y:300}),before=h.copy(h.app.state.nodes);
 const el=h.q('.node[data-id="'+n.id+'"]');h.send(el,'pointerdown',{button:0,clientX:450,clientY:320,pointerId:1,pointerType:'mouse'});
 h.windowEvent('pointermove',{clientX:150,clientY:400});assert.equal(h.qa('.node-delete-ghost').length,1);assert.equal(h.qa('.delete-x-overlay').length,1);assert.ok(h.q('#teacherPool').classList.contains('delete-target'));
 h.windowEvent('pointerup',{clientX:150,clientY:400});assert.equal(h.app.state.nodes.length,1);assert.equal(h.qa('.node-delete-ghost').length,0);assert.equal(h.app.state.poolItems.length,6);h.app.undo();assert.deepEqual(h.copy(h.app.state.nodes),before);
});
test('pointercancel e Escape limpam fantasmas sem remover blocos',()=>{
 const h=harness('Educador');h.send(h.q('.pool-piece.process'),'pointerdown',{button:0,clientX:120,clientY:250,pointerId:1});h.windowEvent('pointercancel');assert.equal(h.qa('.drag-ghost').length,0);assert.equal(h.app.state.nodes.length,1);
 const n=h.app.addNode('input',{x:450,y:320}),el=h.q('.node[data-id="'+n.id+'"]');h.send(el,'pointerdown',{button:0,clientX:500,clientY:350,pointerId:2});h.windowEvent('pointermove',{clientX:150,clientY:400});h.send(h.document.body,'keydown',{key:'Escape'});assert.equal(h.qa('.node-delete-ghost').length,0);assert.equal(h.app.state.nodes.length,2);
});
test('atalhos de categoria rolam a biblioteca',()=>{
 const h=harness('Educador');h.q('#poolList').scrollTop=0;h.q('#poolCategoryNav button[data-pool-category="end"]').click();assert.equal(h.q('#poolList').lastScroll.behavior,'smooth');
});
test('menus do Educador adicionam, editam, mudam tipo e excluem',()=>{
 const h=harness('Educador');h.app.openContextMenuAt(650,450);h.q('[data-context-add="decision"]').click();const n=h.app.state.nodes.at(-1);assert.equal(n.type,'decision');
 h.app.openNodeContextMenu(n.id,650,450);h.q('#contextEditNode').click();h.q('#nodeText').value='Uma pergunta?';h.q('#saveEdit').click();assert.equal(h.app.state.nodes.at(-1).text,'Uma pergunta?');
 h.app.openNodeContextMenu(n.id,650,450);h.q('#contextChangeType').click();h.q('[data-context-type="process"]').click();assert.equal(h.app.state.nodes.at(-1).type,'process');
 h.app.openNodeContextMenu(n.id,650,450);h.q('#contextDeleteNode').click();assert.equal(h.app.state.nodes.length,1);
});
test('toque prolongado mantém abertura dos menus no bloco e no grid',()=>{
 const h=harness('Educador');h.send(h.q('.node'),'pointerdown',{button:0,clientX:80,clientY:80,pointerId:1,pointerType:'touch'});
 for(const fn of [...h.timers.values()])fn();assert.ok(!h.q('#contextMenu').classList.contains('hide'));assert.ok(!h.q('#contextNodeOptions').classList.contains('hide'));
 h.send(h.q('#canvas'),'pointerdown',{button:0,clientX:600,clientY:450,pointerId:2,pointerType:'touch'});for(const fn of [...h.timers.values()])fn();assert.ok(!h.q('#contextAddOptions').classList.contains('hide'));
});
test('Aluno Desafio: Delete devolve peça ordenada com mesmo índice, sem duplicar',()=>{
 const h=harness('Aluno'),initial=h.qa('.pool-piece').map(el=>({id:el.dataset.poolId,text:el.textContent,index:el.parentElement.querySelector('.pool-index').textContent}));
 h.app.placePoolPiece(2,600,400);h.app.placePoolPiece(3,800,400);h.app.putConnection({from:3,to:2});h.flush();h.send(h.q('.node[data-id="2"]'),'click');
 h.send(h.document.body,'keydown',{key:'Delete'});h.flush();assert.equal(h.app.state.nodes.length,1);assert.equal(h.app.state.edges.length,0);assert.equal(h.app.state.poolItems.filter(n=>n.id===2).length,1);
 h.send(h.q('.node[data-id="3"]'),'click');h.send(h.document.body,'keydown',{key:'Delete'});h.flush();assert.deepEqual(h.qa('.pool-piece').map(el=>({id:el.dataset.poolId,text:el.textContent,index:el.parentElement.querySelector('.pool-index').textContent})),initial);
 h.send(h.document.body,'keydown',{key:'Delete'});assert.equal(h.app.state.poolItems.length,5);
});
test('Aluno Simples não exclui blocos e Delete em campo de texto não afeta o quadro',()=>{
 const simple=harness('Aluno','simple');simple.send(simple.q('.node'),'click');simple.send(simple.document.body,'keydown',{key:'Delete'});assert.equal(simple.app.state.nodes.length,5);
 const h=harness('Educador'),n=h.app.addNode('process');h.send(h.q('.node[data-id="'+n.id+'"]'),'click');h.send(h.q('#titleInput'),'keydown',{key:'Delete'});assert.equal(h.app.state.nodes.length,2);
});
console.log(count+' testes DOM completos passaram.');

})().catch(error=>{console.error(error);process.exitCode=1});
