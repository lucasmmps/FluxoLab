const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const stamp=process.argv[2]||'08-11-2026_23-16';
let count=0;
const sample=[{id:0,type:'start'},{id:1,type:'process'},{id:2,type:'decision'},{id:3,type:'process'},{id:4,type:'process'},{id:5,type:'end'}];
const edge=(from,to,label='')=>({from,to,label});
for(const role of ['Aluno','Educador']){
 const teacher=role==='Educador',html=fs.readFileSync(`FluxoLab-Educador_${stamp}/FluxoLab-${role}_${stamp}.html`,'utf8');
 const helper=html.slice(html.indexOf('function connectionSlot('),html.indexOf('function renderEdgeDelete()'));
 const dragLine=html.split('\n').find(l=>l.startsWith('function startArrowDrag(')).split('function down(')[0];
 const upLine=html.split('\n').find(l=>l.includes("window.addEventListener('pointerup',e=>"));
 const name=teacher?'onNodeClick':'click',clickStart=html.indexOf(`function ${name}(e)`);
 const clickEnd=html.indexOf(teacher?'function onNodeDoubleClick':"window.addEventListener('pointermove'",clickStart);
 const renderStart=html.indexOf('function render(){'),renderEnd=html.indexOf('function connectionSlot(',renderStart);
 function harness(initial=[]){
  const handlers={},messages=[],controls=new Map(),rendered=[];
  function el(){return{style:{},dataset:{},children:[],classList:{add(){},remove(){},toggle(){}},setAttribute(k,v){this[k]=v},appendChild(child){this.children.push(child)},addEventListener(){},querySelectorAll(){return[]},remove(){}}}
  const $=id=>{if(!controls.has(id))controls.set(id,el());return controls.get(id)};
  const ctx=vm.createContext({nodes:structuredClone(sample),edges:structuredClone(initial),selectedEdge:null,selectedNode:null,arrowDrag:null,drag:null,poolDrag:null,pendingEdgeDrag:null,panDrag:null,source:null,connectSource:null,connectMode:false,reconnectMode:false,reconnectEdgeMode:false,selected:null,zoom:1,panX:0,panY:0,mode:'teacher',undoStack:[],redoStack:[],layoutMode:'simple',poolItems:[],history:[],saved:0,$,
   window:{addEventListener(event,fn){handlers[event]=fn}},
   document:{elementFromPoint(){return ctx.target?{closest:()=>({dataset:{id:String(ctx.target)}})}:null},querySelectorAll(){return[]},querySelector(){return el()},createElement:el},
   world:{appendChild(e){rendered.push(e)}},canvas:{getBoundingClientRect(){return{left:0,top:0}}},down(){},onNodePointerDown(){},onNodeDoubleClick(){},render(){},renderPool(){},renderEdges(){},applyStageFeedback(){},updateEdgeControls(){},requestAnimationFrame(){},toast:s=>messages.push(s),prompt:()=>ctx.choice??'V',recordUndo(){ctx.history.push(JSON.stringify(ctx.edges))},saveLocal(){ctx.saved++},closeNodeContextMenu(){},get:id=>ctx.nodes.find(n=>n.id===id),getNode:id=>ctx.nodes.find(n=>n.id===id)});
  vm.runInContext(helper+dragLine+'\n'+upLine+'\n'+html.slice(clickStart,clickEnd),ctx);
  return{ctx,messages,handlers,controls,rendered,run:code=>vm.runInContext(code,ctx),edges:()=>JSON.parse(JSON.stringify(ctx.edges)),click:id=>ctx[name]({stopPropagation(){},currentTarget:{dataset:{id:String(id)}}}),render:()=>vm.runInContext(html.slice(renderStart,renderEnd)+';render()',ctx)};
 }
 function test(name,fn){fn();count++;console.log('OK '+role+': '+name)}
 test('new incoming connection replaces previous origin and reports reconnection',()=>{
  const h=harness([edge(1,3)]);h.run('putConnection({from:4,to:3})');assert.deepEqual(h.edges(),[edge(4,3)]);assert.equal(h.messages.at(-1),'Conexão reconectada');if(teacher)assert.equal(h.ctx.history.length,1);
 });
 test('outgoing and incoming conflicts replaced atomically, correct selected index',()=>{
  const h=harness([edge(4,5),edge(1,3),edge(2,4,'Falso')]);h.run('putConnection({from:1,to:5},1)');assert.deepEqual(h.edges(),[edge(2,4,'Falso'),edge(1,5)]);assert.equal(h.ctx.selectedEdge,1);if(teacher)assert.equal(h.ctx.history.length,1);
 });
 test('Start rejects incoming without modifying either existing connection',()=>{
  const old=[edge(0,3),edge(1,4)],h=harness(old);assert.equal(h.run('putConnection({from:1,to:0},1)'),false);assert.deepEqual(h.edges(),old);assert.equal(h.ctx.history.length,0);
 });
 test('End rejects outgoing while remaining a valid destination',()=>{
  const h=harness();assert.equal(h.run('putConnection({from:5,to:3})'),false);assert.equal(h.run('putConnection({from:0,to:5})'),true);assert.deepEqual(h.edges(),[edge(0,5)]);
 });
 test('decision outputs remain independent but cannot share destination',()=>{
  const h=harness([edge(2,3,'Verdadeiro'),edge(2,4,'Falso')]);h.run("putConnection({from:2,to:3,label:'Falso'})");assert.deepEqual(h.edges(),[edge(2,3,'Falso')]);
 });
 test('drag preview leaves both connections intact; empty drop cancels',()=>{
  const old=[edge(1,3),edge(4,5)],h=harness(old);h.ctx.startArrowDrag({button:0,clientX:10,clientY:10,preventDefault(){},stopPropagation(){}},1);assert.equal(h.ctx.arrowDrag.editingIndex,0);assert.deepEqual(h.edges(),old);h.handlers.pointerup({clientX:100,clientY:100});assert.deepEqual(h.edges(),old);assert.equal(h.ctx.history.length,0);assert.equal(h.ctx.arrowDrag,null);
 });
 test('actual drop handler replaces target connection and uses one undo entry',()=>{
  const h=harness([edge(4,5),edge(1,3)]);h.ctx.arrowDrag={from:1,editingIndex:1,label:''};h.ctx.target=5;h.handlers.pointerup({clientX:10,clientY:10});assert.deepEqual(h.edges(),[edge(1,5)]);assert.equal(h.messages.at(-1),'Conexão reconectada');if(teacher)assert.equal(h.ctx.history.length,1);
 });
 test('click reconnection obeys incoming uniqueness and notification',()=>{
  const h=harness([edge(4,5),edge(1,3)]);h.ctx.selectedEdge=1;h.ctx[teacher?'reconnectEdgeMode':'reconnectMode']=true;h.click(5);assert.deepEqual(h.edges(),[edge(1,5)]);assert.equal(h.messages.at(-1),'Conexão reconectada');
 });
 test('click mode cannot select End as origin',()=>{
  const h=harness();h.ctx.connectMode=true;h.click(5);assert.equal(h.ctx[teacher?'connectSource':'source'],null);assert.equal(h.edges().length,0);
 });
 test('click mode creates Start to End and does not overwrite success message',()=>{
  const h=harness([edge(4,5)]);h.ctx.connectMode=true;h.click(0);h.click(5);assert.deepEqual(h.edges(),[edge(0,5)]);assert.equal(h.messages.at(-1),'Conexão reconectada');
 });
 test('normalization resolves old duplicates and forbids terminal violations',()=>{
  const h=harness();const result=h.run("normalizeConnections([{from:1,to:3},{from:4,to:3},{from:5,to:4},{from:3,to:0},{from:2,to:4,label:'Verdadeiro'},{from:2,to:5,label:'Falso'}])");assert.deepEqual(JSON.parse(JSON.stringify(result)),[edge(4,3),edge(2,4,'Verdadeiro'),edge(2,5,'Falso')]);
 });
 test('real renderer omits End handle and retains Start plus V/F handles',()=>{
  const h=harness();h.render();const handles=id=>h.rendered.find(e=>e.dataset.id===id).children.filter(e=>e.className?.startsWith('connector-handle'));assert.equal(handles(5).length,0);assert.equal(handles(0).length,1);assert.equal(handles(2).length,2);
 });
}
console.log(count+' verificações passaram.');
