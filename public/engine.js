
function csv(s){
 s=s.replace(/^\uFEFF/,'');let a=[],r=[],v='',quoted=false,closed=false;
 for(let i=0;i<=s.length;i++){
 let c=s[i];
 if(quoted){if(c==='"'){if(s[i+1]==='"'){v+=c;i++}else{quoted=false;closed=true}}else if(c===undefined)throw Error('Unclosed quote in CSV.');else v+=c;continue}
 if(c===','||c==='\n'||c==='\r'||c===undefined){
 r.push(v);v='';closed=false;if(c!==','){if(r.length>1||r[0].trim())a.push(r);r=[];if(c==='\r'&&s[i+1]==='\n')i++}
 }else if(closed)throw Error('Unexpected text after a quoted field.');
 else if(c==='"'){
   if(v)throw Error('Unexpected quote inside an unquoted field.');
   quoted=true;
 }else v+=c;
 if(r.length>80||a.length>10001)throw Error('Limit is 80 columns and 10,000 rows.')
 }
 if(a.length<2)throw Error('Include a header and at least one data row.');
 let cols=a.shift().map(x=>x.trim());
 if(!cols.every(Boolean)||new Set(cols.map(x=>x.toLowerCase())).size!==cols.length)throw Error('Give each column a unique, nonempty name.');
 if(cols.length>80||a.length>10000)throw Error('Limit is 80 columns and 10,000 rows.');
 let bad=a.findIndex(x=>x.length!==cols.length);if(bad>=0)throw Error('Check field count in record '+(bad+1)+'.');
 return {cols,rows:a}
}
function query(sql,db,trace=false){
 let tokens=sql.match(/"(?:""|[^"])*"|'(?:''|[^'])*'|[a-z_]\w*|-?\d+(?:\.\d+)?|>=|<=|<>|!=|\S/gi)||[],pos=0;
 let cursor=0,offset=tokens.map(t=>{let n=sql.indexOf(t,cursor);cursor=n+t.length;return n});
 const steps=[],ids=trace?new Map(db.rows.map((r,i)=>[r,i])):null,all=db.cols.map((_,i)=>i);
 function record(start,end,before,after,key,note,cols=all){
 if(!trace)return;
 let from=offset[start],to=offset[end-1]+tokens[end-1].length;
 steps.push({label:sql.slice(from,to).replace(/\s+/g,' '),from,to,before,after,key,note:note+(Math.max(before.length,after.length)>8?' · First 8 shown':''),cols,ids,keep:new Set(after)})
 }
 const peek=()=>tokens[pos]||'',take=x=>peek().toUpperCase()===x&&++pos,need=x=>{if(!take(x))throw Error('Expected '+x+' near '+(peek()||'end of query')+'.')};
 function column(){let key=peek().replace(/^"|"$/g,'').replaceAll('""','"');pos++;let i=db.cols.findIndex(c=>c.toLowerCase()===key.toLowerCase());if(i<0)throw Error('Unknown column “'+key+'”. Check the column list.');return i}
 need('SELECT');let idx=[];if(take('*'))idx=db.cols.map((_,i)=>i);else do{idx.push(column())}while(take(','));
 const selectEnd=pos;need('FROM');need('DATA');let rules=[];
 record(selectEnd,pos,db.rows,db.rows,null,'Read the table. # tracks the original row.');
 if(take('WHERE'))do{
 let i=column(),op=tokens[pos++],lit=tokens[pos++];
 if(!['=','!=','<>','<','>','>=','<='].includes(op)||!lit||!/^(-?\d+(?:\.\d+)?|'(?:''|[^'])*')$/.test(lit))throw Error("Use a comparison like marks >= 75 or city = 'Indore'.");
 let number=lit[0]!=="'",target=number?Number(lit):lit.slice(1,-1).replaceAll("''","'");
 rules.push({start:pos-4,end:pos,i,op,lit,ok:r=>{let v=number?Number(r[i]):r[i];if(r[i]===''||(number&&(!r[i].trim()||!Number.isFinite(v))))return false;
 return op==='='?v===target:op==='>'?v>target:op==='<'?v<target:op==='>='?v>=target:op==='<='?v<=target:v!==target}})
 if(rules.length>20)throw Error('Use up to 20 filters.');
 }while(take('AND'));
 if(new Set(idx).size!==idx.length)throw Error("Choose each output column only once.");
 let sort=-1,dir=1,limit=Infinity;
 let sortStart=pos;if(take('ORDER')){need('BY');sort=column();if(take('DESC'))dir=-1;else take('ASC')}
 let limitStart=pos;if(take('LIMIT')){if(!/^\d+$/.test(peek()))throw Error('LIMIT needs a whole number.');limit=Number(tokens[pos++]);if(!Number.isSafeInteger(limit))throw Error('LIMIT is too large.')}
 
 let limitEnd=pos;take(';');if(peek())throw Error('Unsupported expression near '+peek()+'. See SQL guide.');
 let result=db.rows;
 for(const f of rules){let old=result;result=old.filter(f.ok);record(f.start,f.end,old,result,f.i,(old.length-result.length)+' removed · '+result.length+' pass this condition')}
 let unsorted=result;
 if(sort>=0){// Blank values stay last in either direction. Never change source order.
   const numeric=result.every(r=>!r[sort].trim()||Number.isFinite(+r[sort]));
   result=result.slice().sort((a,b)=>{
     const x=a[sort], y=b[sort];
     if(!x.trim()||!y.trim()) return Number(!x.trim())-Number(!y.trim());
     return dir*(numeric?Number(x)-Number(y):x.localeCompare(y));
   })}
 if(sort>=0)record(sortStart,limitStart,unsorted,result,sort,dir<0?'Sort from highest to lowest':'Sort from lowest to highest');
 let final=result.slice(0,limit);
 if(limitStart!==limitEnd)record(limitStart,limitEnd,result,final,null,'Keep up to '+limit+' rows');
 record(0,selectEnd,final,final,null,'Return '+idx.length+' columns · '+final.length+' rows',idx);
 return {idx,rules,result:final,steps}
}

if(typeof module!=='undefined') module.exports={csv,query};

