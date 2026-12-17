const actions=['Отведение плеча','Вращение плеча внутрь','Приведение плеча','Вращение плеча кнаружи','Начало отведения плеча','Вращение плеча кнаружи','Сгибание предплечья','Сгибание предплечья','Сгибание плеча','Разгибание предплечья','Разгибание предплечья','Сгибание предплечья','Пронация','Сгибание и отведение кисти','Сгибание и приведение кисти','Сгибание кисти','Сгибание средних фаланг','Сгибание дистальных фаланг','Сгибание дистальной фаланги большого пальца','Пронация','Разгибание и отведение кисти','Разгибание и отведение кисти','Разгибание II–V пальцев','Разгибание мизинца','Разгибание и приведение кисти','Супинация','Отведение большого пальца','Разгибание проксимальной фаланги большого пальца','Разгибание дистальной фаланги большого пальца','Разгибание указательного пальца','Ладонное отведение большого пальца','Противопоставление большого пальца','Сгибание проксимальной фаланги большого пальца','Приведение большого пальца','Сгибание в пястно-фаланговых и разгибание в межфаланговых суставах','Приведение пальцев','Разведение пальцев','Натяжение кожи ладони','Отведение мизинца','Противопоставление мизинца','Сгибание мизинца']
const handbones=Object.keys(info).filter(k=>isNaN(+k)&&!/scapula|humerus|radius|ulna|clavicle/.test(k))
const arm=['right clavicle','right scapula','right humerus'],fore=['right radius','right ulna']
const under=[[9,15,16,17,18],[9],[14,12],[13],[10],[10,11,17],[15,16,17,18],[16,18],[16,18],[15,16,21],[20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38],[39,40,41,42,43,44,47,48,49],[44,45],[25,26,43],[31,32,38,45],[45],[25,26,27],[29,30,31,32,33,35,36,37,38]]
const range=(lo,hi)=>Array.from({length:hi-lo+1},(_,j)=>lo+j)
function sceneKeys(i){
 let shoulder=i<20||i>=50&&i<=59
 let k=shoulder?[...arm,...fore]:[arm[2],...fore,...handbones]
 if(i===15||i===16||i===18||i===19||i===20)k=[...k,...(i===20?[]:handbones)]
 if(i>=50)k.push(...under[i-50])
 return [...new Set([i,...k])]
}
function initial(i){
 let [,,,a,b]=info[i],angle=[11,12,13,14,18,19,29,30,31,32,33,34,35,36,37,38,45,52,53,64,65,67].includes(i)?Math.PI:0
 let extent=Math.max(...b.map((z,j)=>z-a[j]),i>=39?99:180)*1.32
 let center=a.map((z,j)=>(z+b[j])/2),tilt=0
 if([9,20,35,36,39,40,51,58].includes(i))angle=-.8
 if([10,11,23,47,48,49,54,57].includes(i))angle=.57
 if(i===53||i===13)tilt=.65
 if(i===55)tilt=-1.05
 if([9,11,17].includes(i)){extent=382;center=[-186,1197,82]}
 if([10,12,14].includes(i)){extent=450;center=[-161,1170,112];tilt=.64;angle=i===10?-.24:Math.PI-.24}
 if([15,16,18,19,20].includes(i)){angle=i===18||i===19?-2.02:-1.24;extent=i===19?345:i===20?528:610;center=i===20?[-226,984,145]:i===19?[-210,980,110]:[-202,1091,129]}
 if(i===17)angle=-1.3; if(i===9)angle=-.32
 if([21,28,34].includes(i)){extent=362;center=[-240,888,108];angle=i===34?2.75:-.2}
 if([22,23,24,29,30,33].includes(i)){extent=506;center=[-248,885,121];angle=i>=29?-2.35:-.82}
 if([25,26,27,31,32,38].includes(i)){extent=i===38?285:505;center=[-270,i===38?767:846,140];angle=i>=31?-2.53:-.58}
 if([35,36,37].includes(i)){extent=i===36?260:321;center=[-286,827,132]}
 if(i>=39&&i<=49){extent=i>=43&&i<=45?185:148;center=i<43?[-286,764,149]:i>45?[-243,746,146]:[-263,730,153]}
 if(i>=61){center=[-265,i>65?795:754,136];extent=i>65?130:159}
 return {i,angle,tilt,zoom:1,dx:0,dy:0,center,extent,mode:0,near:false}
}
function smooth(a,b,x){let s=Math.min(1,Math.max(0,(x-a)/(b-a)));return s*s*(3-2*s)}
const finger=[[-300,765,155,-314,739,163,-314,739,163],[-291,721,146,-301,689,158,-305,674,170],[-269,723,146,-274,685,158,-275,664,177],[-248,727,147,-248,691,157,-249,672,173],[-229,734,148,-229,706,154,-226,689,167]]
function movePoint(i,k,t,X,Y,Z){
 let x=X,y=Y,z=Z,m=k===i,hum=k===arm[2],ul=k===fore[1],rad=k===fore[0],hand=handbones.includes(k)
 const rot=(a,b,c,axis,d)=>{
 if(!d)return
 let co=Math.cos(d),si=Math.sin(d),u=x-a,v=y-b,w=z-c
 if(axis===0){y=b+v*co-w*si;z=c+v*si+w*co}
 if(axis===1){x=a+u*co+w*si;z=c-u*si+w*co}
 if(axis===2){x=a+u*co-v*si;y=b+v*co+u*si}
 }
 if(i<15||i===17){
 if([10,12,14].includes(i)&&(rad||ul))rot(-212,1046,66,0,-1.34);let w=hum||rad||ul?1:0
 if(m)w=i===9?smooth(1332,1191,Y):i===17?smooth(1323,1179,Y):smooth(-121,-172,X)
 if(i===9||i===13||i===11)rot(-165,1316,76,2,-(i===9?.82:i===13?.39:.67)*(i===11?1-t:t)*w)
 else if(i===17)rot(-165,1316,76,0,-.63*t*w)
 else {rot(-165,1316,76,2,.16*w);rot(-165,1316,76,1,(i===10?.72:-.72)*t*w);rot(-165,1316,76,2,-.16*w)}
 }else if([15,16,18,19,20].includes(i)){
 let w=m?smooth(i===20?1120:i===19?1059:1155,i===20?998:i===19?1005:1000,Y):(rad||ul||hand?1:0)
 let bend=-(i===18||i===19?1-t:t)*(i===19?.88:1.04)
 if(m&&(i===15||i===16||i===20)){
 let rest=i===15?995:i===16?1000:816,front=i===15?86:i===16?78:121
 let frac=smooth(i===15?1288:i===16?1186:1112,i===20?997:rest,Y)
 let pitch=bend*(i===20?smooth(1100,1015,Y):0)
 if(i===20)rot(-212,1046,66,0,pitch)
 else {
 let dy=rest-1046,dz=front-66
 y+=frac*((Math.cos(bend)-1)*dy-Math.sin(bend)*dz)
 z+=frac*((Math.cos(bend)-1)*dz+Math.sin(bend)*dy)
 let lock=smooth(rest+14,rest,Y)
 if(lock){let a=y,b=z;y=Y;z=Z;rot(-212,1046,66,0,bend);y=a+(y-a)*lock;z=b+(z-b)*lock}
 }
 }else rot(-212,1046,66,0,bend*w)
 }else if([21,28,34].includes(i)){
 let w=m?(i===28?smooth(-234,-266,X):i===21?smooth(-193,-253,X):smooth(1052,960,Y)):rad||hand?1:0
 let d=1.42*(i===34?1-t:t)*w
 rot(-230,1034,74,0,.2);rot(-230,1034,74,1,d);rot(-230,1034,74,0,-.2)
 }else if([22,23,24,29,30,33].includes(i)){
 let w=m?smooth(846,780,Y):hand?1:0
 rot(-252,804,118,0,(i<29?-.65:.65)*t*w)
 rot(-252,804,118,2,(i===24?0:i===23||i===33?.22:-.23)*w*t)
 }else if(i===46){if(m){x=-250+(X+250)*(1-.24*t);z+=2.6*t*Math.sin(Math.PI*smooth(-252,-220,X))}}
 else if(i<50){
 let fingerId=0,level=0
 if(hand){
 fingerId=['thumb','index finger','middle finger','ring finger','little finger'].findIndex(n=>k.endsWith(n))
 if(k.includes('metacarpal'))fingerId=['first','second','third','fourth','fifth'].findIndex(n=>k.includes(n))
 level=k.startsWith('distal')?3:k.startsWith('middle')?2:k.startsWith('proximal')?1:0
 }else if(m){
 if([25,26,31,43,44,45].includes(i))fingerId=X<-282?1:X<-259?2:X<-239?3:4
 else if(i===38)fingerId=1
 else if(i>=47||i===32)fingerId=4
 }
 if(fingerId>=0&&(m||hand)){
 let f=finger[fingerId],wt=l=>m?smooth(f[l*3]+14,f[l*3]-7,Y):level>l?1:0
 let joint=(l,d,axis=0)=>rot(...f.slice(l*3,l*3+3),axis,d*wt(l))
 if(!fingerId&&[27,35,36,37,39,40,41,42].includes(i)){
 let w=m?smooth(-267,-301,X):1
 if(i===27||i===37)joint(1,.83*(i===27?t:1-t),2)
 if(i===36||i===41)joint(0,.64*(i===41?t:1-t),2)
 if(i===35||i===42)rot(-277,790,131,2,-.48*(i===35?t:1-t)*w)
 if(i===39||i===40){rot(-277,790,131,0,-.65*t*w);rot(-277,790,131,1,.53*t*w);if(i===40)rot(-277,790,131,2,.8*t*w)}
 }
 if(fingerId>0){
 if(i===25)joint(1,-.93*t)
 if(i===26){joint(2,-.93*t);joint(1,-.36*t)}
 if(i===31||i===32&&fingerId===4||i===38&&fingerId===1){joint(2,-.21*(1-t));joint(1,-.55*(1-t));joint(0,-.75*(1-t))}
 if(i===43){joint(2,-.34*(1-t));joint(1,-.55*(1-t));joint(0,-.79*t)}
 if(i===44||i===45||i===47&&fingerId===4){let a=(i===47?.37:i===44?[0,-.26,0,.2,.4]:[0,-.29,-.09,.24,0]);joint(0,(i===47?a:a[fingerId])*(i===44?1-t:t),2)}
 if(i===49&&fingerId===4)joint(0,-.92*t)
 if(i===48&&fingerId===4)rot(-242,779,129,0,-.49*t*(m?smooth(787,744,Y):1))
 }
 }
 }
 return [x,y,z]
}
const meshes={}
function decode(k,buf){
 if(meshes[k])return meshes[k]
 const [off,n,m,b]=info[k],v=new Uint16Array(buf,off,5*n),norm=new Int8Array(buf,off,10*n),p=new Float32Array(6*n)
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){p[i*6+j]=v[i*5+j]*.01+b[j];p[i*6+3+j]=norm[i*10+6+j]/127}
 return meshes[k]={p,f:new Uint16Array(buf,off+10*n,3*m),q:new Float32Array(5*n),base:p.slice()}
}
function prepare(i,k,buf){
 let o=decode(k,buf),p=o.base
 o.p.set(p);o.frames=null
 if(i>=50||k===arm[0]||k===arm[1])return
 if(k!==i){
 const mat=t=>{
 let a=movePoint(i,k,t,0,0,0),b=movePoint(i,k,t,1,0,0),c=movePoint(i,k,t,0,1,0),d=movePoint(i,k,t,0,0,1)
 return a.flatMap((u,j)=>[b[j]-u,c[j]-u,d[j]-u,u])
 }
 o.mat=mat;return
 }
 o.mat=null
 const [,,,a,b,st,en]=info[k],axis=st.map((x,j)=>en[j]-x),len=Math.hypot(...axis),u=axis.map(r=>r/len)
 let bins=Array.from({length:26},()=>[0,0,0,0]),params=[]
 for(let j=0;j<p.length;j+=6){
 let s=Math.max(0,Math.min(1,((p[j]-st[0])*u[0]+(p[j+1]-st[1])*u[1]+(p[j+2]-st[2])*u[2])/len))
 let z=bins[Math.round(25*s)];for(let c=0;c<3;c++)z[c]+=p[j+c];z[3]++;params.push(s)
 }
 for(let z of bins)if(z[3])for(let c=0;c<3;c++)z[c]/=z[3]
 let limit=i<20?.95:i<39?.65:1
 o.frames=Array.from({length:7},(_,h)=>{
 let t=h/6,r=new Float32Array(p.length/2)
 for(let j=0;j<p.length;j+=6){
 let s=params[j/6],z=bins[Math.round(25*s)],a0=movePoint(i,k,t,p[j],p[j+1],p[j+2])
 let f=s<limit?Math.sin(s*Math.PI/limit)**2*t:0
 for(let c=0;c<3;c++){
 let cross=p[j+c]-z[c],d= Math.min(1,len/120)
 let bulk=(i>=43&&i<=45?.025:i===9?.085:.158)*cross
 let shift=.045*len*(.5-s)*u[c]
 r[j/2+c]=a0[c]+f*(Math.min(4,Math.max(-4,bulk))+shift)
 }
 }
 return r
 })
}
function pose(i,k,t){
 let {p,frames,base,mat}=meshes[k]
 if(i>=50||k===arm[0]||k===arm[1])return
 if(frames){
 let n=Math.min(5,Math.floor(t*6)),r=frames[n],s=frames[n+1],f=t*6-n
 for(let j=0;j<p.length;j+=6)for(let c=0;c<3;c++){let a=j/2+c;p[j+c]=r[a]+f*(s[a]-r[a])}
 }else if(mat){
 let m=mat(t)
 for(let j=0;j<p.length;j+=3){let x=base[j],y=base[j+1],z=base[j+2],b=j%6===0
 p[j]=m[0]*x+m[1]*y+m[2]*z+(b?m[3]:0)
 p[j+1]=m[4]*x+m[5]*y+m[6]*z+(b?m[7]:0)
 p[j+2]=m[8]*x+m[9]*y+m[10]*z+(b?m[11]:0)}
 }
}
