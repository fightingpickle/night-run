// AIRFIELD SEIZURE: the on-foot mission of NIGHT RUN. Everything in it is fictional:
// an unnamed airfield, a generic enemy, squadmates known only by number.
const NR=window.NR,THREE=NR.THREE,S=NR.S;
const {rand,clamp,lerp,pick,fmt,puff,burst,tone,boom,buzz,pop,chatter,big,add,flashScr,mark,mks,keys}=NR;
const $=id=>document.getElementById(id);

// ===== scene, first light =====
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(84,1,.08,1200);
cam.rotation.order='YXZ';scene.add(cam);
scene.fog=new THREE.Fog(0xd6bca4,80,560);
scene.add(new THREE.HemisphereLight(0xc8d8f4,0x9a9284,2.4));
const sun=new THREE.DirectionalLight(0xffdcb4,3.2);sun.position.set(1,.5,-.25);scene.add(sun);
let sky;
{const g=new THREE.SphereGeometry(800,24,14),p=g.attributes.position,c=new Float32Array(p.count*3),top=new THREE.Color(0x3f6296),hz=new THREE.Color(0xf6c9a0),t=new THREE.Color();
 for(let i=0;i<p.count;i++){const k=clamp(p.getY(i)/800*1.5,0,1);t.copy(hz).lerp(top,Math.pow(k,.55));c[i*3]=t.r;c[i*3+1]=t.g;c[i*3+2]=t.b}
 g.setAttribute('color',new THREE.BufferAttribute(c,3));
 sky=new THREE.Group();sky.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false})));
 const sd=new THREE.Mesh(new THREE.CircleGeometry(34,28),new THREE.MeshBasicMaterial({color:0xfff3d6,fog:false,depthWrite:false}));sd.position.set(700,95,-180);sd.lookAt(0,0,0);
 const sh=new THREE.Mesh(new THREE.CircleGeometry(150,28),new THREE.MeshBasicMaterial({color:0xffd9a0,fog:false,transparent:true,opacity:.28,depthWrite:false}));sh.position.set(690,95,-178);sh.lookAt(0,0,0);
 sky.add(sh,sd);scene.add(sky)}

// ===== static world: axis-aligned boxes, one draw call, and the collision list =====
const cols=[],inst=[];
function box(x0,x1,y0,y1,z0,z1,color,o){o=o||{};inst.push([x0,x1,y0,y1,z0,z1,color]);if(o.solid===false&&o.los===false)return null;const c={x0,x1,y0,y1,z0,z1,solid:o.solid!==false,los:o.los!==false};cols.push(c);return c}
const deco=(x0,x1,y0,y1,z0,z1,color)=>box(x0,x1,y0,y1,z0,z1,color,{solid:false,los:false});
function mkTex(lines){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#d4d4d4';x.fillRect(0,0,128,128);
  for(let i=0;i<1500;i++){const v=Math.random()<.5?0:255,a=rand(.04,.13),w=1+(Math.random()*3|0);x.fillStyle=`rgba(${v},${v},${v},${a})`;x.fillRect(Math.random()*128,Math.random()*128,w,w)}
  if(lines){x.strokeStyle='rgba(0,0,0,.33)';x.lineWidth=2;x.strokeRect(0,0,128,128)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
const TEXS=[mkTex(false),mkTex(true)];
function flat(x0,x1,z0,z1,y,color,lines,tile){const map=TEXS[lines?1:0].clone();map.repeat.set((x1-x0)/(tile||5),(z1-z0)/(tile||5));map.needsUpdate=true;const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),new THREE.MeshLambertMaterial({color,map}));m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,y,(z0+z1)/2);scene.add(m)}
flat(-900,900,-900,900,0,0x8a8f5c,false,3);flat(-85,85,-48,48,.02,0xb4b5b0,true,6);flat(-360,360,52,96,.02,0x55575c,false,4);flat(-20,20,44,56,.03,0xa2a39f,true,6);
flat(-75,-15,-62,-44,.03,0xb4b5b0,true,6);flat(-70,-20,-96,-60,.04,0x969792,true,5);flat(85,300,-13,3,.02,0x6c6d6a,false,4);flat(36,64,-72,-44,.03,0xb4b5b0,true,6);flat(-2,24,-70,-48,.03,0xa2a39f,true,6);
{const hm=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,6),new THREE.MeshLambertMaterial({color:0x8a7f70,flatShading:true}),34),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),P=new THREE.Vector3(),Sc=new THREE.Vector3();
 for(let i=0;i<34;i++){const a=i/34*6.283+rand(-.06,.06),r=rand(560,760),h=rand(50,150);M.compose(P.set(Math.cos(a)*r,h/2-4,Math.sin(a)*r),Q,Sc.set(rand(120,220),h,rand(120,220)));hm.setMatrixAt(i,M)}hm.frustumCulled=false;scene.add(hm)}
for(let x=-336;x<=336;x+=24)deco(x-5,x+5,.03,.06,73.6,74.4,0xe8e8e0);
deco(-360,360,.03,.06,53,53.5,0xe8e8e0);deco(-360,360,.03,.06,94.5,95,0xe8e8e0);
for(let x=-70;x<=70;x+=20)deco(x-.09,x+.09,.03,.05,-46,46,0xd8c860);
const barrier=(x,z,r)=>r?box(x-.3,x+.3,0,1.1,z-1.6,z+1.6,0xc0bcb0):box(x-1.6,x+1.6,0,1.1,z-.3,z+.3,0xc0bcb0);
const crate=(x,z,s=1.3,h=1.3,y=0)=>box(x-s/2,x+s/2,y,y+h,z-s/2,z+s/2,0x8a744c);
const bags=(x,z,y=0)=>box(x-2,x+2,y,y+1.05,z-.45,z+.45,0xa89a78);
const desk=(x,z,y)=>box(x-1.1,x+1.1,y,y+.95,z-.45,z+.45,0x6e5a40);
// apron cover: yours in the south, theirs in the north
[[-12,30],[10,26],[-4,14],[16,10],[-20,6],[6,-2],[-10,-12],[20,-16],[0,-24],[-24,-22],[-36,-34],[34,-34]].forEach(p=>barrier(p[0],p[1]));
[[-8,22],[14,18],[-18,-4],[9,-10],[26,-2],[-30,10],[38,5],[44,-20],[-44,-30]].forEach(p=>crate(p[0],p[1]));
crate(-7.9,23.4,1.1,1.1);crate(26.2,-.7,1,1,1.3);
[[-14,-18],[12,-26],[30,-14],[-34,-8],[-52,-51],[-36,-49]].forEach(p=>bags(p[0],p[1]));
// hangar, open to the south
{const C=0x8b9299;box(-70,-20,0,13,-96,-95.5,C);box(-70,-69.5,0,13,-96,-60,C);box(-20.5,-20,0,13,-96,-60,C);box(-70,-62,0,13,-60.5,-60,C);box(-28,-20,0,13,-60.5,-60,C);box(-62,-28,9.5,13,-60.5,-60,C);
 box(-70.5,-19.5,13,13.5,-96.5,-59.5,0x6d7378,{solid:false});
 [[-60,-71],[-58.6,-71],[-33,-66],[-52,-88],[-36,-86],[-64,-84]].forEach(p=>crate(p[0],p[1],1.4,1.5));box(-48,-42,0,.95,-93.4,-92.6,0x6e5a40);box(-67,-66.2,0,1,-80,-74,0x6e5a40)}
