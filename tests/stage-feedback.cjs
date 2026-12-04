const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const stamp=process.argv[2]||'08-11-2026_22-00',dir=`FluxoLab-Educador_${stamp}`;
const student=fs.readFileSync(path.join(dir,`FluxoLab-Aluno_${stamp}.html`),'utf8');
const teacher=fs.readFileSync(path.join(dir,`FluxoLab-Educador_${stamp}.html`),'utf8');
for(const [name,html] of [['Aluno',student],['Educador',teacher]]){
 for(const [,script] of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))new vm.Script(script,{filename:name});
}
assert.equal(Buffer.from(teacher.match(/const studentTemplate=.*?atob\("([A-Za-z0-9+/=]+)"/)[1],'base64').toString(),student);
const segment=student.slice(student.indexOf('let livesRemaining=5,'),student.indexOf("$('#check').onclick="));
function harness(mode='simple'){
 const elements=new Map();
 const $=id=>{if(!elements.has(id))elements.set(id,{open:false,disabled:false,attrs:{},classList:{add(){},remove(){}},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this[k]=f},showModal(){this.open=true},close(){this.open=false},focus(){this.focused=true}});return elements.get(id)};
 const ctx=vm.createContext({$,Set,Map,console,clearTimeout(){},render(){},toast(){},cleanupNodeDragPreview(){},closeNodeContextMenu(){},canvas:{classList:{remove(){}}},poolDrag:null,drag:null,arrowDrag:null,pendingEdgeDrag:null,panDrag:null,connectMode:false,source:null,selectedEdge:null,reconnectMode:false,timer:0,layoutMode:mode,nodes:[],edges:[],solution:[],original:[],poolItems:[],document:{createElement(){return {}}}});
 vm.runInContext(segment,ctx);
 return{ctx,$,run:code=>vm.runInContext(code,ctx),state:()=>JSON.parse(vm.runInContext('JSON.stringify({nodes,edges,poolItems,livesRemaining,stageErrorId,correct:[...stageCorrectIds]})',ctx))};
}
const base=[{id:0,type:'start',x:10,y:20},{id:1,type:'process',x:50,y:60},{id:2,type:'input',x:90,y:100},{id:3,type:'end',x:130,y:140}];
const edge=(from,to)=>({from,to});
function seed(h,nodes=base,edges=[edge(0,1),edge(1,3),edge(3,2)],answer=[edge(0,1),edge(1,2),edge(2,3)]){
 Object.assign(h.ctx,{nodes:structuredClone(nodes),original:structuredClone(nodes),edges:structuredClone(edges),solution:structuredClone(answer),poolItems:[]});
}
let checks=0;
function test(name,fn){fn();checks++;console.log('OK '+name)}
test('syntax and embedded template',()=>assert.ok(student.includes('Tentar novamente')));
test('simple: green prefix, red first error, retain every position, remove outgoing suffix',()=>{
 const h=harness();seed(h);h.run('checkSteps()');const s=h.state();
 assert.deepEqual(s.nodes,base);assert.deepEqual(s.edges,[edge(0,1),edge(1,3)]);assert.deepEqual(s.correct,['0','1']);assert.equal(s.stageErrorId,'3');assert.equal(s.livesRemaining,4);
});
test('challenge: return suffix once, keep incorrect block and incoming edge',()=>{
 const h=harness('challenge');seed(h);h.run('checkSteps()');let s=h.state();assert.deepEqual(s.nodes.map(n=>n.id),[0,1,3]);assert.deepEqual(s.poolItems.map(n=>n.id),[2]);
 h.run('checkSteps()');s=h.state();assert.equal(s.poolItems.length,1);assert.equal(s.livesRemaining,3);
});
test('partial correct answer has green connected nodes, no life loss, ignores unconnected pieces',()=>{
 const h=harness();seed(h,base,[edge(0,1)]);h.run('checkSteps()');const s=h.state();assert.deepEqual(s.correct,['0','1']);assert.equal(s.stageErrorId,null);assert.equal(s.livesRemaining,5);
});
test('empty edges and missing answer do not cost lives',()=>{
 const h=harness();seed(h,base,[]);h.run('checkSteps()');assert.equal(h.state().livesRemaining,5);h.ctx.edges=[edge(0,1)];h.ctx.solution=[];h.run('checkSteps()');assert.equal(h.state().livesRemaining,5);
});
test('zero identifier is a real error, not a falsy sentinel',()=>{
 const h=harness();seed(h,[{id:5,type:'start'},{id:0,type:'process'},{id:2,type:'end'}],[edge(5,0),edge(0,2)],[edge(5,2)]);h.run('checkSteps()');assert.equal(h.state().stageErrorId,'0');assert.deepEqual(h.state().edges,[edge(5,0)]);
});
for(const mode of ['simple','challenge'])test(`${mode}: fifth error opens modal, retry restores original activity and five lives`,()=>{
 const h=harness(mode);seed(h);h.run('for(let i=0;i<5;i++)checkSteps()');assert.equal(h.state().livesRemaining,0);assert.equal(h.$('#livesDialog').open,true);assert.equal(h.$('#checkSteps').disabled,true);
 let prevented=false;h.$('#livesDialog').cancel({preventDefault(){prevented=true}});assert.equal(prevented,true);
 h.$('#tryAgain').onclick();const s=h.state();assert.equal(s.livesRemaining,5);assert.equal(h.$('#livesDialog').open,false);assert.equal(s.stageErrorId,null);assert.deepEqual(s.correct,[]);assert.deepEqual(s.edges,[]);
 assert.deepEqual(s.nodes,mode==='simple'?base:[]);assert.deepEqual(s.poolItems,mode==='simple'?[]:base);
});
test('cycles after the error do not erase the validated prefix',()=>{
 const h=harness('challenge');seed(h,base,[edge(0,1),edge(1,3),edge(3,2),edge(2,1)]);h.run('checkSteps()');assert.deepEqual(h.state().nodes.map(n=>n.id),[0,1,3]);assert.deepEqual(h.state().edges,[edge(0,1),edge(1,3)]);
});
test('valid cycle terminates and is accepted',()=>{
 const h=harness();const edges=[edge(0,1),edge(1,2),edge(2,1)];seed(h,base,edges,edges);h.run('checkSteps()');assert.equal(h.state().livesRemaining,5);
});
test('branch descendants removed, independent correct branch preserved',()=>{
 const h=harness('challenge');const nodes=[...base,{id:4,type:'process'},{id:5,type:'process'},{id:6,type:'end'}];
 seed(h,nodes,[edge(0,1),edge(1,2),edge(1,4),edge(2,3),edge(4,5),edge(5,6)],[edge(0,1),edge(1,2),edge(2,3),edge(1,6)]);
 h.run('checkSteps()');assert.equal(h.state().stageErrorId,'4');assert.deepEqual(h.state().poolItems.map(n=>n.id),[5,6]);assert.ok(h.state().edges.some(e=>e.from===2&&e.to===3));
});
test('isolated connected component is rejected, standalone pieces are not marked',()=>{
 const h=harness();seed(h,base,[edge(2,3)]);h.run('checkSteps()');assert.equal(h.state().stageErrorId,'2');assert.equal(h.state().livesRemaining,4);
});
test('corrected answer clears previous error and all connected nodes become green',()=>{
 const h=harness();seed(h);h.run('checkSteps()');h.ctx.edges=structuredClone(h.ctx.solution);h.run('checkSteps()');assert.equal(h.state().stageErrorId,null);assert.equal(h.state().correct.length,4);assert.equal(h.state().livesRemaining,4);
});
// Browser fixtures exercise the real renderer and handlers, with a known initial attempt.
const fixtureNodes=['start','process','input','output','decision','process','end'].map((type,i)=>({id:i+1,type,text:['Início','Processo 2','Ler valor','Mostrar valor','Valor positivo?','Processo 10','Fim'][i],x:50+(i%3)*270,y:65+Math.floor(i/3)*170}));
const actual=fixtureNodes.slice(1).map((n,i)=>edge(i+1,n.id));
const answer=[edge(1,2),edge(2,3),edge(3,4),edge(4,5),edge(5,7),edge(7,6)];
fs.mkdirSync('tests/fixtures',{recursive:true});
for(const mode of ['simple','challenge']){
 const data={title:'Verificação de etapas — '+mode,instructions:'Cenário de teste: 1–5 corretos, 6 errado, 7 posterior.',layoutMode:mode,nodes:fixtureNodes,solutionEdges:answer};
 let html=student.replace('__FLUXOLAB_DATA__',JSON.stringify(data));
 html=html.replace("nodes=layoutMode==='simple'?activity.nodes.map(n=>({...n})):[]",'nodes=activity.nodes.map(n=>({...n}))');
 html=html.replace("poolItems=layoutMode==='simple'?[]:activity.nodes.map(n=>({...n}))",'poolItems=[]');
 html=html.replace('edges=[],solution=',`edges=${JSON.stringify(actual)},solution=`);
 fs.writeFileSync(`tests/fixtures/${mode}.html`,html);
}
console.log(`${checks} verificações passaram. Fixtures geradas para inspeção no navegador.`);
