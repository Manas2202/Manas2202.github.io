import {WebGLRenderer,Scene,OrthographicCamera,Mesh,PlaneGeometry,ShaderMaterial,Vector2} from 'three'
const canvas=document.querySelector('#beams'), reduce=matchMedia('(prefers-reduced-motion: reduce)')
let paused=false
const motion=document.querySelector('#motion')
motion.onclick=()=>{
 paused=document.body.classList.toggle('paused')
 motion.title=paused?'Resume animation':'Pause animation'
 motion.setAttribute('aria-label',motion.title)
 motion.querySelector('path').setAttribute('d',paused?'M4 2L14 8 4 14Z':'M3 2h3v12H3zm7 0h3v12h-3z')
}
function start(){
 const gl=canvas.getContext('webgl2',{alpha:true})
 if(!gl)return
 const renderer=new WebGLRenderer({canvas,context:gl,alpha:true})
 const scene=new Scene(),cam=new OrthographicCamera(-1,1,1,-1,0,2)
 const uniforms={time:{value:0},pointer:{value:new Vector2()},aspect:{value:1}}
 const material=new ShaderMaterial({uniforms,vertexShader:`
 varying vec2 v;
 void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 v;
 uniform float time,aspect;
 uniform vec2 pointer;
 float rand(vec2 p){return fract(sin(dot(p,vec2(41.43,74.31)))*4852.19);}
 void main(){
 vec2 p=v-vec2(.5,.29);
 float t=time*.42;
 float x=abs(p.x)*2.;
 float side=step(0.,p.x);
 vec3 col=vec3(0.);
 vec3 hue=mix(vec3(.12,.48,1.),vec3(1.,.26,.09),side);
 hue=mix(vec3(.56,.19,1.),hue,smoothstep(.05,.84,x));
 float wave=sin(x*4.9+t+side*2.)*.048;
 float base=x*(.19+.14*cos(5.*x+side*.9)+wave+pointer.y*.13);
 float d=p.y-base;
 float spread=.012+x*.19;
 col+=hue*.32*exp(-abs(d)/spread*1.65);
 for(int i=0;i<26;i++){
 float n=float(i),f=n/25.;
 float line=base+x*(f-.45)*(.37+.16*sin(x*5.+t+side))+
 x*.055*sin(x*6.+n*1.71+t*(.7+f)+side);
 float dist=abs(p.y-line);
 float strength=.22+.78*pow(.5+.5*cos(12.*x+t*4.+n*8.),4.);
 col+=hue*strength*(.45*exp(-dist*570.)+.095*exp(-dist*91.));
 }
 float beam=abs(d);
 col+=mix(hue,vec3(1.),.45)*(.85*exp(-beam*340.)+.2*exp(-beam*65.));
 float r=length(vec2(p.x*aspect,p.y));
 col+=vec3(.65,.43,1.)*.011/(.009+r*r*9.);
 col+=vec3(.94,.85,1.)*.038/(.017+length(vec2(p.x*aspect*.55,p.y*10.)));
 vec2 grid=vec2(v.x*aspect,v.y)*33.;
 vec2 cell=floor(grid);
 float seed=rand(cell);
 float star=length(fract(grid)-vec2(seed,rand(cell+8.)));
 col+=vec3(.72,.81,1.)*smoothstep(.94,1.,seed)*(.45+.35*sin(seed*230.+t*4.))*exp(-star*16.);
 gl_FragColor=vec4(col*(1.-smoothstep(.72,1.,v.y))*smoothstep(0.,.16,v.y),1.);
 }`})
 scene.add(new Mesh(new PlaneGeometry(2,2),material))
 let active=true,raf=0,target=0,last=0,elapsed=0
 window.addEventListener('pointermove',e=>target=e.clientY/innerHeight-.5,{passive:true})
 function draw(ms){
 if(!paused)elapsed+=Math.min(60,ms-last)
 last=ms
 uniforms.time.value=reduce.matches?0:elapsed/1000
 uniforms.pointer.value.y+=((reduce.matches?0:target)-uniforms.pointer.value.y)*.055
 renderer.render(scene,cam)
 canvas.style.opacity=1
 if(active&&!reduce.matches&&!paused)raf=requestAnimationFrame(draw)
 }
 function update(){
 cancelAnimationFrame(raf)
 const w=canvas.clientWidth,h=canvas.clientHeight
 uniforms.aspect.value=w/h
 renderer.setSize(Math.min(w,1440),Math.min(h,680),false)
 raf=requestAnimationFrame(draw)
 }
 motion.addEventListener("click",update)
 new ResizeObserver(update).observe(canvas)
 new IntersectionObserver(([e])=>{active=e.isIntersecting;update()}).observe(canvas)
 reduce.addEventListener('change',update)
 canvas.onwebglcontextlost=()=>{cancelAnimationFrame(raf);canvas.style.opacity=0}
 canvas.onwebglcontextrestored=update
}
start()
