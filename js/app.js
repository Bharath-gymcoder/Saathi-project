(function(){
'use strict';
/* ---------- helpers ---------- */
var app=document.getElementById('app'), layer=document.getElementById('layer'), toastHost=document.getElementById('toast-host');
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
var D=864e5, H=36e5, GRACE=30*6e4;
function pad(n){return String(n).padStart(2,'0');}
function dkey(d){d=new Date(d);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function fmtTime(ms){return new Date(ms).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',hour12:true}).toLowerCase();}
function fmtShort(ms){return new Date(ms).toLocaleDateString('en-IN',{day:'numeric',month:'short'});}
function fmtLong(ms){return new Date(ms).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});}
function fmtDay(ms){var k=dkey(ms),t=Date.now();if(k===dkey(t))return 'Today';if(k===dkey(t-D))return 'Yesterday';if(k===dkey(t+D))return 'Tomorrow';return new Date(ms).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});}
function ago(ms){var s=Math.max(0,Math.round((Date.now()-ms)/1000));if(s<60)return 'just now';var m=Math.round(s/60);if(m<60)return m+' min ago';var h=Math.round(m/60);if(h<24)return h+' h ago';return Math.round(h/24)+' d ago';}
function initials(n){return n.split(/\s+/).slice(0,2).map(function(x){return x[0];}).join('').toUpperCase();}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
var MOODS=['Very low','Low','Okay','Good','Great'];

/* ---------- sample data and store ---------- */
var KEY='saathi.v1';
function seed(){
  var rnd=mulberry(11), t=Date.now();
  var vols=[
    {id:'v1',name:'Ananya Rao',role:'Volunteer',phone:'+91 90000 10001',avail:'Weekdays, 5 to 8 pm'},
    {id:'v2',name:'Karthik Menon',role:'Volunteer',phone:'+91 90000 10002',avail:'Weekends, all day'},
    {id:'v3',name:'Sana Sheikh',role:'Volunteer',phone:'+91 90000 10003',avail:'Mon, Wed, Fri mornings'},
    {id:'v4',name:'Harleen Kaur',role:'Family',phone:'+91 90000 10004',avail:'Evenings IST, video calls'},
    {id:'v5',name:'Suresh Naidu',role:'Family',phone:'+91 90000 10005',avail:'Daily after 8 pm'}
  ];
  var elders=[
    {id:'e1',name:'Lakshmi Iyer',age:78,area:'Jayanagar, Bengaluru',lang:'Kannada, Tamil',conditions:['Type 2 diabetes','Hypertension'],meds:[{n:'Metformin',t:'8:00 am'},{n:'Amlodipine',t:'8:00 am'}],contact:{name:'Priya Iyer (daughter)',phone:'+91 90000 20001',city:'Pune'},vol:'v1'},
    {id:'e2',name:'Ramesh Naidu',age:82,area:'Indiranagar, Bengaluru',lang:'Telugu, English',conditions:['Arthritis','Mild hearing loss'],meds:[{n:'Calcium and vitamin D3',t:'9:00 am'}],contact:{name:'Suresh Naidu (son)',phone:'+91 90000 20002',city:'Hyderabad'},vol:'v2'},
    {id:'e3',name:'Fatima Begum',age:74,area:'Shivajinagar, Bengaluru',lang:'Urdu, Hindi',conditions:['Asthma'],meds:[{n:'Inhaler',t:'Morning and night'}],contact:{name:'Imran Begum (nephew)',phone:'+91 90000 20003',city:'Dubai'},vol:'v3'},
    {id:'e4',name:'Gurbachan Singh',age:80,area:'Koramangala, Bengaluru',lang:'Punjabi, Hindi',conditions:['Heart condition','Recovering from cataract surgery'],meds:[{n:'Aspirin',t:'2:00 pm'},{n:'Atorvastatin',t:'9:00 pm'}],contact:{name:'Harleen Kaur (daughter)',phone:'+91 90000 20004',city:'Toronto'},vol:'v4'}
  ];
  var base={e1:4,e2:3.3,e3:4.3,e4:4}, painBase={e1:2,e2:4,e3:1,e4:2};
  var okNotes=['Chatted about the morning walk and breakfast.','Watching the news, in good spirits.','A neighbour dropped by yesterday.','Asked for help ordering groceries.','Happy to talk about the garden.','Had visitors over the weekend.','Slept well and plans to visit the temple.'];
  var modes=['Call','Call','Visit','Video call'];
  var logs=[], schedule=[], lid=1, sid=1;
  elders.forEach(function(e){
    for(var d=14;d>=1;d--){
      var day=new Date(t-d*D); day.setHours(9+Math.floor(rnd()*3),[0,15,30,45][Math.floor(rnd()*4)],0,0);
      var when=day.getTime(), mode=modes[Math.floor(rnd()*4)], missed=rnd()<0.06;
      var sc={id:'s'+(sid++),elderId:e.id,volId:e.vol,when:when,mode:mode,repeat:'Daily',note:'',status:missed?'missed':'done'};
      if(!missed){
        var mood=Math.round(base[e.id]+(rnd()-0.5)*1.6), pain=Math.max(0,Math.round(painBase[e.id]+(rnd()-0.5)*3));
        var meds=true, meals=rnd()<0.8?'Full':'Partial', sleep=rnd()<0.65?'Good':'Fair', concern=false, note=okNotes[Math.floor(rnd()*okNotes.length)];
        if(e.id==='e4'&&d<=4){mood=[0,2,3,3,4][d];pain=[0,7,6,3,2][d];if(d===1){concern=true;meals='Partial';sleep='Poor';note='Felt tired and skipped the evening walk. Mentioned pain in the knees.';}}
        if(e.id==='e1'&&d===1){meds=false;note='Said the morning tablets were missed. Reminded to take them.';}
        mood=Math.max(1,Math.min(5,mood));
        var l={id:'l'+(lid++),elderId:e.id,by:e.vol,kind:'checkin',ts:when+6e5,mode:mode,mood:mood,pain:pain,meds:meds,meals:meals,sleep:sleep,concern:concern,note:note};
        logs.push(l); sc.logId=l.id;
      }
      schedule.push(sc);
    }
  });
  var l1={id:'l'+(lid++),elderId:'e1',by:'v1',kind:'checkin',ts:t-3*H,mode:'Call',mood:4,pain:2,meds:true,meals:'Full',sleep:'Good',concern:false,note:'Had breakfast and a short walk in the park.'};
  logs.push(l1);
  schedule.push({id:'s'+(sid++),elderId:'e1',volId:'v1',when:t-3*H-6e5,mode:'Call',repeat:'Daily',note:'',status:'done',logId:l1.id});
  schedule.push({id:'s'+(sid++),elderId:'e2',volId:'v2',when:t-100*6e4,mode:'Call',repeat:'Daily',note:'Speak slowly, hearing is limited.',status:'scheduled'});
  schedule.push({id:'s'+(sid++),elderId:'e3',volId:'v3',when:t+2*H,mode:'Visit',repeat:'Weekly',note:'Bring the pharmacy order.',status:'scheduled'});
  schedule.push({id:'s'+(sid++),elderId:'e4',volId:'v4',when:t+4*H,mode:'Video call',repeat:'Daily',note:'',status:'scheduled'});
  var tm=new Date(t+D); tm.setHours(10,0,0,0);
  schedule.push({id:'s'+(sid++),elderId:'e1',volId:'v1',when:tm.getTime(),mode:'Call',repeat:'Daily',note:'',status:'scheduled'});
  return {v:1,seq:1000,elders:elders,vols:vols,schedule:schedule,logs:logs,ack:[],medsTaken:{},prefs:{senior:'e1',size:22}};
}
function load(){try{var r=localStorage.getItem(KEY);if(r){var p=JSON.parse(r);if(p&&p.v===1&&p.elders)return p;}}catch(e){}return seed();}
var S=null,user=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
var sv={flow:null,reasons:[]}, schPrefill=null, dlCap=null;

