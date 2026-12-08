const $=s=>document.querySelector(s);
const dstr=d=>d.toISOString().slice(0,10),today=()=>dstr(new Date());
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return dstr(d)};
const uid=()=>Math.random().toString(36).slice(2,9);
const ST=['Nincs elkezdve','Folyamatban','Kész','Leadva'],BC=['b0','b1','b2','b3'];
const ROLE={student:'Diák',teacher:'Tanár',admin:'Adminisztrátor'};
const COL=['var(--er)','var(--wa)','var(--pr)','var(--ok)','var(--mu)'];
const GC=['var(--er)','var(--wa)','#8a6df1','var(--pr)','var(--ok)'];
const SC=['var(--mu)','var(--wa)','var(--pr)','var(--ok)'];
const VIEWS=['dash','tasks','users','system'];
const jegy=p=>p>=85?5:p>=70?4:p>=55?3:p>=40?2:1;
const f1=v=>v==null?'–':(Math.round(v*10)/10).toString().replace('.',',');
const setText=m=>Object.entries(m).forEach(([k,v])=>{$('#'+k).textContent=v});

function toast(m){const t=$('#toast');t.textContent=m;t.className='s';setTimeout(()=>t.className='',2200)}

function clone(id,d={}){
  let n=$('#'+id).content.firstElementChild.cloneNode(true);
  if(n.hasAttribute('data-wrap'))n=n.firstElementChild;
  const all=[n,...n.querySelectorAll('*')];
  all.forEach(e=>{
    const o=e.dataset;
    if(o.f&&d[o.f]!==undefined)e.textContent=d[o.f];
    if(o.c&&d[o.c])e.style.color=d[o.c];
    if(o.w&&d[o.w]!==undefined)e.style.width=d[o.w];
    if(o.cls&&d[o.cls])e.classList.add(d[o.cls]);
    if(o.act&&d.k!==undefined)e.dataset.id=d.k;
    if(o.act&&d.u!==undefined)e.dataset.u=d.u;
  });
  all.filter(e=>e.dataset.if&&!d[e.dataset.if]).forEach(e=>e.remove());
  return n;
}

function list(id,tp,rows,after){
  const c=$('#'+id),e=$('#'+id+'-e'),w=$('#'+id+'-w');
  c.replaceChildren(...rows.map(r=>{const n=clone(tp,r);if(after)after(n,r);return n}));
  if(e)e.hidden=rows.length>0;
  if(w)w.hidden=!rows.length;
}

const bars=(id,items)=>{const m=Math.max(1,...items.map(x=>x[1]));list(id,'tp-bar',items.map(([l,v])=>({l,v,w:(v/m*60)+'%'})))};

function donut(id,items){
  const c=$('#'+id),T=items.reduce((a,i)=>a+i[1],0);
  if(!T){c.replaceChildren(clone('tp-none'));return}
  const n=clone('tp-donut',{total:T}),C=2*Math.PI*40,g=n.querySelector('[data-slot=segs]');
  let o=0;
  items.forEach(([l,v,col],i)=>{
    const s=clone('tp-seg'),len=v/T*C;
    s.setAttribute('stroke',col||COL[i%5]);
    s.setAttribute('stroke-dasharray',len+' '+(C-len));
    s.setAttribute('stroke-dashoffset',-o);
    o+=len;g.append(s);
  });
  n.querySelector('[data-slot=leg]').replaceChildren(...items.map(([l,v,col],i)=>clone('tp-leg',{l,v,c:col||COL[i%5]})));
  c.replaceChildren(n);
}

