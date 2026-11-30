import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const host=document.getElementById("scene"), treeBtn=document.getElementById("treeBtn"), magicBtn=document.getElementById("magicBtn"), photoBtn=document.getElementById("photoBtn"), musicBtn=document.getElementById("musicBtn"), music=document.getElementById("music"), overlay=document.getElementById("photoOverlay"), closePhotoBtn=document.getElementById("closePhoto"), largePhoto=document.getElementById("largePhoto");
const PHOTO="./assets/photo.jpg", FALLBACK="./assets/replace-me.svg";

const scene=new THREE.Scene(); scene.fog=new THREE.FogExp2(0x020611,.027);
const camera=new THREE.PerspectiveCamera(52,innerWidth/innerHeight,.1,100); camera.position.set(0,.15,11.8);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2)); renderer.setSize(innerWidth,innerHeight); renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.domElement.style.touchAction="none"; host.appendChild(renderer.domElement);

const world=new THREE.Group(), treeGroup=new THREE.Group(), deco=new THREE.Group(); world.add(treeGroup,deco); scene.add(world); world.position.y=-.15;

const STAR_COUNT=innerWidth<520?700:1000, sg=new THREE.BufferGeometry(), sp=new Float32Array(STAR_COUNT*3);
for(let i=0;i<STAR_COUNT;i++){let j=i*3,r=THREE.MathUtils.randFloat(12,26),th=Math.random()*Math.PI*2,ph=Math.acos(THREE.MathUtils.randFloatSpread(2));sp[j]=r*Math.sin(ph)*Math.cos(th);sp[j+1]=r*Math.cos(ph);sp[j+2]=r*Math.sin(ph)*Math.sin(th)}
sg.setAttribute("position",new THREE.BufferAttribute(sp,3)); const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xdde8ff,size:.035,transparent:true,opacity:.72,depthWrite:false})); scene.add(stars);

const small=Math.min(innerWidth,innerHeight)<430, N=small?3200:4300, geo=new THREE.BufferGeometry(), pos=new Float32Array(N*3), treePos=new Float32Array(N*3), expPos=new Float32Array(N*3), cols=new Float32Array(N*3);
const ga=new THREE.Color(0xffe29a),gb=new THREE.Color(0xffbd45),gt=new THREE.Color(0xc7f3c3);
for(let i=0;i<N;i++){let j=i*3,y=THREE.MathUtils.randFloat(-3.55,3.3),t=(y+3.55)/6.85,max=Math.max(.12,(1-t)*3.05),wave=.78+.22*Math.sin((y+3.55)*7.4),r=Math.sqrt(Math.random())*max*wave,a=Math.random()*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r*.72;treePos[j]=pos[j]=x;treePos[j+1]=pos[j+1]=y;treePos[j+2]=pos[j+2]=z;let er=THREE.MathUtils.randFloat(4.2,11.5),ea=Math.random()*Math.PI*2;expPos[j]=Math.cos(ea)*er;expPos[j+1]=THREE.MathUtils.randFloat(-6.5,7.2);expPos[j+2]=Math.sin(ea)*er*.75;let c=ga.clone().lerp(gb,Math.random());if(Math.random()<.08)c.lerp(gt,.25);cols[j]=c.r;cols[j+1]=c.g;cols[j+2]=c.b}
geo.setAttribute("position",new THREE.BufferAttribute(pos,3)); geo.setAttribute("color",new THREE.BufferAttribute(cols,3));
const tree=new THREE.Points(geo,new THREE.PointsMaterial({size:small?.065:.058,vertexColors:true,transparent:true,opacity:.96,depthWrite:false,blending:THREE.AdditiveBlending})); treeGroup.add(tree);

function starMesh(outer=.42,inner=.19){const sh=new THREE.Shape();for(let i=0;i<10;i++){let r=i%2===0?outer:inner,a=i*Math.PI/5-Math.PI/2,x=Math.cos(a)*r,y=Math.sin(a)*r;i?sh.lineTo(x,y):sh.moveTo(x,y)}sh.closePath();return new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:0xfff1a6,transparent:true,opacity:.96,side:THREE.DoubleSide}))}
const topper=starMesh(); topper.position.set(0,3.75,0); deco.add(topper);

[0xff4f5f,0x86d8ff,0xffd76a,0xe7a6ff,0x9df0ba].forEach(()=>{});
const oc=[0xff4f5f,0x86d8ff,0xffd76a,0xe7a6ff,0x9df0ba];
for(let i=0;i<38;i++){let y=THREE.MathUtils.randFloat(-3.05,2.7),t=(y+3.05)/5.75,r=Math.max(.28,(1-t)*2.75),a=Math.random()*Math.PI*2,b=new THREE.Mesh(new THREE.SphereGeometry(THREE.MathUtils.randFloat(.045,.095),10,10),new THREE.MeshBasicMaterial({color:oc[Math.floor(Math.random()*oc.length)]}));b.position.set(Math.cos(a)*r,y,Math.sin(a)*r*.72);deco.add(b)}

