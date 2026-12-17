function anatomyEngine(info,buf){
const shape=id=>meshes[id]
let depth,pic,alpha,sz
function paint(v,w,h,fast=false){
 let {i,angle,tilt,zoom,dx,dy,center,extent,mode}=v
 const scale=zoom*Math.min(w,h)/extent,co=Math.cos(angle),si=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt),cx=w*(.5+dx),cy=h*(.5+dy)
 const count=w*h
 if(sz!==count){sz=count;depth=new Float32Array(count);pic=new Uint8ClampedArray(count*4);alpha=new Uint8Array(count)}
 depth.fill(-1e6);pic.fill(0);alpha.fill(0)
 function point(r){let x=r[0]-center[0],y=r[1]-center[1],z=r[2]-center[2];return [cx+scale*(co*x-si*z),cy-scale*(ct*y-st*(si*x+co*z))]}
 function draw(k,kind){
 let [,,,a,b]=info[k]
 if(false){
 let rad=Math.hypot(...a.map((x,j)=>b[j]-x))*.5*scale,mid=point(a.map((x,j)=>(x+b[j])/2))
 if(mid[0]<-rad||mid[0]>w+rad||mid[1]<-rad||mid[1]>h+rad)return
 }
 let {p,f,q}=shape(k)
 for(let r=0,s=0;r<p.length;r+=6,s+=5){
 let x=p[r]-center[0],y=p[r+1]-center[1],z=p[r+2]-center[2],d=si*x+co*z
 q[s]=cx+scale*(co*x-si*z);q[s+1]=cy-scale*(ct*y-st*d);q[s+2]=(st*y+ct*d)*scale
 let nx=co*p[r+3]-si*p[r+5],nz=si*p[r+3]+co*p[r+5],ny=ct*p[r+4]-st*nz
 nz=st*p[r+4]+ct*nz
 let lit=-.46*nx+.61*ny+.64*nz
 q[s+3]=.55+.48*Math.max(-.32,lit)+.08*Math.max(0,nz)+.12*Math.pow(Math.max(0,-.25*nx+.34*ny+.9*nz),16)
 q[s+4]=x*.94+z*.28+y*.19
 }
 let R=kind===1?(i>=50?39:202):kind===2?172:230,G=kind===1?(i>=50?151:67):kind===2?117:209,B=kind===1?(i>=50?158:53):kind===2?99:174
 for(let r=0;r<f.length;r+=3){
 let u=f[r]*5,j=f[r+1]*5,k2=f[r+2]*5,x=q[u],y=q[u+1],x1=q[j],y1=q[j+1],x2=q[k2],y2=q[k2+1]
 let l=Math.max(0,Math.ceil(Math.min(x,x1,x2))),right=Math.min(w-1,Math.floor(Math.max(x,x1,x2))),top=Math.max(0,Math.ceil(Math.min(y,y1,y2))),bottom=Math.min(h-1,Math.floor(Math.max(y,y1,y2)))
 if(l>right||top>bottom)continue
 let ax=x1-x,ay=y1-y,bx=x2-x,by=y2-y,det=ax*by-ay*bx
 if(Math.abs(det)<.001)continue
 let du=by/det,dv=-ay/det,zz=q[u+2],z1=q[j+2]-zz,z2=q[k2+2]-zz
 for(let row=top;row<=bottom;row++){
 let t=(l-x)*du-(row-y)*bx/det,s=(l-x)*dv+(row-y)*ax/det,idx=row*w+l
 for(let col=l;col<=right;col++,idx++,t+=du,s+=dv){
 if(t<-.00001||s<-.00001||t+s>1.00001)continue
 let z=zz+t*z1+s*z2
 if(alpha[idx]===4){let a=idx*4;pic[a]=pic[a]*.38+R*.62;pic[a+1]=pic[a+1]*.38+G*.62;pic[a+2]=pic[a+2]*.38+B*.62;pic[a+3]=255;alpha[idx]=5;continue}if(depth[idx]>=z)continue
 let lum=q[u+3]+t*(q[j+3]-q[u+3])+s*(q[k2+3]-q[u+3])
 if(kind===1&&!fast){
 let line=q[u+4]+t*(q[j+4]-q[u+4])+s*(q[k2+4]-q[u+4])
 lum+=.024*Math.sin(line*2.35)+.013*Math.cos(line*4.8)
 }
 let d=idx*4
 if(mode===1&&kind!==1&&alpha[idx]===1){pic[d]=pic[d]*.76+R*lum*.24;pic[d+1]=pic[d+1]*.76+G*lum*.24;pic[d+2]=pic[d+2]*.76+B*lum*.24;alpha[idx]=3;continue}
 if(alpha[idx]===3)continue
 depth[idx]=z;alpha[idx]=kind
 pic[d]=R*lum;pic[d+1]=G*lum;pic[d+2]=B*lum;pic[d+3]=mode===1&&kind!==1?90:255
 }
 }
 }
 }
 if(v.layer!==2)draw(i,1);if(v.layer===1){for(let j=0;j<count;j++)if(alpha[j]===1){pic[j*4+3]=120;alpha[j]=4}}
 if(mode!==2)for(let k of sceneKeys(i).slice(1))draw(k,typeof k==='number'?2:0)
  if(!fast){
 const offsets=[1,-1,w,-w,3,-3,3*w,-3*w,6+w,-6-w,w*6-1,1-w*6,10,-10,10*w,-10*w]
 for(let p=0;p<count;p++){
 if(depth[p]<-9e5)continue
 let sh=0
 for(let u=0;u<16;u++){
 let diff=depth[p+offsets[u]]-depth[p]
 if(diff>(u<4?1.5:u<8?4:9)&&diff<60)sh+=1-diff/65
 }
 let m=1-sh*.037;pic[p*4]*=m;pic[p*4+1]*=m;pic[p*4+2]*=m
 }
 }
 return {data:pic,marks:info[i].slice(5).map(point)}
}
return {paint}
}