function line(pts,avg){
  $('#s-line').toggleAttribute('hidden',!pts.length);
  $('#s-line-e').hidden=pts.length>0;
  if(!pts.length)return;
  const n=pts.length,X=i=>n===1?150:30+i*260/(n-1),Y=v=>120-(v-1)*25,a=$('#s-line-avg');
  a.setAttribute('y1',Y(avg));a.setAttribute('y2',Y(avg));
  $('#s-line-poly').setAttribute('points',pts.map((p,i)=>X(i)+','+Y(p[1])).join(' '));
  $('#s-line-pts').replaceChildren(...pts.map((p,i)=>{
    const c=clone('tp-pt',{t:p[0]+': '+p[1]});
    c.setAttribute('cx',X(i));c.setAttribute('cy',Y(p[1]));
    return c;
  }));
}

function seed(){
  const S=(id,t,u,st,g,c)=>({id,taskId:t,studentId:u,status:st,fileName:st==='Leadva'?'megoldas_'+t+'.pdf':'',fileSize:st==='Leadva'?150000:0,grade:g,comment:c||''});
  return{
    users:[
      {id:'u1',name:'Admin Aranka',email:'admin@studysync.hu',pass:'admin123',role:'admin'},
      {id:'u2',name:'Tóth Tamás',email:'tanar@studysync.hu',pass:'tanar123',role:'teacher'},
      {id:'u5',name:'Szabó Szilvia',email:'tanar2@studysync.hu',pass:'tanar123',role:'teacher'},
      {id:'u3',name:'Kiss Katalin',email:'diak@studysync.hu',pass:'diak123',role:'student'},
      {id:'u4',name:'Nagy Norbert',email:'diak2@studysync.hu',pass:'diak123',role:'student'},
      {id:'u6',name:'Horváth Hanna',email:'diak3@studysync.hu',pass:'diak123',role:'student'}
    ],
    tasks:[
      {id:'t1',title:'Webfejlesztés – portfólió oldal',desc:'Reszponzív HTML/CSS portfólió, zip-ben.',due:addDays(4),teacherId:'u2'},
      {id:'t2',title:'Adatbázis ER-diagram',desc:'Tervezz sémát egy könyvtári rendszerhez (PDF).',due:addDays(1),teacherId:'u2'},
      {id:'t3',title:'Projektterv és Eisenhower-mátrix',desc:'Készíts ütemtervet és B-tervet.',due:addDays(-2),teacherId:'u2'},
      {id:'t4',title:'HTML és CSS alapok',desc:'Statikus bemutatkozó oldal.',due:addDays(-21),teacherId:'u2'},
      {id:'t5',title:'JavaScript gyakorlat',desc:'DOM-kezelés és eseménykezelők.',due:addDays(-12),teacherId:'u2'},
      {id:'t6',title:'SQL lekérdezések',desc:'JOIN, GROUP BY, szűrések.',due:addDays(-7),teacherId:'u2'},
      {id:'t7',title:'Irodalom – esszé',desc:'Egy választott mű elemzése (PDF).',due:addDays(6),teacherId:'u5'}
    ],
    subs:[
      S('s1','t3','u3','Leadva',88,'Jó munka!'),S('s2','t4','u3','Leadva',72,'Rendben.'),
      S('s3','t5','u3','Leadva',91,'Kiváló!'),S('s4','t6','u3','Leadva',64,'Fejleszthető.'),
      S('s5','t4','u4','Leadva',55,'Elfogadható.'),S('s6','t5','u4','Leadva',68,'Szép előrelépés.'),
      S('s7','t6','u4','Leadva',null,''),S('s8','t3','u4','Folyamatban',null,''),
      S('s9','t4','u6','Leadva',95,'Példás!'),S('s10','t5','u6','Leadva',83,'Nagyon jó.'),
      S('s11','t6','u6','Leadva',null,''),S('s12','t1','u3','Folyamatban',null,'')
    ]
  };
}

let db;
try{db=JSON.parse(localStorage.getItem('studysync2')||'null')}catch(e){db=null}
if(!db)db=seed();
db.log=db.log||[];
const save=()=>{try{localStorage.setItem('studysync2',JSON.stringify(db))}catch(e){}};

