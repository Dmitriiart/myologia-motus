const $=s=>document.getElementById(s),canvas=$('model'),clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
const groups=['Плечевой пояс','Плечо','Предплечье · спереди','Предплечье · сзади','Кисть','Фасции']
const divs=[9,15,20,29,39,50,68]
const sub=i=>i===9?'Поверхностная группа':i<15?'Глубокая группа':i<18?'Передняя группа':i<20?'Задняя группа':i<=25||i>=29&&i<=33?'Поверхностный слой':i<39?'Глубокий слой':i<43?'Тенар':i<46?'Средняя группа':i<50?'Гипотенар':i===50?'Поверхностный слой':i<56?'Плечевой пояс':i<60?'Плечо и локтевая область':i===60?'Предплечье':i<66?'Кисть':'Запястье'
let gl,cam,scene,software,context,buf,v,id=9,group=0,keys=[],objects=[],phase=0,playing=false,frame=0,last=0,dir=1,request=0,layer=0,focused=false,queued=9
function setup(){
 try{
 if(!window.THREE)throw Error()
 let test=canvas.getContext('webgl2',{antialias:true,alpha:true})
 if(!test)throw Error()
 gl=new THREE.WebGLRenderer({canvas,context:test,antialias:true,alpha:true})
 scene=new THREE.Scene();cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,5500)
 let ambient=new THREE.HemisphereLight(0xfffaf0,0xdfd5c7,1.52),key=new THREE.DirectionalLight(0xfff9f0,2.1),rim=new THREE.DirectionalLight(0xe4f3ff,1.35)
 key.position.set(-2,3,3);rim.position.set(3,1,-2);cam.add(ambient,key,rim);scene.add(cam)
 }catch(e){gl=null;context=canvas.getContext('2d');software=anatomyEngine(info,buf)}
}
function makeObjects(){
 for(let obj of objects){scene.remove(obj);obj.material.dispose();obj.geometry.dispose()}
 objects=keys.map(k=>{
 let m=meshes[k],geo=new THREE.BufferGeometry(),inter=new THREE.InterleavedBuffer(m.p,6)
 geo.setAttribute('position',new THREE.InterleavedBufferAttribute(inter,3,0))
 geo.setAttribute('normal',new THREE.InterleavedBufferAttribute(inter,3,3))
 geo.setIndex(new THREE.BufferAttribute(m.f,1))
 let color=k===id?(id>=50?0x148b91:0xb73728):typeof k==='number'?0xa75e48:0xe4c89e
 let mat=new THREE.MeshStandardMaterial({color,side:THREE.DoubleSide,roughness:.7,metalness:0})
 let obj=new THREE.Mesh(geo,mat);obj.frustumCulled=false;scene.add(obj);return obj
 })
}
function draw(fast=false){
 if(!v||!buf)return
 const w=$('viewer').clientWidth,h=$('viewer').clientHeight
 if(!w||!h)return
 for(let k of keys)pose(id,k,phase)
 const pad=$('bar').offsetHeight+14
 let opt={...v,extent:v.extent*h/(h-pad-20),dy:v.dy-(pad-15)/(2*h)}
 if(gl){
 let density=Math.min(2,window.devicePixelRatio||1,1550/Math.max(w,h))
 if(canvas.width!==Math.floor(w*density)||canvas.height!==Math.floor(h*density)){gl.setPixelRatio(density);gl.setSize(w,h,false)}
 const scale=opt.extent/opt.zoom/Math.min(w,h)
 cam.left=(-.5-opt.dx)*w*scale;cam.right=(.5-opt.dx)*w*scale;cam.top=(.5+opt.dy)*h*scale;cam.bottom=(-.5+opt.dy)*h*scale
 cam.updateProjectionMatrix()
 let center=new THREE.Vector3(...opt.center),ct=Math.cos(v.tilt)
 cam.position.set(Math.sin(v.angle)*ct,Math.sin(v.tilt),Math.cos(v.angle)*ct).multiplyScalar(2600).add(center);cam.lookAt(center)
 objects.forEach((obj,j)=>{
 obj.visible=layer===3?j===0:layer===2?j!==0:true
 let fade=layer===1&&j===0
 obj.material.transparent=fade;obj.material.opacity=fade?.34:1;obj.material.depthWrite=!fade;obj.renderOrder=fade?2:0
 obj.geometry.attributes.position.data.needsUpdate=true
 if(j===0&&id<50){obj.geometry.computeVertexNormals();obj.material.color.setRGB(.52+.20*phase,.042+.008*phase,.024)}
 })
 gl.render(scene,cam)
 }else{
 let ratio=fast?Math.min(.9,520/Math.max(w,h)):Math.min(1.7,1000/Math.max(w,h))
 let W=Math.round(w*ratio),H=Math.round(h*ratio)
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 opt.mode=layer===3?2:0;opt.layer=layer
 let data=software.paint(opt,W,H,fast).data;context.putImageData(new ImageData(data,W,H),0,0)
 }
 $('pct').textContent=Math.round(v.zoom*100)+'%';$('flip').textContent=Math.cos(v.angle)>.05?'Сзади':'Спереди'
}
let refreshTimer
function redraw(){cancelAnimationFrame(request);clearTimeout(refreshTimer);request=requestAnimationFrame(()=>draw(true));refreshTimer=setTimeout(()=>{if(!playing)draw()},140)}
function stopPlay(){playing=false;cancelAnimationFrame(frame);$('play').textContent=phase>.995?'↺ Повторить':phase>.001?'▶ Продолжить':'▶ Сократить'}
function tick(now){
 if(!playing)return
 let dt=Math.min(.09,(now-last)/1000);last=now
 phase=clamp(phase+dir*dt/2.1,0,1)
 if(phase===1)dir=-1
 $('slider').value=Math.round(1000*phase)
 if(phase===0&&dir<0){stopPlay();draw();return}
 draw(true);frame=requestAnimationFrame(tick)
}
$('play').onclick=()=>{if(!buf||id>=50)return;if(playing){stopPlay();draw();return}if(phase>=.999)phase=0
 if(phase===0)dir=1;playing=true;last=performance.now();$('play').textContent='Ⅱ Пауза';frame=requestAnimationFrame(tick)}