// base ops (solid), fences, water tower, light poles
box(0,22,0,5,-66,-54,0xa89e88);deco(-.4,22.4,5,5.3,-66.4,-53.6,0x6f6a62);deco(8,10,0,2.3,-54.05,-54,0x4a4038);
for(const z of [[-112,-14],[4,48]])box(86,86.15,0,2.3,z[0],z[1],0x7a7f84,{los:false});box(-86.15,-86,0,2.3,-112,48,0x7a7f84,{los:false});box(-86,86,0,2.3,-112.15,-112,0x7a7f84,{los:false});
for(const p of [[86,-14],[86,4]])box(p[0]-.3,p[0]+.3,0,3,p[1]-.3,p[1]+.3,0x55585c);
for(const p of [[76,-98],[80,-98],[76,-102],[80,-102]])deco(p[0]-.2,p[0]+.2,0,12,p[1]-.2,p[1]+.2,0x6a6e72);deco(74,82,12,16.5,-104,-96,0x9aa0a6);
for(const p of [[-78,40],[78,40],[-78,-40],[78,-40]]){box(p[0]-.14,p[0]+.14,0,10,p[1]-.14,p[1]+.14,0x5d6064);deco(p[0]-.9,p[0]+.9,9.8,10.2,p[1]-.5,p[1]+.5,0xfff2c8)}
// control tower: three floors and an open cab, stairs switch sides each floor
const T={x0:42,x1:58,z0:-88,z1:-72},WC=0xbdb6a4,FC=0x5d6874;
box(T.x0,T.x1,0,12,T.z0,T.z0+.4,WC);box(T.x0,T.x0+.4,0,12,T.z0,T.z1,WC);box(T.x1-.4,T.x1,0,12,T.z0,T.z1,WC);
box(T.x0,49,0,12,T.z1-.4,T.z1,WC);box(51,T.x1,0,12,T.z1-.4,T.z1,WC);box(49,51,2.5,12,T.z1-.4,T.z1,WC);
box(T.x0,T.x1,12,13,T.z0,T.z0+.4,WC);box(T.x0,T.x0+.4,12,13,T.z0,T.z1,WC);box(T.x1-.4,T.x1,12,13,T.z0,T.z1,WC);box(T.x0,T.x1,12,13,T.z1-.4,T.z1,WC);
for(const p of [[T.x0,T.z0],[T.x1-.4,T.z0],[T.x0,T.z1-.4],[T.x1-.4,T.z1-.4]])deco(p[0],p[0]+.4,13,15.6,p[1],p[1]+.4,0x55585c);
box(T.x0-.7,T.x1+.7,15.6,16,T.z0-.7,T.z1+.7,0x6f6a62,{solid:false});deco(49.6,50.4,16,21,-80.4,-79.6,0x55585c);
const slab=(y,w)=>{const o={solid:false};if(w){box(45.6,T.x1,y-.3,y,T.z0,T.z1,FC,o);box(T.x0,45.6,y-.3,y,T.z0,-86,FC,o);box(T.x0,45.6,y-.3,y,-74,T.z1,FC,o)}else{box(T.x0,54.4,y-.3,y,T.z0,T.z1,FC,o);box(54.4,T.x1,y-.3,y,T.z0,-86,FC,o);box(54.4,T.x1,y-.3,y,-74,T.z1,FC,o)}};
slab(4,true);slab(8,false);slab(12,true);
for(let k=0;k<3;k++){const y=4*k+1.5,g=0x2c3a48;deco(43.5,k?56.5:48,y,y+1.3,T.z1,T.z1+.06,g);if(!k)deco(52,56.5,y,y+1.3,T.z1,T.z1+.06,g);deco(43.5,56.5,y,y+1.3,T.z0-.06,T.z0,g);deco(T.x0-.06,T.x0,y,y+1.3,-86.5,-73.5,g);deco(T.x1,T.x1+.06,y,y+1.3,-86.5,-73.5,g);
  deco(T.x0-.08,T.x1+.08,4*k+3.85,4*k+4.05,T.z0-.08,T.z0,0x8c8676);deco(T.x0-.08,T.x1+.08,4*k+3.85,4*k+4.05,T.z1,T.z1+.08,0x8c8676)}
for(let k=0;k<3;k++)for(const z of [-84,-80,-76]){deco(T.x0+.4,T.x0+.46,4*k+1.2,4*k+2.6,z-.9,z+.9,0xdfe9f2);deco(T.x1-.46,T.x1-.4,4*k+1.2,4*k+2.6,z-.9,z+.9,0xdfe9f2)}
for(let x=-66;x<=-24;x+=7)deco(x-.12,x+.12,0,13,-95.5,-95.4,0x6f767d);deco(-70,-20,8.9,9.5,-60.05,-60,0xd8c860);
for(const x of [-66,-58,-32,-24])deco(x-1.6,x+1.6,5,7,-60.02,-59.98,0x2c3a48);
const RAMPS=[{x0:42.4,x1:45.6,z0:-74,z1:-86},{x0:54.4,x1:57.6,z0:-86,z1:-74},{x0:42.4,x1:45.6,z0:-74,z1:-86}];
RAMPS.forEach((r,k)=>{const y0=4*k,w=r.z1<r.z0;
  if(w){box(45.6,45.9,y0,y0+5.1,-86,-74,WC);box(42.4,45.6,y0+4,y0+5.1,-74.15,-74,WC)}else{box(54.1,54.4,y0,y0+5.1,-86,-74,WC);box(54.4,57.6,y0+4,y0+5.1,-86,-85.85,WC)}
  const m=new THREE.Mesh(new THREE.BoxGeometry(3.2,.25,12.65),new THREE.MeshLambertMaterial({color:0x77726a}));m.position.set((r.x0+r.x1)/2,y0+1.9,-80);m.rotation.x=w?.3217:-.3217;scene.add(m)});
[[50,-80,0],[54,-84,0],[50,-77.2,4],[47.5,-81.2,4],[52,-84.2,4],[50,-82.8,8],[48.6,-77.8,8],[52.4,-74.8,8],[52,-78.8,12],[54.6,-74.9,12]].forEach(p=>desk(p[0],p[1],p[2]));
const CONSOLE={x:55.6,y:12,z:-86.4};box(54.8,56.4,12,13.1,-87.2,-86.6,0x2f3338);deco(54.9,56.3,13.1,13.6,-87.15,-87,0x39ff9a);
[[44,-62],[56,-58],[50,-50],[40,-52]].forEach(p=>barrier(p[0],p[1]));
// build the instanced mesh of every box above
{const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:0xffffff}),inst.length),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),P=new THREE.Vector3(),Sc=new THREE.Vector3(),C=new THREE.Color();
 inst.forEach((b,i)=>{M.compose(P.set((b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2),Q,Sc.set(b[1]-b[0],b[3]-b[2],b[5]-b[4]));im.setMatrixAt(i,M);im.setColorAt(i,C.setHex(b[6]))});im.frustumCulled=false;scene.add(im)}
// the airplane you came in on, on the runway behind you
{const h=NR.buildHerc();h.position.set(0,3.1,72);h.rotation.y=Math.PI;scene.add(h);cols.push({x0:-2.4,x1:2.4,y0:0,y1:5.4,z0:56,z1:88,solid:true,los:true});
 const r=new THREE.Mesh(new THREE.BoxGeometry(3,.2,6),new THREE.MeshLambertMaterial({color:0x5a626c}));r.position.set(0,1,53.6);r.rotation.x=-.32;scene.add(r);
 for(const s of [-1,1]){const w=new THREE.Mesh(new THREE.BoxGeometry(.7,1.5,1.5),new THREE.MeshLambertMaterial({color:0x17181a}));w.position.set(s*2.3,.75,70);scene.add(w)}}

