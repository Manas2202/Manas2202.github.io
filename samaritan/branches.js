import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const el=id=>document.getElementById(id)
const nodes=[
['Services','Scale without a server login.','A developer needs more capacity for catalog-api. Samaritan checks the scale permission and records a task. The cluster agent updates the desired replica count and reports the running state.','Scale to 6','2 running replicas','6 running replicas','Scale request|Permission check|Agent applies|6 healthy','M3 3H9V9H3ZM15 3H21V9H15ZM3 15H9V21H3ZM15 15H21V21H15Z',4],
['Environment','Restore the right version.','Rolling back a service restores its previous specification. The environment file has its own history. An authorised operator can restore an earlier file while its values stay out of the audit log.','Restore revision 2','Revision 3 · Values masked','Revision 2 restored · Values masked','Pick revision|Check access|Restore file|Audit action','M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',3],
['Health','Catch a silent failure.','An endpoint can stop responding while the machine stays online. Operators compare service state, resource metrics, HTTP checks and certificate expiry. An alert rule decides who hears about a failed check.','Simulate outage','All checks passing','HTTP unavailable · Sample alert routed','HTTP timeout|Condition raised|Rule matched|Team notified','M1 12H7L10 4 14 20 17 12H23',5],
['Activity','Find the missing reply.','An agent collects a deployment task but its final report never arrives. The activity history marks the result as lost. Inspect the running version before sending another deployment.','Inspect service','Task lost · Outcome unknown','v2 already running · No retry','Open history|Identify task|Inspect image|Confirm v2','M4 5V11H10M4 11A9 9 0 1 1 6 18M12 7V12L16 14',0],
['Projects','Give one team a clear view.','Administrators group services, stacks, databases and machines into a project. The catalog team can see its own resources across two clusters without gaining access to unrelated services on the same hosts.','Isolate catalog','Shared fleet · 8 resources','Catalog project · 4 visible resources','Select hosts|Map resources|Assign project|Scoped view','M2 6H10L13 9H22V20H2ZM2 10H22',0],
['Access','Grant only the action needed.','Azure AD identifies the operator. Project permissions determine what they can do. Give support restart access while keeping releases and environment editing restricted. Platform administrator roles are managed separately.','Grant restart','Support · View only','View + restart · Release still denied','Select identity|Scope project|Grant restart|Record change','M12 2L21 6V12Q20 19 12 22Q4 19 3 12V6ZM8 12L11 15 16 9',3],
['Fleet','Reconcile the fleet.','Two cluster reports can describe the same machine. The inventory combines matching observations so administrators see a single machine alongside its health, containers and reporting status.','Merge reports','6 reports · 2 overlapping','4 unique machines','Read reports|Match machines|Merge state|Update fleet','M3 3H21V10H3ZM3 14H21V21H3ZM6 6H9M6 17H9',4],
['Releases','Update the agent itself.','The admin release area manages the infrastructure agent that carries out operations. In this example, the agent changes version while the application image stays pinned. Service deployments follow a separate path.','Upgrade agent','Agent A · Application v2','Agent B · Application still v2','Select release|Stage binary|Upgrade agent|Verify status','M12 17V3M6 9L12 3 18 9M3 15V21H21V15',0]]
const roles=[el('projects'),el('admins')],buttons=[],tree=el('tree'),leaves=el('leaves'),station=el('station')
let index=0,phase=0,timer,dirty=true
for(let j=0;j<2;j++){
 const group=document.createElement('div');leaves.append(group)
 roles[j].onclick=()=>choose(j*4,true)
 for(let i=j*4;i<j*4+4;i++){
 const b=document.createElement('button');buttons.push(b);group.append(b);b.className='leaf'
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="'+nodes[i][7]+'"/></svg>'+nodes[i][0]
 b.onclick=()=>choose(i,true)
 }
}
function connect(){
 const r=tree.getBoundingClientRect(),w=el('wires')
 const pos=(e,b)=>{const a=e.getBoundingClientRect();return [a.left+a.width/2-r.left,(b?a.bottom:a.top)-r.top]}
 let svg=''
 function path([x,y],[u,v],on,h,delay,detour){
 let d='M'+x+' '+y+' C'+[x,y+(v-y)*.55,u,y+(v-y)*.45,u,v].join(' ')
 if(detour!==undefined)d='M'+x+' '+y+' Q'+x+' '+(y+12)+' '+detour+' '+(y+12)+' V'+(v-12)+' Q'+detour+' '+(v-4)+' '+u+' '+v
 for(let c of ['trace','pulse'])svg+='<path class="'+c+(on?' lit':'')+'" d="'+d+'" pathLength="100" style="--h:'+h+';animation-delay:'+delay+'s"/>'
 }
 const mobile=innerWidth<=850
 roles.forEach((role,j)=>{
 const color=j?'#b397ff':'#60ffcf'
 path(pos(el('source'),1),pos(role),j===Math.floor(index/4),color,0)
 for(let i=j*4;i<j*4+4;i++){
 const a=pos(role,1),b=pos(buttons[i])
 path(a,b,index===i,color,-1.85,mobile&&i%4>=2?a[0]:undefined)
 }
 })
 const a=pos(buttons[index],1)
 path(a,[r.width/2,r.height],true,index<4?'#76ffda':'#bca3ff',-.95,mobile&&index%4<2?pos(roles[Math.floor(index/4)])[0]:undefined)
 w.innerHTML=svg
}
function choose(i,scroll){
 clearInterval(timer);index=i;phase=0;dirty=true
 const n=nodes[i];el('explore').classList.toggle('admin',i>=4)
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 roles.forEach((b,j)=>b.setAttribute('aria-pressed',Math.floor(i/4)===j))
 el('brief').innerHTML='<div class="show"><small>'+(i<4?'Project workspace':'Admin console')+' / '+n[0]+'</small><h3>'+n[1]+'</h3><p>'+n[2]+'</p><button id="try" class="primary">'+n[3]+' →</button><a href="'+(i===0||i===3?'#lab':'#note'+n[8])+'">'+(i===0||i===3?'Deployment lab ↓':'Read design notes ↓')+'</a></div>'
 el('route').innerHTML=n[6].split('|').map((s,j)=>'<div>'+(j+1)+' · '+s+'</div>').join('')
 el('measure').textContent=n[4];el('gauge').textContent='SIMULATION  /  '+n[0].toUpperCase()
 el('count').textContent='0'+(i+1)+' / 08'
 el('step').textContent=i===3?'Admin console →':i===7?'Project workspace →':'Next branch →'
 el('try').onclick=()=>{
 if(phase===4){choose(index,false);el('try').focus({preventScroll:true});return}
 el('try').disabled=true;el('try').textContent='Running…'
 function tick(){
 phase++;dirty=true;el('measure').textContent=n[6].split('|')[phase-1]+'…';el('route').children[phase-1].classList.add('done')
 if(phase===4){clearInterval(timer);el('measure').textContent=n[5];el('try').textContent='Reset simulation ↺';el('try').disabled=false}
 }
 if(paused)while(phase<4)tick()
 else{timer=setInterval(tick,480);tick()}
 }
 connect()
 if(scroll){history.pushState(null,'','#'+(i<4?'project-':'admin-')+n[0].toLowerCase());station.scrollIntoView({block:'center'})}
}
const topics=[...document.querySelectorAll('#details details')]
topics.forEach((e,i)=>{e.id='note'+i;e.style.scrollMarginTop='25px'
 const ways=[[4,6],[5],[0,7],[3],[1],[2]][i]
 const paths=document.createElement('div');paths.className='jump'
 for(const id of ways){const link=document.createElement('button');link.textContent=nodes[id][0]+' ↗';link.onclick=()=>choose(id,true);paths.append(link)}
 e.append(paths)})
