import * as T from 'three'
const host=document.querySelector('#space'), slides=[...document.querySelectorAll('.slide')]
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const {sin,cos,PI,random,sqrt}=Math, tau=2*PI, spread=()=>random()+random()+random()-1.5
const count=72000, geometry=new T.BufferGeometry()
const clouds=[[],[],[],[]],seed=[],ribbon=[]
for(let i=0;i<count;i++){
 const u=random(),v=random(),a=tau*v,z=spread()
 // Three closed strips sampled along their length and across their width.
 const angle=tau*(i%1000)/1000,lane=Math.floor(i/1000)%3*tau/3,row=Math.floor(i/3000)/23*2-1
 ribbon.push(angle,lane,row)
 const radius=.72+.115*sin(3*angle+lane)+.13*row*cos(angle*2+lane)
 clouds[0].push(radius*cos(angle),radius*sin(angle),.21*cos(3*angle+lane))
 const b=(i%7)*tau/7+PI/2,d=.13+z*.024,w=.74,edge=i%4===0
 clouds[1].push(edge?u*w*cos(b)+z*.017:w*cos(b)+d*cos(a),edge?u*w*sin(b)+z*.017:w*sin(b)+d*sin(a),spread()*.04)
 const layer=i%3-1,side=i%5===0,xx=side?(i%2?1:-1):cos(a)
 clouds[2].push(xx*.62+z*.022,layer*.51+(side?u*.49-.49:sin(a)*.18)+spread()*.021+.21,side?0:.08*sin(a))
 clouds[3].push(.9*cos(a)+z*.067,.87*sin(a)*cos(a)+spread()*.068,.22*sin(a))
 seed.push(random())
}
;['position','network','db','loop'].forEach((key,i)=>geometry.setAttribute(key,new T.Float32BufferAttribute(clouds[i],3)))
geometry.setAttribute('ribbon',new T.Float32BufferAttribute(ribbon,3))
geometry.setAttribute('seed',new T.Float32BufferAttribute(seed,1))
const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:false})
host.append(canvas)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,4000)
camera.position.z=2000
const uniforms={cursor:{value:new T.Vector2(3,3)},hover:{value:0},t:{value:0},stepNo:{value:0},density:{value:1}}
const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`
 uniform vec2 cursor;
 uniform float hover;
 attribute vec3 ribbon,network,db,loop;
 attribute float seed;
 uniform float t,stepNo,density;
 varying vec3 tint;
 varying float strength;
 void main(){
 float f=fract(stepNo);

 float mixIn=smoothstep(.32,1.,stepNo);
 float phi=ribbon.x;
 float lane=ribbon.y;
 float row=ribbon.z;
 float wave=3.*phi+lane+t*.52+.32*sin(2.*phi-t*.33);
 float twist=2.*phi+lane+t*.34;
 float radius=.716+.13*sin(wave)+.14*row*cos(twist)+.033*sin(5.*phi-t*.42);
 float height=.23*cos(wave)+row*.14*sin(twist);
 float open=smoothstep(0.,.65,stepNo);
 float angle=phi*(1.-.36*open)+1.13*open;
 vec3 p=vec3(radius*cos(angle),radius*sin(angle),height);
 p.xz=mat2(.94,.341,-.341,.94)*p.xz;
 p.yz=mat2(.966,.259,-.259,.966)*p.yz;
 vec3 noise=vec3(sin(seed*1293.),cos(seed*457.),sin(seed*823.));
 float nearMouse=(1.-smoothstep(.025,.44,length(p.xy-cursor)))*hover;
 float spark=step(.9978,seed);
 float halo=1.-step(.06,seed);
 p+=noise*(nearMouse*(.08+.21*seed)+spark*.041);
 p+=open*(1.-mixIn)*vec3(.32*cos(angle),.32*sin(angle),.12);
 float light=pow(.5+.5*cos(4.*phi+lane-t*1.38),6.);
 float edge=pow(abs(row),12.);
 float front=smoothstep(-.47,.43,p.z);
 vec3 teal=mix(vec3(.025,.49,.76),vec3(.12,1.,.86),.5+.5*sin(phi*2.+lane));
 teal=mix(teal,vec3(.74,.99,1.),smoothstep(.1,.9,p.x+.45*p.y));
 teal=mix(teal,vec3(1.,.47,.26),smoothstep(.61,.86,p.x)*(.6+.4*cos(lane)));
 float alpha=(.105+.32*edge+.135*light)*(.35+front*1.15);
 alpha=mix(alpha,.58,nearMouse);
 p=mix(p,network,mixIn);
 p=mix(p,db,clamp(stepNo-1.,0.,1.));
 p=mix(p,loop,clamp(stepNo-2.,0.,1.));
 p+=sin(3.14159*f)*smoothstep(.2,.6,stepNo)*.24*vec3(sin(seed*300.),cos(seed*160.),sin(seed*800.));
 p.xy+=mixIn*.009*vec2(sin(t+seed*60.),cos(t+seed*70.));
 float x=clamp(.51+p.x*.62+seed*.12-.06,0.,1.);
 tint=mix(vec3(.055,.84,1.),vec3(.39,.23,1.),smoothstep(.06,.54,x));
 tint=mix(tint,vec3(1.,.045,.61),smoothstep(.53,.99,x));
 strength=(.35+.25*sin(1.7*t+seed*100.)+.35*seed)*(.9+.35*p.z);
 if(seed>.992){tint+=.53; strength=1.;}
 strength*=1.-step(.5,seed);
 alpha=mix(alpha,.012+.016*light+.013*edge,halo);
 tint=mix(teal+spark*.48,tint,mixIn);
 strength=mix(mix(alpha,.58+.4*sin(t*2.+seed*550.),spark),strength,mixIn);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 gl_PointSize=density*mix(mix(mix(3.35+edge,46.,halo),14.,spark),1.65+seed*3.24,mixIn);
 }`,
 fragmentShader:`varying vec3 tint; varying float strength;
 void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(tint,min(1.,strength*(1.35*exp(-6.*d*d)+.09*exp(-2.*d*d))));}`})