// ===== things that blow up: parked aircraft and a fuel truck =====
const booms=[];
function mkPlane(x,z,rot){const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:0xdedacd}),d=new THREE.MeshLambertMaterial({color:0x3a3d42});
  const b=(w,h,dd,mat,px,py,pz)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,dd),mat);o.position.set(px,py,pz);g.add(o)};
  b(1.2,1.3,6.4,m,0,1.25,0);b(10.4,.16,1.5,m,0,1.98,-.6);b(.14,1.5,1.2,m,0,2.2,2.8);b(3.4,.12,1,m,0,1.5,2.9);b(.9,.9,.9,d,0,1.2,-3.5);b(.2,.9,.2,d,-1.1,.45,-1);b(.2,.9,.2,d,1.1,.45,-1);
  g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);
  cols.push(rot?{x0:x-3.3,x1:x+3.3,y0:0,y1:2,z0:z-.7,z1:z+.7,solid:true,los:true}:{x0:x-.7,x1:x+.7,y0:0,y1:2,z0:z-3.3,z1:z+3.3,solid:true,los:true});
  booms.push({g,mats:[m,d],x,z,alive:true,name:'AIRCRAFT',plane:true})}
mkPlane(-46,18,0);mkPlane(46,26,Math.PI/2);mkPlane(-45,-80,0);
{const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:0xb9b4a6}),d=new THREE.MeshLambertMaterial({color:0x4d5a48});
 const b=(w,h,dd,mat,px,py,pz)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,dd),mat);o.position.set(px,py,pz);g.add(o)};
 b(2.1,1.7,4.6,m,0,1.75,.8);b(2.1,1.6,1.7,d,0,1.5,-2.6);b(2.2,.5,6.6,d,0,.65,0);g.position.set(52,0,16);scene.add(g);
 cols.push({x0:50.9,x1:53.1,y0:0,y1:2.6,z0:12.6,z1:19.4,solid:true,los:true});booms.push({g,mats:[m,d],x:52,z:16,alive:true,name:'FUEL TRUCK',plane:false})}

// ===== collision and line of sight =====
function los(ax,ay,az,bx,by,bz){
  const dx=bx-ax,dy=by-ay,dz=bz-az;
  for(const c of cols){if(!c.los)continue;let t0=0,t1=1,a,b,t;
    if(Math.abs(dx)<1e-7){if(ax<c.x0||ax>c.x1)continue}else{a=(c.x0-ax)/dx;b=(c.x1-ax)/dx;if(a>b){t=a;a=b;b=t}if(a>t0)t0=a;if(b<t1)t1=b;if(t0>t1)continue}
    if(Math.abs(dy)<1e-7){if(ay<c.y0||ay>c.y1)continue}else{a=(c.y0-ay)/dy;b=(c.y1-ay)/dy;if(a>b){t=a;a=b;b=t}if(a>t0)t0=a;if(b<t1)t1=b;if(t0>t1)continue}
    if(Math.abs(dz)<1e-7){if(az<c.z0||az>c.z1)continue}else{a=(c.z0-az)/dz;b=(c.z1-az)/dz;if(a>b){t=a;a=b;b=t}if(a>t0)t0=a;if(b<t1)t1=b;if(t0>t1)continue}
    return false}
  return true}
function collide(p,r){
  for(const c of cols){if(!c.solid||c.y0>p.y+1.6||c.y1<p.y+.4)continue;
    const nx=clamp(p.x,c.x0,c.x1),nz=clamp(p.z,c.z0,c.z1),dx=p.x-nx,dz=p.z-nz,d2=dx*dx+dz*dz;
    if(d2>=r*r)continue;
    if(d2>1e-8){const d=Math.sqrt(d2);p.x=nx+dx/d*r;p.z=nz+dz/d*r}
    else{const l=p.x-c.x0,rr=c.x1-p.x,t=p.z-c.z0,b=c.z1-p.z,m=Math.min(l,rr,t,b);if(m===l)p.x=c.x0-r;else if(m===rr)p.x=c.x1+r;else if(m===t)p.z=c.z0-r;else p.z=c.z1+r}}}
function moveBy(p,dx,dz,r){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.2));for(let i=0;i<n;i++){p.x+=dx/n;p.z+=dz/n;collide(p,r)}}
const inR=(r,x,z)=>x>=r.x0&&x<=r.x1&&z>=Math.min(r.z0,r.z1)&&z<=Math.max(r.z0,r.z1);
function groundAt(x,z,y){
  if(x<T.x0||x>T.x1||z<T.z0||z>T.z1)return 0;
  const k=clamp(Math.floor((y+1.2)/4),0,3),u=RAMPS[k],d=RAMPS[k-1];
  if(u&&inR(u,x,z))return 4*k+4*(z-u.z0)/(u.z1-u.z0);
  if(d&&inR(d,x,z))return 4*(k-1)+4*(z-d.z0)/(d.z1-d.z0);
  return 4*k}

// ===== soldiers =====
const GEO={leg:new THREE.BoxGeometry(.17,.85,.2),torso:new THREE.BoxGeometry(.46,.62,.26),head:new THREE.BoxGeometry(.24,.26,.24),gun:new THREE.BoxGeometry(.07,.09,.8),arm:new THREE.BoxGeometry(.12,.12,.5),mk:new THREE.PlaneGeometry(.34,.34)};
GEO.leg.translate(0,-.425,0);
const mats=t=>({u:new THREE.MeshLambertMaterial({color:t?0x4b5e3c:0xa3855a}),l:new THREE.MeshLambertMaterial({color:t?0x313d2a:0x4d4236}),h:new THREE.MeshLambertMaterial({color:t?0x3e4d32:0x2b2a28}),g:new THREE.MeshLambertMaterial({color:0x151517}),mk:new THREE.MeshBasicMaterial({color:t?0x4db8ff:0xff3b30,fog:false,side:THREE.DoubleSide,depthTest:false,transparent:true})});
const MATS=[mats(0),mats(1)];
const enemies=[],allies=[];
function soldier(team,x,y,z,stage){
  const M=MATS[team],g=new THREE.Group(),legL=new THREE.Mesh(GEO.leg,M.l),legR=new THREE.Mesh(GEO.leg,M.l),up=new THREE.Group();
  legL.position.set(-.11,.85,0);legR.position.set(.11,.85,0);
  const torso=new THREE.Mesh(GEO.torso,M.u),head=new THREE.Mesh(GEO.head,M.h),gun=new THREE.Mesh(GEO.gun,M.g),arm=new THREE.Mesh(GEO.arm,M.u);
  torso.position.y=1.17;head.position.y=1.62;gun.position.set(.16,1.28,-.42);arm.position.set(.2,1.3,-.2);up.add(torso,head,gun,arm);
  const mk=new THREE.Mesh(GEO.mk,M.mk);mk.position.y=2.25;mk.rotation.z=Math.PI/4;mk.renderOrder=9;mk.visible=!!team;g.add(legL,legR,up,mk);
  g.position.set(x,y,z);scene.add(g);
  return{team,g,legL,legR,mk,x,y,z,yaw:team?0:Math.PI,hp:100,alive:true,c:0,up:true,fall:0,gone:0,stage,aware:false,think:rand(0,.4),cyc:rand(.6,2),tgt:null,burst:rand(.4,1),shots:0,shotT:0,walk:0,moving:false,dest:null,moveT:rand(5,10),mover:false,down:0,fixed:false,seen:false,idx:0}}