let me=null,view='dash',editId=null,openId=null;
const F={q:'',st:'',sort:'due'};
const user=id=>db.users.find(u=>u.id===id)||{name:'?'};
const sub=(t,s)=>db.subs.find(x=>x.taskId===t&&x.studentId===s);
const stOf=(t,s)=>sub(t,s)?.status||ST[0];
const myTasks=()=>me.role==='teacher'?db.tasks.filter(t=>t.teacherId===me.id):db.tasks;
const students=()=>db.users.filter(u=>u.role==='student');

function logA(m){
  db.log.unshift({t:new Date().toLocaleString('hu-HU'),u:me?me.name:'–',m});
  db.log=db.log.slice(0,100);
}

function stats(sid,ids){
  const g=db.subs.filter(s=>s.studentId===sid&&s.grade!=null&&(!ids||ids.includes(s.taskId))),n=g.length;
  return{n,p:n?g.reduce((a,s)=>a+s.grade,0)/n:null,j:n?g.reduce((a,s)=>a+jegy(s.grade),0)/n:null};
}
const avgJegy=g=>g.length?g.reduce((a,s)=>a+jegy(s.grade),0)/g.length:null;
const statusDonut=(id,tl)=>donut(id,ST.map((s,i)=>[s,tl.reduce((a,t)=>a+students().filter(u=>stOf(t.id,u.id)===s).length,0),SC[i]]));
const gradeDonut=(id,ids)=>donut(id,[1,2,3,4,5].map(k=>[k+'-es',db.subs.filter(s=>s.grade!=null&&(!ids||ids.includes(s.taskId))&&jegy(s.grade)===k).length,GC[k-1]]));
function rank(ids){
  return students().map(u=>({u,...stats(u.id,ids),l:db.subs.filter(s=>s.studentId===u.id&&s.status==='Leadva'&&(!ids||ids.includes(s.taskId))).length}))
    .sort((a,b)=>(b.j??0)-(a.j??0));
}
const rankRows=r=>r.map((x,i)=>({i:i+1,n:x.u.name,l:x.l,p:f1(x.p),j:f1(x.j)}));

function dashStudent(){
  const ts=db.tasks,st=ts.map(t=>[t,stOf(t.id,me.id)]),open=st.filter(x=>x[1]!=='Leadva'),S=stats(me.id);
  const up=open.filter(x=>x[0].due>=today()&&x[0].due<=addDays(7)).sort((a,b)=>a[0].due.localeCompare(b[0].due));
  const gs=db.subs.filter(s=>s.studentId===me.id&&s.grade!=null)
    .map(s=>({s,t:db.tasks.find(t=>t.id===s.taskId)})).filter(x=>x.t).sort((a,b)=>a.t.due.localeCompare(b.t.due));
  setText({'s-total':ts.length,'s-open':open.length,'s-late':open.filter(x=>x[0].due<today()).length,'s-avgj':f1(S.j),'s-avgp':f1(S.p)});
  line(gs.map(x=>[x.t.title,jegy(x.s.grade)]),S.j);
  donut('s-donut',ST.map((s,i)=>[s,st.filter(x=>x[1]===s).length,SC[i]]));
  list('s-grades','tp-grade',gs.map(x=>({t:x.t.title,p:x.s.grade,j:jegy(x.s.grade),jc:GC[jegy(x.s.grade)-1],cm:x.s.comment})));
  list('s-up','tp-up',up.map(([t,s])=>({t:t.title,d:t.due,st:s,bc:BC[ST.indexOf(s)]})));
}

