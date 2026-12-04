const fs = require('node:fs');
const path = require('node:path');
const stamp = process.argv[2];
if (!/^\d{2}-\d{2}-\d{4}_\d{2}-\d{2}$/.test(stamp || '')) throw Error('Informe dd-MM-aaaa_hh-mm');
const previous = 'FluxoLab-Educador_08-11-2026_21-19';
const target = `FluxoLab-Educador_${stamp}`;
let student = fs.readFileSync(path.join(previous, 'FluxoLab-Aluno_08-11-2026_21-19.html'), 'utf8');
let teacher = fs.readFileSync(path.join(previous, 'FluxoLab-Educador_08-11-2026_21-19.html'), 'utf8');
function replaceOnce(source, from, to) {
  if (!source.includes(from) || source.indexOf(from) !== source.lastIndexOf(from)) throw Error('Trecho não é único: ' + from.slice(0, 100));
  return source.replace(from, () => to);
}
student = replaceOnce(student,
  '.node.stage-error::before{animation:stageErrorPulse .7s ease-in-out infinite!important;background:#ef4444!important;filter:drop-shadow(0 0 5px #ef4444)}\n@keyframes stageErrorPulse{0%,100%{opacity:1}50%{opacity:.25}}',
  `.node.stage-error{--stage-color:#dc2626}
.node.stage-correct{--stage-color:#16a34a}
.node.stage-error::before,.node.stage-correct::before{background:var(--stage-color)!important;animation:stageFeedbackPulse .9s ease-in-out infinite!important}
.node .stage-feedback{position:absolute;left:0;bottom:calc(100% + 6px);z-index:8;color:var(--stage-color);font-size:13px;font-weight:800;line-height:1.2;white-space:nowrap;pointer-events:none;text-shadow:0 0 3px #fff,0 0 5px #fff;animation:stageFeedbackPulse .9s ease-in-out infinite}
@keyframes stageFeedbackPulse{0%,100%{opacity:1}50%{opacity:.3}}
@media(prefers-reduced-motion:reduce){.node.stage-error::before,.node.stage-correct::before,.node .stage-feedback{animation:none!important}}
.lives-dialog{width:min(420px,calc(100vw - 32px));padding:30px;border:1px solid #e2e8f0;border-radius:18px;color:var(--ink);background:#fff;box-shadow:0 20px 70px #17203340;text-align:center}
.lives-dialog::backdrop{background:#17203380}
.lives-dialog p{margin:0 0 24px;font-size:20px;line-height:1.5;font-weight:650}
.lives-dialog button{min-height:44px;padding:11px 22px}`);
student = replaceOnce(student, '<script>', `<dialog id="livesDialog" class="lives-dialog" aria-labelledby="livesMessage"><p id="livesMessage">Suas vidas acabaram e a atividade será reiniciada</p><button id="tryAgain" type="button" class="primary" autofocus>Tentar novamente</button></dialog>\n<script>`);
student = replaceOnce(student, "if(String(n.id)===String(stageErrorId))el.classList.add('stage-error');", 'applyStageFeedback(el,n.id);');
const resetStart = student.indexOf("$('#reset').onclick=()=>{");
const stateStart = student.indexOf('let livesRemaining=5,stageErrorId=null;');
if (resetStart < 0 || stateStart < resetStart) throw Error('Reset não encontrado');
student = student.slice(0, resetStart) + "$('#reset').onclick=restartActivity;\n" + student.slice(stateStart);
const end = student.indexOf("$('#check').onclick=", resetStart);
student = student.slice(0, student.indexOf('let livesRemaining=5,stageErrorId=null;')) + `let livesRemaining=5,stageErrorId=null,stageCorrectIds=new Set();
const livesDialog=$('#livesDialog');
function updateLives(){
 const el=$('#livesDisplay');
 el.innerHTML=Array.from({length:5},(_,i)=>'<span class="life-heart'+(i>=livesRemaining?' lost':'')+'" aria-hidden="true">♥</span>').join('');
 el.setAttribute('aria-label',livesRemaining+' de 5 vidas restantes');
 $('#checkSteps').disabled=livesRemaining===0;
}
function applyStageFeedback(el,id){
 const key=String(id),wrong=stageErrorId!==null&&key===String(stageErrorId);
 if(!wrong&&!stageCorrectIds.has(key))return;
 el.classList.add(wrong?'stage-error':'stage-correct');
 const label=document.createElement('span');
 label.className='stage-feedback';label.textContent=wrong?'Errado':'Certo';el.appendChild(label);
}
function clearStageFeedback(){stageErrorId=null;stageCorrectIds=new Set()}
function clearInteraction(){
 cleanupNodeDragPreview();poolDrag?.ghost?.remove();
 drag=null;poolDrag=null;arrowDrag=null;pendingEdgeDrag=null;panDrag=null;
 connectMode=false;source=null;selectedEdge=null;reconnectMode=false;
 canvas.classList.remove('panning','receiving-piece');closeNodeContextMenu();
}
function restartActivity(){
 clearInteraction();clearStageFeedback();livesRemaining=5;updateLives();
 nodes=layoutMode==='simple'?original.map(n=>({...n})):[];
 poolItems=layoutMode==='simple'?[]:original.map(n=>({...n}));edges=[];
 if(livesDialog.open)livesDialog.close();
 render();$('#checkSteps').focus();
 toast(layoutMode==='simple'?'Atividade reiniciada! As peças voltaram às posições iniciais.':'Atividade reiniciada! Todas as peças voltaram ao painel.');
}
function showLivesDialog(){if(!livesDialog.open)livesDialog.showModal()}
livesDialog.addEventListener('cancel',e=>e.preventDefault());
$('#tryAgain').onclick=restartActivity;

// Percurso em largura a partir de Início. A primeira conexão inválida encerra
// a conferência; apenas o prefixo já validado recebe a indicação verde.
function analyzeStages(currentNodes,currentEdges,answer,originalNodes){
 const expected=new Set(answer.map(e=>String(e.from)+'>'+String(e.to)));
 const used=new Set(currentNodes.map(n=>String(n.id)));
 const connected=new Set(currentEdges.flatMap(e=>[String(e.from),String(e.to)]));
 const byFrom=new Map();
 for(const e of currentEdges){const id=String(e.from);if(!byFrom.has(id))byFrom.set(id,[]);byFrom.get(id).push(e)}
 const queue=originalNodes.filter(n=>n.type==='start'&&used.has(String(n.id))&&connected.has(String(n.id))).map(n=>String(n.id));
 const correct=new Set(queue),visited=new Set();let bad=null;
 for(let i=0;i<queue.length&&bad===null;i++){
  const from=queue[i];if(visited.has(from))continue;visited.add(from);
  for(const e of byFrom.get(from)||[]){
   const to=String(e.to);
   if(!expected.has(from+'>'+to)||!used.has(to)){bad=to;break}
   correct.add(to);if(!visited.has(to))queue.push(to);
  }
 }
 if(bad===null){
  const isolated=currentNodes.find(n=>connected.has(String(n.id))&&!visited.has(String(n.id)));
  if(isolated)bad=String(isolated.id);
 }
 if(bad!==null)correct.delete(bad);
 return{bad,correct};
}
// Não atravessar o prefixo correto impede que ciclos removam etapas anteriores.
function downstreamIds(bad,currentEdges,protectedIds){
 const descendants=new Set(),queue=[String(bad)],visited=new Set();
 for(let i=0;i<queue.length;i++){
  const from=queue[i];if(visited.has(from))continue;visited.add(from);
  for(const e of currentEdges){
   if(String(e.from)!==from)continue;const to=String(e.to);
   if(to===String(bad)||protectedIds.has(to))continue;
   if(!descendants.has(to)){descendants.add(to);queue.push(to)}
  }
 }
 return descendants;
}
function trimAfterError(bad,correct){
 const descendants=downstreamIds(bad,edges,correct);
 const cutSources=new Set([String(bad),...descendants]);
 if(layoutMode==='challenge'){
  const available=new Set(poolItems.map(n=>String(n.id)));
  for(const n of nodes){if(descendants.has(String(n.id))&&!available.has(String(n.id))){poolItems.push({...n});available.add(String(n.id))}}
  nodes=nodes.filter(n=>!descendants.has(String(n.id)));
  edges=edges.filter(e=>!cutSources.has(String(e.from))&&!descendants.has(String(e.to)));
 }else{
  edges=edges.filter(e=>!cutSources.has(String(e.from)));
 }
}
function checkSteps(){
 if(livesRemaining===0){showLivesDialog();return}
 clearStageFeedback();
 if(!solution.length){render();toast('Esta atividade não tem gabarito configurado.');return}
 if(!edges.length){render();toast('Conecte pelo menos duas peças antes de conferir as etapas.');return}
 const result=analyzeStages(nodes,edges,solution,original);
 stageCorrectIds=result.correct;stageErrorId=result.bad;
 clearInteraction();
 if(result.bad!==null){
  trimAfterError(result.bad,result.correct);livesRemaining--;updateLives();render();
  if(livesRemaining===0){clearTimeout(timer);$('#toast').classList.add('hide');showLivesDialog()}
  else toast('Etapa incorreta! Você perdeu uma vida. Restam '+livesRemaining+'.');
 }else{render();toast('Muito bem! As etapas conectadas até agora estão corretas.')}
}
$('#checkSteps').onclick=checkSteps;
updateLives();

` + student.slice(end);
teacher = teacher.replace(/(const studentTemplate=new TextDecoder\(\)\.decode\(Uint8Array\.from\(atob\(")[A-Za-z0-9+/=]+("\))/,
  (_, start, finish) => start + Buffer.from(student).toString('base64') + finish);
if (!teacher.includes(Buffer.from(student).toString('base64'))) throw Error('Template não sincronizado');
fs.mkdirSync(target); // Recusa sobrescrever uma versão existente.
fs.writeFileSync(path.join(target, `FluxoLab-Aluno_${stamp}.html`), student);
fs.writeFileSync(path.join(target, `FluxoLab-Educador_${stamp}.html`), teacher);
console.log(target);