const faceTo=(e,x,z,dt,k=8)=>{let d=Math.atan2(-(x-e.x),-(z-e.z))-e.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));e.yaw+=d*Math.min(1,dt*k)};
function pose(e,dt){
  e.c+=((e.up?0:1)-e.c)*Math.min(1,dt*9);
  if(e.moving){e.walk+=dt*11;e.legL.rotation.x=Math.sin(e.walk)*.7;e.legR.rotation.x=-Math.sin(e.walk)*.7}else{e.legL.rotation.x*=.8;e.legR.rotation.x*=.8}
  e.g.position.set(e.x,e.y,e.z);e.g.rotation.y=e.yaw;e.g.scale.y=1-.4*e.c;e.mk.rotation.y=PL.yaw-e.yaw;const ms=e.team?clamp(Math.hypot(e.x-PL.x,e.z-PL.z)/22,.55,3):Math.max(1,Math.hypot(e.x-PL.x,e.z-PL.z)/9);e.mk.scale.set(ms,ms,ms);e.mk.position.y=2.2+ms*.2}
function tracer(ax,ay,az,bx,by,bz,r,g,b){const dx=bx-ax,dy=by-ay,dz=bz-az,d=Math.hypot(dx,dy,dz)||1,sp=230,l=d/sp;for(let i=0;i<3;i++){const o=i*1.6;if(o<d)puff(ax+dx/d*o,ay+dy/d*o,az+dz/d*o,dx/d*sp,dy/d*sp,dz/d*sp,Math.max(.03,l-o/sp),.2,r,g,b)}}

// stage plans: [x,z,y,mover]
const PLAN=[
 [[-10,-13.3,0],[20,-17.3,0],[0,-25.3,0],[-24,-23.3,0,1],[-14,-19.5,0],[12,-27.5,0],[30,-15.5,0,1],[6,-3.3,0]],
 [[-60,-72.4,0],[-52,-89.6,0],[-36,-87.6,0],[-33,-67.5,0,1],[-52,-52.5,0],[-36,-50.5,0,1]],
 [[100,-3,0,1],[104,-8,0,1],[108,-2,0,1],[112,-7,0,1],[116,-4,0,1]],
 [[50,-81.3,0],[54.6,-85.4,0],[48,-86.8,0],[50,-75.8,4],[47.5,-79.8,4],[52,-82.8,4],[48.4,-74.4,4],[50,-84.2,8],[48.6,-79.2,8],[52.4,-76.2,8],[52,-77.4,12],[54.6,-73.6,12]]];
const S2DEST=[[30,-15.5],[26,-3.6],[20,-17.3],[38,3.6],[44,-21.4]];
const AREA=[{x:0,z:-16,y:0,n:'CLEAR THE RAMP'},{x:-45,z:-64,y:0,n:'CLEAR THE HANGAR'},{x:60,z:-6,y:0,n:'STOP THE COUNTERATTACK'},{x:50,z:-71,y:0,n:'TAKE THE TOWER'},{x:CONSOLE.x,z:CONSOLE.z+.9,y:12,n:'CALL IT IN FROM THE TOP'}];
function spawnStage(n){
  PLAN[n].forEach((p,i)=>{const e=soldier(0,p[0],p[2],p[1],n);e.mover=!!p[3];e.idx=i;e.up=n===3?Math.random()<.5:true;if(n===2){e.dest={x:S2DEST[i][0],z:S2DEST[i][1]};e.aware=true;e.moving=true}enemies.push(e)});
  if(n===2)startTruck()}
function alertStage(st){for(const e of enemies)if(e.alive&&e.stage===st&&!e.aware){e.aware=true;e.burst=rand(.5,1.1)}}

// the gun truck of the counterattack
const TR={g:null,x:0,z:0,yaw:0,alive:false,on:false,wi:0,col:null,gunner:null,mats:null};
{const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:0x6a6450}),d=new THREE.MeshLambertMaterial({color:0x1c1c1e});
 const b=(w,h,dd,mat,px,py,pz)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,dd),mat);o.position.set(px,py,pz);g.add(o)};
 b(2,.7,5,m,0,.95,0);b(1.9,.9,1.7,m,0,1.7,-.9);b(2,.5,2.2,m,0,1.4,1.4);b(.12,1,.12,d,0,2.1,1.2);b(.12,.14,1.5,d,0,2.6,.6);
 for(const s of [-1,1])for(const z of [-1.6,1.6])b(.4,.9,.9,d,s*1,.45,z);
 g.visible=false;scene.add(g);TR.g=g;TR.mats=[m];TR.col={x0:0,x1:0,y0:0,y1:2.2,z0:0,z1:0,solid:false,los:false};cols.push(TR.col)}
const TRWP=[[200,-5],[96,-5],[62,-6],[40,-8]];
function startTruck(){TR.x=TRWP[0][0];TR.z=TRWP[0][1];TR.wi=1;TR.alive=true;TR.on=true;TR.g.visible=true;TR.mats[0].color.setHex(0x6a6450);TR.col.solid=TR.col.los=true;
  const e=soldier(0,TR.x,1.15,TR.z,2);e.fixed=true;e.aware=true;e.up=true;TR.gunner=e;enemies.push(e)}
function killTruck(byPlayer){if(!TR.alive)return;TR.alive=false;TR.mats[0].color.setHex(0x26241f);explode(TR.x,1.2,TR.z,7,0,false);if(TR.gunner&&TR.gunner.alive)kill(TR.gunner,byPlayer,true);
  if(byPlayer){A.truck=1;add(600,'GUN TRUCK DESTROYED','g')}chatter(pick(L.truck),true)}
function updTruck(dt){
  if(!TR.on)return;
  if(TR.alive&&TR.wi<TRWP.length){const w=TRWP[TR.wi],dx=w[0]-TR.x,dz=w[1]-TR.z,d=Math.hypot(dx,dz);if(d<1)TR.wi++;else{const sp=TR.gunner&&TR.gunner.alive?11:0;TR.x+=dx/d*sp*dt;TR.z+=dz/d*sp*dt;TR.yaw=Math.atan2(-dx,-dz)}}
  TR.g.position.set(TR.x,0,TR.z);TR.g.rotation.y=TR.yaw;const c=TR.col;c.x0=TR.x-2.6;c.x1=TR.x+2.6;c.z0=TR.z-1.2;c.z1=TR.z+1.2;
  const e=TR.gunner;if(e&&e.alive){e.x=TR.x+Math.sin(TR.yaw)*1.2;e.z=TR.z+Math.cos(TR.yaw)*1.2;e.y=1.15}
  if(!TR.alive&&Math.random()<.5)puff(TR.x+rand(-1,1),2,TR.z+rand(-1,1),rand(-.5,.5),rand(2,4),rand(-.5,.5),1.2,rand(1.5,3),.9,.45,.15,1.5)}

// ===== you =====
const PL={x:0,y:0,z:46,yaw:0,pitch:0,down:0,team:1,isPlayer:true};
const A={};
const L={
 start:["TWO: Off the ramp! Try not to trip on it this time.","THREE: Nice landing. Whoever flew that, buy them a coffee.","FOUR: Airfield's that way. So is everyone who wants to keep it."],
 s1:["FOUR: Ramp's clear. That was the easy part.","TWO: Ramp is ours. Hangar next."],
 s2:["TWO: Hangar's ours. Nobody touch the snack bar.","THREE: Hangar clear. I've seen cleaner."],
 truckIn:["THREE: Gun truck, east gate! Rocket, rocket, rocket!","FOUR: Technical inbound from the east! Use the launcher!"],
 truck:["TWO: Truck's done. So is their insurance.","FOUR: That truck is now a parking problem."],
 s3:["FOUR: Counterattack's finished. Tower's last. Why is it always stairs?","THREE: East side is quiet. On to the tower."],
 floor:["TWO: Floor clear. Going up.","THREE: I hate this building.","FOUR: Clear. Somebody count the stairs for the after-action."],
 s4:["TWO: Tower's clear. Radio's on the top floor. Call it in."],
 kill:["TWO: Good shot.","THREE: He's down.","FOUR: One less."],
 adown:["TWO: I'm hit! I'm fine. I'm mostly fine.","FOUR: Man down! It's me. I'm the man.","THREE: Took one. Walk it off, they said."],
 aup:["TWO: Back up. Nobody saw that.","THREE: I'm up. Rub some dirt on it."],
 pdown:["THREE: Lead's down! Get them up!","TWO: Lead is hit! Cover!"],
 plane:["TWO: That one's not flying anywhere.","FOUR: Scratch one airplane. The paperwork alone."],
 cache:["THREE: Resupply. Take what you need."],
 win:["RADIO: Field secure. Follow-on force is inbound. Somebody find the coffee pot."]};

