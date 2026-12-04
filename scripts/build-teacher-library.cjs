const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const previous='08-11-2026_23-16',stamp=process.argv[2];
if(!/^\d{2}-\d{2}-\d{4}_\d{2}-\d{2}$/.test(stamp||''))throw Error('Informe dd-MM-aaaa_hh-mm');
const read=role=>fs.readFileSync(`FluxoLab-Educador_${previous}/FluxoLab-${role}_${previous}.html`,'utf8');
let student=read('Aluno'),teacher=read('Educador');const originalStudent=student;
function once(text,from,to){if(!text.includes(from)||text.indexOf(from)!==text.lastIndexOf(from))throw Error('Trecho não único: '+from.slice(0,100));return text.replace(from,()=>to)}
// Aluno: a biblioteca e suas animações permanecem intactas. Só acrescenta seleção/Delete.
student=once(student,'selectedEdge=null,reconnectMode=false,drag=null','selectedEdge=null,selectedNode=null,reconnectMode=false,drag=null');
student=once(student,"el.className='node '+n.type+(source===n.id?' source':'');","el.className='node '+n.type+(source===n.id?' source':'')+(selectedNode===n.id?' selected':'');");
student=once(student,"selectedEdge=null;\n document.querySelectorAll('.node')","selectedEdge=null;selectedNode=id;\n document.querySelectorAll('.node')");
student=once(student,'function showNodeContextMenu(id,x,y){contextNodeId=id;','function showNodeContextMenu(id,x,y){selectedNode=id;contextNodeId=id;');
student=once(student,'const [piece]=nodes.splice(index,1);','const [piece]=nodes.splice(index,1);if(selectedNode===id)selectedNode=null;');
student=once(student,'function clearInteraction(){','function clearInteraction(){\n selectedNode=null;');
student=student.replaceAll('selectedEdge=index;', 'selectedEdge=index;selectedNode=null;');
student=once(student,'edges.push(edge);selectedEdge=edges.length-1;','edges.push(edge);selectedEdge=edges.length-1;selectedNode=null;');
student=once(student,"if(e.target===canvas){selectedEdge=null;reconnectMode=false;render()}","if(e.target===canvas||e.target===world||e.target===edgeSvg){selectedNode=null;selectedEdge=null;reconnectMode=false;render()}");
student=once(student,"document.addEventListener('keydown',e=>{if(e.key!=='Delete'&&e.key!=='Backspace')return;if(e.target.matches('input,textarea,select,[contenteditable=true]'))return;if(selectedEdge!==null){e.preventDefault();deleteSelectedEdge()}});",`document.addEventListener('keydown',handleStudentDelete);
function handleStudentDelete(e){
 if(e.key!=='Delete'&&e.key!=='Backspace')return;
 if(e.target.closest('input,textarea,select,[contenteditable=true]')||livesDialog.open)return;
 if(selectedEdge!==null){e.preventDefault();deleteSelectedEdge();return}
 if(e.key==='Delete'&&layoutMode==='challenge'&&selectedNode!==null){e.preventDefault();removeNodeToPool(selectedNode)}
}`);