function dashTeacher(){
  const ts=myTasks(),ids=ts.map(t=>t.id),sts=students();
  const ss=db.subs.filter(s=>ids.includes(s.taskId)&&s.status==='Leadva'),pend=ss.filter(s=>s.grade==null);
  const gr=db.subs.filter(s=>ids.includes(s.taskId)&&s.grade!=null);
  const rate=ts.length&&sts.length?Math.round(ss.length/(ts.length*sts.length)*100):0;
  const upT=ts.filter(t=>t.due>=today()&&t.due<=addDays(7)).sort((a,b)=>a.due.localeCompare(b.due));
  setText({'t-total':ts.length,'t-sub':ss.length,'t-pend':pend.length,'t-rate':rate+'%','t-avgj':f1(avgJegy(gr))});
  bars('t-bars',ts.map(t=>{const g=db.subs.filter(s=>s.taskId===t.id&&s.grade!=null);return[t.title.slice(0,16),g.length?Math.round(g.reduce((a,s)=>a+s.grade,0)/g.length):0]}));
  gradeDonut('t-grades',ids);
  statusDonut('t-status',ts);
  list('t-pl','tp-pend',pend.map(s=>({k:s.taskId,t:user(s.studentId).name+' – '+db.tasks.find(t=>t.id===s.taskId).title})));
  list('t-rank','tp-rank',rankRows(rank(ids)));
  list('t-up','tp-upd',upT.map(t=>({t:t.title,d:t.due})));
}

function dashAdmin(){
  const gr=db.subs.filter(s=>s.grade!=null),tch=db.users.filter(u=>u.role==='teacher'),sts=students();
  const od=db.tasks.filter(t=>t.due<today()),count=r=>db.users.filter(u=>u.role===r).length;
  setText({'a-student':count('student'),'a-teacher':count('teacher'),'a-admin':count('admin'),'a-tasks':db.tasks.length,'a-subs':db.subs.length,'a-avgj':f1(avgJegy(gr))});
  donut('a-roles',['student','teacher','admin'].map((r,i)=>[ROLE[r],count(r),COL[i+1]]));
  statusDonut('a-status',db.tasks);
  gradeDonut('a-grades');
  bars('a-bars',tch.map(t=>[t.name.split(' ')[0],db.tasks.filter(x=>x.teacherId===t.id).length]));
  list('a-od','tp-od',od.map(t=>({t:t.title,tc:user(t.teacherId).name,d:t.due,n:sts.filter(u=>stOf(t.id,u.id)!=='Leadva').length+' diák'})));
  list('a-rank','tp-rank',rankRows(rank().slice(0,5)));
  list('a-log','tp-alog',db.log.slice(0,5).map(l=>({m:l.m,meta:l.u+' · '+l.t})));
}

function renderDash(){
  ['student','teacher','admin'].forEach(r=>{$('#d-'+r).hidden=r!==me.role});
  ({student:dashStudent,teacher:dashTeacher,admin:dashAdmin})[me.role]();
}

function renderTasks(){
  const stu=me.role==='student',tch=me.role==='teacher',e=db.tasks.find(t=>t.id===editId),sts=students(),q=F.q.toLowerCase();
  $('#tf').hidden=!tch;
  $('#fst').hidden=!stu;
  $('#tf-title').textContent=e?'Feladat szerkesztése':'Új feladat';
  $('#tf-btn').textContent=e?'Mentés':'Létrehozás';
  $('#tf-cancel').hidden=!e;
  const ts=myTasks()
    .filter(t=>(t.title+t.desc).toLowerCase().includes(q)&&(!F.st||!stu||stOf(t.id,me.id)===F.st))
    .sort((a,b)=>F.sort==='due'?a.due.localeCompare(b.due):a.title.localeCompare(b.title,'hu'));
  const rows=ts.map(t=>{
    const s=stu?sub(t.id,me.id):null,st=stOf(t.id,me.id);
    return{
      k:t.id,title:t.title,desc:t.desc,due:t.due,late:t.due<today()?'late':'',st,bc:BC[ST.indexOf(st)],
      file:s?.fileName?`📎 ${s.fileName} (${Math.round(s.fileSize/1024)} KB)`:'Nincs feltöltött fájl (zip vagy pdf, max 5 MB).',
      gl:s?.grade!=null?`Pontszám: ${s.grade}/100 – ${s.comment}`:'',
      ob:openId===t.id?'Beadások elrejtése':'Beadások'
    };
  });
  list('task-list','tp-task',rows,(n,r)=>{
    n.querySelectorAll('[data-role]').forEach(x=>{if(x.dataset.role!==me.role)x.remove()});
    if(stu){n.querySelector('select[data-act=status]').value=r.st;return}
    const w=n.querySelector('[data-slot=subs]');
    w.hidden=openId!==r.k;
    if(w.hidden)return;
    w.querySelector('tbody').replaceChildren(...sts.map(u=>{
      const s=sub(r.k,u.id),ok=s?.status==='Leadva',st=stOf(r.k,u.id);
      const x=clone('tp-sub',{n:u.name,st,bc:BC[ST.indexOf(st)],fl:s?.fileName||'–',k:r.k,u:u.id,ok});
      const g=x.querySelector('.g'),c=x.querySelector('.cm');
      g.value=s?.grade??'';c.value=s?.comment||'';
      g.disabled=c.disabled=!ok;
      return x;
    }));
  });
}