const particles=new T.Points(geometry,material)
particles.frustumCulled=false;scene.add(particles)
const renderer=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true}):null
const ctx=gl?null:canvas.getContext('2d')
const stars=document.createElement('canvas')
stars.style.cssText='position:absolute;inset:0;opacity:.62'
host.prepend(stars)
const dust=stars.getContext('2d')
let lastInput=0,active=false,px0=-1000,py0=-1000
let x=0,y=0,width,height,scale,centers=[],dirty=true
function resize(){
 width=host.clientWidth;height=host.clientHeight
 stars.width=width;stars.height=height
 for(let i=0;i<width*height/1850;i++){
  dust.fillStyle='rgba(198,214,255,'+random()*.8+')'
  dust.fillRect(random()*width,random()*height,1,1)
 }
 const ratio=Math.min(devicePixelRatio,1.8)
 if(renderer){renderer.setPixelRatio(ratio);renderer.setSize(width,height,false)}
 else{canvas.width=width;canvas.height=height}
 camera.left=-width/2;camera.right=width/2;camera.top=height/2;camera.bottom=-height/2;camera.updateProjectionMatrix()
 scale=width<741?Math.min(144,width*.35):Math.min(width*.217,height*.396)
 particles.scale.setScalar(scale);uniforms.density.value=ratio*Math.max(.69,scale/300)
 centers=slides.map(el=>el.getBoundingClientRect().top+scrollY+(width<741?el.offsetHeight-175:el.offsetHeight/2))
 dirty=true
}
new ResizeObserver(resize).observe(document.body)
addEventListener('resize',resize);resize()
function point(e){
 active=true;lastInput=performance.now();px0=e.clientX;py0=e.clientY
 x=px0/width-.5;y=py0/height-.5
}
addEventListener('pointermove',point)
addEventListener('pointerdown',point)
document.documentElement.addEventListener('pointerleave',()=>active=false)
addEventListener('pointercancel',()=>active=false)
addEventListener('pointerup',e=>{if(e.pointerType==='touch')active=false})
reduce.addEventListener('change',()=>dirty=true)
addEventListener('scroll',()=>dirty=true,{passive:true})
let last=0
function draw(ms){
 requestAnimationFrame(draw)
 if((reduce.matches&&!dirty)||scrollY>centers[3]+height||ms-last<(width<741?32:16))return
 last=ms;dirty=false
 const mobile=width<741,t=reduce.matches?0:ms/1000
 let s=0
 for(let i=1;i<4;i++)s+=T.MathUtils.smoothstep(scrollY+height/2,centers[i-1]+height*.18,centers[i]-height*.18)
 if(reduce.matches)s=Math.round(s)
 const offset=Math.min(scrollY,slides[0].parentElement.offsetHeight-height)
 if(renderer){renderer.autoClear=false;renderer.clear()}
 else ctx.clearRect(0,0,width,height)
 for(const shape of mobile?[0,1,2,3]:[s]){
 s=shape
 const px=width*(mobile?.5:.752),py=mobile?centers[s]-offset:height*.52
 if(py < -scale*1.3 || py > height+scale*1.3)continue
 particles.position.set(px-width/2,height/2-py+sin(t*.65)*6,0)
 particles.rotation.x+=((reduce.matches?0:y*.52)-particles.rotation.x)*.06
 particles.rotation.y+=((reduce.matches?0:x*.57)-particles.rotation.y)*.06
 if(s<1){
  uniforms.cursor.value.lerp(new T.Vector2((px0-px)/scale,(py-py0)/scale),.18)
  uniforms.hover.value=reduce.matches?0:T.MathUtils.lerp(uniforms.hover.value,active&&ms-lastInput<660?1:0,.105)
 }
 uniforms.t.value=t;uniforms.stepNo.value=s
 if(renderer)renderer.render(scene,camera)
 else{
 const p=clouds[Math.round(s)],colors=['#46f4ff','#6c9aff','#936dff','#c640ff','#ff42bf']
 ctx.globalAlpha=s ? .5 : .28
 for(let i=0;i<p.length;i+=9){
 ctx.fillStyle=s===0?"#58ffee":colors[Math.max(0,Math.min(4,Math.floor(2.5+p[i]*2.7)))]
 ctx.fillRect(px+p[i]*scale,py+p[i+1]*scale,1.15,1.15)
 }
 }
 }
}
requestAnimationFrame(draw)