function dmgPlayer(d){
  if(PL.down>0||A.inv>0||A.over)return;A.hp-=d;A.regen=3.5;flashScr(.22,'#ff2a1a');buzz(25);tone(170,.07,'square',.06);S.shake=Math.max(S.shake,.25);
  if(A.hp<=0){A.downs++;A.lives--;if(A.lives<0){A.hp=0;endMission(false,'SQUAD COMBAT INEFFECTIVE')}else{PL.down=2.8;A.hp=0;big("YOU'RE DOWN · SQUAD IS GETTING YOU UP");chatter(pick(L.pdown),true);S.score=Math.max(0,S.score-300)}}}
function hurt(e,d,byPlayer){if(!e.alive)return;e.hp-=d;alertStage(e.stage);if(e.hp<=0)kill(e,byPlayer)}
function kill(e,byPlayer,quiet){e.alive=false;e.gone=6;e.mk.visible=false;A.kills++;if(byPlayer){A.pk++;if(!quiet)add(100,'ENEMY DOWN','g');else S.score+=100;tone(880,.09,'sine',.1)}else{S.score+=40;if(Math.random()<.3)chatter(pick(L.kill))}}
function explode(x,y,z,R,dmg,byPlayer){
  burst(x,y,z,26,14,.9,3.2,1,.62,.25);burst(x,y,z,8,4,.4,7,1,.95,.8);for(let i=0;i<10;i++)puff(x+rand(-1,1),y+rand(0,1),z+rand(-1,1),rand(-2,2),rand(1,4),rand(-2,2),rand(1.6,3),rand(2,4),.3,.3,.29,2.5,.6,0,1,.55);
  const pd=Math.hypot(x-PL.x,z-PL.z,y-PL.y);S.shake=Math.max(S.shake,clamp(1.3-pd/30,0,1.2));boom(1,560,clamp(.95-pd/90,.15,.9));if(pd<25)buzz(60);
  if(!dmg)return;
  for(const e of enemies){if(!e.alive)continue;const d=Math.hypot(e.x-x,e.z-z,e.y+1-y);if(d<R&&(d<2.2||los(x,y+.4,z,e.x,e.y+1.1,e.z)))hurt(e,dmg*(1.25-d/R),byPlayer)}
  if(TR.alive&&Math.hypot(TR.x-x,TR.z-z)<R*.8&&y<4)killTruck(byPlayer);
  for(const b of booms){if(b.alive&&Math.hypot(b.x-x,b.z-z)<R*.75+2&&y<5){b.alive=false;b.mats.forEach(m=>m.color.setHex(0x2a2826));b.g.rotation.z=.12;if(b.plane){A.planes++;add(150,'AIRCRAFT DESTROYED','g');chatter(pick(L.plane))}else add(150,'FUEL TRUCK DESTROYED','g');
    const bx=b.x,bz=b.z;setTimeout(()=>{if(S.mode==='play'&&S.game==='seize')explode(bx,1.2,bz,b.plane?6:9,90,byPlayer)},160)}}
  if(pd<R)dmgPlayer(55*(1-pd/R))}

// ===== weapons =====
const vm=new THREE.Group(),flashM=new THREE.Mesh(new THREE.PlaneGeometry(.22,.22),new THREE.MeshBasicMaterial({color:0xffd070,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
{const d=new THREE.MeshLambertMaterial({color:0x34363b}),o=new THREE.MeshLambertMaterial({color:0x4b5e3c}),k=new THREE.MeshLambertMaterial({color:0x8a6a4c});
 const b=(w,h,dd,mat,px,py,pz)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,dd),mat);m.position.set(px,py,pz);vm.add(m)};
 b(.05,.075,.62,d,0,0,-.2);b(.06,.06,.3,d,0,.005,-.6);b(.03,.03,.16,d,0,.005,-.82);b(.045,.14,.07,d,0,-.1,-.12);b(.05,.09,.22,d,0,-.02,.2);b(.02,.05,.02,d,0,.06,-.44);b(.02,.04,.05,d,0,.06,.02);
 b(.09,.09,.34,o,.01,-.08,-.38);b(.075,.075,.09,k,0,-.06,-.52);b(.1,.1,.4,o,.05,-.1,.16);
 flashM.position.set(0,.01,-.95);flashM.visible=false;vm.add(flashM);vm.scale.setScalar(.62);cam.add(vm)}
const projs=[];
const fwd=()=>{const cp=Math.cos(PL.pitch);return{x:-Math.sin(PL.yaw)*cp,y:Math.sin(PL.pitch),z:-Math.cos(PL.yaw)*cp}};
function fireRocket(){if(S.mode!=='play'||A.over||PL.down>0||A.rcd>0)return;if(A.rockets<=0){pop('NO ROCKETS','r');tone(140,.15,'square',.08);return}
  A.rockets--;A.rcd=1.3;A.kick=2.5;const f=fwd(),ey=PL.y+1.55;projs.push({r:true,x:PL.x+f.x*.8,y:ey+f.y*.8-.1,z:PL.z+f.z*.8,vx:f.x*62,vy:f.y*62,vz:f.z*62,life:5});boom(.5,1800,.5);tone(300,.5,'sawtooth',.06,-220);S.shake=Math.max(S.shake,.4)}
function throwFrag(){if(S.mode!=='play'||A.over||PL.down>0||A.gcd>0)return;if(A.frags<=0){pop('NO GRENADES','r');tone(140,.15,'square',.08);return}
  A.frags--;A.gcd=.9;const f=fwd(),ey=PL.y+1.5;projs.push({r:false,x:PL.x+f.x*.6,y:ey,z:PL.z+f.z*.6,vx:f.x*17,vy:f.y*17+5.5,vz:f.z*17,life:1.9});tone(500,.1,'sine',.05,-200)}
function updProjs(dt){
  for(let i=projs.length-1;i>=0;i--){const p=projs[i];p.life-=dt;let hit=false;const n=p.r?4:2;
    for(let s=0;s<n&&!hit;s++){const h=dt/n,nx=p.x+p.vx*h,ny=p.y+p.vy*h,nz=p.z+p.vz*h;
      if(p.r){if(ny<.1||!los(p.x,p.y,p.z,nx,ny,nz))hit=true;else{for(const e of enemies)if(e.alive&&Math.hypot(e.x-nx,e.z-nz)<.9&&ny>e.y&&ny<e.y+2){hit=true;break}if(TR.alive&&Math.abs(nx-TR.x)<2.7&&Math.abs(nz-TR.z)<1.4&&ny<2.6)hit=true}if(!hit){p.x=nx;p.y=ny;p.z=nz}}
      else{p.vy-=15*h;const g=groundAt(nx,nz,p.y);if(ny<g+.1){p.vy=Math.abs(p.vy)*.3;p.vx*=.55;p.vz*=.55;p.y=g+.1;p.x=nx;p.z=nz}else if(!los(p.x,p.y,p.z,nx,ny,nz)){p.vx*=-.25;p.vz*=-.25}else{p.x=nx;p.y=ny;p.z=nz}}}
    if(p.r){puff(p.x,p.y,p.z,rand(-.5,.5),rand(-.2,.8),rand(-.5,.5),1.3,.7,.72,.7,.68,1.6,0,0,1,.4);puff(p.x,p.y,p.z,0,0,0,.06,1.3,1,.7,.3)}else puff(p.x,p.y,p.z,0,0,0,.08,.3,.6,.9,.5);
    if(hit||p.life<=0){explode(p.x,Math.max(p.y,.3),p.z,p.r?7.5:6,p.r?170:150,true);projs.splice(i,1)}}}
