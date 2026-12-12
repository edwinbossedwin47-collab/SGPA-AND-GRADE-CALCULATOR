const DEFAULT_SCALE=[[90,"O",10],[80,"A+",9],[70,"A",8],[60,"B+",7],[50,"B",6],[45,"C",5],[40,"P",4],[0,"F",0]];
let scale=DEFAULT_SCALE.map(r=>r.slice());
const $=id=>document.getElementById(id);
const body=$("body");

function addRow(name="",marks="",credits=""){
  const tr=document.createElement("tr");
  tr.innerHTML='<td><input class="n" placeholder="Subject name" value="'+name+'"></td>'+
  '<td><input class="m" type="number" min="0" step="any" placeholder="e.g. 78" value="'+marks+'"></td>'+
  '<td><input class="c" type="number" min="0" step="any" placeholder="e.g. 3" value="'+credits+'"></td>'+
  '<td class="g">–</td><td class="gp">–</td><td class="x"><button class="del" title="Remove">✕</button></td>';
  tr.querySelectorAll("input").forEach(i=>i.addEventListener("input",calc));
  tr.querySelector(".del").addEventListener("click",()=>{tr.remove();calc();});
  body.appendChild(tr);
}

function gradeFor(p){
  const s=[...scale].sort((a,b)=>b[0]-a[0]);
  for(const r of s){ if(p>=r[0]) return {g:r[1],p:r[2]}; }
  return {g:"F",p:0};
}

function calc(){
  const max=parseFloat($("maxm").value)||100;
  let tc=0,tp=0,tm=0,tmax=0,err="",n=0,anyF=false;
  body.querySelectorAll("tr").forEach(tr=>{
    const m=parseFloat(tr.querySelector(".m").value);
    const c=parseFloat(tr.querySelector(".c").value);
    const gc=tr.querySelector(".g"),pc=tr.querySelector(".gp");
    gc.textContent="–";pc.textContent="–";gc.classList.remove("fail");
    if(isNaN(m)||isNaN(c)) return;
    if(m<0||m>max){err="Marks must be between 0 and "+max+".";return;}
    if(c<=0){err="Credits must be greater than 0.";return;}
    const r=gradeFor(m/max*100);
    gc.textContent=r.g;pc.textContent=r.p;
    if(r.p===0){gc.classList.add("fail");anyF=true;}
    tc+=c;tp+=c*r.p;tm+=m*c;tmax+=max*c;n++;
  });
  $("err").textContent=err;
  $("cred").textContent=tc||0;
  if(!tc){$("sgpa").textContent="–";$("ogrd").textContent="–";$("pct").textContent="–";$("msg").textContent="Fill in marks and credits for at least one subject.";return;}
  const sg=tp/tc;
  $("sgpa").textContent=sg.toFixed(2);
  $("pct").textContent=(tm/tmax*100).toFixed(1)+"%";
  const top=Math.max(...scale.map(r=>r[2]));
  const og=[...scale].sort((a,b)=>b[2]-a[2]).find(r=>sg>=r[2]-0.5+0.0001&&r[2]>0)||scale.find(r=>r[2]===0)||["","–",0];
  $("ogrd").textContent=og[1];
  $("msg").textContent=(anyF?"You have at least one failing subject. ":"")+"SGPA = Σ(credits × grade points) ÷ Σ credits = "+tp.toFixed(1)+" ÷ "+tc+" over "+n+" subject"+(n>1?"s":"")+".";
}

function renderScale(){
  const t=$("scale");t.innerHTML="";
  scale.forEach((r,i)=>{
    const tr=document.createElement("tr");
    tr.innerHTML='<td><input type="number" value="'+r[0]+'"></td><td><input value="'+r[1]+'"></td><td><input type="number" step="any" value="'+r[2]+'"></td>';
    const ins=tr.querySelectorAll("input");
    ins[0].addEventListener("input",()=>{scale[i][0]=parseFloat(ins[0].value)||0;calc();});
    ins[1].addEventListener("input",()=>{scale[i][1]=ins[1].value;calc();});
    ins[2].addEventListener("input",()=>{scale[i][2]=parseFloat(ins[2].value)||0;calc();});
    t.appendChild(tr);
  });
}

$("add").addEventListener("click",()=>addRow());
$("maxm").addEventListener("input",calc);
$("reset").addEventListener("click",()=>{body.innerHTML="";for(let i=0;i<5;i++)addRow();calc();});
$("defscale").addEventListener("click",()=>{scale=DEFAULT_SCALE.map(r=>r.slice());renderScale();calc();});

for(let i=0;i<5;i++)addRow();
renderScale();calc();