function renderUsers(){
  list('u-rows','tp-user',db.users.map(u=>({k:u.id,n:u.name,e:u.email,r:ROLE[u.role],del:u.id!==me.id})));
}

function renderSystem(){
  list('l-rows','tp-log',db.log.map(l=>({t:l.t,u:l.u,m:l.m})));
  $('#imp').value=JSON.stringify({users:db.users,tasks:db.tasks,subs:db.subs});
}

function render(){
  $('#login').hidden=!!me;
  $('#shell').hidden=!me;
  if(!me)return;
  $('#who').textContent=`${me.name} · ${ROLE[me.role]}`;
  const tabs=me.role==='admin'
    ?[['dash','Vezérlőpult'],['users','Felhasználók'],['system','Rendszer']]
    :[['dash','Vezérlőpult'],['tasks','Feladatok']];
  list('nav','tp-nav',tabs.map(([k,l])=>({k,l,on:view===k?'on':''})),(n,r)=>{n.dataset.v=r.k});
  VIEWS.forEach(v=>{$('#v-'+v).hidden=v!==view});
  ({dash:renderDash,tasks:renderTasks,users:renderUsers,system:renderSystem})[view]();
}

function doLogin(email,pass){
  const u=db.users.find(x=>x.email===email.trim().toLowerCase()&&x.pass===pass);
  if(!u){$('#err').textContent='Hibás e-mail vagy jelszó.';return}
  $('#err').textContent='';
  me=u;view='dash';
  logA('Bejelentkezés');
  save();render();
}

