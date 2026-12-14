const canvas=document.getElementById('three');
try{
const THREE=await import('three');
const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,100);cam.position.set(0,1.5,9);cam.lookAt(0,0,0);
scene.add(new THREE.HemisphereLight(0xffffff,0x333333,2));
const sun=new THREE.DirectionalLight(0xffffff,2);sun.position.set(3,6,4);sun.castShadow=true;scene.add(sun);
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.4}),Y=mat(0xffd52f),W=mat(0xffffff),G=mat(0x3a3a3a);
const root=new THREE.Group();scene.add(root);
const box=(w,h,d,m,x,y,z,parent=root,rz=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=o.receiveShadow=true;parent.add(o);return o};
const lap=new THREE.Group();root.add(lap);
box(3.2,.15,2,G,0,-1.2,0,lap);box(3.2,2,.1,G,0,-.2,-1,lap);box(2.9,1.7,.02,Y,0,-.2,-.93,lap);
// Monogram AZ
const az=new THREE.Group();az.position.set(0,1.8,0);root.add(az);
box(.18,1.2,.25,Y,-.95,0,0,az,-.35);box(.18,1.2,.25,Y,-.55,0,0,az,.35);box(.45,.15,.25,Y,-.75,-.12,0,az);
box(.9,.18,.25,W,.55,.48,0,az);box(.9,.18,.25,W,.55,-.48,0,az);box(.18,1.25,.25,W,.55,0,0,az,-.72);
const floaters=['</>','{ }','>_','SQL'].map((t,i)=>{
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  g.fillStyle='#ffd52f';g.font='bold 52px monospace';g.textAlign='center';g.fillText(t,64,80);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c)}));
  s.position.set(i%2?3.3:-3.3,i<2?1.4:-.6,0);root.add(s);return s});
[[new THREE.IcosahedronGeometry(.45),Y,-2.5,.4],[new THREE.TorusGeometry(.4,.14,12,32),W,2.5,.4]].forEach(([geo,m,x,y])=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,.5);root.add(o);floaters.push(o)});
const pts=new Float32Array(600).map(()=>(Math.random()-.5)*14);
const dust=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(pts,3)),new THREE.PointsMaterial({color:0xffd52f,size:.04}));scene.add(dust);

// Model GLB pilihan: letak fail, ia ganti laptop secara automatik
let mixer;
try{
  const url='assets/models/azriezal-character.glb';
  if((await fetch(url,{method:'HEAD'})).ok){
    const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
    const gltf=await new GLTFLoader().loadAsync(url),m=gltf.scene;
    const b=new THREE.Box3().setFromObject(m),k=2.8/b.getSize(new THREE.Vector3()).y,c=b.getCenter(new THREE.Vector3());
    m.scale.setScalar(k);m.position.set(-c.x*k,-c.y*k-.2,-c.z*k);
    m.traverse(o=>o.castShadow=true);root.add(m);lap.visible=false;
    if(gltf.animations.length){
      mixer=new THREE.AnimationMixer(m);let i=0;mixer.clipAction(gltf.animations[0]).play();
      canvas.addEventListener('dblclick',()=>{mixer.stopAllAction();mixer.clipAction(gltf.animations[++i%gltf.animations.length]).play()});
    }
  }
}catch(e){console.warn('Model tidak dimuatkan',e)}

let drag=0,last=null,mx=0,seen=true,prev=0;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
canvas.onpointerdown=e=>{last=e.clientX;canvas.setPointerCapture(e.pointerId)};
canvas.onpointerup=canvas.onpointercancel=()=>last=null;
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;if(last!==null){drag+=(e.clientX-last)*.01;last=e.clientX}});
const size=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.position.z=w<600?13:9;cam.updateProjectionMatrix()};
addEventListener('resize',size);size();
new IntersectionObserver(([e])=>seen=e.isIntersecting).observe(canvas);
renderer.setAnimationLoop(ms=>{
  if(!seen)return;
  const t=ms/1000,dt=t-prev;prev=t;
  const r=canvas.getBoundingClientRect();
  root.rotation.y+=(drag+(calm?0:mx*.8)-root.rotation.y)*.08;
  if(!calm){
    root.position.y=(r.top+r.height/2-innerHeight/2)/innerHeight*.6;
    az.rotation.y=Math.sin(t)*.7;dust.rotation.y=t*.03;
    floaters.forEach((f,i)=>{f.position.y+=Math.sin(t*1.5+i)*.003;f.rotation.x+=.008});
    mixer?.update(Math.min(dt,.1));
  }
  renderer.render(scene,cam);
});
}catch(e){console.warn(e);canvas.outerHTML='<p style="font:900 4rem monospace;color:#FFD52F">&lt;AZ/&gt;</p>'}
