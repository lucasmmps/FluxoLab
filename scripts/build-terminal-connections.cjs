const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const previous='08-11-2026_22-48',stamp=process.argv[2];
if(!/^\d{2}-\d{2}-\d{4}_\d{2}-\d{2}$/.test(stamp||''))throw Error('Informe dd-MM-aaaa_hh-mm');
function once(text,from,to){if(text.indexOf(from)<0||text.indexOf(from)!==text.lastIndexOf(from))throw Error('Trecho não único: '+from.slice(0,80));return text.replace(from,()=>to)}
function update(html,teacher){
 const get=teacher?'getNode':'get',source=teacher?'connectSource':'source',reconnect=teacher?'reconnectEdgeMode':'reconnectMode';
 const start=html.indexOf('function connectionSlot('),end=html.indexOf('function renderEdgeDelete()',start);
 if(start<0||end<0)throw Error('Helpers ausentes');
 const helper=`function connectionSlot(from,label){return ${get}(from)?.type==='decision'?(label||'Verdadeiro'):''}
function canStartConnection(id){
 const node=${get}(id);
 if(!node)return false;
 if(node.type==='end'){toast('Blocos Fim não podem iniciar conexões.');return false}
 return true;
}
// Uma transação: validar primeiro, depois substituir as conexões conflitantes.
// Nenhuma seta é alterada enquanto o usuário ainda está arrastando.
function putConnection(candidate,editingIndex){
 const edge={...candidate},from=${get}(edge.from),to=${get}(edge.to);
 if(!from||!to)return false;
 if(!canStartConnection(edge.from))return false;
 if(to.type==='start'){toast('Blocos Início não podem receber conexões.');return false}
 if(edge.from===edge.to){toast('Escolha uma peça diferente da origem.');return false}
 if(from.type==='decision'&&!edge.label){
  const choice=prompt('Qual saída da decisão? Digite V para Verdadeiro ou F para Falso.','V');
  if(choice===null)return false;
  if(!/^[vf]$/i.test(choice.trim())){toast('Use V ou F para escolher a saída.');return false}
  edge.label=choice.trim().toUpperCase()==='F'?'Falso':'Verdadeiro';
 }
 if(from.type!=='decision')edge.label='';
 const slot=connectionSlot(edge.from,edge.label);
 const conflicts=edges.filter((e,i)=>i===editingIndex||e.to===edge.to||(e.from===edge.from&&connectionSlot(e.from,e.label)===slot));
 if(conflicts.length===1&&conflicts[0].from===edge.from&&conflicts[0].to===edge.to&&connectionSlot(edge.from,conflicts[0].label)===slot){
  selectedEdge=edges.indexOf(conflicts[0]);toast('Essa conexão já existe.');return true;
 }
 ${teacher?'recordUndo();':''}
 edges=edges.filter((e,i)=>i!==editingIndex&&e.to!==edge.to&&!(e.from===edge.from&&connectionSlot(e.from,e.label)===slot));
 edges.push(edge);selectedEdge=edges.length-1;
 ${teacher?'saveLocal();':''}
 toast(conflicts.length?'Conexão reconectada':'Seta conectada.');
 return true;
}
// Ao carregar dados antigos ou mudar tipos, a última conexão válida prevalece.
function normalizeConnections(list){
 const result=[];
 for(const item of list){
  const from=${get}(item.from),to=${get}(item.to);
  if(!from||!to||from.type==='end'||to.type==='start'||item.from===item.to)continue;
  const edge={...item,label:from.type==='decision'?(item.label||'Verdadeiro'):''};
  for(let i=result.length-1;i>=0;i--){const old=result[i];if(old.to===edge.to||(old.from===edge.from&&connectionSlot(old.from,old.label)===connectionSlot(edge.from,edge.label)))result.splice(i,1)}
  result.push(edge);
 }
 return result;
}
`;
 html=html.slice(0,start)+helper+html.slice(end);
 html=once(html,"})}else{const handle=document.createElement('button');handle.type='button';handle.className='connector-handle';","})}else if(n.type!=='end'){const handle=document.createElement('button');handle.type='button';handle.className='connector-handle';");
 html=once(html,"function startArrowDrag(e,id,label=''){if(e.button!==0)return;e.preventDefault();e.stopPropagation();drag=null;","function startArrowDrag(e,id,label=''){if(e.button!==0)return;e.preventDefault();e.stopPropagation();if(!canStartConnection(id))return;drag=null;");
 html=html.replace("if(target&&Number(target.dataset.id)!==arrowDrag.from)target.classList.add('drop-target');",`if(target&&Number(target.dataset.id)!==arrowDrag.from&&${get}(Number(target.dataset.id))?.type!=='start')target.classList.add('drop-target');`);
 const up=html.indexOf("window.addEventListener('pointerup',e=>"),targetStart=html.indexOf('if(target){',up),targetEnd=html.indexOf('}else toast(editingIndex',targetStart);
 if(up<0||targetStart<0||targetEnd<0)throw Error('Handler de soltura ausente');
 html=html.slice(0,targetStart)+"if(target){putConnection({from,to:Number(target.dataset.id),label:arrowDrag.label||''},editingIndex)"+html.slice(targetEnd);
 const clickStart=html.indexOf(teacher?'function onNodeClick(e)':'function click(e)'),clickEnd=html.indexOf(teacher?'function onNodeDoubleClick(e)':"window.addEventListener('pointermove'",clickStart);
 if(clickStart<0||clickEnd<0)throw Error('Handler de clique ausente');
 html=html.slice(0,clickStart)+`function ${teacher?'onNodeClick':'click'}(e){
 e.stopPropagation();const id=Number(e.currentTarget.dataset.id);
 if(${reconnect}&&selectedEdge!==null){
  const edge=edges[selectedEdge];if(!edge)return;
  if(putConnection({...edge,to:id},selectedEdge)){${reconnect}=false}
  render();return;
 }
 if(connectMode){
  if(${source}===null){if(!canStartConnection(id))return;${source}=id;${teacher?'selected=id;':''}render();toast('Agora clique na peça de destino.')}
  else if(${source}===id){${source}=null;render();toast('Conexão cancelada.')}
  else{if(putConnection({from:${source},to:id})){${source}=null}render()}
  return;
 }
 ${teacher?'selected=id;':''}selectedEdge=null;
 document.querySelectorAll('.node').forEach(el=>el.classList.toggle('selected',Number(el.dataset.id)===id));
 ${teacher?"$('#deleteNodeBtn').disabled=mode!=='teacher'||selected===null;":''}
 renderEdges();updateEdgeControls();
}
`+html.slice(clickEnd);
 if(teacher){
  html=once(html,'edges=state.edges.map(e=>({...e}));','edges=normalizeConnections(state.edges);');
  html=once(html,'solutionEdges=edges.map(x=>({...x}));','edges=normalizeConnections(edges);solutionEdges=edges.map(x=>({...x}));');
  html=once(html,'edges=Array.isArray(d.edges)?d.edges:[];','edges=normalizeConnections(Array.isArray(d.edges)?d.edges:[]);');
  html=once(html,'n.type=type;if(n.text===shapeLabel(previousType))','n.type=type;edges=normalizeConnections(edges);selectedEdge=null;if(n.text===shapeLabel(previousType))');
 }
 return html;
}
const dir=`FluxoLab-Educador_${stamp}`;
const student=update(fs.readFileSync(`FluxoLab-Educador_${previous}/FluxoLab-Aluno_${previous}.html`,'utf8'),false);
let teacher=update(fs.readFileSync(`FluxoLab-Educador_${previous}/FluxoLab-Educador_${previous}.html`,'utf8'),true);
teacher=teacher.replace(/(const studentTemplate=.*?atob\(")[A-Za-z0-9+/=]+("\))/,(_,a,b)=>a+Buffer.from(student).toString('base64')+b);
for(const html of [student,teacher])for(const [,script]of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(script);
fs.mkdirSync(dir);
fs.writeFileSync(path.join(dir,`FluxoLab-Aluno_${stamp}.html`),student);
fs.writeFileSync(path.join(dir,`FluxoLab-Educador_${stamp}.html`),teacher);
console.log(dir);