const loader=new THREE.TextureLoader(); let photoSprite=null;
function makePhoto(tex){tex.colorSpace=THREE.SRGBColorSpace;let mat=new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}),s=new THREE.Sprite(mat),aspect=tex.image?.width&&tex.image?.height?tex.image.width/tex.image.height:.78,h=1.55;s.scale.set(h*aspect,h,1);s.position.set(2.15,.25,.45);s.name="photoSprite";deco.add(s);photoSprite=s}
loader.load(PHOTO,makePhoto,undefined,()=>loader.load(FALLBACK,makePhoto));

let exploded=false,drag=false,pinch=false,dx0=0,dy0=0,lx=0,ly=0,prevDist=null,musicOn=false,idle=true;
const ray=new THREE.Raycaster(), pointer=new THREE.Vector2();
function openPhoto(){largePhoto.onerror=()=>{largePhoto.onerror=null;largePhoto.src=FALLBACK};largePhoto.src=PHOTO;overlay.classList.add("open")}
function closePhoto(){overlay.classList.remove("open")}
function tap(x,y){let r=renderer.domElement.getBoundingClientRect();pointer.x=((x-r.left)/r.width)*2-1;pointer.y=-((y-r.top)/r.height)*2+1;ray.setFromCamera(pointer,camera);if(photoSprite&&ray.intersectObject(photoSprite,false).length){openPhoto();return}exploded=!exploded}

renderer.domElement.addEventListener("pointerdown",e=>{if(e.pointerType==="touch"&&!e.isPrimary)return;drag=true;idle=false;dx0=lx=e.clientX;dy0=ly=e.clientY});
renderer.domElement.addEventListener("pointermove",e=>{if(!drag||pinch)return;let dx=e.clientX-lx,dy=e.clientY-ly;world.rotation.y+=dx*.006;world.rotation.x=THREE.MathUtils.clamp(world.rotation.x+dy*.0022,-.35,.35);lx=e.clientX;ly=e.clientY});
renderer.domElement.addEventListener("pointerup",e=>{if(!pinch&&Math.hypot(e.clientX-dx0,e.clientY-dy0)<10)tap(e.clientX,e.clientY);drag=false;setTimeout(()=>idle=true,1400)});
renderer.domElement.addEventListener("pointercancel",()=>drag=false);

function dist(t){return Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY)}
renderer.domElement.addEventListener("touchstart",e=>{if(e.touches.length===2){e.preventDefault();pinch=true;drag=false;prevDist=dist(e.touches)}},{passive:false});
renderer.domElement.addEventListener("touchmove",e=>{if(e.touches.length!==2)return;e.preventDefault();let d=dist(e.touches);if(prevDist!==null){camera.position.z-= (d-prevDist)*.014;camera.position.z=THREE.MathUtils.clamp(camera.position.z,6.8,18)}prevDist=d},{passive:false});
renderer.domElement.addEventListener("touchend",e=>{if(e.touches.length<2){prevDist=null;setTimeout(()=>pinch=false,80)}},{passive:false});

treeBtn.onclick=e=>{e.stopPropagation();exploded=false}; magicBtn.onclick=e=>{e.stopPropagation();exploded=true}; photoBtn.onclick=e=>{e.stopPropagation();openPhoto()};
musicBtn.onclick=async e=>{e.stopPropagation();try{if(!musicOn){await music.play();musicOn=true;musicBtn.textContent="🔊 Music"}else{music.pause();musicOn=false;musicBtn.textContent="🎵 Music"}}catch(err){musicBtn.textContent="🎵 Add MP3";console.warn(err)}};
closePhotoBtn.onclick=closePhoto; overlay.addEventListener("click",e=>{if(e.target===overlay)closePhoto()});

addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(innerWidth,innerHeight)});
const attr=geo.getAttribute("position"), arr=attr.array, clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);let target=exploded?expPos:treePos,ease=exploded?.035:.055;for(let i=0;i<arr.length;i++)arr[i]+=(target[i]-arr[i])*ease;attr.needsUpdate=true;let t=clock.getElapsedTime();stars.rotation.y=t*.006;topper.rotation.z=Math.sin(t*1.1)*.035;if(idle&&!drag&&!pinch)world.rotation.y+=.00115;if(photoSprite)photoSprite.position.y=.25+Math.sin(t*1.05)*.10;renderer.render(scene,camera)} animate();