$('slider').oninput=e=>{phase=Number(e.target.value)/1000;dir=1;stopPlay();redraw()}
function setLayer(n){
 layer=n
 ;['both','transparent','remove','alone'].forEach((b,j)=>$(b).classList.toggle('on',j===n));$('solo').classList.toggle('on',n===3)
 draw()
}
function restore(){
 v=initial(id);focused=false;$('focus').classList.remove('on')
 setLayer(0)
}
function select(i){
 id=i;group=divs.findIndex((a,j)=>a<=i&&i<divs[j+1])
 phase=0;dir=1;stopPlay();$('slider').value=0
 let f=i>=50,r=cards[i]
 $('counter').textContent=(f?'Фасции и апоневрозы  ·  '+(i-49)+' / 18':'Мышцы  ·  '+(i-8)+' / 41')
 $('ru').textContent=r[1];$('la').textContent=r[2];$('cls').textContent=groups[group]+'  /  '+sub(i)
 $('text').innerHTML=[f?'Связи и фиксация':'Начало · Origo',f?'Прикрепление и продолжение':'Прикрепление · Insertio','Функция · Functio'].map((h,j)=>'<div class="fact"><small>'+h+'</small><p>'+r[3+2*j]+'</p>'+(j<2&&r[4+2*j]?'<i>'+r[4+2*j]+'</i>':'')+'</div>').join('')
 $('diag').textContent=f?(i===66?'Бирюзовым выделен удерживатель сгибателей из 3D-атласа.':'Бирюзовым показана учебная реконструкция на основе 3D-атласа.'):(i===46?'Короткая ладонная мышца показана в виде учебной реконструкции.':'Красным выделена выбранная мышца. Сокращение показано на примере одного движения.')
 $('motion').hidden=f;$('fas').hidden=!f;$('solo').hidden=f;$('focus').hidden=f||i===46
 $('focus').textContent=i>=22&&i<=38&&![28,34].includes(i)?'Кисть крупно':'Сустав крупно'
 $('cap').textContent=actions[i-9]||''
 $('alone').textContent=f&&[57,58,59,63,66,67].includes(i)?'Отдельно':'Только фасция'
 $('choice').value=i
 Array.from($('nav').children).forEach((b,j)=>b.classList.toggle('on',group===j))
 if(!buf)return
 keys=sceneKeys(i);keys.forEach(k=>prepare(i,k,buf));if(gl)makeObjects()
 restore()
}
groups.forEach((g,j)=>{
 let b=document.createElement('button');b.textContent=g;b.onclick=()=>select(divs[j]);$('nav').append(b)
 let opt=document.createElement('optgroup');opt.label=g
 for(let i=divs[j];i<divs[j+1];i++)opt.append(new Option(cards[i][1]+' · '+cards[i][2],i))
 $('choice').append(opt)
})
$('choice').onchange=e=>select(+e.target.value)
$('prev').onclick=()=>select(id===9?67:id-1);$('next').onclick=()=>select(id===67?9:id+1)
$('reset').onclick=()=>{if(buf)select(id)}
$('solo').onclick=()=>setLayer(layer===3?0:3)
;['both','transparent','remove','alone'].forEach((b,j)=>$(b).onclick=()=>setLayer(j))
$('flip').onclick=()=>{if(!v)return;v.angle=Math.cos(v.angle)>.05?Math.PI:0;v.tilt=0;draw()}
$('focus').onclick=()=>{
 if(!v)return
 if(focused){restore();return}
 focused=true;$('focus').classList.add('on');v.dx=v.dy=0;v.zoom=1
 if(id<15||id===17){v.center=[-153,1291,71];v.extent=216}
 else if(id<=20){v.center=[-214,1040,93];v.extent=230}
 else if([21,28,34].includes(id)){v.center=id===28?[-247,855,110]:[-232,993,83];v.extent=165}
 else if(id<39){v.center=[-268,741,142];v.extent=219;if([25,26,31,32,38].includes(id)){v.extent=154;v.center=[-267,703,157];v.angle=id>=31?-2.13:-1.07}}
 else{v.center=id<=42?[-291,772,153]:id<=45?[-260,722,147]:[-233,749,146];v.extent=id<=42?100:109}
 draw()
}
function zoom(d){if(!v)return;v.zoom=clamp(v.zoom*d,.45,5);redraw()}
$('more').onclick=()=>zoom(1.24);$('less').onclick=()=>zoom(1/1.24)
let pts=new Map()
canvas.onpointerdown=e=>{if(!v)return;canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY])}
canvas.onpointermove=e=>{
 if(!pts.has(e.pointerId))return
 let [x,y]=pts.get(e.pointerId),dx=e.clientX-x,dy=e.clientY-y
 pts.set(e.pointerId,[e.clientX,e.clientY])
 if(pts.size===2||e.shiftKey){
 if(pts.size===2){let [a,b]=Array.from(pts).find(p=>p[0]!==e.pointerId)[1];zoom(Math.hypot(a-e.clientX,b-e.clientY)/Math.max(1,Math.hypot(a-x,b-y)))}
 v.dx+=dx/canvas.clientWidth/pts.size;v.dy+=dy/canvas.clientHeight/pts.size
 }else{v.angle-=dx*.012;v.tilt=clamp(v.tilt+dy*.01,-1.47,1.47)}
 redraw()
}
canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(pts.delete(e.pointerId))redraw()}
window.addEventListener('resize',redraw)
select(9)
async function loadModels(){
 try{
 $('load').textContent='Загружаю 3D-атлас…'
 const res=await fetch('anatomy.bin');if(!res.ok)throw Error()
 buf=await res.arrayBuffer();setup();select(id);$('load').hidden=true
 }catch(e){console.error(e);buf=null;$('load').innerHTML='<button id="retry">Повторить загрузку атласа</button>';$('retry').onclick=loadModels}
}
loadModels()
