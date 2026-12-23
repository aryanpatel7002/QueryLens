const $=id=>document.getElementById(id),sql=$('sql'),sample='name,branch,marks,attendance\nPriya,AI & DS,92,94\nAryan,AI & DS,85,72\nRiya,IT,78,88\nKabir,CSE,66,91\nMeera,CSE,88,86\nAman,IT,55,82\nIsha,AI & DS,82,90\nDev,CSE,75,81',initial='SELECT name, branch, marks, attendance\nFROM data\nWHERE marks >= 75 AND attendance >= 80\nORDER BY marks DESC;';
let db,base,last,tab,page,active,view,headers,current;
function el(tag,text,cls){let d=document.createElement(tag);d.textContent=text;if(cls)d.className=cls;return d}
function sync(){$('paint').scrollTop=$('nums').scrollTop=sql.scrollTop;$('paint').scrollLeft=sql.scrollLeft}
function highlight(){
 let p=$('paint');p.replaceChildren();let pattern=/'(?:''|[^'])*'|"(?:""|[^"])*"|\b(?:select|from|where|and|order|by|asc|desc|limit)\b|\b\d+(?:\.\d+)?\b/gi,j=0;
 for(let m of sql.value.matchAll(pattern)){p.append(sql.value.slice(j,m.index),el('span',m[0],/^['"]/.test(m[0])?'str':/^\d/.test(m[0])?'num':'kw'));j=m.index+m[0].length}
 p.append(sql.value.slice(j)+'\n');$('nums').textContent=sql.value.split('\n').map((_,i)=>i+1).join('\n');sync()
}
sql.onscroll=sync;sql.oninput=()=>{endTrace();highlight();message('Edited · Run query to update results')};sql.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();execute(true)}};
function message(s,bad=false){$('status').textContent=s;$('status').className=bad?'bad':''}
function load(d,file,statement){
 db=d;base=statement;$('filename').textContent=file;$('summary').textContent=d.rows.length+' rows · '+d.cols.length+' columns';$('schema').replaceChildren();$('uploaderror').textContent='';
 d.cols.forEach((name,i)=>{let b=el('button','','column');b.append(el('span',d.rows.every(r=>!r[i]||Number.isFinite(+r[i]))?'#':'Aa'),name);b.onclick=()=>{let value='"'+name.replaceAll('"','""')+'"';if(sql.value.length+value.length>4000)return;sql.setRangeText(value,sql.selectionStart,sql.selectionEnd,'end');sql.focus();sql.oninput()};$('schema').append(b)});
 sql.value=base;execute()
}
function execute(animate=false){endTrace();
 highlight();try{let s=sql.value,q=query(s,db,animate===true);last=s;active=q;current=q;show('results');message('✓  '+db.rows.length+' rows read  →  '+q.result.length+' returned  ·  Local query');if(animate===true)openTrace()}
 catch(e){message(e.message+'  Previous results retained.',true)}
}
function show(id){if(seq.length)endTrace();
 tab=id;page=0;current=active;for(let k of ['results','explain','impact'])$(k).classList.toggle('active',k===tab);
 let panel=$('controls');panel.replaceChildren();
 if(tab==='impact'){
 let sliders=[];let parts=last.split(/("(?:[^"]|"")*"|'(?:[^']|'')*'|(?:>=|<=|<>|!=|=|>|<)\s*-?\d+(?:\.\d+)?)/);
 parts.forEach((str,j)=>{let match=str.match(/^([=<>!]+\s*)(-?\d+(?:\.\d+)?)$/);if(!match)return;
 let k=parts.slice(0,j).join('').match(/("(?:[^"]|"")*"|\w+)\s*$/)?.[1]||'Filter',val=Number(match[2]);
 if(!Number.isSafeInteger(val)||Math.abs(val)>1000000)return;
 let label=el('label',k+' '+match[1]),range=el('input',''),out=el('strong',val);range.type='range';range.min=Math.min(0,val*2);range.max=Math.max(100,Math.abs(val)*2);range.value=val;
 range.oninput=()=>{parts[j]=match[1]+range.value;out.textContent=range.value;current=query(parts.join(''),db);page=0;refresh()};label.append(range,out);panel.append(label);sliders.push(range)});
 if(!sliders.length)panel.append(el('p','Run a query with an integer filter, such as WHERE marks >= 75.'));else{let apply=el('button','Apply to SQL');apply.onclick=()=>{let updated=sql.value;for(let j=1;j<parts.length;j+=2){let old=last.split(/("(?:[^\"]|\"\")*"|'(?:[^']|'')*'|(?:>=|<=|<>|!=|=|>|<)\s*-?\d+(?:\.\d+)?)/)[j];if(!old||old===parts[j])continue;let before=last.slice(0,last.indexOf(old)),field=before.match(/("(?:[^\"]|\"\")*"|[a-z_]\w*)\s*$/i)?.[1];if(!field)continue;let esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),op=old.match(/^(>=|<=|<>|!=|=|>|<)/)[1],value=old.slice(op.length).trim(),replacement=parts[j].slice(parts[j].match(/^(>=|<=|<>|!=|=|>|<)/)[1].length).trim(),pattern=new RegExp('('+esc(field)+'\\s*'+esc(op)+'\\s*)'+esc(value)+'(?![\\d.])','i');updated=updated.replace(pattern,'$1'+replacement)}sql.value=updated;execute()};panel.append(apply)}
 }
 refresh()
}
function refresh(){
 headers=current.idx.map(i=>db.cols[i]);view=current.result.map(r=>current.idx.map(i=>r[i]));
 if(tab==='explain'){
 let chosen=new Set(active.result);headers=['Source row','Reason',...db.cols];view=[];
 db.rows.forEach((r,j)=>{if(chosen.has(r))return;let why=active.rules.filter(f=>!f.ok(r)).map(f=>db.cols[f.i]+' '+(r[f.i]||'(empty)')+' fails '+f.op+' '+f.lit).join(' · ');view.push([j+1,why||'Outside LIMIT',...r])})
 }
 $('count').textContent=view.length+' rows'+(tab==='impact'?' ('+(view.length-active.result.length>=0?'+':'')+(view.length-active.result.length)+')':'');renderTable()
}
function renderTable(){
 let a=page*25,b=Math.min(a+25,view.length),t=el('table',''),row=t.createTHead().insertRow();
 for(let h of ['#',...headers])row.append(el('th',h));let body=t.createTBody();
 for(let j=a;j<b;j++){let tr=body.insertRow();tr.style.setProperty('--d',Math.min(j-a,7)*35+'ms');for(let v of [j+1,...view[j]]){let cell=tr.insertCell();cell.textContent=v===''?'—':v;cell.title=v}}
 $('table').replaceChildren(t);if(!view.length)$('table').append(el('p',tab==='explain'?'All rows included.':'No matching records. Try a different filter.','title'));
 $('prev').disabled=!page;$('next').disabled=b===view.length;$('info').textContent=(view.length?a+1:0)+'–'+b+' of '+view.length+(tab==='impact'?' · Preview vs. last run':'')
}
$('prev').onclick=()=>{page--;renderTable()};$('next').onclick=()=>{page++;renderTable()};
for(let k of ['results','explain','impact'])$(k).onclick=()=>show(k);
$('run').onclick=()=>execute(true);$('reset').onclick=()=>{sql.value=base;execute()};$('sample').onclick=()=>load(csv(sample),'students.csv',initial);
$('upload').onclick=()=>$('file').click();$('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;e.target.value='';try{if(f.size>2097152)throw Error('Choose a CSV up to 2 MB.');let d=csv(new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer()));load(d,f.name,'SELECT *\nFROM data\nLIMIT 100;')}catch(err){$('uploaderror').textContent=err.message}};
$('download').onclick=()=>{let quote=x=>{let s=String(x);if(/^\s*[=+@-]/.test(s)&&!/^-[\d.]+$/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};let raw=[headers,...view].map(r=>r.map(quote).join(',')).join('\r\n'),a=el('a','');a.href=URL.createObjectURL(new Blob([raw],{type:'text/csv;charset=utf-8'}));a.download='querylens-'+tab+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
$('theme').onclick=()=>{$('theme').textContent=document.body.classList.toggle('dark')?'☀':'☾'};
function modal(title,body,demo=false){$('modal').className=demo?'demo':'';$('caption').textContent=title;$('content').replaceChildren(body);$('modal').showModal()}
$('close').onclick=()=>$('modal').close();$('modal').onclose=()=>$('content').replaceChildren();
$('guide').onclick=()=>{let d=el('div','');d.append(el('p','Import one UTF-8 CSV with a header, up to 2 MB, 10,000 rows and 80 columns. The table is always called data. Click a column to insert its name.'),el('pre',initial,'example'),el('p',"Use SELECT * or named columns, FROM data, WHERE with AND, ORDER BY one column and LIMIT. Use single quotes for text and double quotes for column names. Empty cells fail filters. Blank sorting keys appear last. Joins, functions and OR are unsupported."),el('p','What if previews integer filter changes from your last run. Apply replaces the editor text. Excluded shows the reasons for omitted rows. Ctrl + Enter runs your query. Reset restores the starting query.'),el('p','The motion demo uses separate sample data. Reloading the page clears your work. CSV exports prefix formula-like text with an apostrophe.'));modal('SQL guide',d)};
$('demo').onclick=()=>{let f=el('iframe','');f.title='Original animated sample';f.srcdoc=motionExample;modal('Scholarship demo',f,true)};