el('brief').onclick=e=>{if(e.target.hash?.startsWith('#note'))el(e.target.hash.slice(1)).open=true}
el('step').onclick=()=>choose((index+1)%8,true)
new ResizeObserver(connect).observe(tree)
function followHash(){
const initIndex=nodes.findIndex((n,i)=>location.hash==='#'+(i<4?'project-':'admin-')+n[0].toLowerCase())
if(initIndex<0&&location.hash!=='#explore'&&el('brief').children.length)return
choose(Math.max(0,initIndex),false)
if(initIndex>=0)station.scrollIntoView({block:'center',behavior:'instant'})
}
followHash();window.addEventListener('hashchange',followHash)
function sync(){document.body.classList.toggle('hold',paused);dirty=true}
el('motion').addEventListener('click',sync);sync()
function model(){
const c=el('mini'),gl=c.getContext('webgl2',{alpha:true,antialias:true})
if(!gl){c.hidden=true;el('model').style.height='62px';return}
const renderer=new T.WebGLRenderer({canvas:c,context:gl,alpha:true,antialias:true}),scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,3.6,-3.6,.1,100)
camera.position.set(6,7,10);camera.lookAt(0,0,0)
scene.add(new T.HemisphereLight(0xffffff,0x5471bb,2))
const key=new T.DirectionalLight(0xffffff,2.7);key.position.set(3,5,2);scene.add(key)
const group=new T.Group();scene.add(group)
const cube=new RoundedBoxGeometry(1,1,1,2,.09),edges=new T.EdgesGeometry(new T.BoxGeometry(.94,.94,.94))
const units=Array.from({length:12},()=>{
 const g=new T.Group(),shell=new T.Mesh(cube,new T.MeshStandardMaterial({roughness:.28,metalness:.45})),outline=new T.LineSegments(edges,new T.LineBasicMaterial())
 g.add(shell,outline)
 const strip=new T.Mesh(cube,new T.MeshBasicMaterial());strip.position.set(0,.08,0);strip.scale.set(1.02,.04,1.02);g.add(strip)
 group.add(g);return {g,shell,outline,strip}
})
const ring=new T.Mesh(new T.RingGeometry(3.27,3.3,100),new T.MeshBasicMaterial({transparent:true,opacity:.45,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=-1.15;group.add(ring)
let time=0,last=0,visible=false,prev=-1
const tmp=new T.Vector3()
new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(c)
new ResizeObserver(()=>{const w=c.clientWidth,h=c.clientHeight;if(!h)return;renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.setSize(w,h,false);camera.right=Math.max(4.4,w/h*3.5);camera.left=-camera.right;camera.top=camera.right*h/w;camera.bottom=-camera.top;camera.updateProjectionMatrix();dirty=true}).observe(c)
function frame(ms){
 requestAnimationFrame(frame)
 let dt=Math.min(45,ms-last);last=ms
 if(!visible||paused&&!dirty)return
 const mix=paused||prev===-1?1:1-Math.exp(-dt*.008)
 dirty=false;prev=index
 if(!paused)time+=dt/1000
 group.rotation.y=.24*Math.sin(time*.65)
 const light=index<4?0x72ffce:0xbd9bff
 ring.material.color.set(light)
 units.forEach(({g,shell,outline,strip},i)=>{
 let x=0,y=0,z=0,w=1,h=1,d=1,lit=true,count=6,warning=false
 const f=phase===4,a=i*Math.PI/3
 switch(index){
 case 0:count=2+phase;x=(i%3-1)*1.66;z=i<3?-.9:.9;if(!phase)x=i*1.8-.9,z=0;h=1.5;break
 case 1:count=3;w=d=3.1;h=.32;y=(i-1)*1.05;lit=i===(f?1:2);x=lit?.65:0;break
 case 2:count=12;x=(i-5.5)*.46;w=.29;d=.85;warning=phase>1&&i>=8;h=warning?.28:1.55+.78*Math.sin(i*.87+time*1.5);y=h/2-1;break
 case 3:count=5;x=(i-2)*1.18;lit=i<phase+1;warning=!f&&i===4;y=i===phase?.65:0;w=h=d=.82;break
 case 4:count=f?4:8;x=(i%4-1.5)*1.36;z=f?0:i<4?-1:1;lit=i<4;y=lit?.3:-.4;break
 case 5:count=7;x=i===6?0:Math.cos(a)*2.36;z=i===6?0:Math.sin(a)*2.36;w=d=i===6?1.25:.7;h=i===6?1.9:.85;lit=i===6||i===0||i===1&&f;break
 case 6:count=f?4:6;x=(i%2-.5)*2.25;z=(Math.floor(i/2)-(f?.5:1))*1.6;w=1.75;h=.62;lit=i<4;break
 case 7:count=5;w=d=i===4?1.15:2.7;h=i===4?1.15:.25;y=i===4?1.3:(i-2)*.54;lit=i===4;if(lit)g.rotation.y=time*.55;break
 }
 if(index!==7)g.rotation.y=0
 g.position.lerp(tmp.set(x,y+Math.sin(time*1.9+i)*.055,z),mix)
 g.scale.lerp(i<count?tmp.set(w,h,d):tmp.setScalar(.0001),mix)
 const tint=warning?0xff926a:lit?index===7&&f?0x85faff:light:0x47677a
 shell.material.color.set(tint).multiplyScalar(lit?.45:.12);outline.material.color.set(tint).multiplyScalar(.68);strip.material.color.set(tint)
 })
 renderer.render(scene,camera)
}
requestAnimationFrame(frame)
}
model()
