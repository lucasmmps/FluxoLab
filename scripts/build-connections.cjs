const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const old='08-11-2026_22-00',stamp='08-11-2026_22-48',dir=`FluxoLab-Educador_${stamp}`;
function update(html){
 const teacher=html.includes('function getNode('),get=teacher?'getNode':'get';
 const helper=`
function connectionSlot(from,label){return ${get}(from)?.type==='decision'?(label||'Verdadeiro'):''}
function putConnection(edge){
 if(${get}(edge.from)?.type==='decision'&&!edge.label){
  const choice=prompt('Qual saída da decisão? Digite V para Verdadeiro ou F para Falso.','V');
  if(choice===null)return;
  if(!/^[vf]$/i.test(choice.trim())){toast('Use V ou F para escolher a saída.');return}
  edge.label=choice.trim().toUpperCase()==='F'?'Falso':'Verdadeiro';
 }
 const slot=connectionSlot(edge.from,edge.label);
 const index=edges.findIndex(e=>e.from===edge.from&&connectionSlot(e.from,e.label)===slot);
 if(index<0)edges.push(edge);else edges[index]={...edge};
}
function renderEdgeDelete(){
 world.querySelectorAll('.edge-delete-button').forEach(el=>el.remove());
 if(selectedEdge===null||!edges[selectedEdge]||arrowDrag)return;
 const edge=edges[selectedEdge],a=${get}(edge.from),b=${get}(edge.to);if(!a||!b)return;
 const tip=boundaryInfo(b,center(a)).point;
 const button=document.createElement('button');button.type='button';button.className='edge-delete-button';
 button.title='Excluir seta selecionada';button.setAttribute('aria-label','Excluir seta selecionada');
 button.textContent='×';button.style.left=(tip.x+12)+'px';button.style.top=(tip.y-13)+'px';
 button.addEventListener('pointerdown',e=>{e.stopPropagation()});
 button.addEventListener('click',e=>{e.stopPropagation();deleteSelectedEdge()});world.appendChild(button);
}
`;
 html=html.replace(/edges\.push\((\{from[^;]+?)\);/g,'putConnection($1);');
 html=html.replace('function startArrowDrag(',helper+'\nfunction startArrowDrag(');
 html=html.replace('arrowDrag={from:id,label,x:',"arrowDrag={from:id,label,editingIndex:(()=>{const i=edges.findIndex(e=>e.from===id&&connectionSlot(id,e.label)===connectionSlot(id,label));return i<0?undefined:i})(),x:");
 // Different decision outputs may share the same destination.
 html=html.replace(/ed\.from===from&&ed\.to===to/g,"ed.from===from&&ed.to===to&&connectionSlot(from,ed.label)===connectionSlot(from,arrowDrag.label)");
 html=html.replace(/ed\.from===edge\.from&&ed\.to===id/g,"ed.from===edge.from&&ed.to===id&&connectionSlot(edge.from,ed.label)===connectionSlot(edge.from,edge.label)");
 html=html.replace('edges.some(e=>e.from===source&&e.to===id)',"edges.some(e=>e.from===source&&e.to===id&&get(source)?.type!=='decision')");
 html=html.replace('edges.some(ed=>ed.from===connectSource&&ed.to===id)',"edges.some(ed=>ed.from===connectSource&&ed.to===id&&getNode(connectSource)?.type!=='decision')");
 html=html.replace('function updateEdgeControls(){','function updateEdgeControls(){renderEdgeDelete();');
 html=html.replace('</style>',`.edge-delete-button{position:absolute;z-index:12;width:26px;height:26px;padding:0;border:1px solid #dc2626;border-radius:50%;background:#fff;color:#dc2626;font:700 21px/1 system-ui;display:grid;place-items:center;box-shadow:0 2px 6px #17203325;cursor:pointer}.edge-delete-button:hover{background:#fee2e2}</style>`);
 return html;
}
let student=update(fs.readFileSync(`FluxoLab-Educador_${old}/FluxoLab-Aluno_${old}.html`,'utf8'));
let teacher=update(fs.readFileSync(`FluxoLab-Educador_${old}/FluxoLab-Educador_${old}.html`,'utf8'));
teacher=teacher.replace(/(const studentTemplate=.*?atob\(")[A-Za-z0-9+/=]+("\))/,(_,a,b)=>a+Buffer.from(student).toString('base64')+b);
for(const html of [student,teacher])for(const [,s]of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(s);
const segment=student.slice(student.indexOf('function connectionSlot'),student.indexOf('function renderEdgeDelete'));
const ctx=vm.createContext({get:id=>({type:id===2?'decision':'process'}),edges:[],prompt:()=> 'V',toast(){}});vm.runInContext(segment,ctx);
vm.runInContext("putConnection({from:1,to:3});putConnection({from:1,to:4});putConnection({from:2,to:3,label:'Verdadeiro'});putConnection({from:2,to:4,label:'Falso'});putConnection({from:2,to:5,label:'Verdadeiro'})",ctx);
assert.equal(ctx.edges.length,3);assert.equal(ctx.edges[0].to,4);assert.equal(ctx.edges[1].to,5);assert.equal(ctx.edges[2].label,'Falso');
fs.mkdirSync(dir);fs.writeFileSync(`${dir}/FluxoLab-Aluno_${stamp}.html`,student);fs.writeFileSync(`${dir}/FluxoLab-Educador_${stamp}.html`,teacher);console.log('Sintaxe, substituição por origem e independência V/F verificadas. '+dir);
