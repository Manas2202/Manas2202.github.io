import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const canvas=document.querySelector('canvas'),host=canvas.parentElement
function init(){
const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
if(!context){canvas.hidden=true;document.querySelector('#fallback').hidden=false;document.querySelector('#motion').hidden=true;return}
const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
const scene=new T.Scene(),cam=new T.OrthographicCamera(-6,6,5.22,-5.22,.1,80)
cam.position.set(0,11,18);cam.lookAt(0,.4,0)
scene.add(new T.HemisphereLight(0xd5ffff,0x193552,2))
for(let [x,z,c] of [[-6,6,0x83ffff],[6,-5,0x6ba3ff]]){
 const l=new T.DirectionalLight(c,3);l.position.set(x,6,z);scene.add(l)
}
const grid=new T.GridHelper(22,28,0x306467,0x215258);grid.rotation.y=.785;grid.position.y=-1.85;grid.material.transparent=true;grid.material.opacity=.27;scene.add(grid)
scene.fog=new T.FogExp2(0x0a161a,.018)
const flat=c=>new T.MeshBasicMaterial({color:c}),metal=c=>new T.MeshStandardMaterial({color:c,metalness:.42,roughness:.3})
const mint=flat(0x78ffd4),ice=flat(0x89baff),amber=flat(0xffb760),dark=metal(0x142638),slate=metal(0x306079)
function box(g,m,x,y,z,w,h,d,r=.04){
 const b=new T.Mesh(new RoundedBoxGeometry(w,h,d,1,r),m);b.position.set(x,y,z);g.add(b);return b
}
const parts=[],paths=[],labels=[]
function station(x,y,z,n,name,color){
 let a=new T.Group();a.position.set(x,y,z);scene.add(a)
 let g=new T.Group();g.rotation.y=.71;a.add(g)
 for(let j=0;j<n;j++){
 let h=j*.39
 box(g,dark,0,h,0,1.88,.33,1.88,.08)
 box(g,color,0,h+.156,0,1.79,.027,1.79)
 box(g,slate,0,h+.185,0,1.73,.04,1.73)
 for(let k=0;k<3;k++)box(g,color,-.65+k*.16,h,.941,.08,.07,.02)
 box(g,slate,.42,h,.94,.68,.08,.02)
 box(g,color,.94,h,0,.01,.042,1.36)
 }
 const crystal=new T.Mesh(new T.OctahedronGeometry(.55),new T.MeshStandardMaterial({color:color.color,emissive:color.color,emissiveIntensity:.3,flatShading:true,metalness:.56,roughness:.13}))
 crystal.position.y=n*.39+.49;g.add(crystal)
 const wire=new T.LineSegments(new T.EdgesGeometry(crystal.geometry),new T.LineBasicMaterial({color:0xcafffa}));crystal.add(wire)
 let label=document.createElement('span');label.className='label';label.textContent=name;host.append(label)
 const ring=new T.Mesh(new T.RingGeometry(1.49,1.515,88),color);ring.rotation.x=-Math.PI/2;ring.position.y=-.26;g.add(ring)
 parts.push({a,g,crystal,label,ring,n});return a
}
const central=station(0,.35,-2,3,'Control plane · AKS',mint)
const left=station(-3,-1.05,1.9,2,'Swarm A',ice),right=station(3,-1.05,1.9,2,'Swarm B',ice)
for(let [i,a] of [left,right].entries()){
 let x=a.position.x
 for(let j=0;j<2;j++){
 const curve=new T.CatmullRomCurve3([new T.Vector3(0,.8,-2),new T.Vector3(x*.48,.8+j*.33,-1.9),new T.Vector3(x*.94,.3+j*.33,-.9),new T.Vector3(x,-.6,1.9)])
 const tube=new T.Mesh(new T.TubeGeometry(curve,60,.018,6,false),flat(j?0x3e7b93:0x388f7a));scene.add(tube)
 const packet=new T.Mesh(new T.SphereGeometry(.085,12,10),j?ice:mint);scene.add(packet)
 paths.push({curve,packet,i,j,tube})
 }}
let active=true,time=0,last=0,old=-1,aim=0
host.onpointermove=e=>{let r=host.getBoundingClientRect();aim=((e.clientX-r.left)/r.width-.5)*.42}
host.onpointerleave=()=>aim=0
new ResizeObserver(()=>{renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(host.clientWidth,host.clientHeight,false);old=-1}).observe(host)
new IntersectionObserver(([e])=>active=e.isIntersecting).observe(host)
function render(ms){
 requestAnimationFrame(render)
 const dt=Math.min(50,ms-last);last=ms
 if(!active||paused&&old===chapter)return
 old=chapter
 if(!paused)time+=dt*.001
 scene.rotation.y+=((paused?0:aim)-scene.rotation.y)*(paused?1:.07)
 const focus=[[0,1,2],[1,2],[0],[1],[2],[0,1,2]][chapter]
 parts.forEach(({a,g,crystal,ring,label,n},i)=>{
 const hot=focus.includes(i),s=hot?1:.8
 g.scale.setScalar(g.scale.x+(s-g.scale.x)*(paused?1:.08))
 crystal.rotation.y=time*.85;crystal.position.y=n*.39+.49+.08*Math.sin(time*2+i)
 ring.scale.setScalar(1+.06*Math.sin(time*2));ring.visible=hot
 ring.material=chapter===4&&i===2?amber:i?ice:mint
 label.classList.toggle('hot',hot)
 label.textContent=[['Control plane · AKS','Swarm A','Swarm B'],['Project','API','Worker'],['Task recorded','Cluster A','Cluster B'],['Signed work','Go agent','Cluster B'],['Awaiting result','Cluster A','Unknown state'],['Health checks','Metrics','Status']][chapter][i]
 const v=a.localToWorld(new T.Vector3(0,i?-.1:2.7,i?2.85:0)).project(cam)
 label.style.left=(v.x+1)*50+'%';label.style.top=(1-v.y)*50+'%'
 })
 paths.forEach(({curve,packet,i,j,tube})=>{
 let u=(time*.38+i*.4+j*.2)%1
 packet.position.copy(curve.getPoint(j?1-u:u));packet.visible=chapter!==4||!i||!j
 tube.visible=chapter!==3||i===0;packet.visible&&=tube.visible
 })
 renderer.render(scene,cam)
}
requestAnimationFrame(render)
}
init()
