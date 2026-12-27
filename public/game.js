const $=q=>document.querySelector(q),esc=t=>String(t).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
let ws,S,sel=null,wpn=null,last;
const go=o=>ws.send(JSON.stringify(o));
function connect(first){ws=new WebSocket(location.origin.replace('http','ws'));ws.onopen=()=>go(first);
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.err){if(!S)sessionStorage.removeItem('v');return alert(m.err)}S=m;sessionStorage.v=JSON.stringify({t:'join',code:m.code,token:m.token});draw()};
 ws.onclose=()=>{if(S)setTimeout(()=>connect(JSON.parse(sessionStorage.v)),1500)}}
const info=(k,m)=>{const u=M[k];return`<img src=card/${k} onerror=this.remove()><b>${u[0]}</b> (${u[1]})<br>HP ${m?m.hp+'/':''}${u[2]}, Move ${u[4]}, VP ${u[3]}, Deploy ${u[5]}${m?', Heat '+m.heat:''}<br>`+u[6].map(w=>`${w[0]}: ${w[1]} dmg, range ${w[2]}, ${w[4]} dice`).join('<br>')+`<p>${u[7]}</p>`};
const dist=(a,b)=>{const f=(c,r)=>{const x=c-(r-(r&1))/2;return[x,r,-x-r]},q=f(b.c,b.r);return Math.max(...f(a.c,a.r).map((v,i)=>Math.abs(v-q[i])))};
function lobby(){const me=S.players[S.you];
 return`<p>Room key <b style="font-size:28px">${S.code}</b></p>`+S.players.map((p,i)=>`<span class="who p${i}">${esc(p.name)} ${i?'':'(host) '}picked ${p.pick.length}/3</span>`).join('')+
 `<div class=cards>${M.map((u,k)=>`<div class="card ${me.pick.includes(k)?'on':''}" data-k=${k} data-pick=${k}><img src=card/${k} onerror=this.remove()><b>${u[0]}</b><br>${u[1]}<br>HP ${u[2]} Move ${u[4]}</div>`).join('')}</div>${S.you?'<p>Pick 3 mechs, then wait for the host to start.</p>':`<button id=start ${S.players.length>1&&S.players.every(p=>p.pick.length===3)?'':'disabled'}>Start game</button> <small>Needs 2 to 4 players with 3 mechs each.</small>`}`}
function game(){const mine=S.turn===S.you&&S.phase==='play',A=S.act,cur=S.mechs[A?A.id:sel],own=mine&&cur&&cur.o===S.you&&!cur.done&&cur.hp>0;
 let h=S.players.map((p,i)=>`<span class="who p${i}">${esc(p.name)}: ${p.vp||0} VP</span>`).join('')+`<p>${S.phase==='over'?'Game over. Highest VP wins.':`Round ${S.round} of 5, ${esc(S.players[S.turn].name)}’s turn`}</p><p>`;
 if(own)h+=`<button id=roll ${A&&(A.rolled||A.moved)?'disabled':''}>Roll move dice</button> `+M[cur.k][6].map((w,i)=>`<button data-w=${i} ${A&&A.used.includes(i)?'disabled':''}>${wpn===i?'Pick a target: ':''}${w[0]}</button> `).join('')+'<button id=end>End activation</button>';
 else if(mine)h+='Select one of your mechs.';
 h+=`</p><p>${S.log}</p><div id=board>`;
 for(let r=0;r<S.h;r++){h+=`<div class="row ${r&1?'odd':''}">`;for(let c=0;c<S.w;c++){const m=S.mechs.find(x=>x.hp>0&&x.c===c&&x.r===r),reach=own&&!m&&wpn===null&&A&&A.rolled&&!A.moved&&dist(cur,{c,r})<=A.mp;
  h+=`<div class="hex ${S.water.some(w=>w[0]===c&&w[1]===r)?'water':''} ${reach?'reach':''}" data-c=${c} data-r=${r}>${m?`<div class="unit p${m.o} ${m.done?'done':''} ${cur===m?'sel':''} ${own&&wpn!==null&&m.o!==S.you&&dist(cur,m)<=M[cur.k][6][wpn][2]?'target':''}" style="background-image:url(card/${m.k})" data-k=${m.k} data-id=${m.id}>${m.hp}</div>`:''}</div>`}h+='</div>'}
 return h+'</div>'}