document.addEventListener('submit',e=>{
  e.preventDefault();
  const f=e.target,d=Object.fromEntries(new FormData(f));
  if(f.id==='lf')return doLogin(d.email,d.pass);
  if(f.id==='tf'){
    if(!d.title.trim())return;
    if(editId){
      Object.assign(db.tasks.find(t=>t.id===editId),d);
      logA('Feladat módosítva: '+d.title);toast('Feladat módosítva');
    }else{
      db.tasks.push({id:uid(),title:d.title,desc:d.desc,due:d.due,teacherId:me.id});
      logA('Feladat létrehozva: '+d.title);toast('Feladat létrehozva');
    }
    editId=null;f.reset();
  }
  if(f.id==='uf'){
    if(db.users.some(u=>u.email===d.email.toLowerCase()))return toast('Ez az e-mail már létezik');
    db.users.push({id:uid(),name:d.name,email:d.email.toLowerCase(),pass:d.pass,role:d.role});
    logA('Felhasználó hozzáadva: '+d.name);toast('Felhasználó hozzáadva');
    f.reset();
  }
  save();render();
});

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');
  if(!b||b.tagName==='SELECT'||b.tagName==='INPUT')return;
  const{act,id,u,v}=b.dataset;
  if(act==='demo')return doLogin(b.dataset.e,b.dataset.p);
  if(act==='nav'){view=v;editId=null}
  if(act==='gotask'){view='tasks';openId=id}
  if(act==='out')me=null;
  if(act==='edit'){
    editId=id;
    const t=db.tasks.find(x=>x.id===id),el=$('#tf').elements;
    el.title.value=t.title;el.desc.value=t.desc;el.due.value=t.due;
    scrollTo(0,0);
  }
  if(act==='cancel'){editId=null;$('#tf').reset()}
  if(act==='open')openId=openId===id?null:id;
  if(act==='del'&&confirm('Biztosan törlöd a feladatot és a beadásokat?')){
    db.tasks=db.tasks.filter(t=>t.id!==id);
    db.subs=db.subs.filter(s=>s.taskId!==id);
    logA('Feladat törölve');toast('Törölve');
  }
  if(act==='deluser'&&confirm('Törlöd a felhasználót?')){
    logA('Felhasználó törölve: '+user(id).name);
    db.users=db.users.filter(x=>x.id!==id);
    db.subs=db.subs.filter(s=>s.studentId!==id);
  }
  if(act==='grade'){
    const r=b.closest('tr'),gi=r.querySelector('.g'),g=+gi.value;
    if(gi.value===''||g<0||g>100)return toast('A pontszám 0–100 között legyen');
    const s=sub(id,u);
    s.grade=g;s.comment=r.querySelector('.cm').value;
    logA('Értékelés: '+user(u).name+' – '+g+' pont');toast('Értékelés mentve');
  }
  if(act==='clearlog'){db.log=[];toast('Napló törölve')}
  if(act==='reset'&&confirm('Minden adat törlődik, és visszaáll a demó adat. Folytatod?')){
    const i0=me.id;
    db=seed();db.log=[];
    me=db.users.find(x=>x.id===i0)||null;
    if(me)logA('Demó adatok visszaállítva');
    toast('Visszaállítva');
  }
  if(act==='import'){
    try{
      const o=JSON.parse($('#imp').value);
      if(['users','tasks','subs'].every(k=>Array.isArray(o[k]))){
        const i0=me.id;
        db={users:o.users,tasks:o.tasks,subs:o.subs,log:db.log};
        me=db.users.find(x=>x.id===i0)||null;
        if(me)logA('Adatok visszatöltve');
        toast('Adatok visszatöltve');
      }else toast('Hibás formátum');
    }catch(err){toast('Érvénytelen JSON')}
  }
  save();render();
});

document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='fst'){F.st=t.value;return renderTasks()}
  if(t.id==='fso'){F.sort=t.value;return renderTasks()}
  const act=t.dataset.act;
  if(!act)return;
  const id=t.dataset.id;
  let s=sub(id,me.id);
  if(!s){
    s={id:uid(),taskId:id,studentId:me.id,status:ST[0],fileName:'',fileSize:0,grade:null,comment:''};
    db.subs.push(s);
  }
  if(act==='status'){
    if(t.value==='Leadva'&&!s.fileName){toast('Leadás előtt tölts fel egy fájlt!');return render()}
    s.status=t.value;
    logA('Állapot módosítva: '+t.value);
  }
  if(act==='file'){
    const f=t.files[0];
    if(!f)return;
    if(!/\.(zip|pdf)$/i.test(f.name))return toast('Csak zip vagy pdf engedélyezett');
    if(f.size>5*1024*1024)return toast('A fájl max. 5 MB lehet');
    s.fileName=f.name;s.fileSize=f.size;
    logA('Fájl csatolva: '+f.name);
    if(s.status===ST[0])s.status=ST[1];
    toast('Fájl csatolva (demó: csak a metaadat tárolódik)');
  }
  save();render();
});

document.addEventListener('input',e=>{
  if(e.target.id==='q'){F.q=e.target.value;renderTasks()}
});

render();
