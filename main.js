import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root=document.querySelector('#game');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x171b1a); scene.fog=new THREE.FogExp2(0x171b1a,.045);
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,100); camera.position.set(0,1.65,4.8);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'}); renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<800?1.35:1.8)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.05; root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x9aa49a,0x21180f,1.0));
const warm=new THREE.PointLight(0xffbd70,32,10,2); warm.position.set(-1.2,2.35,-1.4); warm.castShadow=true; scene.add(warm);
const fill=new THREE.DirectionalLight(0x8c9b9a,.55); fill.position.set(4,7,3); scene.add(fill);
const mat=(c,r=.85)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const wood=mat(0x493326), darkWood=mat(0x2b2019), floorMat=mat(0x51483b), plaster=mat(0x77705c), paper=mat(0xc8b68e), bronze=mat(0x72532f), black=mat(0x171714);
function box(w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
function cylinder(rt,rb,h,m,x,y,z){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,16),m);o.position.set(x,y,z);o.castShadow=true;scene.add(o);return o}
// room shell
box(12,.25,12,floorMat,0,-.15,0);
box(12,4,.22,plaster,0,2,-6);box(12,4,.22,plaster,0,2,6);box(.22,4,12,plaster,-6,2,0);box(.22,4,12,plaster,6,2,0);
box(12,.22,12,darkWood,0,4.05,0);
// timber beams
for(let x=-5.5;x<=5.5;x+=2.75){box(.18,4.1,.22,darkWood,x,1.95,-5.82);box(.18,4.1,.22,darkWood,x,1.95,5.82)}
for(let z=-5.5;z<=5.5;z+=2.75){box(.22,4.1,.18,darkWood,-5.82,1.95,z);box(.22,4.1,.18,darkWood,5.82,1.95,z)}
// ceiling rafters
for(let z=-5;z<=5;z+=1.5)box(12,.16,.2,wood,0,3.88,z);
// windows
for(const x of [-4.8,4.8]){box(.08,1.25,1.8,darkWood,x,2.2,-5.86);box(.1,.08,1.8,wood,x,2.2,-5.8);box(.1,.08,1.8,wood,x,2.85,-5.8);box(.1,1.25,.08,wood,x,2.5,-5.8)}
// shelves
for(const x of [-4.5,4.5]){box(1.3,2.7,.45,darkWood,x,1.35,-4.8);for(let y=.45;y<2.8;y+=.65)box(1.35,.09,.55,wood,x,y,-4.5);
 for(let i=0;i<9;i++){let h=.3+Math.random()*.42;let b=box(.12,h,.28,mat([0x633d2e,0x81704d,0x39453c,0x7b6042][i%4]),x-.48+(i%5)*.22,.25+h/2+Math.floor(i/5)*.65,-4.45);}}