let ac,seen;
function beep(f,t,type='square',at=0){ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.12,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+t)}
function effects(){const f=S.fx;if(seen===undefined){seen=f?f.n:0;return}if(!f||f.n===seen)return;seen=f.n;
 if(f.type==='dice'){[0,1,2,3,4].forEach(i=>beep(300+Math.random()*500,.05,'square',i*.07));pop(f.v)}
 if(f.type==='move'){beep(220,.1,'triangle');beep(330,.1,'triangle',.1);$(`[data-id="${f.v}"]`)?.classList.add('land')}
 if(f.type==='hit'){beep(90,.4,'sawtooth');beep(60,.5,'square',.1);$(`[data-id="${f.v}"]`)?.classList.add('boom');pop('-'+f.dmg)}
 if(f.type==='miss'){beep(500,.2,'sine');pop('Miss')}}
function pop(t){const p=document.createElement('div');p.className='pop';p.textContent=t;document.body.append(p);setTimeout(()=>p.remove(),1100)}
function draw(){$('#tip').style.display='none';
 $('#app').innerHTML=!S?'<section><h2>Create a room</h2><input id=cname placeholder="Your name" maxlength=14> <button id=create>Create room</button></section><section><h2>Join a room</h2><input id=jname placeholder="Your name" maxlength=14> <input id=code placeholder="Room key" maxlength=5> <button id=join>Join room</button></section>':S.phase==='lobby'?lobby():game();
 if(S&&S.phase==='play'){const t=S.round+'-'+S.turn+'-'+S.mechs.filter(m=>m.done).length;if(t!==last){last=t;const b=$('#banner');b.className='';b.offsetWidth;b.textContent=S.turn===S.you?'Your turn':S.players[S.turn].name+'’s turn';b.className='go p'+S.turn;if(S.turn===S.you)beep(660,.3,'triangle',.4)}effects()}}
document.onclick=e=>{const x=e.target.closest('button,[data-pick],[data-id],[data-c]');if(!x)return;const q=x.dataset;
 if(x.id==='create'||x.id==='join')return connect({t:x.id,name:$(x.id==='create'?'#cname':'#jname').value,code:$('#code').value.trim()});
 if(x.id==='start')return go({t:'start'});if(q.pick)return go({t:'pick',k:+q.pick});
 const id=S.act?S.act.id:sel;
 if(x.id==='end'){sel=wpn=null;return go({t:'end',id})}
 if(x.id==='roll')return go({t:'roll',id});
 if(q.w){wpn=+q.w;const c=S.mechs[id];if(S.mechs.some(m=>m.hp>0&&m.o!==S.you&&dist(c,m)<=M[c.k][6][wpn][2]))beep(880,.15);else beep(160,.25);return draw()}
 if(q.id){const m=S.mechs[q.id];if(wpn!==null&&m.o!==S.you){go({t:'attack',id,w:wpn,v:m.id});wpn=null}else if(!S.act){sel=m.id;wpn=null}return draw()}
 if(q.c&&x.classList.contains('reach'))go({t:'move',id,c:+q.c,r:+q.r})};
document.onmousemove=e=>{const x=e.target.closest('[data-k]'),t=$('#tip');if(!x)return t.style.display='none';
 t.innerHTML=info(+x.dataset.k,x.dataset.id&&S.mechs[x.dataset.id]);t.style.display='block';t.style.left=Math.min(e.clientX+14,innerWidth-t.offsetWidth-8)+'px';t.style.top=Math.max(8,Math.min(e.clientY+14,innerHeight-t.offsetHeight-8))+'px'};
draw();if(sessionStorage.v)connect(JSON.parse(sessionStorage.v));

// Music and button clicks. Browsers allow sound only after the first click.
let song,step=0,muted=false;
const bass=[55,55,65,55,73,55,65,49],lead=[220,0,262,330,0,294,262,0];
function music(){if(song||muted)return;song=setInterval(()=>{const i=step++%8;beep(bass[i],.35,'triangle');if(lead[i]&&step%32>15)beep(lead[i],.2,'sine');if(i%2===0)beep(40,.08,'sawtooth')},320)}
const mute=document.createElement('button');mute.id='mute';mute.textContent='Music off';document.body.append(mute);
document.addEventListener('click',e=>{if(e.target===mute){muted=!muted;mute.textContent=muted?'Music on':'Music off';if(muted){clearInterval(song);song=null}else music();return}
 if(e.target.closest('button,.card'))beep(520,.06,'square');music()});
