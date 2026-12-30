const by=id=>document.getElementById(id),ns="http://www.w3.org/2000/svg";let data;
function svg(tag,attrs){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n}
function show(i){
 const r=data.rows[i];if(!r)return;by("n").value=String(i);by("index").textContent=i;
 by("status").textContent=`n = ${i} · native VM receipt`;by("rec").textContent=r.recursive;by("iter").textContent=r.iterative;
 by("rows").replaceChildren(...data.rows.map(item=>{const tr=document.createElement("tr");if(item.n===i)tr.setAttribute("aria-current","true");for(const v of [item.n,item.recursive,item.iterative]){const td=document.createElement("td");td.textContent=v;tr.append(td)}return tr}));
 const root=by("plot");root.replaceChildren();const max=data.rows.at(-1).iterative;
 root.append(svg("line",{x1:30,y1:180,x2:500,y2:180,stroke:"#6b8a9a"}));
 for(const row of data.rows){const x=30+row.n*24,height=row.iterative/max*160;
 root.append(svg("rect",{x,y:180-height,width:16,height,fill:row.n===i?"#e8bd87":"#6eb8cf","data-index":row.n}));
 const tx=svg("text",{x:x+8,y:200,fill:"#bed1dc","text-anchor":"middle","font-size":10});tx.textContent=row.n;root.append(tx);}
}
try{const r=await fetch("cases.json");if(!r.ok)throw Error("No native data");data=await r.json();if(data.rows.length!==19)throw Error("Incomplete native receipts");by("source").textContent=data.source;by("hash").textContent="SHA-256: "+data.sourceSha256;
by("n").addEventListener("input",e=>show(Number(e.target.value)));by("reset").addEventListener("click",()=>show(10));show(10);
}catch(e){by("status").textContent="Native examples unavailable. Reload to retry.";by("n").disabled=by("reset").disabled=true;throw e}