// central desk and legs
box(2.5,.18,1.25,wood,0,1.05,-1.4);for(const x of [-1,1])for(const z of [-.85,-1.95])box(.14,1,.14,darkWood,x,0.5,z);
box(.72,.08,.5,paper,-.35,1.18,-1.35);box(.65,.06,.42,paper,.48,1.18,-1.25);
cylinder(.12,.15,.18,bronze,.8,1.3,-1.7);cylinder(.08,.08,.35,black,.8,1.55,-1.7);
const flame=new THREE.Mesh(new THREE.SphereGeometry(.07,12,12),new THREE.MeshBasicMaterial({color:0xffc46b}));flame.position.set(.8,1.78,-1.7);scene.add(flame);
const inkstone=box(.28,.09,.2,black,-.8,1.2,-1.7);
// scroll stand
box(1.8,.1,.5,darkWood,0,.35,-3.5);for(let x of [-.7,.7])cylinder(.045,.05,.35,wood,x,.55,-3.5);
const scroll=box(1.3,.035,.38,paper,0,.62,-3.5);scroll.rotation.x=-.08;
// door
box(1.5,2.6,.12,darkWood,0,1.25,5.82);box(1.35,2.45,.05,wood,0,1.25,5.73);
for(let y=.35;y<2.4;y+=.48)box(1.32,.035,.04,bronze,0,y,5.68);
// decorative wall lantern
box(.28,.42,.24,darkWood,2.8,2.6,-5.65);const lamp=new THREE.PointLight(0xffa94e,8,4);lamp.position.set(2.8,2.5,-5.2);scene.add(lamp);
// NPC clerk silhouette, stylized low poly
const npc=new THREE.Group();npc.position.set(1.8,0,-2.65);scene.add(npc);
const body=new THREE.Mesh(new THREE.CylinderGeometry(.28,.36,1.05,8),mat(0x343b35));body.position.y=.85;body.castShadow=true;npc.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),mat(0xb18b69));head.position.y=1.52;head.castShadow=true;npc.add(head);
const hat=new THREE.Mesh(new THREE.CylinderGeometry(.25,.28,.13,8),darkWood);hat.position.y=1.75;npc.add(hat);
const interactionItems=[
 {obj:scroll,name:'Tập giấy ghi chép',desc:'Một tập giấy dó được buộc bằng dây gai. Trên mép giấy có ghi: “Chuyến tuần du miền Đông — năm Nhâm Tuất”. Một trang ở giữa đã bị lấy đi.',id:'doc'},
 {obj:inkstone,name:'Nghiên mực',desc:'Mực đã khô từ lâu. Bên cạnh nghiên có vết hằn của một tờ giấy từng được đặt lên.',id:'ink'},
 {obj:door,name:'Cánh cửa kho',desc:'Cánh cửa gỗ nặng dẫn ra sân. Hiện tại, người quản kho muốn nói chuyện với ngươi trước.',id:'door'}
];
const ray=new THREE.Raycaster();const center=new THREE.Vector2(0,0);let nearest=null;
const keys={};let started=false,locked=false,dialogueIndex=0,dialogueLines=[],evidence=[];
const objective=document.querySelector('#objective'),prompt=document.querySelector('#prompt');
function showNotice(t){const el=document.querySelector('#centerNotice');el.textContent=t;el.classList.remove('hidden');setTimeout(()=>el.classList.add('hidden'),2400)}
const dialogues=[
 ['Người quản kho','Ngươi là Lâm? Từ hôm nay, ngươi phụ trách sắp xếp lại số văn thư cũ ở gian phía đông.'],
 ['Người quản kho','Có một tập hồ sơ liên quan đến chuyến tuần du năm Nhâm Tuất. Ta tìm mãi vẫn thiếu mất một trang.'],
 ['Người quản kho','Đừng tự ý kết luận điều gì chỉ từ một dòng chữ. Hãy đọc kỹ, đối chiếu và ghi lại điều chắc chắn.'],
 ['Lâm','Ta hiểu. Trước hết, ta sẽ kiểm tra tập giấy trên bàn.']
];
function startDialogue(lines){dialogueLines=lines;dialogueIndex=0;document.querySelector('#dialogue').classList.remove('hidden');renderLine();document.exitPointerLock?.()}
function renderLine(){document.querySelector('#speaker').textContent=dialogueLines[dialogueIndex][0];document.querySelector('#line').textContent=dialogueLines[dialogueIndex][1]}
document.querySelector('#nextLine').onclick=()=>{dialogueIndex++;if(dialogueIndex>=dialogueLines.length){document.querySelector('#dialogue').classList.add('hidden');if(!evidence.some(e=>e.id==='intro')){evidence.push({id:'intro',name:'Lời dặn của người quản kho',desc:'Không kết luận chỉ từ một dòng chữ; cần đối chiếu nhiều tư liệu.'});objective.textContent='Nhiệm vụ: Kiểm tra tập giấy ghi chép trên bàn';showNotice('Đã cập nhật nhiệm vụ');}}else renderLine()};
function interact(){if(document.querySelector('#dialogue').classList.contains('hidden')===false)return;
 if(nearest?.kind==='npc'){startDialogue(dialogues);return}
 if(nearest?.kind==='item'){let it=nearest.item;if(!evidence.some(e=>e.id===it.id)){evidence.push(it);showNotice('Đã ghi vào sổ điều tra: '+it.name)}else showNotice(it.desc);if(it.id==='doc'){objective.textContent='Nhiệm vụ: Ghi nhận tư liệu và kiểm tra nghiên mực';}updateNotebook();return}
 if(nearest?.kind==='door')showNotice('Cánh cửa vẫn đóng. Hãy hoàn thành việc kiểm tra hồ sơ trước.')}