/* ---------- lookups and derived data ---------- */
function elder(id){return S.elders.filter(function(e){return e.id===id;})[0];}
function vol(id){return S.vols.filter(function(v){return v.id===id;})[0];}
function who(id){if(id==='self')return 'the elder (self check-in)';var v=vol(id);return v?v.name:'Unknown';}
function checkins(id){return S.logs.filter(function(l){return l.elderId===id&&l.kind==='checkin';}).sort(function(a,b){return b.ts-a.ts;});}
function score(l){
  var got=l.mood/5*40,max=40;
  if(l.pain!=null){got+=(10-l.pain)/10*20;max+=20;}
  if(l.meds!=null){got+=l.meds?15:0;max+=15;}
  if(l.meals){got+=l.meals==='Full'?15:l.meals==='Partial'?8:0;max+=15;}
  if(l.sleep){got+=l.sleep==='Good'?10:l.sleep==='Fair'?5:0;max+=10;}
  return Math.round(got/max*100);
}
function latestScore(e){var l=checkins(e.id)[0];return l?score(l):null;}
function findDueSched(eid){return S.schedule.filter(function(s){return s.elderId===eid&&s.status==='scheduled'&&s.when<=Date.now()+3*H;}).sort(function(a,b){return a.when-b.when;})[0];}
function elderStatus(e){
  var t=Date.now();
  var sos=S.logs.filter(function(l){return l.elderId===e.id&&l.kind==='sos'&&!l.resolved;})[0];
  if(sos)return {k:'bad',label:'SOS raised',detail:fmtTime(sos.ts)+', '+fmtDay(sos.ts).toLowerCase()};
  var td=checkins(e.id).filter(function(l){return dkey(l.ts)===dkey(t);})[0];
  if(td)return {k:'ok',label:'Checked in',detail:'at '+fmtTime(td.ts)};
  var sc=S.schedule.filter(function(s){return s.elderId===e.id&&s.status==='scheduled';}).sort(function(a,b){return a.when-b.when;});
  var od=sc.filter(function(s){return s.when<t-GRACE;})[0];
  if(od)return {k:'bad',label:'Missed',detail:'was due at '+fmtTime(od.when)};
  var nx=sc.filter(function(s){return s.when>=t-GRACE;})[0];
  if(nx)return {k:'neutral',label:'Upcoming',detail:fmtDay(nx.when)+' '+fmtTime(nx.when)};
  return {k:'neutral',label:'Nothing planned',detail:''};
}
function alerts(){
  var out=[],t=Date.now();
  S.schedule.forEach(function(s){
    if(s.status==='scheduled'&&s.when<t-GRACE){var e=elder(s.elderId);if(!e)return;
      out.push({id:'m'+s.id,sev:'high',elderId:s.elderId,title:'Missed check-in',detail:s.mode+' with '+who(s.volId)+' was due at '+fmtTime(s.when)+' and has not been logged.',ts:s.when,kind:'missed',ref:s.id});}
  });
  S.logs.forEach(function(l){
    if(l.kind==='sos'&&!l.resolved)out.push({id:'s'+l.id,sev:'critical',elderId:l.elderId,title:'SOS pressed',detail:'The elder asked for help from the senior view.',ts:l.ts,kind:'sos',ref:l.id});
  });
  S.elders.forEach(function(e){
    var l=checkins(e.id)[0]; if(!l||t-l.ts>36*H)return;
    var r=[],high=false;
    if(l.mood<=2){r.push('low mood ('+l.mood+' of 5)');high=true;}
    if(l.pain!=null&&l.pain>=7){r.push('high pain ('+l.pain+' of 10)');high=true;}
    if(l.meds===false)r.push('medicines missed');
    if(l.concern)r.push('flagged for follow-up');
    if(r.length)out.push({id:'c'+l.id,sev:high?'high':'medium',elderId:e.id,title:'Needs attention',detail:'Latest check-in shows '+r.join(', ')+'.',ts:l.ts,kind:'log',ref:l.id});
  });
  var rank={critical:0,high:1,medium:2};
  return out.filter(function(a){return S.ack.indexOf(a.id)<0;}).sort(function(a,b){return rank[a.sev]-rank[b.sev]||b.ts-a.ts;});
}
function newId(p){S.seq++;return p+S.seq;}
function closeSched(s,status,logId){
  s.status=status; if(logId)s.logId=logId;
  if(s.repeat&&s.repeat!=='Once'){
    var step=s.repeat==='Daily'?1:7, n=new Date(s.when);
    do{n.setDate(n.getDate()+step);}while(n.getTime()<=Date.now());
    var dup=S.schedule.some(function(x){return x.elderId===s.elderId&&x.status==='scheduled'&&x.repeat===s.repeat&&Math.abs(x.when-n.getTime())<H;});
    if(!dup)S.schedule.push({id:newId('s'),elderId:s.elderId,volId:s.volId,when:n.getTime(),mode:s.mode,repeat:s.repeat,note:s.note,status:'scheduled'});
  }
}
function createLog(o){
  var l={id:newId('l'),elderId:o.elderId,by:o.by,kind:'checkin',ts:Date.now(),mode:o.mode,mood:o.mood,pain:o.pain,meds:o.meds,meals:o.meals,sleep:o.sleep,concern:!!o.concern,note:o.note||''};
  S.logs.push(l);
  var s=o.schedId?S.schedule.filter(function(x){return x.id===o.schedId;})[0]:findDueSched(o.elderId);
  if(s&&s.status==='scheduled')closeSched(s,'done',l.id);
  save(); return l;
}

/* ---------- small components ---------- */
function pill(k,t){return '<span class="pill '+k+'">'+esc(t)+'</span>';}
function face(m){
  var mouth={1:'M7 17Q12 11 17 17',2:'M8 16.5Q12 13.5 16 16.5',3:'M8 15.5H16',4:'M8 14Q12 17.5 16 14',5:'M7 13Q12 20 17 13'}[m];
  return '<svg class="face" viewBox="0 0 24 24" aria-hidden="true"><circle class="f" cx="12" cy="12" r="10"/><circle class="e" cx="8.5" cy="9.5" r="1.3"/><circle class="e" cx="15.5" cy="9.5" r="1.3"/><path d="'+mouth+'"/></svg>';
}
function ring(sc,size){
  size=size||64; var r=size/2-6, c=2*Math.PI*r, k=sc==null?'none':sc>=75?'ok':sc>=55?'warn':'bad', p=sc==null?0:Math.max(0,Math.min(100,sc))/100, m=size/2;
  return '<svg class="ring '+k+'" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'" role="img" aria-label="'+(sc==null?'No wellness score yet':'Wellness score '+sc+' out of 100')+'"><circle class="ring-bg" cx="'+m+'" cy="'+m+'" r="'+r+'"/><circle class="ring-fg" cx="'+m+'" cy="'+m+'" r="'+r+'" stroke-dasharray="'+(c*p).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 '+m+' '+m+')"/><text class="ring-t" x="'+m+'" y="'+m+'" text-anchor="middle" dominant-baseline="central">'+(sc==null?'–':sc)+'</text></svg>';
}
function spark(vals){
  if(vals.length<2)return '<span class="small">Not enough data</span>';
  var w=110,h=28,pts=vals.map(function(v,i){return (i*(w-6)/(vals.length-1)+3).toFixed(1)+','+(h-3-(v-1)/4*(h-6)).toFixed(1);});
  return '<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Mood trend, last '+vals.length+' check-ins"><polyline points="'+pts.join(' ')+'"/></svg>';
}
function dayPoints(vals,days){
  var out=[],t0=new Date();t0.setHours(12,0,0,0);
  for(var i=days-1;i>=0;i--){var d=new Date(t0.getTime()-i*D);out.push({d:d,v:vals(dkey(d))});}
  return out;
}
function axisLabels(pts,ml,W,mr,y){
  var n=pts.length,idx=[0,Math.floor((n-1)/2),n-1],anch=['start','middle','end'],s='';
  idx.forEach(function(i,j){var x=ml+i*(W-ml-mr)/(n-1);s+='<text x="'+x.toFixed(1)+'" y="'+y+'" text-anchor="'+anch[j]+'">'+fmtShort(pts[i].d.getTime())+'</text>';});
  return s;
}
function lineChart(pts,min,max,ticks,unit){
  var W=560,H=190,ml=30,mr=12,mt=12,mb=26,n=pts.length;
  function X(i){return ml+i*(W-ml-mr)/(n-1);} function Y(v){return mt+(max-v)/(max-min)*(H-mt-mb);}
  var s='<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+unit+' over the last '+n+' days">';
  ticks.forEach(function(v){s+='<line class="grid" x1="'+ml+'" x2="'+(W-mr)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'"/><text x="'+(ml-8)+'" y="'+(Y(v)+4).toFixed(1)+'" text-anchor="end">'+v+'</text>';});
  var d='',pen=false,last=-1;
  pts.forEach(function(p,i){if(p.v==null){pen=false;return;}d+=(pen?'L':'M')+X(i).toFixed(1)+' '+Y(p.v).toFixed(1)+' ';pen=true;last=i;});
  s+='<path class="ln" fill="none" d="'+d+'"/>';
  pts.forEach(function(p,i){if(p.v==null)return;s+='<circle class="'+(i===last?'dot-last':'dot')+'" cx="'+X(i).toFixed(1)+'" cy="'+Y(p.v).toFixed(1)+'" r="'+(i===last?5:3)+'"><title>'+fmtShort(p.d.getTime())+': '+(Math.round(p.v*10)/10)+'</title></circle>';});
  s+=axisLabels(pts,ml,W,mr,H-6)+'</svg>';
  return s;
}
function barChart(pts,max,ticks,thr,unit){
  var W=560,H=190,ml=30,mr=12,mt=12,mb=26,n=pts.length,bw=(W-ml-mr)/n*0.6;
  function X(i){return ml+(i+0.5)*(W-ml-mr)/n;} function Y(v){return mt+(max-v)/max*(H-mt-mb);}
  var s='<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+unit+' over the last '+n+' days">';
  ticks.forEach(function(v){s+='<line class="grid" x1="'+ml+'" x2="'+(W-mr)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'"/><text x="'+(ml-8)+'" y="'+(Y(v)+4).toFixed(1)+'" text-anchor="end">'+v+'</text>';});
  if(thr!=null)s+='<line class="thr" x1="'+ml+'" x2="'+(W-mr)+'" y1="'+Y(thr).toFixed(1)+'" y2="'+Y(thr).toFixed(1)+'"/>';
  pts.forEach(function(p,i){if(p.v==null)return;var y=Y(p.v);s+='<rect class="bar'+(thr!=null&&p.v>=thr?' hi':'')+'" x="'+(X(i)-bw/2).toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+Math.max(1,(H-mb-y)).toFixed(1)+'" rx="3"><title>'+fmtShort(p.d.getTime())+': '+p.v+'</title></rect>';});
  s+=axisLabels(pts,ml,W,mr,H-6)+'</svg>';
  return s;
}
function weekBars(){
  var t=Date.now(),days=[],t0=new Date();t0.setHours(12,0,0,0);
  for(var i=6;i>=0;i--){
    var d=new Date(t0.getTime()-i*D),k=dkey(d),its=S.schedule.filter(function(s){return dkey(s.when)===k;});
    days.push({d:d,done:its.filter(function(s){return s.status==='done';}).length,
      miss:its.filter(function(s){return s.status==='missed'||(s.status==='scheduled'&&s.when<t-GRACE);}).length,
      up:its.filter(function(s){return s.status==='scheduled'&&s.when>=t-GRACE;}).length});
  }
  var mx=Math.max(4,Math.max.apply(null,days.map(function(x){return x.done+x.miss+x.up;})));
  var W=560,H=210,ml=30,mr=12,mt=12,mb=28,bw=(W-ml-mr)/7*0.55;
  function X(i){return ml+(i+0.5)*(W-ml-mr)/7;} function Y(v){return mt+(mx-v)/mx*(H-mt-mb);}
  var s='<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Check-ins completed, missed and still to come for each of the last 7 days">';
  for(var v=0;v<=mx;v+=(mx>8?2:1))s+='<line class="grid" x1="'+ml+'" x2="'+(W-mr)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'"/><text x="'+(ml-8)+'" y="'+(Y(v)+4).toFixed(1)+'" text-anchor="end">'+v+'</text>';
  days.forEach(function(x,i){
    var base=0;
    [['bar',x.done],['bar miss',x.miss],['bar up',x.up]].forEach(function(seg){
      if(!seg[1])return; var y1=Y(base+seg[1]),y0=Y(base);
      s+='<rect class="'+seg[0]+'" x="'+(X(i)-bw/2).toFixed(1)+'" y="'+y1.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+(y0-y1).toFixed(1)+'"/>'; base+=seg[1];
    });
    s+='<text x="'+X(i).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle">'+x.d.toLocaleDateString('en-IN',{weekday:'short'})+'</text>';
  });
  s+='</svg><div class="legend"><span><i style="background:var(--accent)"></i>Completed</span><span><i style="background:var(--bad)"></i>Missed</span><span><i style="background:var(--surface-2);border:1px dashed var(--ink-2)"></i>Still to come</span></div>';
  return s;
}