function updFire(dt){
  A.fireT-=dt;A.rcd-=dt;A.gcd-=dt;A.tgt=null;
  if(A.reload>0){A.reload-=dt;if(A.reload<=0){A.mag=30;tone(900,.05,'square',.05)}}
  if(PL.down>0||A.over||A.calm>0)return;
  const f=fwd(),ex=PL.x,ey=PL.y+1.58,ez=PL.z;let best=null,ba=9,bd=0,bty=0;
  for(const e of enemies){if(!e.alive)continue;const ty=e.y+(1.25*(1-.4*e.c)),tx=e.x-ex,tyy=ty-ey,tz=e.z-ez,d=Math.hypot(tx,tyy,tz);if(d>62)continue;
    const ang=Math.acos(clamp((tx*f.x+tyy*f.y+tz*f.z)/d,-1,1));if(ang<.05+.6/d&&ang<ba&&los(ex,ey,ez,e.x,ty,e.z)){best=e;ba=ang;bd=d;bty=ty}}
  A.tgt=best;if(!best)return;
  // light aim help
  let dy=Math.atan2(-(best.x-ex),-(best.z-ez))-PL.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));PL.yaw+=clamp(dy,-.5*dt,.5*dt);
  const dp=Math.asin(clamp((bty-ey)/bd,-1,1))-PL.pitch;PL.pitch+=clamp(dp,-.4*dt,.4*dt);
  if(A.reload>0||A.fireT>0)return;
  if(A.mag<=0){A.reload=1.5;tone(500,.06,'square',.05);return}
  A.fireT=.118;A.mag--;A.kick=1;A.shots++;boom(.09,2800,.26);tone(140,.05,'square',.05);flashM.visible=true;flashM.rotation.z=rand(0,3);A.flashT=.04;
  const rt={x:Math.cos(PL.yaw),z:-Math.sin(PL.yaw)},mx=ex+f.x*.9+rt.x*.15,my=ey+f.y*.9-.16,mz=ez+f.z*.9+rt.z*.15;
  const hit=Math.random()<clamp(1.1-bd/115,.42,.96);
  if(hit){tracer(mx,my,mz,best.x,bty,best.z,1,.9,.5);puff(best.x,bty,best.z,0,.5,0,.2,.5,1,.6,.5);A.hitm=.12;hurt(best,Math.random()<.15?100:34,true)}
  else tracer(mx,my,mz,best.x+rand(-1,1),bty+rand(-.5,.8),best.z+rand(-1,1),1,.9,.5)}

// ===== enemy and squad brains =====
function pickTarget(e){
  let best=null,bw=1e9;
  for(const t of [PL,allies[0],allies[1],allies[2]]){if(!t||t.down>0)continue;const d=Math.hypot(t.x-e.x,t.z-e.z,t.y-e.y);if(d>60)continue;const w=d*(t===PL?.7:1)*rand(.8,1.2);
    if(w<bw&&los(e.x,e.y+1.55,e.z,t.x,t.y+1.25,t.z)){bw=w;best=t}}
  e.tgt=best;if(best&&!e.aware&&A.calm<=0&&Math.hypot(best.x-e.x,best.z-e.z)<40)alertStage(e.stage)}
function eShot(e){
  const t=e.tgt;if(!t||t.down>0)return;const d=Math.hypot(t.x-e.x,t.z-e.z,t.y-e.y),mx=e.x-Math.sin(e.yaw)*.8,my=e.y+1.28*(1-.4*e.c),mz=e.z-Math.cos(e.yaw)*.8;
  const hit=Math.random()<clamp(.5-d/110,.08,.42)*(e.fixed?1.15:1);
  tracer(mx,my,mz,t.x+(hit?0:rand(-1.3,1.3)),t.y+1.2+(hit?0:rand(-.6,.9)),t.z+(hit?0:rand(-1.3,1.3)),1,.55,.3);puff(mx,my,mz,0,0,0,.05,.6,1,.8,.4);
  const pd=Math.hypot(e.x-PL.x,e.z-PL.z);boom(.1,1700,clamp(.2-pd/420,.02,.16));
  if(!hit)return;if(t===PL)dmgPlayer(e.fixed?13:10);else{t.hp-=14;if(t.hp<=0){t.hp=0;t.down=8;A.allyDowns++;chatter(pick(L.adown))}}}
function updEnemy(e,dt){
  if(!e.alive){if(e.fall<1){e.fall=Math.min(1,e.fall+dt*3.2);e.g.rotation.x=-e.fall*1.5;e.g.position.y=e.y+e.fall*.15}e.gone-=dt;if(e.gone<0&&e.g.parent)scene.remove(e.g);return}
  e.think-=dt;if(e.think<=0){e.think=rand(.25,.45);pickTarget(e);e.seen=Math.hypot(e.x-PL.x,e.z-PL.z)<90&&los(PL.x,PL.y+1.58,PL.z,e.x,e.y+1.25*(1-.4*e.c),e.z)}
  e.mk.visible=e.seen;
  if(e.dest){const dx=e.dest.x-e.x,dz=e.dest.z-e.z,d=Math.hypot(dx,dz);if(d<.5){e.dest=null;e.moving=false}else{e.moving=true;e.up=true;moveBy(e,dx/d*3.8*dt,dz/d*3.8*dt,.38);faceTo(e,e.dest.x,e.dest.z,dt)}}
  else if(e.aware&&!e.fixed){e.cyc-=dt;if(e.cyc<=0){e.up=!e.up;e.cyc=e.up?rand(1.7,3):rand(.9,2);if(e.up)e.burst=rand(.35,.75)}
    if(e.mover){e.moveT-=dt;if(e.moveT<=0){e.moveT=rand(7,12);const o=PLAN[e.stage][(e.idx+1+(Math.random()*3|0))%PLAN[e.stage].length];if(!o[3]&&o[2]===e.y&&e.stage!==2)e.dest={x:o[0]+rand(-1.5,1.5),z:o[1]-1}}}}
  if(e.tgt&&e.aware){if(!e.dest)faceTo(e,e.tgt.x,e.tgt.z,dt);
    if(e.up&&!e.moving){if(e.shots>0){e.shotT-=dt;if(e.shotT<=0){e.shotT=.11;e.shots--;eShot(e)}}else{e.burst-=dt;if(e.burst<=0){e.shots=e.fixed?5:3;e.shotT=0;e.burst=e.fixed?rand(1.1,1.7):rand(1.2,2)}}}}
  pose(e,dt);if(e.fixed){e.g.scale.y=1;e.g.position.y=1.15}}
