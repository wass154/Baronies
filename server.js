const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws'),M=require('./public/data.js');
const rooms={},T={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const KEY='protean mindflayer lonestar zeroday skyfall blink chimera lodestone ishtar orchid'.split(' ');
const srv=http.createServer((q,r)=>{const c=q.url.match(/^\/card\/(\d)$/);
 if(c){const dir=path.join(__dirname,'public','cards'),f=fs.readdirSync(dir).find(n=>/\.png$/i.test(n)&&n.toLowerCase().replace(/[^a-z]/g,'').includes(KEY[c[1]]));
  if(!f){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':'image/png','Cache-Control':'max-age=86400'});return fs.createReadStream(path.join(dir,f)).pipe(r)}
 const f=path.basename(q.url.split('?')[0])||'index.html';
 fs.readFile(path.join(__dirname,'public',f),(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'text/plain'});r.end(d)})});
const d=n=>1+Math.random()*n|0;
const cube=(c,r)=>{const x=c-(r-(r&1))/2;return[x,r,-x-r]};
const dist=(a,b)=>{const p=cube(a.c,a.r),q=cube(b.c,b.r);return Math.max(...p.map((v,i)=>Math.abs(v-q[i])))};
const send=R=>R.ws.forEach((w,i)=>w&&w.readyState===1&&w.send(JSON.stringify({...R.s,you:i,token:R.tok[i]})));
function next(R){const s=R.s,n=s.players.length,ready=i=>s.mechs.some(m=>m.o===i&&m.hp>0&&!m.done);
 if(!s.players.some((_,i)=>ready(i))){s.round++;s.mechs.forEach(m=>m.done=false)}
 if(s.round>5||new Set(s.mechs.filter(m=>m.hp>0).map(m=>m.o)).size<2){s.phase='over';return}
 do s.turn=(s.turn+1)%n;while(!ready(s.turn));s.act=null}
function start(R){const s=R.s,n=s.players.length;[s.w,s.h]=[[13,11],[15,13],[17,15]][n-2];
 s.water=[];for(let r=3;r<s.h-3;r++)s.water.push([3+(r%3),r],[s.w-4-(r%3),r]);
 const mx=s.w>>1,my=s.h>>1,spot=[i=>[mx-1+i,s.h-1],i=>[mx-1+i,0],i=>[0,my-1+i],i=>[s.w-1,my-1+i]];
 s.mechs=[];s.players.forEach((p,o)=>p.pick.forEach((k,i)=>{const[c,r]=spot[o](i);s.mechs.push({id:s.mechs.length,k,o,c,r,hp:M[k][2],heat:0,done:false})}));
 s.phase='play';s.round=1;s.turn=0;s.act=null}
new WebSocketServer({server:srv,maxPayload:2000}).on('connection',ws=>{let R,me;
 ws.on('message',raw=>{let a;try{a=JSON.parse(raw)}catch{return}if(!a)return;
  if(a.t==='create'||a.t==='join'){const code=a.t==='create'?Math.random().toString(36).slice(2,7).toUpperCase():String(a.code).toUpperCase();
   if(a.t==='create')rooms[code]={ws:[],tok:[],s:{code,phase:'lobby',players:[],log:''}};
   R=rooms[code];if(!R)return ws.send('{"err":"No room has that key"}');
   me=R.tok.indexOf(a.token);
   if(me<0){if(R.s.phase!=='lobby'||R.s.players.length>3)return ws.send('{"err":"That room is full or already playing"}');
    me=R.s.players.push({name:String(a.name||'Pilot').slice(0,14),pick:[],ready:false})-1;R.tok[me]=Math.random().toString(36).slice(2)}
   R.ws[me]=ws;return send(R)}
  if(!R)return;const s=R.s,p=s.players[me];
  if(s.phase==='lobby'){
   if(a.t==='pick'&&M[a.k]){const i=p.pick.indexOf(a.k);if(i>=0)p.pick.splice(i,1);else if(p.pick.length<3)p.pick.push(a.k)}
   if(a.t==='start'&&me===0&&s.players.length>1&&s.players.every(x=>x.pick.length===3))start(R)
  }else if(s.phase==='play'&&s.turn===me){
   const m=s.mechs[s.act?s.act.id:a.id];
   if(!m||m.o!==me||m.hp<=0||m.done)return;
   const A=s.act||{id:m.id,moved:false,used:[],mp:0};
   const fx=(type,extra)=>s.fx={n:(s.fx?s.fx.n:0)+1,type,...extra};
   if(a.t==='roll'&&!A.rolled){A.rolled=true;A.mp=d(6);s.act=A;fx('dice',{v:A.mp});s.log=`Rolled ${A.mp}: move up to ${A.mp} hexes`}
   if(a.t==='move'&&!A.moved&&Number.isInteger(a.c)&&Number.isInteger(a.r)&&a.c>=0&&a.r>=0&&a.c<s.w&&a.r<s.h&&dist(m,a)<=A.mp&&!s.mechs.some(x=>x.hp>0&&x.c===a.c&&x.r===a.r)){m.c=a.c;m.r=a.r;A.moved=true;s.act=A;fx('move',{v:m.id})}
   if(a.t==='attack'){const w=M[m.k][6][a.w],v=s.mechs[a.v];
    if(w&&v&&v.o!==me&&v.hp>0&&!A.used.includes(a.w)&&dist(m,v)<=w[2]){A.used.push(a.w);s.act=A;
     const rolls=Array.from({length:w[4]},()=>d(10)),dmg=rolls.reduce((t,x)=>t+(x===10||x>=6-w[3]?(w[1]==='D6'?d(6):w[1])*(x===10?2:1):0),0);
     v.hp=Math.max(0,v.hp-dmg);if(!v.hp)s.players[me].vp=(s.players[me].vp||0)+M[v.k][3];
     fx(dmg?'hit':'miss',{v:v.id,dmg});s.log=`${M[m.k][0]} hit ${M[v.k][0]} for ${dmg} (rolled ${rolls.join(', ')})`}}
   if(a.t==='end'){const wet=s.water.some(([c,r])=>c===m.c&&r===m.r);m.heat=Math.max(0,m.heat-(wet?3:1));m.done=true;next(R)}
  }
  send(R)})});
srv.listen(process.env.PORT||3000);
