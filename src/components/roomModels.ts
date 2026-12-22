export type Vertex = [x: number, y: number, z: number];
export type Face = { vertices: Vertex[]; color: string };
const wood='#b98759', dark='#343e50', cream='#f6e7d0', mint='#7ea99c', brass='#d9a358', glass='#85b5cd';
const steel='#a4b6c0', ink='#242e3d';
const models=new Map<string,Face[]>();

export function roomModel(id:string,shape:'floor'|'corner'|'wall'='floor'):Face[]{
 const key=id+':'+shape;
 const cached=models.get(key);
 if(cached)return cached;
 const faces:Face[]=[];
 const box=(x:number,y:number,z:number,w:number,h:number,d:number,color:string)=>{
  const a:Vertex=[x-w/2,y,z-d/2],b:Vertex=[x+w/2,y,z-d/2],c:Vertex=[x+w/2,y,z+d/2],e:Vertex=[x-w/2,y,z+d/2];
  const top=([u,v,t]:Vertex):Vertex=>[u,v+h,t];
  const A=top(a),B=top(b),C=top(c),E=top(e);
  for(const vertices of [[a,b,B,A],[b,c,C,B],[c,e,E,C],[e,a,A,E],[A,B,C,E]])faces.push({vertices,color});
 };
 const tube=(x:number,y:number,z:number,rx:number,h:number,rz:number,color:string,upper=1)=>{
  const ring=(height:number,scale:number)=>Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return [x+Math.cos(a)*rx*scale,height,z+Math.sin(a)*rz*scale] as Vertex;});
  const base=ring(y,1),top=ring(y+h,upper);
  faces.push({vertices:top,color});
  for(let i=0;i<12;i++){const next=(i+1)%12;faces.push({vertices:[base[i],base[next],top[next],top[i]],color});}
 };
 const disc=(x:number,y:number,z:number,r:number,depth:number,color:string)=>{
  const first=faces.length;
  tube(0,0,0,r,depth,r,color);
  for(let i=first;i<faces.length;i++)faces[i].vertices=faces[i].vertices.map(([a,b,c])=>[x+a,y-c,z+b]);
 };
 const grain=(x:number,y:number,z:number,width:number,depth:number)=>{
  for(let i=0;i<4;i++){
   box(x+(i%2)*width*.08,y,z+(i-1.5)*depth*.22,width*(.85-(i%3)*.13),.035,.1,i%2?'#ce9d71':'#a9764d');
  }
 };
 const buttons=(x:number,y:number,z:number,count:number,spacing:number,color:string)=>{
  for(let i=0;i<count;i++)box(x+i*spacing,y,z,.42,.38,.15,color);
 };
 const legs=(w:number,d:number,h:number,color=wood)=>{
  for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])box(x,0,z,1.15,h,1.15,color);
 };
 const cabinet=(w:number,h:number,d:number,color=wood)=>{
  box(0,0,0,w,h,d,color);
  box(0,h,0,w+.15,.33,d+.13,color);
  for(const x of [-w/4,w/4]){
   box(x,1.7,d/2+.09,w/2-.18,h-2.7,.19,'#775a4c');
   box(x,2,d/2+.22,w/2-.55,h-3.35,.26,color);
   box(x+(x<0?1:-1),h*.55,d/2+.5,.5,2,.35,brass);
  }
 };
 const seat=(w:number,d:number)=>{
  legs(w-2,d-2,3,dark);box(0,3,0,w,3.8,d,mint);box(0,5,-d/2+1,w,7.5,2.5,mint);
  for(const x of [-w/2+1,w/2-1])box(x,6,0,2,3,d-1,'#69998f');
  const cushions=w>15?3:1;
  for(let i=0;i<cushions;i++){
   const width=(w-4)/cushions,x=-w/2+2+width*(i+.5);
   box(x,6.6,.9,width-.25,.62,d-4,'#aac5b9');
   box(x,7.1,-d/2+2.5,width-.35,4.8,.85,'#99b7aa');
  }
 };
 const screen=(x:number,y:number,z:number,w:number,h:number)=>{
  box(x,y,z,w,h,.9,dark);box(x,y+.75,z+.5,w-1.3,h-1.5,.12,'#69a5c6');
  box(x,y+.76,z+.59,w-1.4,.52,.06,'#42768e');
  box(x+w*.36,y+.22,z+.49,.32,.22,.12,'#95e4bd');
 };
 const plant=(tall:boolean)=>{
  tube(0,0,0,2.7,4,2.7,wood,1.22);
  const count=tall?6:4;
  for(let i=0;i<count;i++){
   const a=i*2.4;
   const x=Math.cos(a)*2.2,z=Math.sin(a)*2.2;
   tube(x,4+i*.65,z,1.9,tall?5.2:3,1.6,i%2?'#527f58':'#779b58',.3);
   if(tall)tube(x*.7,4,z*.7,.13,4+i*.61,.13,'#46664a');
  }
  tube(0,3.85,0,3.3,.35,3.3,'#d4a780');
  tube(0,4.2,0,2.75,.1,2.75,'#704f37');
 };
 if(shape==='corner'){
  switch(id){
   case 'desk_monitor':
    box(0,9,-6.5,21,1.3,8,wood);box(-6.5,9,4,8,1.3,13,wood);
    for(const [x,z] of [[-9,-9],[9,-9],[9,-3],[-9,9],[-4,9]])box(x,0,z,1.2,9,1.2,dark);
    for(const x of [-4,4]){box(x,10.3,-6,1,2,1,dark);screen(x,12,-6,7,5);}
   box(-1,10.3,-3,5,.35,2,cream);grain(0,10.31,-6,19,7);grain(-6.5,10.31,4,7,12);
   box(3,10.32,-3,1.15,.28,1.6,dark);break;
   case 'sofa':
    box(0,0,-7,24,6.5,10,mint);box(-7,0,5,10,6.5,14,mint);
    box(0,5,-11,24,8,2,'#69998f');box(-11,5,0,2,8,22,'#69998f');
    for(const x of [-7,0,7])box(x,6.5,-6.5,6.3,.7,8,'#a3c4b6');
    box(-7,6.5,5,8,.7,11,'#a3c4b6');box(-8,7,-8,4,3,2,cream);box(7,7,-8,4,3,2,'#dc9988');
    break;
   case 'bookshelf':
    box(0,0,-9.7,21,19,1,wood);box(-9.7,0,0,1,19,21,wood);
    for(const y of [0,6,12,18]){
     box(0,y,-7.5,21,.8,6,wood);box(-7.5,y,3,6,.8,15,wood);
    }
    for(const y of [.8,6.8,12.8]){
     for(let i=0;i<8;i++)box(-7+2*i,y,-8,1.2,3+i%3,3,[cream,mint,brass][i%3]);
     for(let i=0;i<5;i++)box(-8,y,-1+2*i,3,3+(i+1)%3,1.2,[mint,brass,cream][i%3]);
    }
    box(10,0,-7.5,1,19,6,wood);box(-7.5,0,10,6,19,1,wood);break;
   case 'room_divider':
    for(let i=-10;i<=10;i+=2){box(i,0,-10,.8,22,1.2,wood);if(i>-10)box(-10,0,i,1.2,22,.8,wood);}
    for(const y of [0,10,21]){box(0,y,-10,21,1.2,1.7,wood);box(-10,y,0,1.7,1.2,21,wood);}break;
  }
 }else if(shape==='wall'){
  if(id==='tv'){
   box(0,13,-1.1,6,5,.9,'#83818a');screen(0,11,0,16,9);
  }else if(id==='screen_projector'){
   box(0,25,-.9,25,1.4,1.1,dark);box(0,10,0,24,15,.7,'#e8e6dc');
   box(0,9.5,.2,24,.65,.8,dark);
  }
 }else {
 switch(id){
  case 'desk_monitor':
   legs(17,8,9);box(0,9,0,19,1.3,10,wood);
   for(const x of [-4.4,4.4]){box(x,10.3,-2,1,2,1,dark);screen(x,12,-2,8,5);}
   box(0,10.3,2,6,.35,2,cream);grain(0,10.31,0,18,9);
   for(let x=-2.5;x<=2.5;x+=.5)box(x,10.66,2,.32,.05,1.3,'#b7b5ae');
   box(4.7,10.32,2,1.2,.32,1.7,dark);break;
  case 'sofa':seat(22,11);box(-5,7,-2,4,3,2,cream);box(5,7,-2,4,3,2,'#dc9988');break;
  case 'chair':seat(11,10);break;
  case 'espresso':
   cabinet(10,8,8);box(0,8,0,8,7,6,dark);box(0,12,3.13,6,1.8,.4,steel);
   buttons(-1.65,12.6,3.42,4,1.1,ink);disc(2.2,12.8,3.45,.56,.25,brass);
   box(0,8,3.7,6,.28,2.2,steel);box(0,10.6,3.5,2.3,.42,1.2,steel);tube(0,8.3,4,1.1,1.35,1.1,cream);break;
  case 'moodlight':
   tube(-2,0,0,2,.5,2,dark);tube(-2,.5,0,.35,15,.35,dark);tube(-2,15,0,3.8,4,3.8,cream,.68);box(3,0,1,7,2,2,dark);
   tube(-2,14.84,0,3.82,.18,3.82,brass);buttons(.2,.7,2.04,6,1.08,'#8196ab');break;
  case 'homebar':cabinet(16,10,8);for(const x of [-3,0,3])tube(x,10,0,1,3,1,'#a97d45',.7);break;
  case 'plant':plant(true);break;
  case 'cactus':plant(false);break;
  case 'bookshelf':
   for(const x of [-6,6])box(x,0,0,1,19,6,wood);
   for(const y of [0,6,12,18])box(0,y,0,13,.8,6,wood);
   for(const y of [.8,6.8,12.8])for(let i=0;i<6;i++)box(-4+i*1.55,y,0,1,3+(i%3)*.55,3,[cream,mint,brass,'#bb795e'][i%4]);break;
  case 'bed':
   legs(15,21,2);box(0,2,0,17,3,23,wood);box(0,5,0,16,3,22,cream);box(0,0,-11,18,13,1.5,wood);
   box(0,8,3,16,1,15,mint);for(const x of [-4,4])box(x,8,-7,6,1.5,4,'#fff7e9');
   for(const z of [-2,3,8])box(0,9.02,z,15.8,.035,.22,'#a5c5b5');
   box(0,6.5,10.45,15.9,2,.2,mint);box(0,12.6,-11,18.1,.38,1.65,'#d6a579');break;
  case 'tv':cabinet(18,6,8);box(0,6,0,6,.5,3,dark);screen(0,7,0,16,9);break;
  case 'aquarium':
   cabinet(13,7,8);box(0,7,0,13,8,8,glass);box(0,15,0,13,.7,8,dark);
   for(const [x,y] of [[-3,10],[1,12],[4,9]])box(x,y,4.05,1.65,.7,.13,brass);
   break;
  case 'clock':
   cabinet(6,16,5);box(0,14,2.65,5,5,.5,cream);box(0,16,3,1.5,.35,.3,dark);box(0,16,3,.35,1.8,.3,dark);break;
  case 'easel':
   legs(6,4,12);box(0,7,0,9,9,1.2,wood);box(0,7.5,.65,8,8,.2,cream);box(-1,9,.8,4,3,.15,mint);break;
  case 'side_table':
   legs(6,6,6);box(0,6,0,8,1,8,wood);break;
  case 'petbed':tube(0,0,0,6,2,4,'#bd8a70');tube(0,2,0,5,1,3,cream);break;
  case 'rug':tube(0,0,0,9,.22,8,'#ad746a');tube(0,.22,0,8,.14,7,'#dfad96');break;
  case 'wardrobe':cabinet(19,25,10,'#a98870');break;
  case 'shoe_rack':
   for(const x of [-7,7])box(x,0,0,1,12,8,wood);
   for(const y of [0,5,10])box(0,y,0,16,.8,8,wood);
   for(const x of [-4,-1,3,6])box(x,1,1,2,2,4,dark);break;
  case 'vanity':
   legs(14,7,8);box(0,8,0,17,3,9,'#dcaeb3');box(0,11,-2,11,10,1.2,wood);box(0,12,-1.3,9,8,.15,'#c4dce3');
   for(const x of [-5,5])tube(x,11,1,.65,2,.65,brass);break;
  case 'dining_table':tube(0,0,0,3.5,1,3.5,dark);tube(0,1,0,1.2,10,1.2,dark);tube(0,11,0,9.5,1,9.5,wood);break;
  case 'room_divider':
   for(const x of [-9,9])box(x,0,0,1.4,23,3,wood);
   for(let x=-7;x<=7;x+=2)box(x,2,0,.75,20,1.5,wood);
   for(const y of [1,22])box(0,y,0,21,1,2.5,wood);break;
  case 'refrigerator':
   box(0,0,0,12,25,11,mint);for(const [y,h] of [[1,15],[16.6,7.7]]){box(0,y,5.7,11,h,.6,'#9ec6b5');box(3,y+1,6.15,.65,3,.5,cream);}break;
  case 'washing_machine':
   box(0,0,0,12,13,11,'#d9e1e4');box(0,10,5.55,10,2,.3,dark);
   disc(0,5.7,5.55,3.7,.42,steel);disc(0,5.7,6,2.85,.2,ink);disc(0,5.7,6.23,2.48,.07,'#73a2b9');
   disc(-2.9,11,5.76,.7,.3,cream);box(1.4,10.7,5.76,3.1,.72,.16,'#8dd1d3');break;
  case 'air_purifier':
   tube(0,0,0,4,15,4,'#e2e9e9',.88);tube(0,15,0,3.4,.8,3.4,dark);
   for(let x=-2;x<=2;x++)box(x,3,3.55,.2,6,.2,'#a0afb6');break;
  case 'robot_vacuum':tube(0,0,0,5,2,5,dark);tube(0,2,0,4.5,.45,4.5,'#8e9ca5');tube(1,2.45,-1,1,.6,1,brass);break;
  case 'water_dispenser':
   box(0,0,0,8,13,7,'#d5e4e3');box(0,6,3.7,5,4,.3,dark);tube(0,13,0,3.4,6,3.4,glass,.82);tube(0,19,0,2,.7,2,cream);break;
  case 'piano':
   legs(20,7,8,dark);box(0,8,0,23,3,9,dark);box(0,11,2,21,.4,3,cream);for(let i=-9;i<=9;i++)box(i,11.45,1.9,.35,.3,1.5,dark);
   box(0,11,-3,12,4,.6,dark);break;
  case 'guitar_stand':
   legs(4,4,1,dark);tube(0,2,0,3.6,4,1.5,wood,.8);tube(0,6,0,2.8,4,1.3,wood,.8);box(0,9,0,1.5,12,.8,brass);box(0,12,.55,.8,6,.16,dark);break;
  case 'drum_kit':
   for(const [x,z,r,h] of [[0,2,5,7],[-6,-2,3,11],[6,-2,3.5,10]]){tube(x,0,z,r,h,r,'#a44d52');tube(x,h,z,r,.5,r,cream);}
   for(const x of [-8,8]){tube(x,0,-5,.3,14,.3,dark);tube(x,14,-5,3,.3,3,brass);}break;
  case 'treadmill':
   box(0,0,0,13,1.3,24,dark);box(0,1.3,0,9,.4,21,'#555b66');for(const x of [-5,5])box(x,1.7,-8,1,13,1,dark);
   box(0,14,-8,12,1.3,3,dark);box(0,15,-8,4,.3,1.5,glass);break;
  case 'punching_bag':
   tube(0,0,0,5,2,5,dark);tube(0,2,0,1,8,1,dark);tube(0,8,0,3.5,14,3.5,'#a84d52',.94);break;
  case 'fireplace':
   box(0,0,0,20,14,10,'#cfc0ac');box(0,14,0,20,2,11,wood);box(0,1,5.1,13,10,.3,dark);
   for(const x of [-3,0,3])tube(x,1,5.4,1.7,4+(x===0?2:0),.65,'#e78b50',.15);break;
  case 'fountain':
   tube(0,0,0,6.5,2,6.5,'#9aafb2',.85);tube(0,2,0,4.8,.5,4.8,glass);tube(0,2,0,1.1,8,1.1,'#a9b7ad');tube(0,9,0,3,1,3,'#a9b7ad');tube(0,10,0,2.6,.32,2.6,glass);break;
  case 'sculpture':
   box(0,0,0,9,3,9,'#c5bdb4');tube(0,3,0,3.4,7,2.5,brass,.5);tube(0,10,0,1.8,7,2.2,'#ab8363',1.6);break;
  case 'screen_projector':
   for(const x of [-11,11]){box(x,0,0,2,1,7,dark);box(x,1,0,.7,21,.7,dark);}
   box(0,7,0,25,16,1.1,dark);box(0,8,.6,23,14,.1,'#e8e6dc');break;
  case 'safe':
   legs(9,7,1.2,ink);
   box(0,1.2,0,12,10.3,10,'#4f5d6b');box(0,11.5,0,11.8,.45,9.85,'#71808c');
   box(0,2,5.05,10.5,8.9,.4,ink);box(0,2.37,5.34,9.7,8.12,.52,'#596d7f');
   for(const y of [3.1,8.6])box(-4.85,y,5.72,1.05,1.45,.8,steel);
   disc(-.9,6.45,5.68,2.05,.4,ink);disc(-.9,6.45,6.11,1.57,.54,steel);disc(-.9,6.45,6.69,.87,.14,'#4d5a66');
   for(let i=0;i<8;i++){const angle=i*Math.PI/4;box(-.9+Math.cos(angle)*1.28,6.36+Math.sin(angle)*1.28,6.69,.16,.16,.14,ink);}
   box(2.75,5.2,5.84,.68,2.55,.58,steel);box(2.7,8.45,5.81,1.42,.58,.14,ink);
   box(2.45,8.62,5.93,.2,.2,.1,'#8fe0a4');break;
  case 'climbing_frame':
   box(0,0,0,23,1,10,dark);box(0,1,-1,21,23,2.5,'#929caa');
   for(let i=0;i<13;i++)box(-8+(i*7)%17,3+(i*5)%19,.55,1.5,.7,1.3,[brass,mint,'#c47371'][i%3]);break;
 }
 // Model smaller fittings as geometry so they stay attached while the camera or item rotates.
 switch(id){
  case 'homebar':
   grain(0,10.34,0,15,7);for(const x of [-3,0,3])tube(x,13,0,.68,.45,.68,brass);break;
  case 'bookshelf':
   for(const y of [6.85,12.85])box(0,y,3.05,12.8,.23,.26,'#d3a681');break;
  case 'tv':
   box(0,6.34,2.8,10,.38,1.4,'#4e5663');buttons(-3.5,6.48,3.58,6,1.4,'#899aa9');break;
  case 'aquarium':
   for(const x of [-6.3,6.3])box(x,7,4.04,.22,8,.25,'#e1f2e9');
   box(0,7.2,4.08,12.6,1.05,.12,'#d3bc92');
   for(const x of [-4.4,3.1])box(x,8.1,4.14,.52,2.1,.16,'#4f8c6d');
   for(const [x,y] of [[-3,10],[1,12],[4,9]]){box(x-.61,y+.35,4.17,.18,.18,.08,ink);box(x+1.1,y-.12,4.08,.57,.95,.18,'#db8d5f');}
   break;
  case 'clock':
   for(const [x,y] of [[0,18.1],[0,14.5],[-1.8,16.3],[1.8,16.3]])box(x,y,3.02,.23,.28,.1,brass);
   box(0,4,2.8,2.6,7,.18,'#433a38');box(0,5,3,.17,5,.15,brass);disc(0,5,3,.68,.19,brass);break;
  case 'easel':
   box(0,7,.79,9,.45,.9,wood);box(2.1,10,.88,2.5,2.7,.08,'#abbd8c');box(-1.5,13.2,.88,1.3,1.3,.08,brass);break;
  case 'side_table':
   grain(0,7.02,0,7,7);box(0,3,0,6.8,.38,6.8,wood);break;
  case 'petbed':
   for(const x of [-2.5,0,2.5])box(x,2.98,-.1,.13,.09,4.3,'#d9c1a5');break;
  case 'rug':
   tube(0,.361,0,6.1,.035,5.05,'#bf8274');tube(0,.4,0,4.7,.035,3.75,'#ead0b7');
   for(const x of [-7.7,7.7])for(const z of [-2.5,0,2.5])box(x,.05,z,1.55,.13,.17,'#ecd4c1');break;
  case 'wardrobe':
   for(const x of [-8.8,8.8])box(x,2,5.5,.25,22,.15,'#c7a78b');
   box(0,.28,5.6,18,.55,.15,'#7b6154');break;
  case 'shoe_rack':
   for(const x of [-4,-1,3,6]){box(x,.83,2,2.07,.32,3.4,'#a9ada9');box(x,2.7,1.2,1.42,.23,1,cream);}
   for(const y of [5.85,10.85])grain(0,y,0,14,7);break;
  case 'vanity':
   box(0,8.9,4.62,11.7,1.25,.25,'#c6959e');box(0,9.5,4.84,2,.2,.3,brass);
   for(const x of [-4,4])box(x,13,-1.19,.24,5,.1,'#e4f0ef');break;
  case 'dining_table':
   tube(0,11.75,0,9.55,.16,9.55,'#c39468');grain(0,12.02,0,15,13);break;
  case 'room_divider':
   box(0,9.7,0,20,.42,2,'#b28059');for(const x of [-9,9])box(x,0,0,2.75,.55,4,dark);break;
  case 'refrigerator':
   box(0,15.94,5.68,11.1,.38,.25,'#526f68');box(-2.9,21,6.05,2.3,.64,.2,steel);
   box(0,.36,5.58,10.3,.52,.31,'#536c65');break;
  case 'air_purifier':
   tube(0,15.82,0,2.6,.12,2.6,steel);for(let x=-1.5;x<=1.5;x+=.5)box(x,15.95,0,.16,.05,3.2,ink);break;
  case 'robot_vacuum':
   tube(0,.79,0,5.03,.3,5.03,'#5b6977');box(-1.5,2.47,1.1,1.7,.18,.65,ink);
   tube(-1.5,2.66,1.1,.19,.07,.19,'#9de3b4');break;
  case 'water_dispenser':
   box(0,5.6,4.15,5.65,.32,2.3,steel);buttons(-1.5,9.6,3.88,3,1.46,'#9cc9db');
   tube(0,16.5,0,3.12,.21,3.12,'#a6d0e0');break;
  case 'piano':
   box(0,10.9,3.7,22,.19,.35,wood);buttons(-8,11.4,3.77,5,.54,'#a6c3d3');
   box(0,.14,1.5,3,.7,2,dark);for(const x of [-.85,0,.85])box(x,.8,2,.36,.18,1.5,brass);break;
  case 'guitar_stand':
   disc(0,7,1.7,1,.19,ink);
   for(const x of [-.34,-.1,.13,.35])box(x,3.6,1.88,.06,16.3,.08,cream);
   box(0,3.65,1.9,2.15,.35,.15,dark);for(const x of [-1,1])box(x,18.6,0,.55,.32,.75,steel);break;
  case 'drum_kit':
   for(const [x,z,r,h] of [[0,2,5,7],[-6,-2,3,11],[6,-2,3.5,10]]){tube(x,.35,z,r+.06,.43,r+.06,steel);tube(x,h-.35,z,r+.06,.35,r+.06,steel);}
   break;
  case 'treadmill':
   for(const x of [-5.72,5.72])box(x,1.35,0,1,.25,22,'#83929a');
   box(0,15.36,-8,1.9,.12,.6,'#8de4c8');box(0,1.8,9,8.8,.065,.22,'#bac5c8');break;
  case 'punching_bag':
   tube(0,9,0,3.51,.29,3.51,'#6f424d');tube(0,19,0,3.44,.26,3.44,'#6f424d');
   box(0,13,3.28,1.9,3,.13,'#d8bab4');break;
  case 'fireplace':
   for(let i=0;i<5;i++){box(-8.7,2+i*2,5.06,2.35,.13,.14,'#a38b78');box(8.7,2+i*2,5.06,2.35,.13,.14,'#a38b78');}
   box(0,1.2,5.6,9,.7,1.14,'#68413c');box(0,14.55,5.52,18,.28,.3,brass);break;
  case 'fountain':
   tube(0,2.42,0,4.55,.12,4.55,'#a3d8dd');tube(0,10.3,0,.22,2.4,.22,'#a9dbe4');break;
  case 'sculpture':
   box(0,1,4.57,3,.85,.18,brass);tube(0,3.02,0,3.5,.17,2.55,'#c1a372');break;
  case 'screen_projector':
   box(0,8,.75,22.9,.31,.14,'#b7b5ac');box(0,23.35,0,25.3,.55,1.3,steel);break;
  case 'climbing_frame':
   box(0,1.1,2,22,.35,5,'#74919e');box(0,23.85,-1,21.2,.43,2.6,steel);
   for(const x of [-9,9])box(x,1.4,.31,.17,22,.15,'#aebbc1');break;
 }
 }
 models.set(key,faces);
 return faces;
}