function updAlly(a,i,dt){
  if(a.down>0){a.down-=dt;a.g.rotation.x=-1.45;a.g.position.set(a.x,a.y+.2,a.z);if(a.down<=0){a.hp=100;a.g.rotation.x=0;chatter(pick(L.aup))}return}
  const cr=A.crumbs,k=Math.max(0,cr.length-1-(3+i*3)),t=cr[k]||PL,inside=PL.x>T.x0&&PL.x<T.x1&&PL.z>T.z0&&PL.z<T.z1;
  let tx=t.x,tz=t.z;if(!inside&&!(a.x>T.x0-1&&a.x<T.x1+1&&a.z>T.z0-1&&a.z<T.z1+1)){const s=(i-1)*3.4,f=i===1?-2.6:6.5,sn=Math.sin(PL.yaw),cs=Math.cos(PL.yaw);tx=PL.x+cs*s-sn*f;tz=PL.z-sn*s-cs*f}
  const dx=tx-a.x,dz=tz-a.z,d=Math.hypot(dx,dz);
  if(Math.hypot(PL.x-a.x,PL.z-a.z)>26||Math.abs(PL.y-a.y)>5.5){const c=cr[Math.max(0,cr.length-5)]||PL;a.x=c.x;a.y=c.y;a.z=c.z}
  else if(d>1.1){a.moving=true;const sp=Math.min(6.2,2.5+d*1.4);moveBy(a,dx/d*sp*dt,dz/d*sp*dt,.36);faceTo(a,tx,tz,dt,6)}else a.moving=false;
  a.y+=(groundAt(a.x,a.z,a.y)-a.y)*Math.min(1,dt*12);
  a.think-=dt;if(a.think<=0){a.think=rand(.3,.5);let b=null,bd=60;for(const e of enemies){if(!e.alive)continue;const dd=Math.hypot(e.x-a.x,e.z-a.z,e.y-a.y);if(dd<bd&&los(a.x,a.y+1.55,a.z,e.x,e.y+1.25*(1-.4*e.c),e.z)){bd=dd;b=e}}a.tgt=b}
  if(a.tgt&&a.tgt.alive){const e=a.tgt;if(!a.moving)faceTo(a,e.x,e.z,dt);a.burst-=dt;if(a.burst<=0){a.burst=rand(.35,.6);const mx=a.x-Math.sin(a.yaw)*.8,my=a.y+1.28,mz=a.z-Math.cos(a.yaw)*.8,hit=Math.random()<.4;
    tracer(mx,my,mz,e.x+(hit?0:rand(-1,1)),e.y+1.1+(hit?0:rand(-.4,.8)),e.z+(hit?0:rand(-1,1)),.6,1,.6);boom(.08,2400,.07);if(hit)hurt(e,34,false)}}
  a.up=true;pose(a,dt)}

// ===== touch: left thumb walks, right thumb looks =====
const elStick=$('stick'),R=52;
function pdown(e){if(e.clientX<innerWidth*.5&&A.mid==null){A.mid=e.pointerId;A.mox=e.clientX;A.moy=e.clientY;elStick.style.display='block';elStick.style.left=A.mox+'px';elStick.style.top=A.moy+'px';elStick.firstChild.style.transform=''}
  else if(A.lid==null){A.lid=e.pointerId;A.lx=e.clientX;A.ly=e.clientY}}
function pmove(e){
  if(e.pointerId===A.mid){let dx=e.clientX-A.mox,dy=e.clientY-A.moy;const d=Math.hypot(dx,dy);if(d>R){A.mox+=dx*(1-R/d);A.moy+=dy*(1-R/d);dx*=R/d;dy*=R/d;elStick.style.left=A.mox+'px';elStick.style.top=A.moy+'px'}A.mx=dx/R;A.my=dy/R;elStick.firstChild.style.transform=`translate(${dx}px,${dy}px)`}
  else if(e.pointerId===A.lid){const k=(A.tgt?.6:1)*.0056;PL.yaw-=(e.clientX-A.lx)*k;PL.pitch=clamp(PL.pitch-(e.clientY-A.ly)*k*.8,-1.2,1.2);A.lx=e.clientX;A.ly=e.clientY}}
function pup(e){if(e.pointerId===A.mid){A.mid=null;A.mx=A.my=0;elStick.style.display='none'}else if(e.pointerId===A.lid)A.lid=null}
const press=(el,fn)=>el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fn()});
press($('bRocket'),fireRocket);press($('bFrag'),throwFrag);
addEventListener('keydown',e=>{if(NR.cur!=='a')return;const k=e.key.toLowerCase();if(k==='r')fireRocket();if(k==='g')throwFrag()});

// ===== mission flow =====
const caches=[];
for(const p of [[-45,-91.4],[53,-64]]){const m=new THREE.Mesh(new THREE.BoxGeometry(1.3,.8,.9),new THREE.MeshLambertMaterial({color:0x2f7d4a}));m.position.set(p[0],.4,p[1]);scene.add(m);caches.push({x:p[0],z:p[1],m,taken:false})}
function start(){
  for(const e of enemies)if(e.g.parent)scene.remove(e.g);for(const a of allies)scene.remove(a.g);enemies.length=0;allies.length=0;projs.length=0;
  Object.assign(PL,{x:0,y:0,z:46,yaw:0,pitch:0,down:0});
  Object.assign(A,{stage:0,time:0,hp:100,mag:30,reload:0,fireT:0,rockets:4,frags:3,rcd:0,gcd:0,lives:3,inv:0,regen:0,kick:0,bob:0,mid:null,lid:null,mx:0,my:0,over:0,won:false,why:'',kills:0,pk:0,downs:0,allyDowns:0,planes:0,truck:0,shots:0,crumbs:[],hitm:0,flashT:0,tgt:null,floorSaid:0,hudT:0,calm:5});
  for(const b of booms){b.alive=true;b.g.rotation.z=0;b.mats[0].color.setHex(b.plane?0xdedacd:0xb9b4a6);b.mats[1].color.setHex(b.plane?0x3a3d42:0x4d5a48)}
  for(const c of caches){c.taken=false;c.m.visible=true}
  TR.on=false;TR.alive=false;TR.g.visible=false;TR.col.solid=TR.col.los=false;TR.gunner=null;
  for(let i=0;i<3;i++){const a=soldier(1,(i-1)*2.2,0,49+i*.6,-1);a.yaw=0;allies.push(a)}
  spawnStage(0);spawnStage(1);
  NR.brief('LEFT THUMB WALKS · RIGHT THUMB LOOKS\nYOUR RIFLE FIRES WHEN YOU AIM AT THEM',5);chatter(pick(L.start),true);$('phL').textContent='TIME LEFT';$('hullL').textContent='HEALTH'}
function endMission(win,why){if(A.over)return;A.over=.001;A.won=win;A.why=why;big(win?'FIELD SECURE':why);if(win){chatter(pick(L.win),true);tone(660,.15,'sine',.12);setTimeout(()=>tone(990,.3,'sine',.12),160)}}
const GR=[[8200,'S',"Ground Force Commander material. The grunts are nervous."],[7000,'A',"Textbook seizure. Somebody will brief this."],[5500,'B',"Field's yours. Mostly intact."],[4000,'C',"Your squad did most of this."],[0,'D',"You held the door. That's something."]];
function card(win){
  const left=Math.max(0,600-A.time),rows=[['Enemy down (you / squad)',A.pk+' / '+(A.kills-A.pk)],['Gun truck',A.truck?'destroyed':(A.stage>2?'stopped':'-')],['Aircraft destroyed',A.planes+' / 3'],['Times you went down',A.downs],['Squad knocked down',A.allyDowns],['Time',Math.floor(A.time/60)+':'+String(Math.floor(A.time%60)).padStart(2,'0')]];
  if(win){const tb=Math.round(left)*10,lb=A.lives*300;S.score+=tb+lb;rows.push(['Time bonus','+'+fmt(tb)],['Stayed on your feet','+'+fmt(lb)])}
  const grade=win?GR.find(g=>S.score>=g[0]):[0,'F',A.why==='OUT OF TIME'?"The follow-on force went home. So should you.":"Your squad carried you to the airplane. Again."];
  return{rows,grade,head:win?'FIELD SECURE':(A.why||'MISSION FAILED'),name:'AIRFIELD SEIZURE'}}