/* ---------- views ---------- */
function route(){
  var h=(location.hash||'').replace(/^#/,'')||'home';
  if(h.indexOf('elder-')===0)return {name:'elder',id:h.slice(6)};
  return {name:['home','dashboard','schedule','elders','volunteers','reports','senior'].indexOf(h)>=0?h:'home'};
}
function header(r){
  var items=[['home','Home'],['dashboard','Dashboard'],['schedule','Schedule'],['elders','Elders'],['volunteers','Volunteers'],['reports','Reports']];
  var cur=r.name==='elder'?'elders':r.name;
  return '<header class="top"><div class="wrap"><a class="brand" href="#home" aria-label="Saathi home"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="var(--accent)"/><path d="M9 17.5c1.6-4.6 4.6-7 7-7s5.4 2.4 7 7" fill="none" stroke="var(--accent-ink)" stroke-width="2.4" stroke-linecap="round"/><circle cx="16" cy="21" r="2.6" fill="#F2B33D"/></svg>Saathi</a><nav class="nav" aria-label="Main">'+
    items.map(function(i){return '<a href="#'+i[0]+'"'+(cur===i[0]?' aria-current="page"':'')+'>'+i[1]+'</a>';}).join('')+
    '<a class="sv" href="#senior"'+(cur==='senior'?' aria-current="page"':'')+'>Senior view</a></nav>'+userChip()+'</div></header>';
}
function footer(){
  return '<footer class="foot"><div class="wrap"><p class="muted small">Prototype for Project 48, Elderly Companion and Wellness Check-In App. Every person, number and phone in this demo is sample data. Alerts appear inside the app; sending SMS needs a backend service.</p><button class="btn btn-ghost btn-sm" data-act="reset">Reset demo data</button></div></footer>';
}
function ecard(e){
  var st=elderStatus(e), ms=checkins(e.id).slice(0,7).reverse().map(function(l){return l.mood;});
  return '<article class="card ecard"><div class="etop"><div class="avatar" aria-hidden="true">'+esc(initials(e.name))+'</div><div class="grow"><h3><a href="#elder-'+e.id+'">'+esc(e.name)+'</a></h3><p class="muted small">'+e.age+' years · '+esc(e.area.split(',')[0])+'</p></div>'+ring(latestScore(e),56)+'</div>'+
    '<div class="row gap">'+pill(st.k,st.label)+'<span class="muted small">'+esc(st.detail)+'</span></div>'+
    '<div class="spark"><span>Mood, last '+ms.length+' check-ins</span>'+spark(ms)+'</div>'+
    '<div class="row gap"><button class="btn btn-primary btn-sm" data-act="log" data-elder="'+e.id+'">Log check-in</button><a class="btn btn-ghost btn-sm" href="#elder-'+e.id+'">Profile</a></div></article>';
}
function alertItem(a){
  var e=elder(a.elderId); if(!e)return '';
  var b='';
  if(a.kind==='missed')b='<button class="btn btn-primary btn-sm" data-act="log" data-elder="'+e.id+'" data-sched="'+a.ref+'">Log check-in</button><button class="btn btn-ghost btn-sm" data-act="mark-missed" data-sched="'+a.ref+'">Mark missed</button>';
  else if(a.kind==='sos')b='<button class="btn btn-primary btn-sm" data-act="resolve-sos" data-id="'+a.ref+'">Mark resolved</button>';
  else b='<button class="btn btn-primary btn-sm" data-act="ack" data-id="'+a.id+'">Acknowledge</button><button class="btn btn-ghost btn-sm" data-act="log" data-elder="'+e.id+'">Log follow-up</button>';
  return '<li class="alert"><div class="alert-h">'+pill(a.sev==='medium'?'warn':'bad',a.sev==='critical'?'SOS':a.sev==='high'?'High':'Medium')+'<strong>'+esc(e.name)+'</strong><span class="muted small">'+ago(a.ts)+'</span></div><p><strong>'+esc(a.title)+'.</strong> '+esc(a.detail)+'</p><div class="row gap">'+b+'</div></li>';
}
function upNext(n){
  var l=S.schedule.filter(function(s){return s.status==='scheduled'&&s.when>=Date.now()-GRACE;}).sort(function(a,b){return a.when-b.when;}).slice(0,n);
  if(!l.length)return '<p class="empty">No check-ins are scheduled. Add one from the Schedule page.</p>';
  return '<ul class="list">'+l.map(function(s){var e=elder(s.elderId);return '<li><div class="row gap" style="justify-content:space-between"><strong>'+esc(e?e.name:'')+'</strong><span class="when muted">'+fmtDay(s.when)+', '+fmtTime(s.when)+'</span></div><p class="muted small">'+esc(s.mode)+' with '+esc(who(s.volId))+(s.repeat!=='Once'?' · '+esc(s.repeat.toLowerCase()):'')+'</p></li>';}).join('')+'</ul>';
}
function logLine(l){
  if(l.kind==='sos')return '<li><div class="d">'+fmtDay(l.ts)+'<br>'+fmtTime(l.ts)+'</div><div><div class="m">'+pill(l.resolved?'neutral':'bad',l.resolved?'SOS resolved':'SOS raised')+'</div><p class="muted small">Pressed from the senior view.</p></div></li>';
  var bits=['Mood '+MOODS[l.mood-1]];
  if(l.pain!=null)bits.push('pain '+l.pain+'/10');
  if(l.meds!=null)bits.push(l.meds?'medicines taken':'medicines missed');
  if(l.meals)bits.push('meals: '+l.meals.toLowerCase());
  if(l.sleep)bits.push('sleep: '+l.sleep.toLowerCase());
  return '<li><div class="d">'+fmtDay(l.ts)+'<br>'+fmtTime(l.ts)+'</div><div><div class="m">'+face(l.mood)+'<strong>'+esc(bits[0])+'</strong>'+(l.concern?pill('warn','Follow-up'):'')+'</div><p class="muted small">'+esc(bits.slice(1).join(' · '))+' · '+esc(l.mode)+' by '+esc(who(l.by))+'</p>'+(l.note?'<p>'+esc(l.note)+'</p>':'')+'</div></li>';
}
function dashboardView(){
  var al=alerts(),st=S.elders.map(function(e){return elderStatus(e);});
  function n(k){return st.filter(function(s){return s.k===k;}).length;}
  var recent=S.logs.slice().sort(function(a,b){return b.ts-a.ts;}).slice(0,5);
  return '<div class="wrap page"><div class="page-head"><div><p class="eyebrow">'+fmtLong(Date.now())+'</p><h1>Caregiver dashboard</h1></div><div class="row gap"><button class="btn btn-primary" data-act="log">Log a check-in</button><a class="btn btn-ghost" href="#schedule">Schedule</a></div></div>'+
   '<div class="summary">'+pill('ok',n('ok')+' checked in today')+pill(n('bad')?'bad':'neutral',n('bad')+' need attention')+pill('neutral',n('neutral')+' upcoming or idle')+'</div>'+
   '<div class="dash"><section><h2 class="h2">Elders</h2><div class="egrid">'+S.elders.map(ecard).join('')+'</div>'+
   '<div class="card" style="margin-top:20px"><h3>Check-ins, last 7 days</h3>'+weekBars()+'</div></section>'+
   '<aside class="side"><div class="card"><h3>Alerts'+(al.length?' ('+al.length+')':'')+'</h3>'+(al.length?'<ul class="list">'+al.map(alertItem).join('')+'</ul>':'<p class="empty">All clear. New alerts for missed check-ins, low mood, high pain or SOS show up here.</p>')+'</div>'+
   '<div class="card"><h3>Up next</h3>'+upNext(4)+'</div>'+
   '<div class="card"><h3>Recent activity</h3><ul class="tl">'+recent.map(function(l){var e=elder(l.elderId);return '<li style="grid-template-columns:1fr"><div><strong>'+esc(e?e.name:'')+'</strong> <span class="muted small">'+ago(l.ts)+'</span><p class="muted small">'+(l.kind==='sos'?'SOS pressed':'Mood '+MOODS[l.mood-1].toLowerCase()+' · '+esc(l.mode))+'</p></div></li>';}).join('')+'</ul></div></aside></div></div>';
}
function scheduleView(){
  var t=Date.now(),tm=new Date(t+D),dv=schPrefill||S.elders[0].id; schPrefill=null;
  var date=tm.getFullYear()+'-'+pad(tm.getMonth()+1)+'-'+pad(tm.getDate()),today=dkey(t);
  var all=S.schedule.filter(function(s){return s.status==='scheduled';}).sort(function(a,b){return a.when-b.when;});
  var over=all.filter(function(s){return s.when<t-GRACE;}), up=all.filter(function(s){return s.when>=t-GRACE&&s.when<t+8*D;});
  function row(s,od){var e=elder(s.elderId);return '<li><div class="srow"><span class="when">'+fmtDay(s.when)+'<br><span class="muted">'+fmtTime(s.when)+'</span></span><div class="grow"><strong>'+esc(e?e.name:'')+'</strong> '+(od?pill('bad','Overdue'):'')+'<p class="muted small">'+esc(s.mode)+' with '+esc(who(s.volId))+' · '+esc(s.repeat.toLowerCase())+(s.note?' · '+esc(s.note):'')+'</p></div><div class="row gap"><button class="btn btn-primary btn-sm" data-act="log" data-elder="'+s.elderId+'" data-sched="'+s.id+'">Log</button><button class="btn btn-ghost btn-sm" data-act="cancel-sched" data-id="'+s.id+'">Cancel</button></div></div></li>';}
  var e0=elder(dv);
  return '<div class="wrap page"><div class="page-head"><div><p class="eyebrow">Plan the week</p><h1>Schedule check-ins</h1></div></div><div class="dash">'+
   '<section>'+(over.length?'<div class="card" style="margin-bottom:16px"><h3>Overdue</h3><ul class="list">'+over.map(function(s){return row(s,true);}).join('')+'</ul></div>':'')+
   '<div class="card"><h3>Coming up, next 7 days</h3>'+(up.length?'<ul class="list">'+up.map(function(s){return row(s,false);}).join('')+'</ul>':'<p class="empty">Nothing scheduled yet. Use the form to add the first check-in.</p>')+'</div></section>'+
   '<aside><form class="card" id="schf" novalidate><h3>New check-in</h3><p id="sch-err" class="err" role="alert" hidden></p>'+
   '<div class="field"><label for="sch-elder">Elder</label><select id="sch-elder" name="elder">'+S.elders.map(function(e){return '<option value="'+e.id+'"'+(e.id===dv?' selected':'')+'>'+esc(e.name)+'</option>';}).join('')+'</select></div>'+
   '<div class="field"><label for="sch-vol">Assigned to</label><select id="sch-vol" name="vol">'+S.vols.map(function(v){return '<option value="'+v.id+'"'+(e0&&v.id===e0.vol?' selected':'')+'>'+esc(v.name)+' ('+v.role.toLowerCase()+')</option>';}).join('')+'</select></div>'+
   '<div class="fgrid"><div class="field"><label for="sch-date">Date</label><input type="date" id="sch-date" name="date" value="'+date+'" min="'+today+'"></div><div class="field"><label for="sch-time">Time</label><input type="time" id="sch-time" name="time" value="10:00"></div></div>'+
   '<div class="fgrid"><div class="field"><label for="sch-mode">Type</label><select id="sch-mode" name="mode"><option>Call</option><option>Visit</option><option>Video call</option></select></div><div class="field"><label for="sch-repeat">Repeat</label><select id="sch-repeat" name="repeat"><option>Once</option><option selected>Daily</option><option>Weekly</option></select></div></div>'+
   '<div class="field"><label for="sch-note">Note for the volunteer</label><input type="text" id="sch-note" name="note" placeholder="For example: speak slowly"></div>'+
   '<button class="btn btn-primary" type="submit" style="width:100%">Schedule check-in</button></form></aside></div></div>';
}
function eldersView(){
  return '<div class="wrap page"><div class="page-head"><div><p class="eyebrow">'+S.elders.length+' people</p><h1>Elders</h1></div><button class="btn btn-primary" data-act="new-elder">Add an elder</button></div><div class="egrid">'+S.elders.map(ecard).join('')+'</div></div>';
}
function profileView(id){
  var e=elder(id); if(!e)return '<div class="wrap page"><h1>Elder not found</h1><p class="muted">Go back to the <a href="#elders">list of elders</a>.</p></div>';
  var logs=S.logs.filter(function(l){return l.elderId===id;}).sort(function(a,b){return b.ts-a.ts;}),cs=checkins(id),st=elderStatus(e);
  var mood=dayPoints(function(k){var l=cs.filter(function(x){return dkey(x.ts)===k;})[0];return l?l.mood:null;},14);
  var pain=dayPoints(function(k){var l=cs.filter(function(x){return dkey(x.ts)===k;})[0];return l&&l.pain!=null?l.pain:null;},14);
  var nx=S.schedule.filter(function(s){return s.elderId===id&&s.status==='scheduled';}).sort(function(a,b){return a.when-b.when;}).slice(0,3);
  var v=vol(e.vol);
  return '<div class="wrap page"><p style="margin-bottom:12px"><a href="#elders">← All elders</a></p>'+
   '<div class="card" style="margin-bottom:20px"><div class="srow"><div class="avatar lg" aria-hidden="true">'+esc(initials(e.name))+'</div><div class="grow"><h1 style="font-size:2rem">'+esc(e.name)+'</h1><p class="muted">'+e.age+' years · '+esc(e.area)+' · speaks '+esc(e.lang)+'</p><div class="row gap" style="margin-top:8px">'+pill(st.k,st.label)+'<span class="muted small">'+esc(st.detail)+'</span></div></div><div style="text-align:center">'+ring(latestScore(e),84)+'<p class="muted small">Wellness score</p></div></div></div>'+
   '<div class="profile"><section style="min-width:0"><div class="card"><h3>Mood, last 14 days</h3>'+lineChart(mood,1,5,[1,2,3,4,5],'Mood score from 1 to 5')+'<p class="muted small">1 is very low, 5 is great. Gaps mean no check-in that day.</p></div>'+
   '<div class="card" style="margin-top:16px"><h3>Pain, last 14 days</h3>'+barChart(pain,10,[0,5,10],7,'Pain level from 0 to 10')+'<p class="muted small">Red bars reach 7 or more, which raises an alert.</p></div>'+
   '<div class="card" style="margin-top:16px"><h3>Check-in history</h3>'+(logs.length?'<ul class="tl">'+logs.slice(0,10).map(logLine).join('')+'</ul>':'<p class="empty">No check-ins yet. Log the first one.</p>')+'</div></section>'+
   '<aside class="side"><div class="row gap"><button class="btn btn-primary" data-act="log" data-elder="'+id+'">Log check-in</button><button class="btn btn-ghost" data-act="sched-for" data-elder="'+id+'">Schedule</button></div>'+
   '<div class="card"><h3>Health notes</h3><p class="muted small" style="margin-bottom:6px">Conditions</p><div class="row gap">'+e.conditions.map(function(c){return '<span class="chip">'+esc(c)+'</span>';}).join('')+'</div><p class="muted small" style="margin:14px 0 6px">Medicines</p><ul style="margin:0;padding-left:1.1em">'+e.meds.map(function(m){return '<li>'+esc(m.n)+' <span class="muted">· '+esc(m.t)+'</span></li>';}).join('')+'</ul></div>'+
   '<div class="card"><h3>Emergency contact</h3><p><strong>'+esc(e.contact.name)+'</strong></p><p>'+esc(e.contact.phone)+'</p><p class="muted small">Lives in '+esc(e.contact.city)+'</p><p class="muted small" style="margin-top:10px">Main check-in person: <strong>'+esc(v?v.name:'Not assigned')+'</strong></p></div>'+
   '<div class="card"><h3>Upcoming</h3>'+(nx.length?'<ul class="list">'+nx.map(function(s){return '<li><strong>'+fmtDay(s.when)+', '+fmtTime(s.when)+'</strong><p class="muted small">'+esc(s.mode)+' with '+esc(who(s.volId))+'</p></li>';}).join('')+'</ul>':'<p class="empty">Nothing scheduled.</p>')+'</div></aside></div></div>';
}
function volunteersView(){
  var t=Date.now();
  return '<div class="wrap page"><div class="page-head"><div><p class="eyebrow">Family and volunteers</p><h1>Volunteers</h1></div><button class="btn btn-primary" data-act="new-vol">Add a volunteer</button></div><div class="vgrid">'+
   S.vols.map(function(v){
     var mine=S.schedule.filter(function(s){return s.volId===v.id&&s.when>=t-30*D&&s.when<t-GRACE;});
     var done=mine.filter(function(s){return s.status==='done';}).length, miss=mine.filter(function(s){return s.status!=='done';}).length;
     var pct=done+miss?Math.round(done/(done+miss)*100):null, as=S.elders.filter(function(e){return e.vol===v.id;});
     return '<article class="card"><div class="etop"><div class="avatar" aria-hidden="true">'+esc(initials(v.name))+'</div><div class="grow"><h3 style="margin:0">'+esc(v.name)+'</h3><p class="muted small">'+esc(v.role)+'</p></div>'+(pct==null?'':pill(pct>=90?'ok':pct>=75?'warn':'bad',pct+'% on time'))+'</div>'+
       '<p style="margin-top:12px"><span class="muted">Available:</span> '+esc(v.avail)+'</p><p><span class="muted">Phone:</span> '+esc(v.phone)+'</p>'+
       '<p><span class="muted">Looks after:</span> '+(as.length?as.map(function(e){return '<a href="#elder-'+e.id+'">'+esc(e.name)+'</a>';}).join(', '):'nobody yet')+'</p>'+
       '<p class="muted small" style="margin-top:8px">'+done+' check-ins completed in the last 30 days</p></article>';
   }).join('')+'</div></div>';
}
function weekStats(){
  var t=Date.now(),from=t-7*D;
  return S.elders.map(function(e){
    var ls=checkins(e.id).filter(function(l){return l.ts>=from;}),ss=S.schedule.filter(function(s){return s.elderId===e.id&&s.when>=from&&s.when<t;});
    var done=ss.filter(function(s){return s.status==='done';}).length,miss=ss.filter(function(s){return s.status==='missed'||(s.status==='scheduled'&&s.when<t-GRACE);}).length;
    var mo=ls.map(function(l){return l.mood;}),pa=ls.filter(function(l){return l.pain!=null;}).map(function(l){return l.pain;}),md=ls.filter(function(l){return l.meds!=null;});
    function avg(a){return a.length?a.reduce(function(x,y){return x+y;},0)/a.length:null;}
    return {e:e,done:done,total:done+miss,mood:avg(mo),pain:avg(pa),meds:md.length?Math.round(md.filter(function(l){return l.meds;}).length/md.length*100):null,flags:ls.filter(function(l){return l.concern||l.mood<=2||(l.pain!=null&&l.pain>=7);}).length};
  });
}
function f1(v){return v==null?'–':(Math.round(v*10)/10).toFixed(1);}
function reportsView(){
  var rows=weekStats(),td=rows.reduce(function(a,r){return a+r.done;},0),tt=rows.reduce(function(a,r){return a+r.total;},0);
  var avgMood=dayPoints(function(k){var m=S.logs.filter(function(l){return l.kind==='checkin'&&dkey(l.ts)===k;}).map(function(l){return l.mood;});return m.length?m.reduce(function(a,b){return a+b;},0)/m.length:null;},14);
  return '<div class="wrap page"><div class="page-head"><div><p class="eyebrow">Last 7 days</p><h1>Weekly report</h1></div><div class="row gap"><button class="btn btn-primary needs-dl" data-act="csv">Download CSV</button><button class="btn btn-primary no-dl" data-act="copy-csv">Copy as CSV</button><button class="btn btn-ghost" data-act="copy-summary">Copy summary</button></div></div>'+
   '<div class="card"><h3>Per elder</h3><div class="tablewrap"><table><thead><tr><th>Elder</th><th>Check-ins done</th><th>Completion</th><th>Avg mood (1-5)</th><th>Avg pain (0-10)</th><th>Medicines taken</th><th>Flags</th></tr></thead><tbody>'+
   rows.map(function(r){return '<tr><td><a href="#elder-'+r.e.id+'">'+esc(r.e.name)+'</a></td><td>'+r.done+' of '+r.total+'</td><td>'+(r.total?Math.round(r.done/r.total*100)+'%':'–')+'</td><td>'+f1(r.mood)+'</td><td>'+f1(r.pain)+'</td><td>'+(r.meds==null?'–':r.meds+'%')+'</td><td>'+r.flags+'</td></tr>';}).join('')+
   '</tbody><tfoot><tr><td>All elders</td><td>'+td+' of '+tt+'</td><td>'+(tt?Math.round(td/tt*100)+'%':'–')+'</td><td colspan="4"></td></tr></tfoot></table></div></div>'+
   '<div class="two" style="margin-top:20px"><div class="card"><h3>Check-ins by day</h3>'+weekBars()+'</div><div class="card"><h3>Average mood, all elders</h3>'+lineChart(avgMood,1,5,[1,2,3,4,5],'Average mood')+'<p class="muted small">Daily average across everyone who was checked in.</p></div></div></div>';
}
function seniorView(){
  var e=elder(S.prefs.senior)||S.elders[0], t=Date.now(), hr=new Date(t).getHours();
  var greet=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening', first=e.name.split(' ')[0];
  var today=checkins(e.id).filter(function(l){return dkey(l.ts)===dkey(t);})[0];
  var sos=S.logs.filter(function(l){return l.elderId===e.id&&l.kind==='sos'&&!l.resolved;})[0];
  var prompts=['Have you had a glass of water in the last hour?','A short walk to the gate or balcony is good for your legs.','Call an old friend today. Even five minutes helps.','Stretch your arms and shoulders slowly while you sit.','Did you have something warm to eat today?','Keep your phone close to you and charged.','Open a window for fresh air for a few minutes.','Write down one thing you are looking forward to.'];
  var doy=Math.floor((t-new Date(new Date(t).getFullYear(),0,0))/D), body='';
  if(sv.flow==='sos-confirm'){
    body='<div class="panel"><h2>Send an alert?</h2><p>We will tell <strong>'+esc(e.contact.name)+'</strong> and <strong>'+esc(who(e.vol))+'</strong> that you need help.</p><div class="row gap" style="margin-top:14px"><button class="btn btn-danger" data-act="senior-sos-send">Yes, send alert</button><button class="btn btn-ghost" data-act="senior-back">No, go back</button></div></div>';
  } else if(sos||sv.flow==='sos-sent'){
    body='<div class="banner bad">Alert sent at '+fmtTime(sos?sos.ts:t)+'. '+esc(e.contact.name)+' and '+esc(who(e.vol))+' can see it now.</div><div class="panel"><h2>Stay where you are</h2><p>If you are in danger, call 112 now.</p><p class="muted" style="margin-top:8px;font-size:.75em">Demo note: this prototype shows the alert on the caregiver dashboard. A full version would also send an SMS or phone notification.</p><div class="row gap" style="margin-top:14px"><button class="btn btn-primary" data-act="senior-resolve">I am okay now</button></div></div>';
  } else if(sv.flow==='well-done'){
    body='<div class="banner ok">Thank you, '+esc(first)+'. Your family and volunteer can see that you are well.</div><button class="btn btn-ghost" data-act="senior-back">Back</button>';
  } else if(sv.flow==='unwell'){
    var rs=['Pain','Dizzy','Very tired','Short of breath','Have not eaten','Feeling low'];
    body='<div class="panel"><h2>What is bothering you?</h2><p class="muted" style="font-size:.8em">Tap all that apply.</p><div class="reasons">'+rs.map(function(r){return '<button type="button" data-act="senior-reason" data-r="'+r+'" aria-pressed="'+(sv.reasons.indexOf(r)>=0)+'">'+r+'</button>';}).join('')+'</div><div class="row gap"><button class="btn btn-primary" data-act="senior-unwell-send">Tell my family</button><button class="btn btn-ghost" data-act="senior-back">Cancel</button></div></div>';
  } else {
    body=(today?'<div class="banner ok">You checked in today at '+fmtTime(today.ts)+'. Thank you.</div>':'<div class="banner">We have not heard from you yet today.</div>')+
      '<button class="big well" data-act="senior-well">I am feeling well<small>Let my family know I am okay</small></button>'+
      '<button class="big unwell" data-act="senior-unwell">I am not feeling well<small>Tell my family and volunteer</small></button>'+
      '<button class="big sos" data-act="senior-sos">I need help now<small>Alert my family right away</small></button>';
  }
  var meds='<div class="panel"><h2>Today\'s medicines</h2>'+(e.meds.length?e.meds.map(function(m){var k=e.id+'|'+dkey(t)+'|'+m.n,on=!!S.medsTaken[k];return '<div class="med"><div><strong>'+esc(m.n)+'</strong><br><span class="muted" style="font-size:.8em">'+esc(m.t)+'</span></div><button class="btn '+(on?'btn-primary':'btn-ghost')+'" data-act="senior-med" data-k="'+esc(k)+'" aria-pressed="'+on+'">'+(on?'Taken':'Mark taken')+'</button></div>';}).join(''):'<p class="muted">No medicines listed.</p>')+'</div>';
  return '<div class="senior"><div class="tools"><div class="row gap" role="radiogroup" aria-label="Who is using the app">'+S.elders.map(function(x){return '<button class="btn btn-sm '+(x.id===e.id?'btn-primary':'btn-ghost')+'" data-act="senior-pick" data-id="'+x.id+'" role="radio" aria-checked="'+(x.id===e.id)+'">'+esc(x.name.split(' ')[0])+'</button>';}).join('')+'</div><div class="row gap"><button class="btn btn-ghost btn-sm" data-act="size" data-d="-4" aria-label="Smaller text">A−</button><button class="btn btn-ghost btn-sm" data-act="size" data-d="4" aria-label="Larger text">A+</button></div></div>'+
    '<h1>'+greet+', '+esc(first)+'</h1><p class="date">'+fmtLong(t)+'</p>'+body+meds+
    '<div class="panel"><h2>Call my family</h2><p><strong>'+esc(e.contact.name)+'</strong></p><p>'+esc(e.contact.phone)+'</p></div>'+
    '<div class="panel"><h2>A thought for today</h2><p>'+prompts[doy%prompts.length]+'</p></div></div>';
}
function homeView(){
  var live=S.elders.map(function(e){var st=elderStatus(e);return '<li><div><span class="n">'+esc(e.name)+'</span><small>'+esc(e.area.split(',')[0])+' · '+esc(st.detail)+'</small></div>'+pill(st.k,st.label)+'</li>';}).join('');
  var rules=[['Missed check-in','A scheduled check-in is 30 minutes past its time with no log','High'],['Low mood','Mood of 1 or 2 out of 5 in the latest check-in','High'],['High pain','Pain of 7 or more out of 10 in the latest check-in','High'],['Medicines missed','The latest check-in says medicines were not taken','Medium'],['Follow-up flag','The caregiver ticks "needs follow-up" while logging','Medium'],['SOS','The elder taps "I need help now" in the senior view and confirms','Critical']];
  return '<section class="hero"><div class="wrap"><div><p class="eyebrow">Project 48 · Elderly Companion and Wellness Check-In App</p><h1>A <em>daily</em> check&#8209;in for elders who live alone.</h1><p class="lede">Saathi means companion. It lets family and volunteers schedule check-ins, log how an elder is doing, and see an alert the moment someone is missed.</p><div class="row gap" style="margin-top:24px"><a class="btn btn-primary" href="#dashboard">Open the dashboard</a><a class="btn btn-ghost" href="#senior">Try the senior view</a></div></div>'+
   '<div class="live" aria-label="Live status from the demo"><h2>Today, live from the demo</h2><p class="small" style="color:var(--hero-muted)">'+fmtLong(Date.now())+'</p><ul>'+live+'</ul></div></div></section>'+
   '<section class="section"><div class="wrap"><h2>Why this matters</h2><p class="intro">India is ageing fast, and many elders have no one nearby during the day. A short, regular check-in catches problems early.</p><div class="stats"><div class="stat"><b>20%+</b><p>Share of India\'s population aged 60 and over by 2050, about double today.</p></div><div class="stat"><b>347 million</b><p>Elders projected in India by 2050.</p></div><div class="stat"><b>279%</b><p>Projected growth of the 80+ population between 2022 and 2050.</p></div></div><p class="muted small" style="margin-top:16px">Source: UNFPA, <a href="https://india.unfpa.org/en/news/india-ageing-elderly-make-20-population-2050-unfpa-report" target="_blank" rel="noopener">India Ageing Report 2023</a>.</p></div></section>'+
   '<section class="section band"><div class="wrap"><h2>How it works</h2><p class="intro">Three actions repeat every day for every elder.</p><ol class="steps"><li><h3>Schedule</h3><p>A family member or volunteer picks a time, a type (call, visit or video call) and how often it repeats.</p></li><li><h3>Check in</h3><p>They log mood, pain, medicines, meals and sleep in under a minute. Elders can also check in themselves.</p></li><li><h3>Respond</h3><p>Missed check-ins, low mood, high pain and SOS presses appear as alerts with a clear next step.</p></li></ol></div></section>'+
   '<section class="section"><div class="wrap"><h2>What is inside</h2><p class="intro">Six modules, all working in this prototype.</p><div class="feat">'+
   [['Scheduling','One-time, daily or weekly check-ins assigned to a volunteer or family member.'],['Wellness log','Mood, pain, medicines, meals, sleep, a follow-up flag and a free-text note.'],['Alerts','Rule-based alerts ranked by severity, each with a one-tap action.'],['Wellness score','A 0 to 100 score from the latest check-in, shown as a ring on every elder.'],['Senior view','Large buttons, adjustable text size, medicine ticks and a confirmed SOS button.'],['Reports','Weekly completion, mood and medicine adherence, with CSV export.']].map(function(f){return '<div><h3>'+f[0]+'</h3><p class="muted">'+f[1]+'</p></div>';}).join('')+'</div></div></section>'+
   '<section class="section band"><div class="wrap"><h2>For evaluation</h2><p class="intro">Everything a reviewer needs to judge the project: the problem, the design and its limits.</p><div class="two"><div class="card"><h3>Problem statement</h3><p>Develop an application enabling family and volunteers to schedule and log wellness check-ins for the elderly living alone.</p><h3 style="margin-top:16px">Objectives</h3><ul><li>Make a check-in take under a minute to schedule and log.</li><li>Show every elder\'s status for today on one screen.</li><li>Raise an alert when a check-in is missed or a log shows risk.</li><li>Let elders check in on their own with large, simple controls.</li><li>Give families a weekly report they can export.</li></ul></div>'+
   '<div class="card"><h3>Technology</h3><ul><li>HTML5 and CSS3 with custom properties, light and dark themes</li><li>Vanilla JavaScript with hash routing for seven views</li><li>SVG charts drawn from the data, no chart library</li><li>Browser localStorage as the prototype database</li><li>Responsive layout from phone to desktop</li></ul><h3 style="margin-top:16px">Accessibility</h3><ul><li>Atkinson Hyperlegible, a typeface designed for low-vision readers</li><li>44 px minimum touch targets and visible keyboard focus</li><li>Status shown with words as well as colour</li></ul></div></div>'+
   '<div class="card" style="margin-top:28px"><h3>System design</h3><svg class="arch" viewBox="0 0 760 240" role="img" aria-label="Data flow: family and volunteers and the senior view write to the check-in log, which feeds alert rules and reports, which feed the dashboard."><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor" stroke="none"/></marker></defs>'+
   '<rect x="12" y="24" width="160" height="60" rx="10"/><text x="92" y="50" text-anchor="middle">Family and volunteers</text><text class="s" x="92" y="68" text-anchor="middle">schedule and log</text>'+
   '<rect x="12" y="156" width="160" height="60" rx="10"/><text x="92" y="182" text-anchor="middle">Senior view</text><text class="s" x="92" y="200" text-anchor="middle">self check-in and SOS</text>'+
   '<rect class="hl" x="240" y="90" width="150" height="60" rx="10"/><text x="315" y="116" text-anchor="middle">Check-in log</text><text class="s" x="315" y="134" text-anchor="middle">schedule and records</text>'+
   '<rect x="450" y="24" width="140" height="60" rx="10"/><text x="520" y="50" text-anchor="middle">Alert rules</text><text class="s" x="520" y="68" text-anchor="middle">six rules</text>'+
   '<rect x="450" y="156" width="140" height="60" rx="10"/><text x="520" y="182" text-anchor="middle">Reports</text><text class="s" x="520" y="200" text-anchor="middle">weekly, CSV</text>'+
   '<rect x="650" y="90" width="98" height="60" rx="10"/><text x="699" y="125" text-anchor="middle">Dashboard</text>'+
   '<path d="M172 54L206 54L206 110L238 110" marker-end="url(#ar)"/><path d="M172 186L206 186L206 130L238 130" marker-end="url(#ar)"/><path d="M390 108L420 108L420 54L448 54" marker-end="url(#ar)"/><path d="M390 132L420 132L420 186L448 186" marker-end="url(#ar)"/><path d="M590 54L620 54L620 110L648 110" marker-end="url(#ar)"/><path d="M590 186L620 186L620 130L648 130" marker-end="url(#ar)"/></svg>'+
   '<p class="muted small" style="margin-top:8px">The prototype keeps the log in the browser. A production version replaces it with a database and sends alerts by SMS or push notification.</p></div>'+
   '<div class="card" style="margin-top:20px"><h3>Alert rules</h3><div class="tablewrap"><table><thead><tr><th>Rule</th><th>Triggers when</th><th>Severity</th></tr></thead><tbody>'+rules.map(function(r){return '<tr><td><strong>'+r[0]+'</strong></td><td>'+r[1]+'</td><td>'+pill(r[2]==='Medium'?'warn':'bad',r[2])+'</td></tr>';}).join('')+'</tbody></table></div><h3 style="margin-top:18px">Wellness score</h3><p class="muted">Mood is 40 points, pain 20, medicines 15, meals 15 and sleep 10. A check-in that skips some answers is scored out of the points that were answered. Scores of 75 and above show green, 55 to 74 amber, below 55 red.</p></div>'+
   '<div class="two" style="margin-top:20px"><div class="card"><h3>Data model</h3><ul><li><strong>Elder</strong>: name, age, area, conditions, medicines, emergency contact, main volunteer</li><li><strong>Volunteer</strong>: name, role (family or volunteer), phone, availability</li><li><strong>Schedule</strong>: elder, volunteer, time, type, repeat, status</li><li><strong>Check-in log</strong>: elder, who logged, mood, pain, medicines, meals, sleep, flag, note</li></ul></div><div class="card"><h3>Future scope</h3><ul><li>SMS and WhatsApp alerts through a messaging API</li><li>Login with separate family and volunteer accounts</li><li>Voice check-ins in Kannada, Hindi and Tamil</li><li>Wearable fall detection and heart-rate feeds</li><li>Links to nearby clinics and ambulance services</li></ul></div></div></div></section>';
}
function render(keep){
  if(!user){showLogin();return;}
  var y=window.scrollY,r=route(),body;
  if(r.name==='home')body=homeView(); else if(r.name==='dashboard')body=dashboardView(); else if(r.name==='schedule')body=scheduleView();
  else if(r.name==='elders')body=eldersView(); else if(r.name==='elder')body=profileView(r.id); else if(r.name==='volunteers')body=volunteersView();
  else if(r.name==='reports')body=reportsView(); else body=seniorView();
  document.documentElement.style.setProperty('--sfs',(S.prefs.size||22)+'px');
  app.innerHTML=header(r)+'<main>'+body+'</main>'+footer();
  if(keep)window.scrollTo(0,y);
}

/* ---------- sheets, toast ---------- */
var toastT=null;
function toast(msg){toastHost.innerHTML='<div class="toast" role="status">'+esc(msg)+'</div>';clearTimeout(toastT);toastT=setTimeout(function(){toastHost.innerHTML='';},3600);}
function openSheet(html){layer.innerHTML='<div class="scrim" data-act="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t">'+html+'</div></div>';var f=layer.querySelector('select,input,textarea,button');if(f)try{f.focus();}catch(e){}}
function closeSheet(){layer.innerHTML='';}
function opts(list,sel){return list.map(function(o){return '<option value="'+esc(o.id)+'"'+(o.id===sel?' selected':'')+'>'+esc(o.name)+'</option>';}).join('');}
function seg(name,vals,def){return '<div class="seg">'+vals.map(function(v){return '<label><input type="radio" name="'+name+'" value="'+v+'"'+(v===def?' checked':'')+'><span>'+v+'</span></label>';}).join('')+'</div>';}
function openLog(elderId,schedId){
  if(!schedId&&elderId){var d=findDueSched(elderId);if(d)schedId=d.id;}
  var s=schedId?S.schedule.filter(function(x){return x.id===schedId;})[0]:null, eid=elderId||(s&&s.elderId)||S.elders[0].id, e=elder(eid);
  openSheet('<form id="logf" data-sched="'+(s?s.id:'')+'"><div class="sheet-h"><h2 id="sh-t">Log a check-in</h2><button type="button" class="btn btn-ghost btn-sm" data-act="close">Close</button></div>'+
   '<div class="fgrid"><div class="field"><label for="lg-elder">Elder</label><select id="lg-elder" name="elder">'+opts(S.elders,eid)+'</select></div><div class="field"><label for="lg-by">Logged by</label><select id="lg-by" name="by">'+opts(S.vols,(s&&s.volId)||(e&&e.vol))+'</select></div><div class="field"><label for="lg-mode">Type</label><select id="lg-mode" name="mode">'+['Call','Visit','Video call'].map(function(m){return '<option'+(s&&s.mode===m?' selected':'')+'>'+m+'</option>';}).join('')+'</select></div></div>'+
   '<fieldset class="field"><legend>Mood today</legend><div class="seg mood">'+MOODS.map(function(m,i){return '<label><input type="radio" name="mood" value="'+(i+1)+'"'+(i===3?' checked':'')+'><span>'+face(i+1)+m+'</span></label>';}).join('')+'</div></fieldset>'+
   '<div class="field"><label for="lg-pain">Pain level: <span id="lg-pain-v">0</span> of 10</label><input type="range" id="lg-pain" name="pain" min="0" max="10" value="0"></div>'+
   '<fieldset class="field"><legend>Took medicines</legend>'+seg('meds',['Yes','No'],'Yes')+'</fieldset>'+
   '<fieldset class="field"><legend>Meals</legend>'+seg('meals',['Full','Partial','Skipped'],'Full')+'</fieldset>'+
   '<fieldset class="field"><legend>Sleep last night</legend>'+seg('sleep',['Good','Fair','Poor'],'Good')+'</fieldset>'+
   '<label class="check"><input type="checkbox" name="concern" id="lg-concern"> Needs follow-up</label>'+
   '<div class="field"><label for="lg-note">Note</label><textarea id="lg-note" name="note" placeholder="Anything the next person should know"></textarea></div>'+
   '<div class="row gap end"><button class="btn btn-primary" type="submit">Save check-in</button></div></form>');
}
function openNewElder(){
  openSheet('<form id="elf"><div class="sheet-h"><h2 id="sh-t">Add an elder</h2><button type="button" class="btn btn-ghost btn-sm" data-act="close">Close</button></div><p id="el-err" class="err" role="alert" hidden></p>'+
   '<div class="fgrid"><div class="field"><label for="el-name">Full name</label><input type="text" id="el-name" name="name"></div><div class="field"><label for="el-age">Age</label><input type="number" id="el-age" name="age" min="40" max="120" value="75"></div></div>'+
   '<div class="fgrid"><div class="field"><label for="el-area">Area and city</label><input type="text" id="el-area" name="area" placeholder="Jayanagar, Bengaluru"></div><div class="field"><label for="el-lang">Languages</label><input type="text" id="el-lang" name="lang" placeholder="Kannada, English"></div></div>'+
   '<div class="field"><label for="el-cond">Health conditions (comma separated)</label><input type="text" id="el-cond" name="cond"></div>'+
   '<div class="field"><label for="el-meds">Medicines (one per line, as name, time)</label><textarea id="el-meds" name="meds" placeholder="Metformin, 8:00 am"></textarea></div>'+
   '<div class="fgrid"><div class="field"><label for="el-cn">Emergency contact</label><input type="text" id="el-cn" name="cn" placeholder="Name (relation)"></div><div class="field"><label for="el-cp">Contact phone</label><input type="tel" id="el-cp" name="cp"></div></div>'+
   '<div class="field"><label for="el-vol">Main check-in person</label><select id="el-vol" name="vol">'+opts(S.vols,'')+'</select></div>'+
   '<div class="row gap end"><button class="btn btn-primary" type="submit">Add elder</button></div></form>');
}
function openNewVol(){
  openSheet('<form id="vlf"><div class="sheet-h"><h2 id="sh-t">Add a volunteer</h2><button type="button" class="btn btn-ghost btn-sm" data-act="close">Close</button></div><p id="vl-err" class="err" role="alert" hidden></p>'+
   '<div class="fgrid"><div class="field"><label for="vl-name">Full name</label><input type="text" id="vl-name" name="name"></div><div class="field"><label for="vl-role">Role</label><select id="vl-role" name="role"><option>Volunteer</option><option>Family</option></select></div></div>'+
   '<div class="fgrid"><div class="field"><label for="vl-phone">Phone</label><input type="tel" id="vl-phone" name="phone"></div><div class="field"><label for="vl-av">Availability</label><input type="text" id="vl-av" name="avail" placeholder="Weekdays, 5 to 8 pm"></div></div>'+
   '<div class="row gap end"><button class="btn btn-primary" type="submit">Add volunteer</button></div></form>');
}

/* ---------- export ---------- */
function csvText(){
  var rows=[['Date','Time','Elder','Logged by','Type','Mood (1-5)','Pain (0-10)','Medicines taken','Meals','Sleep','Needs follow-up','Note']];
  S.logs.filter(function(l){return l.kind==='checkin';}).sort(function(a,b){return a.ts-b.ts;}).forEach(function(l){var e=elder(l.elderId);
    rows.push([dkey(l.ts),fmtTime(l.ts),e?e.name:'',who(l.by),l.mode,l.mood,l.pain==null?'':l.pain,l.meds==null?'':(l.meds?'Yes':'No'),l.meals||'',l.sleep||'',l.concern?'Yes':'No',l.note]);});
  return rows.map(function(r){return r.map(function(c){return '"'+String(c).replace(/"/g,'""')+'"';}).join(',');}).join('\n');
}
function summaryText(){
  var rows=weekStats();
  return 'Saathi weekly summary, '+fmtLong(Date.now())+'\n'+rows.map(function(r){return r.e.name+': '+r.done+' of '+r.total+' check-ins, mood '+f1(r.mood)+'/5, pain '+f1(r.pain)+'/10, medicines '+(r.meds==null?'n/a':r.meds+'%')+', '+r.flags+' flag(s)';}).join('\n');
}
function copyText(txt,msg){
  var done=function(){toast(msg);};
  var fallback=function(){openSheet('<div class="sheet-h"><h2 id="sh-t">Copy this text</h2><button type="button" class="btn btn-ghost btn-sm" data-act="close">Close</button></div><textarea id="copybox" readonly style="min-height:240px">'+esc(txt)+'</textarea>');var b=document.getElementById('copybox');if(b)b.select();};
  try{navigator.clipboard.writeText(txt).then(done,fallback);}catch(e){fallback();}
}

/* ---------- sign-in ---------- */
var SESSION_KEY='saathi.session', SESSION_DAYS=7;
function cfg(){return window.SAATHI_CONFIG||{};}
function clientId(){var c=String(cfg().GOOGLE_CLIENT_ID||'').trim();return c&&c.indexOf('PASTE_')!==0?c:'';}
function decodeJwt(t){
  try{var p=String(t).split('.')[1].replace(/-/g,'+').replace(/_/g,'/');while(p.length%4)p+='=';
    return JSON.parse(decodeURIComponent(atob(p).split('').map(function(c){return '%'+('00'+c.charCodeAt(0).toString(16)).slice(-2);}).join('')));}catch(e){return null;}
}
function startSession(u){
  user=u; KEY='saathi.v1.'+u.id;
  try{localStorage.setItem(SESSION_KEY,JSON.stringify({u:u,at:Date.now()}));}catch(e){}
  S=load(); sv={flow:null,reasons:[]};
  location.hash='#dashboard'; render(false); window.scrollTo(0,0);
}
function restoreSession(){
  try{var r=JSON.parse(localStorage.getItem(SESSION_KEY)||'null');
    if(r&&r.u&&r.u.id&&Date.now()-r.at<SESSION_DAYS*D){user=r.u;KEY='saathi.v1.'+user.id;S=load();}}catch(e){}
}
function signOut(){
  try{localStorage.removeItem(SESSION_KEY);}catch(e){}
  try{if(window.google&&window.google.accounts&&window.google.accounts.id)window.google.accounts.id.disableAutoSelect();}catch(e){}
  user=null;S=null;sv={flow:null,reasons:[]};closeSheet();location.hash='#home';render(false);
}
function userChip(){
  if(!user)return '';
  var av=user.picture?'<img src="'+esc(user.picture)+'" alt="" referrerpolicy="no-referrer">':'<span class="avatar" aria-hidden="true">'+esc(initials(user.name))+'</span>';
  return '<div class="user">'+av+'<div class="who"><div class="nm">'+esc(user.name)+'</div><div class="em">'+esc(user.mode==='demo'?'Demo mode':user.email)+'</div></div><button class="btn btn-ghost btn-sm" data-act="signout">Sign out</button></div>';
}
function loginError(m){var e=document.getElementById('login-msg');if(e){e.textContent=m;e.hidden=false;}}
function onGoogle(resp){
  var p=decodeJwt(resp&&resp.credential), allow=(cfg().ALLOWED_EMAILS||[]).map(function(x){return String(x).toLowerCase();});
  if(!p||p.aud!==clientId()||(p.iss!=='https://accounts.google.com'&&p.iss!=='accounts.google.com')||(p.exp&&p.exp*1000<Date.now())){loginError('Google sign-in could not be verified. Please try again.');return;}
  if(p.email_verified===false){loginError('This Google account has no verified email address.');return;}
  if(allow.length&&allow.indexOf(String(p.email).toLowerCase())<0){loginError('The account '+p.email+' is not on the allowed list.');return;}
  startSession({id:'g'+p.sub,name:p.name||p.email,email:p.email,picture:/^https:\/\//.test(p.picture||'')?p.picture:'',mode:'google'});
}
function mountGoogle(n){
  n=n||0; var box=document.getElementById('g-btn'); if(!box)return;
  var g=window.google;
  if(g&&g.accounts&&g.accounts.id){
    g.accounts.id.initialize({client_id:clientId(),callback:onGoogle,auto_select:false});
    g.accounts.id.renderButton(box,{theme:'outline',size:'large',text:'signin_with',shape:'pill',logo_alignment:'left',width:Math.min(300,box.clientWidth||300)});
    return;
  }
  if(n<40)setTimeout(function(){mountGoogle(n+1);},250);
  else loginError('Could not load Google sign-in. Check your internet connection, and open the page from Live Server (http://localhost) instead of double-clicking the file.');
}
function loginView(){
  var ok=!!clientId();
  return '<div class="login"><section class="login-side"><a class="brand" href="#home" aria-label="Saathi"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#F2B33D"/><path d="M9 17.5c1.6-4.6 4.6-7 7-7s5.4 2.4 7 7" fill="none" stroke="#2B1D00" stroke-width="2.4" stroke-linecap="round"/><circle cx="16" cy="21" r="2.6" fill="#2B1D00"/></svg>Saathi</a>'+
    '<h1>Someone checks in. <em>Every day.</em></h1><p class="lede">Schedule, log and follow wellness check-ins for elders who live alone.</p><ul><li>See who is checked in today at a glance</li><li>Get an alert when a check-in is missed</li><li>Give elders a large-button way to say they are well</li></ul></section>'+
    '<section class="login-form"><div class="login-card"><h2>Sign in</h2><p class="muted">Use your Google account. Each account gets its own workspace on this device.</p>'+
    (ok?'<div id="g-btn" class="gbtn"></div>':'<div class="notice"><strong>Google sign-in is not set up yet.</strong> Paste your Google Client ID into <code>js/config.js</code>. The README explains how. Until then you can try the app in demo mode.</div><button class="btn btn-primary" data-act="demo-login" style="width:100%">Continue in demo mode</button>')+
    '<p id="login-msg" class="err" role="alert" hidden></p><p class="muted small" style="margin-top:18px">Saathi reads your name, email and photo from Google. Nothing is sent to a Saathi server. Your data stays in this browser.</p></div></section></div>';
}
function showLogin(){layer.innerHTML='';app.innerHTML=loginView();if(clientId())mountGoogle(0);}

/* ---------- actions ---------- */
document.addEventListener('click',function(ev){
  var el=ev.target.closest?ev.target.closest('[data-act]'):null; if(!el)return;
  var a=el.dataset.act, d=el.dataset;
  if(a==='signout'){signOut();return;}
  if(a==='demo-login'){startSession({id:'demo',name:'Demo user',email:'demo@saathi.local',picture:'',mode:'demo'});return;}
  if(a==='scrim'){if(ev.target===el)closeSheet();return;}
  if(a==='close'){closeSheet();return;}
  if(a==='log'){openLog(d.elder,d.sched);return;}
  if(a==='cancel-sched'){var s=S.schedule.filter(function(x){return x.id===d.id;})[0];if(s){s.status='cancelled';save();render(true);toast('Check-in cancelled');}return;}
  if(a==='mark-missed'){var m=S.schedule.filter(function(x){return x.id===d.sched;})[0];if(m){closeSched(m,'missed');save();render(true);toast('Marked as missed'+(m.repeat!=='Once'?'. The next one is scheduled.':''));}return;}
  if(a==='ack'){if(S.ack.indexOf(d.id)<0)S.ack.push(d.id);save();render(true);toast('Alert acknowledged');return;}
  if(a==='resolve-sos'||a==='senior-resolve'){S.logs.forEach(function(l){if(l.kind==='sos'&&!l.resolved&&(a==='resolve-sos'?l.id===d.id:l.elderId===S.prefs.senior))l.resolved=true;});sv.flow=null;save();render(true);toast('SOS marked as resolved');return;}
  if(a==='sched-for'){schPrefill=d.elder;location.hash='#schedule';return;}
  if(a==='new-elder'){openNewElder();return;}
  if(a==='new-vol'){openNewVol();return;}
  if(a==='reset'){S=seed();sv={flow:null,reasons:[]};save();render(true);toast('Demo data restored');return;}
  if(a==='csv'){if(dlCap)dlCap.save({filename:'saathi-checkins.csv',data:csvText()}).then(function(){toast('CSV saved');},function(er){if(er&&er.code!=='declined')toast('Could not save the file here. Use Copy as CSV.');});return;}
  if(a==='copy-csv'){copyText(csvText(),'CSV copied');return;}
  if(a==='copy-summary'){copyText(summaryText(),'Summary copied');return;}
  /* senior view */
  var e=elder(S.prefs.senior)||S.elders[0];
  if(a==='senior-pick'){S.prefs.senior=d.id;sv={flow:null,reasons:[]};save();render(true);return;}
  if(a==='size'){S.prefs.size=Math.max(18,Math.min(34,(S.prefs.size||22)+Number(d.d)));save();render(true);return;}
  if(a==='senior-back'){sv={flow:null,reasons:[]};render(true);return;}
  if(a==='senior-med'){if(S.medsTaken[d.k])delete S.medsTaken[d.k];else S.medsTaken[d.k]=true;save();render(true);return;}
  if(a==='senior-well'){
    var all=e.meds.length?e.meds.every(function(m){return S.medsTaken[e.id+'|'+dkey(Date.now())+'|'+m.n];}):true;
    createLog({elderId:e.id,by:'self',mode:'Self check-in',mood:4,pain:null,meds:all?true:null,meals:null,sleep:null,concern:false,note:'Self check-in: feeling well.'});
    sv.flow='well-done';render(true);return;}
  if(a==='senior-unwell'){sv={flow:'unwell',reasons:[]};render(true);return;}
  if(a==='senior-reason'){var i=sv.reasons.indexOf(d.r);if(i>=0)sv.reasons.splice(i,1);else sv.reasons.push(d.r);render(true);return;}
  if(a==='senior-unwell-send'){
    createLog({elderId:e.id,by:'self',mode:'Self check-in',mood:2,pain:null,meds:null,meals:null,sleep:null,concern:true,note:'Self-reported not feeling well'+(sv.reasons.length?': '+sv.reasons.join(', ').toLowerCase()+'.':'.')});
    sv={flow:'well-done',reasons:[]};render(true);toast('Your family has been told');return;}
  if(a==='senior-sos'){sv.flow='sos-confirm';render(true);return;}
  if(a==='senior-sos-send'){S.logs.push({id:newId('l'),elderId:e.id,by:'self',kind:'sos',ts:Date.now(),resolved:false});save();sv.flow='sos-sent';render(true);return;}
});
document.addEventListener('submit',function(ev){
  var f=ev.target; ev.preventDefault();
  if(f.id==='schf'){
    var fd=new FormData(f), when=new Date(fd.get('date')+'T'+fd.get('time')).getTime(), err=document.getElementById('sch-err');
    if(!fd.get('date')||!fd.get('time')||isNaN(when)){err.textContent='Choose a date and a time for the check-in.';err.hidden=false;return;}
    if(when<Date.now()){err.textContent='That time has already passed. Choose a later time.';err.hidden=false;return;}
    S.schedule.push({id:newId('s'),elderId:fd.get('elder'),volId:fd.get('vol'),when:when,mode:fd.get('mode'),repeat:fd.get('repeat'),note:String(fd.get('note')||'').trim(),status:'scheduled'});
    save();render(true);toast('Check-in scheduled for '+fmtDay(when).toLowerCase()+' at '+fmtTime(when));return;
  }
  if(f.id==='logf'){
    var g=new FormData(f), o={elderId:g.get('elder'),by:g.get('by'),mode:g.get('mode'),mood:Number(g.get('mood')),pain:Number(g.get('pain')),meds:g.get('meds')==='Yes',meals:g.get('meals'),sleep:g.get('sleep'),concern:!!g.get('concern'),note:String(g.get('note')||'').trim(),schedId:f.dataset.sched||''};
    var l=createLog(o), sc=score(l); closeSheet(); render(true);
    var raised=o.mood<=2||o.pain>=7||!o.meds||o.concern;
    toast('Check-in saved. Wellness score '+sc+(raised?'. An alert was raised.':'.'));return;
  }
  if(f.id==='elf'){
    var h=new FormData(f), err2=document.getElementById('el-err'), nm=String(h.get('name')||'').trim(), cn=String(h.get('cn')||'').trim();
    if(!nm||!cn){err2.textContent='Enter the elder\'s name and an emergency contact.';err2.hidden=false;return;}
    var id=newId('e');
    S.elders.push({id:id,name:nm,age:Number(h.get('age'))||75,area:String(h.get('area')||'').trim()||'Bengaluru',lang:String(h.get('lang')||'').trim()||'Not recorded',
      conditions:String(h.get('cond')||'').split(',').map(function(x){return x.trim();}).filter(Boolean),
      meds:String(h.get('meds')||'').split('\n').map(function(x){var p=x.split(',');return {n:p[0].trim(),t:(p[1]||'').trim()||'Daily'};}).filter(function(m){return m.n;}),
      contact:{name:cn,phone:String(h.get('cp')||'').trim()||'Not recorded',city:'–'},vol:h.get('vol')});
    var tm=new Date(Date.now()+D);tm.setHours(10,0,0,0);
    S.schedule.push({id:newId('s'),elderId:id,volId:h.get('vol'),when:tm.getTime(),mode:'Call',repeat:'Daily',note:'First check-in',status:'scheduled'});
    save();closeSheet();render(true);toast(nm+' added. A daily check-in is scheduled for tomorrow at 10:00 am.');return;
  }
  if(f.id==='vlf'){
    var k=new FormData(f), err3=document.getElementById('vl-err'), vn=String(k.get('name')||'').trim();
    if(!vn){err3.textContent='Enter a name.';err3.hidden=false;return;}
    S.vols.push({id:newId('v'),name:vn,role:k.get('role'),phone:String(k.get('phone')||'').trim()||'Not recorded',avail:String(k.get('avail')||'').trim()||'Not recorded'});
    save();closeSheet();render(true);toast(vn+' added');return;
  }
});
document.addEventListener('input',function(ev){if(ev.target.id==='lg-pain'){var o=document.getElementById('lg-pain-v');if(o)o.textContent=ev.target.value;}});
document.addEventListener('change',function(ev){
  if(ev.target.id==='sch-elder'){var e=elder(ev.target.value),v=document.getElementById('sch-vol');if(e&&v)v.value=e.vol;}
  if(ev.target.id==='lg-elder'){var e2=elder(ev.target.value),b=document.getElementById('lg-by');if(e2&&b)b.value=e2.vol;}
});
document.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&layer.firstChild)closeSheet();});
window.addEventListener('hashchange',function(){sv={flow:null,reasons:[]};closeSheet();render(false);window.scrollTo(0,0);});
restoreSession();
render(false);
try{var p=window.claude&&window.claude.use&&window.claude.use('downloads');if(p&&p.then)p.then(function(c){if(c){dlCap=c;document.body.classList.add('has-dl');}},function(){});}catch(e){}
})();