function updateNotebook(){const el=document.querySelector('#evidenceList');el.innerHTML=evidence.length?evidence.map(e=>`<div class="evidence"><b>${e.name}</b>${e.desc}</div>`).join(''):'Chưa có tư liệu nào được ghi nhận.'}
document.querySelector('#closeNotebook').onclick=()=>document.querySelector('#notebook').classList.add('hidden');
function toggleBook(){if(!document.querySelector('#dialogue').classList.contains('hidden'))return;updateNotebook();document.querySelector('#notebook').classList.toggle('hidden');document.exitPointerLock?.()}
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE')interact();if(e.code==='KeyJ')toggleBook();if(e.code==='Escape'){document.querySelector('#notebook').classList.add('hidden')}});document.addEventListener('keyup',e=>keys[e.code]=false);
document.querySelector('#startButton').onclick=()=>{started=true;document.querySelector('#startScreen').classList.add('hidden');startDialogue([['Lâm','Năm nay là năm 1442. Ta được giao việc kiểm kê văn thư cũ trong kho. Chỉ là một ngày làm việc bình thường… ít nhất ta đã nghĩ vậy.']]);};
document.querySelector('#mobileUse').onclick=interact;document.querySelector('#mobileBook').onclick=toggleBook;
let yaw=0,pitch=0,moveX=0,moveY=0,runTouch=false;
renderer.domElement.addEventListener('click',()=>{if(started&&matchMedia('(pointer:fine)').matches&&document.querySelector('#dialogue').classList.contains('hidden')&&document.querySelector('#notebook').classList.contains('hidden'))renderer.domElement.requestPointerLock?.()});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0022;pitch-=e.movementY*.0018;pitch=Math.max(-.65,Math.min(.65,pitch))}});
const stick=document.querySelector('#stick'),knob=document.querySelector('#stickKnob');let stickId=null;
stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);moveStick(e)});stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e)});stick.addEventListener('pointerup',()=>{stickId=null;moveX=moveY=0;knob.style.transform='translate(0,0)'});
function moveStick(e){const r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.min(34,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);moveX=Math.cos(a)*len/34;moveY=Math.sin(a)*len/34;knob.style.transform=`translate(${moveX*34}px,${moveY*34}px)`}
document.querySelector('#mobileRun').onpointerdown=()=>runTouch=true;document.querySelector('#mobileRun').onpointerup=()=>runTouch=false;
function update(dt){if(!started||!document.querySelector('#dialogue').classList.contains('hidden')||!document.querySelector('#notebook').classList.contains('hidden'))return;
 const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));let x=(keys.KeyD?1:0)-(keys.KeyA?1:0)+moveX,z=(keys.KeyS?1:0)-(keys.KeyW?1:0)+moveY;let dir=right.multiplyScalar(x).add(forward.multiplyScalar(-z));if(dir.length()>1)dir.normalize();const speed=(keys.ShiftLeft||runTouch)?3.4:2.1;camera.position.addScaledVector(dir,speed*dt);camera.position.x=THREE.MathUtils.clamp(camera.position.x,-5.3,5.3);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-5.3,5.3);camera.position.y=1.65;camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);
 ray.setFromCamera(center,camera);const targets=[npc,...interactionItems.map(i=>i.obj)];const hits=ray.intersectObjects(targets,true);nearest=null;if(hits.length&&hits[0].distance<2.8){let obj=hits[0].object;let isNpc=npc===obj||npc.children.includes(obj);if(isNpc)nearest={kind:'npc'};else{let item=interactionItems.find(i=>i.obj===obj);if(item)nearest={kind:'item',item}}}
 // allow door interaction when directly facing it
 if(!nearest&&camera.position.z>4.2&&Math.abs(camera.position.x)<1.2)nearest={kind:'door'};
 prompt.classList.toggle('hidden',!nearest);if(nearest)prompt.textContent='[E] '+(nearest.kind==='npc'?'Nói chuyện':nearest.kind==='door'?'Kiểm tra cửa':nearest.item.name);
}
let last=performance.now();function animate(now){requestAnimationFrame(animate);let dt=Math.min(.05,(now-last)/1000);last=now;update(dt);warm.intensity=30+Math.sin(now*.002)*2;flame.scale.y=.9+Math.sin(now*.009)*.12;renderer.render(scene,camera)}requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<800?1.25:1.8))});