function update(dt){
  if(A.over){A.over+=dt;if(A.over>2.8){NR.showCard(A.won);return}}
  else A.time+=dt;
  if(A.time>=600&&!A.over)endMission(false,'OUT OF TIME');
  A.inv=Math.max(0,A.inv-dt);A.calm=Math.max(0,A.calm-dt);
  // you
  if(PL.down>0){PL.down-=dt;if(PL.down<=0){A.hp=100;A.inv=2.5;big('')}}
  else if(!A.over){
    const kx=(keys.d?1:0)-(keys.a?1:0),kz=(keys.s?1:0)-(keys.w?1:0),lk=(keys.arrowleft?1:0)-(keys.arrowright?1:0),lp=(keys.arrowup?1:0)-(keys.arrowdown?1:0);
    PL.yaw+=lk*2*dt;PL.pitch=clamp(PL.pitch+lp*1.4*dt,-1.2,1.2);
    let mx=clamp(A.mx+kx,-1,1),mz=clamp(A.my+kz,-1,1);const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml}
    const sp=5.6,sn=Math.sin(PL.yaw),cs=Math.cos(PL.yaw);moveBy(PL,(sn*mz+cs*mx)*sp*dt,(cs*mz-sn*mx)*sp*dt,.4);
    if(ml>.1)A.bob+=dt*ml*11;
    if(A.regen>0)A.regen-=dt;else if(A.hp<100)A.hp=Math.min(100,A.hp+24*dt);
    const c=A.crumbs,l=c[c.length-1];if(!l||Math.hypot(l.x-PL.x,l.z-PL.z)>.8){c.push({x:PL.x,y:PL.y,z:PL.z});if(c.length>70)c.shift()}}
  PL.x=clamp(PL.x,-84,200);PL.z=clamp(PL.z,-110,52);
  PL.y+=(groundAt(PL.x,PL.z,PL.y)-PL.y)*Math.min(1,dt*13);
  updFire(dt);updProjs(dt);updTruck(dt);
  for(const e of enemies)updEnemy(e,dt);
  allies.forEach((a,i)=>updAlly(a,i,dt));
  // camera and the rifle in your hands
  A.kick=Math.max(0,A.kick-dt*9);if(A.flashT>0){A.flashT-=dt;if(A.flashT<=0)flashM.visible=false}
  const dn=PL.down>0?Math.min(1,(2.8-PL.down)*3):0;
  cam.position.set(PL.x,PL.y+1.58-dn*1.1+Math.sin(A.bob)*.035,PL.z);cam.rotation.set(PL.pitch+A.kick*.006-dn*.3,PL.yaw,dn*.5);
  if(S.shake>0){cam.position.x+=rand(-1,1)*S.shake*.08;cam.position.y+=rand(-1,1)*S.shake*.08}
  vm.position.set(.13+Math.cos(A.bob*.5)*.005,-.2+Math.sin(A.bob)*.005-(A.reload>0?.12:0)-dn*.3,-.36+A.kick*.03);vm.rotation.x=A.kick*.03-(A.reload>0?.5:0);
  sky.position.set(PL.x,0,PL.z);
  // caches, stages, markers
  for(const c of caches){if(!c.taken&&Math.hypot(c.x-PL.x,c.z-PL.z)<1.9&&PL.y<2){c.taken=true;c.m.visible=false;A.rockets+=2;A.frags+=2;A.hp=100;A.mag=30;pop('RESUPPLY: +2 ROCKETS +2 GRENADES','g');chatter(pick(L.cache));tone(700,.1,'sine',.1)}
    else if(!c.taken&&Math.random()<.1)puff(c.x+rand(-.4,.4),1,c.z+rand(-.3,.3),0,1.2,0,1,.35,.3,1,.5)}
  let left=0,near=null,nd=1e9;for(const e of enemies){if(e.alive&&e.stage===A.stage){left++;const d=Math.hypot(e.x-PL.x,e.z-PL.z,(e.y-PL.y)*2);if(d<nd){nd=d;near=e}}}
  if(!A.over&&A.stage<4&&left===0){
    add(500,['RAMP CLEAR','HANGAR CLEAR','COUNTERATTACK STOPPED','TOWER CLEAR'][A.stage],'g');A.hp=100;A.stage++;
    if(A.stage===1)chatter(pick(L.s1),true);
    if(A.stage===2){spawnStage(2);chatter(pick(L.truckIn),true);pop('GUN TRUCK FROM THE EAST','r');tone(520,.3,'square',.08)}
    if(A.stage===3){spawnStage(3);chatter(pick(L.s3),true)}
    if(A.stage===4)chatter(pick(L.s4),true)}
  if(A.stage===3){const fl=Math.round(PL.y/4);if(fl>A.floorSaid&&Math.abs(PL.y-fl*4)<.2){A.floorSaid=fl;chatter(pick(L.floor))}}
  if(A.stage===4&&!A.over&&Math.hypot(CONSOLE.x-PL.x,CONSOLE.z+1-PL.z)<1.7&&PL.y>11){add(1000,'FIELD SECURE','g');endMission(true)}
  let mi=0;const ar=AREA[A.stage];
  if(!A.over){
    if(A.stage===2&&TR.alive)mark(mi++,{x:TR.x,y:2.6,z:TR.z},cam,'GUN TRUCK '+Math.round(Math.hypot(TR.x-PL.x,TR.z-PL.z))+'M','brk');
    if(A.stage===4||(left>3&&Math.hypot(ar.x-PL.x,ar.z-PL.z)>22))mark(mi++,{x:ar.x,y:ar.y+1.6,z:ar.z},cam,Math.round(Math.hypot(ar.x-PL.x,ar.z-PL.z))+'M','tg');
    else if(near&&left<=3&&!near.seen)mark(mi++,{x:near.x,y:near.y+2,z:near.z},cam,'LAST '+left,'tg')}
  for(;mi<4;mi++)mks[mi].style.display='none';
  // HUD
  A.hitm=Math.max(0,A.hitm-dt);A.hudT-=dt;
  if(A.hudT<=0){A.hudT=.1;const tl=Math.max(0,600-A.time);
    $('score').textContent=fmt(S.score);$('phV').textContent=Math.floor(tl/60)+':'+String(Math.floor(tl%60)).padStart(2,'0');
    const h=$('hull');h.textContent=Math.round(A.hp)+' '+'▮'.repeat(Math.max(0,A.lives))+'▯'.repeat(3-Math.max(0,A.lives));h.style.color=A.hp>60?'var(--g)':A.hp>30?'var(--a)':'var(--r)';
    $('obj').textContent='▸ '+ar.n+(A.stage<4?' · '+left+' LEFT':'');
    $('ammo').textContent=A.reload>0?'RELOADING':A.mag+' / 30';$('nRocket').textContent=A.rockets;$('nFrag').textContent=A.frags}
  const xh=$('xh');xh.classList.toggle('on',!!A.tgt);xh.classList.toggle('hit',A.hitm>0);
}
function resize(w,h){cam.aspect=w/h;cam.fov=h>w?84:66;cam.updateProjectionMatrix()}
resize(innerWidth,innerHeight);
NR.seize={scene,cam,start,update,pdown,pmove,pup,card,resize,A,PL,enemies,allies,TR,cols,groundAt,los,moveBy,booms};