// Copia somente estilos da biblioteca, fantasmas e feedback de exclusão do Aluno.
function libraryCSS(css){
 css=css.replace(/\/\*[\s\S]*?\*\//g,'');let result='',pos=0;
 while(pos<css.length){const open=css.indexOf('{',pos);if(open<0)break;let depth=1,end=open+1;for(;end<css.length&&depth;end++){if(css[end]==='{')depth++;if(css[end]==='}')depth--}
  const selector=css.slice(pos,open).trim(),body=css.slice(open+1,end-1);pos=end;
  if(selector.startsWith('@media')){const nested=libraryCSS(body);if(nested)result+=selector+'{'+nested+'}\n';continue}
  if(selector.startsWith('@keyframes')){if(/deletePoolPulse|deleteXPulse/.test(selector))result+=selector+'{'+body+'}\n';continue}
  const selectors=selector.split(',').filter(s=>/\.(pool-|category-|drag-ghost|node-delete-ghost|delete-x-overlay)|#canvas\.receiving-piece|\.node\.delete-drag-source/.test(s)&&!s.includes('pool-index')&&!s.includes('pool-piece-holder'));
  if(selectors.length)result+=selectors.join(',')+'{'+body+'}\n';
 }
 return result;
}
const css=libraryCSS(originalStudent.match(/<style>([\s\S]*?)<\/style>/)[1])+`
.workspace{grid-template-columns:300px minmax(0,1fr)}
#teacherPool{margin-bottom:14px}#teacherPool .pool-list{max-height:510px}
#teacherPool .pool-heading{padding:12px}#teacherPool .pool-heading span{display:block;font-size:12px;color:var(--muted);line-height:1.4;margin-top:4px}
#teacherPool .pool-content{grid-template-columns:66px minmax(0,1fr)}
#teacherPool .pool-piece.input,#teacherPool .pool-piece.output{clip-path:none}
.node.landing{will-change:transform}
@media(max-width:760px){.workspace{grid-template-columns:1fr}#teacherPool .pool-list{max-height:380px}}
`;
teacher=once(teacher,'</style>',css+'</style>');
const toolbarStart=teacher.indexOf('<div class="side-title">ADICIONAR PEÇA</div>'),toolbarEnd=teacher.indexOf('<div style="height:12px"></div>',toolbarStart);
if(toolbarStart<0||toolbarEnd<0)throw Error('Botões antigos ausentes');
teacher=teacher.slice(0,toolbarStart)+`<section id="teacherPool" class="pool-panel" aria-label="Biblioteca de categorias"><div class="pool-heading"><strong>Biblioteca de blocos</strong><span>Arraste uma categoria para criar uma peça. Você pode usá-la quantas vezes quiser.</span></div><div class="pool-content"><nav id="poolCategoryNav" class="pool-category-nav" aria-label="Atalhos para categorias de peças"></nav><div id="poolList" class="pool-list"></div></div><p class="pool-drop-hint">Arraste uma peça do quadro para cá para excluí-la.</p></section><div class="hint" id="sideHint">Selecione uma peça e pressione Delete para excluir. Duplo clique edita o texto; botão direito ou toque prolongado abre o menu.</div>`+teacher.slice(toolbarEnd);
teacher=once(teacher,"document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>addNode(b.dataset.add)));",'');
teacher=once(teacher,"document.querySelectorAll('[data-add]').forEach(b=>b.disabled=mode!=='teacher');",'');
teacher=once(teacher,'type,text:shapeLabel(type),x:position?', 'type,text:teacherCategoryText(type),x:position?');
teacher=once(teacher,"toast('Peça adicionada. Clique uma vez para selecionar ou dê duplo clique para editar o texto.')}","toast('Peça adicionada. Clique uma vez para selecionar ou dê duplo clique para editar o texto.');return n}");
// Reaproveita as mesmas funções de fantasma, dimensões e efeitos do Desafio.
const ghostHelpers=originalStudent.slice(originalStudent.indexOf('function poolRectContains('),originalStudent.indexOf('function renderPool('));
let libraryRender=originalStudent.slice(originalStudent.indexOf('function renderPool('),originalStudent.indexOf('function placePoolPiece('));
const badgeStart=libraryRender.indexOf("const indexBadge=document.createElement('span');"),badgeEnd=libraryRender.indexOf("if(piece.type==='decision')",badgeStart);
libraryRender=libraryRender.slice(0,badgeStart)+libraryRender.slice(badgeEnd);
libraryRender=libraryRender.replace("'Peça número '+fixedPoolIndex.get(String(piece.id))+': '+piece.text+'. Arraste para a área de montagem'","'Adicionar '+piece.text+'. Arraste para a área de montagem'");
libraryRender=libraryRender.replace("$('#poolCount').textContent=poolItems.length+' peça'+(poolItems.length===1?'':'s')+' restante'+(poolItems.length===1?'':'s')",'');
libraryRender=libraryRender.replace("if(e.button!==0)return;e.preventDefault();", "if(e.button!==0||mode!=='teacher')return;e.preventDefault();");
libraryRender=libraryRender.replace("placePoolPiece(piece.id,canvas.clientWidth/2,canvas.clientHeight/2)","placePoolPiece(piece.id,canvas.getBoundingClientRect().left+canvas.clientWidth/2,canvas.getBoundingClientRect().top+canvas.clientHeight/2)");
const libraryCode=`
// Biblioteca do Educador: seis protótipos permanentes, sem índices e sem consumo.
const poolPanel=$('#teacherPool');let poolDrag=null;
const poolCategories=[{type:'start',label:'Início'},{type:'process',label:'Processo'},{type:'input',label:'Entrada de Dados'},{type:'output',label:'Saída de Dados'},{type:'decision',label:'Decisão'},{type:'end',label:'Fim'}];
const poolItems=poolCategories.map(c=>({id:c.type,type:c.type,text:c.label}));
function teacherCategoryText(type){return poolCategories.find(c=>c.type===type)?.label||shapeLabel(type)}
${ghostHelpers}
${libraryRender}
function placePoolPiece(id,clientX,clientY,sourceRect=null,ghost=null){
 const piece=poolItems.find(p=>p.id===id);if(mode!=='teacher'||!piece){ghost?.remove();return}
 const rect=canvas.getBoundingClientRect();
 const n=addNode(piece.type,{x:(clientX-rect.left-panX)/zoom-80,y:(clientY-rect.top-panY)/zoom-32});
 if(!n){ghost?.remove();return}
 const el=document.querySelector('.node[data-id="'+n.id+'"]');
 if(el&&sourceRect){
  const target=el.getBoundingClientRect(),sx=sourceRect.width/Math.max(1,target.width),sy=sourceRect.height/Math.max(1,target.height),dx=(sourceRect.left-target.left)/zoom,dy=(sourceRect.top-target.top)/zoom;
  el.style.transition='none';el.style.transformOrigin='top left';el.style.transform='translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')';el.classList.add('landing');ghost?.remove();
  requestAnimationFrame(()=>{el.style.transition='transform 420ms cubic-bezier(.2,.8,.2,1)';el.style.transform='translate(0,0) scale(1,1)'});
  el.addEventListener('transitionend',()=>{el.style.transition='';el.style.transform='';el.style.transformOrigin='';el.classList.remove('landing')},{once:true});
 }else ghost?.remove();
}
function updateTeacherDeletePreview(e){
 if(mode!=='teacher'||!drag?.moved)return false;
 if(poolRectContains(e.clientX,e.clientY)){
  makeNodeDeleteGhost();drag.overPool=true;fitDeleteGhostToPool(e);setDeleteDragPreview(true);return true;
 }
 if(drag.overPool){drag.overPool=false;setDeleteDragPreview(false);drag.ghost?.remove();drag.ghost=null;drag.el.classList.remove('delete-drag-source')}
 return false;
}
function finishTeacherNodeDrag(e){
 if(!drag)return;
 const p=drag,remove=mode==='teacher'&&p.moved&&poolRectContains(e.clientX,e.clientY);
 cleanupNodeDragPreview();drag=null;
 if(remove){
  if(p.historyBefore)pushUndoSnapshot(p.historyBefore);else recordUndo();
  nodes=nodes.filter(n=>n.id!==p.id);edges=edges.filter(edge=>edge.from!==p.id&&edge.to!==p.id);
  selected=null;selectedEdge=null;connectSource=null;reconnectEdgeMode=false;render();saveLocal();toast('Peça removida.');
 }else if(p.moved){if(mode==='teacher'&&p.historyBefore)pushUndoSnapshot(p.historyBefore);saveLocal()}
}
function cancelLibraryDrag(){
 if(poolDrag){poolDrag.el.classList.remove('dragging');poolDrag.ghost?.remove();poolDrag=null}
 canvas.classList.remove('receiving-piece');
 if(drag){const n=getNode(drag.id);if(n){n.x=drag.nodeX;n.y=drag.nodeY}cleanupNodeDragPreview();drag=null;render()}
}
window.addEventListener('pointercancel',cancelLibraryDrag);
document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelLibraryDrag()});
`;
teacher=once(teacher,'function shapeLabel(',libraryCode+'\nfunction shapeLabel(');
teacher=once(teacher,"historyBefore:mode==='teacher'?snapshotState():null}","historyBefore:mode==='teacher'?snapshotState():null,el:e.currentTarget,offsetX:e.clientX-e.currentTarget.getBoundingClientRect().left,offsetY:e.clientY-e.currentTarget.getBoundingClientRect().top,ghost:null,overPool:false}");
const studentMove=originalStudent.split('\n').find(l=>l.includes("window.addEventListener('pointerup',e=>"));
const poolMove=studentMove.slice(studentMove.indexOf('if(poolDrag){'),studentMove.indexOf('if(drag){'));
const upStart=studentMove.indexOf("window.addEventListener('pointerup',e=>{");
const poolUp=studentMove.slice(studentMove.indexOf('if(poolDrag){',upStart),studentMove.indexOf('if(pendingEdgeDrag){',upStart));
teacher=once(teacher,"window.addEventListener('pointermove',e=>{if(pendingEdgeDrag", "window.addEventListener('pointermove',e=>{"+poolMove+'if(pendingEdgeDrag');
teacher=once(teacher,"window.addEventListener('pointerup',e=>{if(pendingEdgeDrag", "window.addEventListener('pointerup',e=>{"+poolUp+'if(pendingEdgeDrag');
teacher=once(teacher,'if(drag.moved){n.x=drag.nodeX+dx/zoom;', 'if(updateTeacherDeletePreview(e))return;if(drag.moved){n.x=drag.nodeX+dx/zoom;');
teacher=once(teacher,"if(drag&&drag.moved){if(mode==='teacher'&&drag.historyBefore)pushUndoSnapshot(drag.historyBefore);saveLocal()}drag=null",'finishTeacherNodeDrag(e)');
teacher=once(teacher,"panDrag=null;drag=null;canvas.classList.remove('panning');", "panDrag=null;cancelLibraryDrag();canvas.classList.remove('panning');");
// Inicialização ocorre depois da instalação dos menus, que são preservados.
teacher=once(teacher,'applyViewport();\nrender();\nclearHistory();','applyViewport();\nrenderPool();\nrender();\nclearHistory();');
teacher=teacher.replace(/(const studentTemplate=.*?atob\(")[A-Za-z0-9+/=]+("\))/,(_,a,b)=>a+Buffer.from(student).toString('base64')+b);
for(const html of [student,teacher])for(const [,script]of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(script);
const dir=`FluxoLab-Educador_${stamp}`;fs.mkdirSync(dir);
for(const [role,html]of [['Aluno',student],['Educador',teacher]])fs.writeFileSync(path.join(dir,`FluxoLab-${role}_${stamp}.html`),html);
console.log(dir);
