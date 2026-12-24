// CityBlock Mayhem — smooth, sculpted characters (Three.js r128)
// Each make*() returns a THREE.Group about 2.6m tall (the game's player height), standing on y=0 and facing -Z.
// Bodies are lofted tubes (stacked rounded cross-sections); clothing and gear are rounded pieces that bend to follow the
// body underneath. Limbs hang from pivot groups so they can be animated:
//   g.userData.parts = {hips, torso, head, armL, armR, legL, legR, cape?}
//   animateCharacter(g, t, walk)  // t = seconds, walk = 0 (idle) .. 1 (full walk cycle)
// CBMChars.make(key) bakes every limb down to a few meshes once, then hands out cheap copies that share them.
(function(){
  // ── materials: colours live in the vertices, so a whole limb is one draw
  const MATS={
    soft:new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true}),
    metal:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,metalness:0.38,roughness:0.42}),
    glow:new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true})};
  function camoMat(key,base,cols){ // soft-edged camouflage blotches
    if(MATS[key])return key;
    const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),hex=n=>'#'+('000000'+n.toString(16)).slice(-6);
    x.fillStyle=hex(base);x.fillRect(0,0,256,256);let s=17;const R=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let i=0;i<46;i++){x.fillStyle=hex(cols[i%cols.length]);const px=R()*256,py=R()*256,n=3+(R()*3|0);
      for(const ox of [-256,0,256])for(const oy of [-256,0,256]){let q=s;const Q=()=>(q=(q*16807)%2147483647)/2147483647;
        for(let k=0;k<n;k++){x.beginPath();x.ellipse(px+ox+(Q()-.5)*44,py+oy+(Q()-.5)*24,9+Q()*15,5+Q()*8,Q()*3,0,7);x.fill();}}
      R();}
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;
    MATS[key]=new THREE.MeshLambertMaterial({color:0xffffff,map:t});return key;
  }
  const kind=o=>o&&o.tex?o.tex:o&&o.glow?'glow':o&&o.metal?'metal':'soft';
  function put(p,geo,x,y,z,c,o){
    const m=new THREE.Mesh(geo,MATS[kind(o)]);m.position.set(x,y,z);
    if(o){if(o.rx)m.rotation.x=o.rx;if(o.ry)m.rotation.y=o.ry;if(o.rz)m.rotation.z=o.rz;}
    m.userData={k:kind(o),c};p.add(m);return m;
  }
  function pivot(p,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;}
  function aimLimb(L,tx,ty,tz){const d=new THREE.Vector3(tx-L.position.x,ty-L.position.y,tz-L.position.z).normalize();L.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),d);}

  // ── loft: rings = [y, rx, rz, cx, cz] from top to bottom, smoothly joined; o.n = cross-section (2 round, 3 squarish)
  const cr=(a,b,c,d,t)=>0.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  function ringAt(R,y){let i=0;while(i<R.length-2&&y<R[i+1][0])i++;const t=Math.min(1,Math.max(0,(R[i][0]-y)/((R[i][0]-R[i+1][0])||1))),
    A=R[Math.max(0,i-1)],B0=R[i],C0=R[i+1],D=R[Math.min(R.length-1,i+2)],f=k=>cr(A[k]||0,B0[k]||0,C0[k]||0,D[k]||0,t);
    return [y,Math.max(.004,f(1)),Math.max(.004,f(2)),f(3),f(4)];}
  const sp=(v,n)=>Math.sign(v)*Math.pow(Math.abs(v),2/n);
  function loftGeo(R,n,seg,sub){
    const rows=[],top=R[0],bot=R[R.length-1];
    for(let i=0;i<R.length-1;i++)for(let k=0;k<sub;k++)rows.push(ringAt(R,R[i][0]+(R[i+1][0]-R[i][0])*k/sub));rows.push(ringAt(R,bot[0]));
    const P=[],U=[],I=[];
    for(const r of rows)for(let j=0;j<seg;j++){const a=j/seg*Math.PI*2;P.push((r[3]||0)+sp(Math.cos(a),n)*r[1],r[0],(r[4]||0)+sp(Math.sin(a),n)*r[2]);U.push(j/seg*2,r[0]*1.6);}
    for(let i=0;i<rows.length-1;i++)for(let j=0;j<seg;j++){const a=i*seg+j,b=i*seg+(j+1)%seg,c=a+seg,d=b+seg;I.push(a,b,c,b,d,c);}
    const cap=(r,row,up)=>{const v=P.length/3;P.push(r[3]||0,r[0],r[4]||0);U.push(.5,r[0]*1.6);for(let j=0;j<seg;j++){const a=row*seg+j,b=row*seg+(j+1)%seg;up?I.push(v,b,a):I.push(v,a,b);}};
    cap(top,0,true);cap(bot,rows.length-1,false);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;
  }
  function L(p,R,c,o){o=o||{};return put(p,loftGeo(R,o.n||2.3,o.seg||16,o.sub||2),o.x||0,o.y||0,o.z||0,c,o);}
  // the body a pivot's gear is fitted to: W,D = the flat box size the gear coordinates were laid out for
  function body(p,W,D,R,c,o){p.userData.prof={W,D,R,n:(o&&o.n)||2.3};return L(p,R,c,o);}
  const E=(p,rx,ry,rz,x,y,z,c,o)=>{const g=new THREE.SphereGeometry(1,(o&&o.seg)||14,(o&&o.seg2)||10);g.scale(rx,ry,rz);g.computeVertexNormals();return put(p,g,x,y,z,c,o);};
  function C(p,rt,rb,h,x,y,z,c,o,seg){return put(p,new THREE.CylinderGeometry(rt,rb,h,seg||12),x,y,z,c,o);}
  function K(p,r,h,x,y,z,c,o){ // curved horn/claw/tusk: bends along +x by o.bend
    const n=6,R=[];for(let i=0;i<=n;i++){const t=i/n;R.push([h*(1-t),r*Math.max(.06,Math.pow(t,.7)),r*Math.max(.06,Math.pow(t,.7)),((o&&o.bend)||0)*(1-t)*(1-t),((o&&o.bendz)||0)*(1-t)*(1-t)]);}
    return put(p,loftGeo(R,2,8,1),x,y,z,c,o);}

  // rounded piece w,h,d centred on x,y,z. On a fitted pivot it hugs the body: hoops that go right round become rings,
  // and anything on the front, back or sides bends to the curve underneath.
  function B(p,w,h,d,x,y,z,c,o){
    o=o||{};const pr=o.free?null:p.userData.prof;
    if(pr&&!o.rz&&!o.rx&&w>pr.W*.86&&d>pr.D*.86){ // hoop
      const g=[],e=Math.min(h*.45,.03),ex=(w-pr.W)/2,ez=(d-pr.D)/2;
      for(const [yy,k] of [[y+h/2,-e*.7],[y+h/2-e,0],[y,.004],[y-h/2+e,0],[y-h/2,-e*.7]]){const r=ringAt(pr.R,yy);g.push([yy,r[1]+ex+k,r[2]+ez+k,r[3],r[4]+z]);}
      return put(p,loftGeo(g,pr.n,18,1),0,0,0,c,o);}
    const big=Math.max(w,h,d),mn=Math.min(w,h,d),seg=v=>big<.05?1:Math.max(2,Math.min(6,Math.round(v/.045)));
    const f=o.r==null?.42:o.r,rx=Math.min(w*f,o.R||.07),ry=Math.min(h*f,o.R||.07),rz=Math.min(d*f,o.R||.07);
    const g=new THREE.BoxGeometry(w,h,d,seg(w),seg(h),seg(d)),P=g.attributes.position,N=g.attributes.normal,v=new THREE.Vector3();
    if(big>=.05)for(let i=0;i<P.count;i++){
      const s=[P.getX(i),P.getY(i),P.getZ(i)],H=[w/2,h/2,d/2],r=[rx,ry,rz],q=[],dl=[];
      for(let k=0;k<3;k++){const inr=H[k]-r[k];q[k]=Math.max(-inr,Math.min(inr,s[k]));dl[k]=(s[k]-q[k])/r[k];}
      const l=Math.hypot(...dl)||1;P.setXYZ(i,q[0]+dl[0]/l*r[0],q[1]+dl[1]/l*r[1],q[2]+dl[2]/l*r[2]);
      v.set(dl[0]/l/r[0],dl[1]/l/r[1],dl[2]/l/r[2]).normalize();N.setXYZ(i,v.x,v.y,v.z);}
    if(pr){ // hug the body
      const e=new THREE.Euler(o.rx||0,o.ry||0,o.rz||0),m=new THREE.Matrix4().makeRotationFromEuler(e).setPosition(x,y,z);
      g.applyMatrix4(m);
      const fz=Math.abs(z)/(pr.D/2),fx=Math.abs(x)/(pr.W/2),front=fz>.62&&fz>=fx*.8;
      if(front||fx>.8)for(let i=0;i<P.count;i++){const px=P.getX(i),py=P.getY(i),pz=P.getZ(i),r=ringAt(pr.R,Math.max(pr.R[pr.R.length-1][0],Math.min(pr.R[0][0],py)));
        if(front){const u=Math.min(.93,Math.abs(px-r[3])/r[1]),s=r[2]*Math.pow(1-Math.pow(u,pr.n),1/pr.n);P.setZ(i,pz+Math.sign(z)*(s-pr.D/2)+r[4]);}
        else{const u=Math.min(.93,Math.abs(pz-r[4])/r[2]),s=r[1]*Math.pow(1-Math.pow(u,pr.n),1/pr.n);P.setX(i,px+Math.sign(x)*(s-pr.W/2)+r[3]);}}
      return put(p,g,0,0,0,c,{metal:o.metal,glow:o.glow,tex:o.tex});}
    return put(p,g,x,y,z,c,o);
  }

  // ── shared anatomy
  const LEG=(a,b)=>[[.06,.12*a,.14*a],[-.06,.145*a,.165*a],[-.24,.142*a,.158*a],[-.46,.118*a,.13*a],[-.58,.112*b,.124*b],[-.72,.12*b,.138*b,0,.014],[-.9,.098*b,.11*b],[-1.02,.092*b,.104*b]];
  const ARM=(a,b)=>[[.1,.045*a,.05*a],[.055,.095*a,.105*a],[-.04,.122*a,.128*a],[-.16,.11*a,.115*a],[-.3,.092*a,.098*a],[-.38,.084*b,.09*b],[-.48,.096*b,.1*b],[-.6,.08*b,.084*b],[-.7,.062*b,.068*b]];
  const leg=(l,c,a,b,o)=>body(l,.27,.3,LEG(a||1,b||a||1),c,o);
  const arm=(A,c,a,b,o)=>body(A,.2,.22,ARM(a||1,b||a||1),c,o);
  function fist(A,sx,c,cD,k,y){k=k||1;y=y||-.77; // a loosely closed hand with fingers and thumb
    E(A,.066*k,.082*k,.082*k,0,y,-.005,c);
    for(let i=0;i<4;i++)E(A,.03*k,.05*k,.021*k,-.018*sx*k,y-.045*k,(-.055+i*.036)*k,i%2?cD:c,{seg:8,seg2:6});
    E(A,.022*k,.045*k,.024*k,-.045*sx*k,y+.005,-.07*k,c,{seg:8,seg2:6,rx:-.35});}
  function shoe(l,c,sole,k,o){k=k||1;o=o||{}; // rounded boot or shoe, toe forward
    E(l,.118*k,.105,.15*k,0,-1.02,.01,c,o);E(l,.125*k,.078,.19*k,0,-1.055,-.11*k,c,o);
    B(l,.25*k,.045,.46*k,0,-1.11,-.05*k,sole,{free:1,R:.12,r:.48,metal:o.metal});}
  function face(h,P,o){ // eyes with whites, iris and lids, brows, nose, ears and mouth on a fitted head
    o=o||{};const D=o.d||.172,y=o.y||.262,ex=o.ex||.076;
    for(const s of [-1,1]){
      if(!o.noEyes){E(h,.034,.024,.018,ex*s,y,-D+.012,0xf4f1ea);E(h,.016,.018,.01,ex*s,y,-D-.003,o.iris||0x3a2616,{seg:8,seg2:6});E(h,.007,.008,.005,ex*s,y+.001,-D-.012,0x070707,{seg:6,seg2:5});
        E(h,.038,.012,.02,ex*s,y+.022,-D+.008,P.skinD,{rz:-.08*s});}
      if(!o.noBrow)B(h,.075,.02,.022,ex*s,y+.052,-D-.002,o.brow||P.hair,{free:1,rz:(o.frown||.12)*s,ry:-.2*s});
      if(!o.noEars){E(h,.022,.05,.036,.172*s,y-.03,.012,P.skin);E(h,.012,.03,.02,.186*s,y-.03,.006,P.skinD,{seg:8,seg2:6});}}
    E(h,.022,.05,.03,0,y-.045,-D-.006,P.skin);E(h,.034,.022,.028,0,y-.082,-D-.012,P.skinD);
    if(!o.noMouth){E(h,.05,.011,.014,0,y-.142,-D+.012,o.lip||0x9c5146,{seg:10,seg2:6});E(h,.042,.01,.014,0,y-.158,-D+.014,o.lip2||0xb0665a,{seg:10,seg2:6});}}
  // head shape: crown, brow, cheeks, jaw, chin
  const HEAD=(k,j)=>[[.44,.05*k,.05*k,0,.01],[.425,.1*k,.11*k,0,.01],[.38,.15*k,.162*k,0,.008],[.3,.17*k,.178*k],[.22,.166*k,.172*k],[.14,.146*k*j,.158*k,0,-.006],[.08,.108*k*j,.13*k,0,-.02],[.045,.06*k*j,.08*k,0,-.03]];
  const NECK=(t,c,r)=>L(t,[[.1,r,r],[.02,r*1.02,r*1.02],[-.08,r*1.25,r*1.15]],c);
  const TORSO=(s,w,d)=>[[.88,.075,.075],[.84,.12*s,.1*d],[.79,.225*s,.135*d],[.71,.295*s,.165*d],[.58,.3*s,.178*d,0,-.006],[.42,.268*s,.162*d],[.26,.245*w,.15*d],[.12,.262*w,.158*d],[0,.275*w,.166*d],[-.07,.2*w,.13*d]];
  const finish=(g,hips,torso,head,arms,legs,x)=>{g.userData.parts=Object.assign({hips,torso,head,armL:arms[0],armR:arms[1],legL:legs[0],legR:legs[1]},x&&x.cape?{cape:x.cape}:{});
    g.userData.rest={armL:arms[0].rotation.clone(),armR:arms[1].rotation.clone()};if(x&&x.hipY)g.userData.hipY=x.hipY;if(x&&x.armSwing!=null)g.userData.armSwing=x.armSwing;g.userData.wide=(x&&x.wide)||{};return g;};
  const legsArms=(hips,torso,lx,ax,ay)=>[[-1,1].map(s=>pivot(hips,lx*s,0,0)),()=>[-1,1].map(s=>pivot(torso,ax*s,ay,0))];

  // ───────────────────────────── SOLDIER ─────────────────────────────
  function makeSoldier(){
    const P={skin:0xc89070,skinD:0xa8735a,hair:0x3a2a1c,shirt:0x4b5530,pants:0x6f6a4c,camoA:0x3e4428,camoB:0x8c7f58,camoC:0x2d2a20,coyote:0x8a7550,coyoteD:0x6a593b,black:0x1f2023,gun:0x2a2c2f,gunL:0x3d4045,boot:0x4f3e2b,sole:0x1f1a15,helm:0x746849,helmD:0x564b37,nvg:0x2b2f2a,lens:0x45ff8a,tan:0xb59b6b,flagR:0xb3262e,flagW:0xeeeeee,flagB:0x2a3f8f,strap:0x3b3326};
    const cp={tex:camoMat('camoPants',P.pants,[P.camoA,P.camoB,P.camoC])},cs={tex:camoMat('camoShirt',P.shirt,[P.camoA,P.camoB,P.camoC])};
    const g=new THREE.Group();g.name='soldier';const hips=pivot(g,0,1.12,0),torso=pivot(hips,0,.02,0),legs=[-1,1].map(s=>pivot(hips,.16*s,0,0));
    legs.forEach((l,i)=>{const s=i?1:-1;
      leg(l,P.pants,1.02,1.02,cp);
      B(l,.07,.17,.15,.15*s,-.32,.02,P.pants);B(l,.03,.035,.16,.18*s,-.25,.02,P.strap);
      E(l,.095,.1,.055,0,-.56,-.115,P.black);E(l,.062,.066,.03,0,-.56,-.155,0x36393d);
      B(l,.27,.028,.3,0,-.5,0,P.strap);B(l,.27,.028,.3,0,-.63,0,P.strap);
      L(l,[[-.84,.108,.12],[-.88,.118,.13],[-1.0,.112,.13],[-1.08,.11,.14]],P.boot);shoe(l,P.boot,P.sole);
      for(let k=0;k<3;k++)B(l,.1,.014,.014,0,-.9-k*.04,-.132-k*.008,0x111111,{free:1});});
    B(legs[1],.07,.25,.16,.17,-.3,.02,P.black);B(legs[1],.05,.12,.07,.175,-.14,.05,P.gun);
    body(torso,.58,.32,TORSO(1,1.04,1),P.shirt,cs);
    L(torso,[[.13,.268,.162],[.02,.29,.175],[-.08,.27,.165],[-.13,.2,.14]],P.pants,cp);
    B(torso,.6,.075,.345,0,.12,0,P.strap);B(torso,.1,.07,.03,0,.12,-.178,0x8f8f8f,{metal:1});
    B(torso,.13,.15,.1,-.24,.03,.13,P.coyoteD);B(torso,.1,.15,.12,.3,.06,-.02,P.black);B(torso,.05,.05,.012,.345,.08,-.02,0xc0302a,{free:1});
    B(torso,.5,.5,.07,0,.52,-.185,P.coyote,{R:.09});B(torso,.52,.52,.07,0,.52,.185,P.coyote,{R:.09});
    B(torso,.63,.18,.37,0,.32,0,P.coyoteD);
    for(const s of [-1,1])L(torso,[[.0,.05,.03,0,-.17],[.06,.052,.05,0,-.13],[.095,.052,.09,0,0],[.06,.052,.05,0,.13],[0,.05,.03,0,.17]].map((r,i)=>[.84-i*.012-(i===0||i===4?.05:0),.055,.15,0,0]),P.coyoteD,{x:.16*s,seg:10,sub:1,rz:-.32*s});
    for(let i=0;i<3;i++){const x=-.155+i*.155;B(torso,.13,.19,.09,x,.35,-.24,P.coyoteD);B(torso,.085,.07,.06,x,.46,-.235,P.gun);B(torso,.135,.028,.1,x,.41,-.24,P.strap);}
    B(torso,.29,.12,.06,0,.63,-.235,P.coyoteD);B(torso,.17,.04,.012,0,.64,-.268,P.tan);
    for(let r=0;r<2;r++)B(torso,.46,.016,.014,0,.535+r*.035,-.222,P.strap);
    B(torso,.09,.2,.09,-.33,.52,-.02,P.gunL);C(torso,.007,.007,.46,-.36,.84,.03,P.black,null,6);
    B(torso,.44,.48,.2,0,.5,.3,P.coyoteD,{R:.09});B(torso,.3,.2,.08,0,.42,.41,P.coyote);B(torso,.32,.03,.05,0,.62,.39,P.strap);
    const head=pivot(torso,0,.8,0);NECK(head,P.skinD,.078);
    body(head,.34,.34,HEAD(1,1),P.skin);face(head,P,{iris:0x4d6b3c,noMouth:1,noEars:1});
    L(head,[[.185,.172,.182,0,-.004],[.13,.165,.18,0,-.008],[.06,.135,.155,0,-.01],[-.02,.14,.14],[-.05,.12,.12]],0x4d4336); // shemagh
    E(head,.13,.035,.03,0,.075,-.165,0x5b5041,{rz:.08});
    L(head,[[.62,.05,.06,0,.01],[.605,.12,.13,0,.01],[.55,.185,.2,0,.01],[.46,.21,.226,0,.012],[.385,.212,.232,0,.014],[.355,.2,.22,0,.014]],P.helm,{seg:20});
    B(head,.35,.05,.05,0,.385,-.2,P.helmD,{free:1});
    for(const s of [-1,1]){B(head,.03,.06,.24,.208*s,.44,.02,P.black,{free:1});E(head,.045,.075,.06,.188*s,.25,.015,P.black);E(head,.018,.045,.036,.225*s,.25,.015,0x45484d);
      B(head,.014,.2,.02,.17*s,.2,-.08,P.strap,{free:1,rx:.35});}
    B(head,.016,.016,.17,-.18,.17,-.1,P.black,{free:1,ry:-.5});E(head,.02,.016,.016,-.12,.16,-.18,P.black);
    B(head,.09,.07,.05,0,.45,-.215,P.gunL,{free:1});B(head,.045,.12,.05,0,.4,-.25,P.nvg,{free:1});
    for(const s of [-1,1]){C(head,.04,.036,.13,.056*s,.35,-.3,P.nvg,{rx:Math.PI/2},14);C(head,.028,.028,.012,.056*s,.35,-.368,P.lens,{rx:Math.PI/2,glow:1},14);}
    B(head,.13,.08,.06,0,.45,.235,P.black,{free:1});E(head,.022,.014,.018,.11,.575,.12,0xff3030,{glow:1});
    const arms=[-1,1].map(s=>pivot(torso,.36*s,.7,0));
    arms.forEach((A,i)=>{const s=i?1:-1;arm(A,P.shirt,1,1,cs);
      E(A,.125,.075,.135,.012*s,.035,0,P.coyoteD);E(A,.06,.075,.05,0,-.37,.07,P.black);
      B(A,.2,.03,.22,0,-.66,0,P.strap);fist(A,s,P.black,0x2c2e32,1.08);});
    const fl=arms[1];B(fl,.014,.085,.12,.112,-.15,0,P.flagW);for(let i=0;i<3;i++)B(fl,.016,.013,.12,.113,-.122-i*.026,0,P.flagR);B(fl,.018,.04,.05,.114,-.13,-.035,P.flagB);
    arms[0].rotation.z=-.13;arms[1].rotation.z=.13;
    return finish(g,hips,torso,head,arms,legs);
  }

  // ───────────────────────────── KNIGHT ─────────────────────────────
  function makeKnight(){
    const P={steel:0xc6ccd4,steelD:0x8b939e,steelK:0x565c65,gold:0xdcb045,red:0xa31d25,redD:0x74131a,mail:0x858c95,leather:0x5a3a22,dark:0x0d0e11,plume:0xc4232e,plumeL:0xe8424a},M={metal:1};
    const g=new THREE.Group();g.name='knight';const hips=pivot(g,0,1.12,0),torso=pivot(hips,0,.02,0),legs=[-1,1].map(s=>pivot(hips,.17*s,0,0));
    legs.forEach((l,i)=>{const s=i?1:-1;leg(l,P.mail,1,1);
      L(l,[[-.02,.15,.165],[-.08,.165,.182],[-.28,.156,.172],[-.45,.134,.146],[-.48,.128,.14]],P.steel,M);B(l,.3,.03,.34,0,-.09,0,P.gold,M);
      E(l,.12,.095,.13,0,-.55,-.03,P.steel,M);E(l,.05,.06,.045,0,-.55,-.15,P.steelD,M);E(l,.028,.09,.085,.13*s,-.55,.0,P.steelD,M);
      L(l,[[-.6,.128,.142],[-.66,.138,.154,0,.006],[-.78,.137,.156,0,.012],[-.95,.112,.128],[-1.0,.118,.134]],P.steel,M);
      B(l,.022,.32,.03,0,-.8,-.147,P.steelD,{metal:1,free:1});
      for(let k=0;k<4;k++)E(l,.122-k*.008,.075-k*.008,.09,0,-1.055-k*.007,-.03-k*.062,k%2?P.steelD:P.steel,M);E(l,.115,.09,.12,0,-1.04,.03,P.steel,M);
      B(l,.25,.035,.46,0,-1.12,-.06,P.steelK,{metal:1,free:1,R:.12,r:.48});});
    body(torso,.6,.34,TORSO(1.05,1.06,1.06),P.mail);
    for(let i=0;i<3;i++)L(torso,[[.17-i*.075,.27+i*.016,.178+i*.012],[.13-i*.075,.29+i*.018,.192+i*.012],[.08-i*.075,.306+i*.018,.204+i*.012]],i%2?P.steelD:P.steel,M);
    L(torso,[[.85,.17,.135],[.8,.25,.17],[.7,.318,.2,0,-.008],[.57,.322,.215,0,-.014],[.42,.29,.2,0,-.01],[.27,.262,.176],[.22,.27,.178]],P.steel,{metal:1,n:2.2,seg:20});
    B(torso,.6,.028,.37,0,.79,0,P.gold,M);
    L(torso,[[.24,.272,.182],[.2,.28,.19],[.16,.28,.19]],P.leather);B(torso,.11,.1,.03,0,.2,-.21,P.gold,M);
    // tabard front and back, draped over the plate
    for(const z of [-1]){L(torso,[[.72,.15,.012,0,z*.208],[.55,.165,.012,0,z*.226],[.3,.155,.012,0,z*.206],[.1,.17,.012,0,z*.226],[-.12,.19,.012,0,z*.236]],P.red,{n:4,seg:14});
      B(torso,.38,.032,.03,0,-.115,z*.236,P.gold,{free:1});}
    B(torso,.06,.48,.02,0,.42,-.236,P.gold,{free:1});B(torso,.23,.06,.02,0,.52,-.238,P.gold,{free:1});
    L(torso,[[.95,.13,.13],[.9,.15,.145],[.85,.19,.165],[.8,.22,.17]],P.steelD,M);
    const cape=pivot(torso,0,.84,.2);cape.rotation.x=.08;
    L(cape,[[.02,.2,.03,0,-.03],[-.06,.29,.035,0,.02],[-.4,.32,.03,0,.07],[-.9,.37,.028,0,.15],[-1.28,.41,.026,0,.17]],P.redD,{n:3,seg:18});
    for(let i=0;i<5;i++)L(cape,[[-.12,.012,.012,(i-2)*.09,.06],[-.6,.02,.018,(i-2)*.135,.125],[-1.27,.026,.02,(i-2)*.165,.19]],0x8a1a22,{seg:8});
    L(cape,[[-1.25,.412,.034,0,.17],[-1.3,.415,.034,0,.17]],P.gold,{n:3,seg:18});
    const head=pivot(torso,0,.88,0);
    body(head,.4,.4,[[.6,.05,.05,0,.01],[.585,.12,.13,0,.01],[.53,.175,.19],[.42,.198,.212],[.28,.2,.216],[.14,.186,.21,0,-.008],[.06,.17,.19,0,-.01],[.03,.16,.18,0,-.01]],P.steel,{metal:1,n:2.2,seg:20});
    B(head,.42,.04,.42,0,.055,0,P.gold,M);B(head,.42,.035,.42,0,.42,0,P.gold,M);
    for(const s of [-1,1]){B(head,.125,.034,.022,.085*s,.345,-.205,P.dark,{free:0});for(let r=0;r<3;r++)for(let k=0;k<3;k++)E(head,.009,.009,.008,(.045+k*.036)*s,.23-r*.04,-.212+k*.006,P.dark,{seg:6,seg2:5});E(head,.02,.045,.045,.2*s,.34,0,P.gold,M);}
    L(head,[[.42,.016,.018,0,-.21],[.3,.022,.03,0,-.216],[.14,.018,.024,0,-.214],[.07,.014,.016,0,-.2]],P.steelD,{metal:1,seg:8});
    C(head,.03,.05,.08,0,.62,.02,P.gold,M);
    for(let i=0;i<8;i++){const t=i/7;E(head,.042-.012*t,.1-.02*t,.06,0,.72+Math.sin(t*2.4)*.07-t*.16,-.06+t*.36,i%2?P.plumeL:P.plume,{rx:-.5+t*1.9});}
    const arms=[-1,1].map(s=>pivot(torso,.385*s,.72,0));
    arms.forEach((A,i)=>{const s=i?1:-1;arm(A,P.mail,.98,.98);
      for(let k=2;k>=0;k--)E(A,.165-k*.014,.085,.178-k*.012,.012*s,.04-k*.065,0,k%2?P.steelD:P.steel,M);
      L(A,[[.028,.15,.162,.012*s],[.012,.164,.176,.012*s],[-.004,.166,.178,.012*s]],P.gold,{metal:1,seg:18});
      L(A,[[-.14,.12,.126],[-.2,.12,.126],[-.31,.106,.112]],P.steel,M);E(A,.1,.075,.105,0,-.37,.005,P.steelD,M);E(A,.022,.07,.07,.1*s,-.37,.02,P.steel,M);
      L(A,[[-.43,.1,.106],[-.49,.112,.116],[-.62,.094,.098],[-.66,.09,.094]],P.steel,M);B(A,.2,.022,.22,0,-.46,0,P.gold,M);
      L(A,[[-.63,.112,.118],[-.66,.106,.112],[-.72,.078,.086]],P.steelD,M);fist(A,s,P.steelD,P.steelK,1.1,-.785);});
    arms[0].rotation.z=-.15;arms[1].rotation.z=.15;
    return finish(g,hips,torso,head,arms,legs,{cape});
  }

  // ───────────────────────────── MARTIAL ARTIST (original design) ─────────────────────────────
  function makeFighter(){
    const P={skin:0xe2b38c,skinD:0xc4936c,hair:0x1d1512,hairL:0x33251f,top:0xb8291f,topD:0x8a1a11,trim:0xf2ede4,sash:0x18181a,pants:0x2b2b34,pantsD:0x1f1f26,wrap:0xeae4d6,wrapD:0xd2cab8,leather:0x6b4429,shoe:0x17171a,band:0xd7342a};
    const g=new THREE.Group();g.name='fighter';const hips=pivot(g,0,1.12,0),torso=pivot(hips,0,.02,0),legs=[-1,1].map(s=>pivot(hips,.15*s,0,0));
    legs.forEach(l=>{body(l,.27,.3,[[.06,.125,.145],[-.08,.155,.17],[-.35,.152,.165],[-.6,.148,.162],[-.78,.15,.165,0,.01],[-.86,.12,.132],[-.89,.088,.098]],P.pants);
      L(l,[[-.86,.088,.098],[-1.02,.084,.094]],P.wrap);for(let k=0;k<4;k++)L(l,[[-.87-k*.038,.088,.098],[-.885-k*.038,.094,.104],[-.9-k*.038,.088,.098]],k%2?P.wrap:P.wrapD,{sub:1});
      shoe(l,P.shoe,0xe8e2d4,.86);});
    body(torso,.5,.3,TORSO(.98,.94,1).map(r=>r),P.top);
    L(torso,[[.12,.248,.158],[.02,.27,.17],[-.08,.25,.16],[-.12,.18,.13]],P.pants);
    L(torso,[[.28,.246,.156],[.24,.262,.17],[.16,.27,.176],[.1,.268,.172],[.08,.255,.165]],P.sash);
    E(torso,.05,.045,.035,.16,.17,-.165,P.sash);L(torso,[[.17,.03,.014,.17,-.18],[0,.04,.014,.19,-.2],[-.18,.05,.012,.2,-.2]],P.sash,{seg:10});L(torso,[[.17,.028,.014,.2,-.17],[.02,.036,.014,.245,-.18],[-.1,.044,.012,.27,-.175]],0x26262a,{seg:10});
    // open collar showing the chest, white crossed trim
    E(torso,.1,.13,.05,0,.735,-.105,P.skin);E(torso,.012,.09,.02,0,.7,-.152,P.skinD);
    B(torso,.045,.42,.03,-.07,.62,-.152,P.trim,{rz:-.36});B(torso,.045,.42,.03,.07,.62,-.158,P.trim,{rz:.36});
    E(torso,.05,.05,.014,.155,.5,-.158,P.trim,{ry:-.4});E(torso,.026,.026,.012,.155,.5,-.17,P.band,{ry:-.4});
    const head=pivot(torso,0,.78,0);NECK(head,P.skin,.07);
    body(head,.32,.32,HEAD(.95,.96),P.skin);face(head,P,{d:.162,iris:0x2a1a10,frown:.2});
    L(head,[[.475,.05,.05,0,.03],[.46,.12,.125,0,.025],[.41,.17,.18,0,.02],[.33,.18,.182,0,.03],[.26,.176,.16,0,.055],[.16,.14,.11,0,.085],[.12,.08,.06,0,.1]],P.hair,{seg:20});
    for(const [x,y,r,s] of [[-.12,.39,.5,1],[-.06,.41,.25,1.1],[.01,.41,-.1,1],[.075,.405,-.35,1.1],[.13,.38,-.6,.95]])E(head,.028*s,.065*s,.026,x,y-.01,-.152+Math.abs(x)*.35,P.hair,{rz:r});
    for(const s of [-1,1])E(head,.018,.075,.03,.158*s,.27,-.06,P.hair);
    L(head,[[.362,.176,.186,0,.012],[.345,.186,.194,0,.012],[.325,.178,.188,0,.012]],P.band,{seg:20});
    E(head,.035,.03,.025,0,.345,.21,P.band);for(const s of [-1,1])L(head,[[.34,.018,.01,.01*s,.21],[.22,.026,.01,.045*s,.25],[.08,.032,.008,.07*s,.24]],P.band,{seg:8});
    E(head,.055,.045,.055,0,.44,.2,P.band);L(head,[[.47,.04,.04,0,.21],[.42,.07,.065,0,.26],[.28,.075,.06,0,.31],[.1,.055,.045,0,.33],[-.06,.02,.018,0,.31]],P.hair,{seg:12});
    const arms=[-1,1].map(s=>pivot(torso,.335*s,.7,0));
    arms.forEach((A,i)=>{const s=i?1:-1;arm(A,P.skin,1,.96);E(A,.052,.085,.05,0,-.15,-.075,P.skin);E(A,.1,.05,.115,0,.075,0,P.top);
      L(A,[[-.42,.094,.098],[-.45,.104,.108],[-.55,.096,.1],[-.58,.086,.09]],P.leather);B(A,.2,.018,.22,0,-.5,0,0xb89060);
      for(let k=0;k<4;k++)L(A,[[-.585-k*.03,.074,.08],[-.597-k*.03,.081,.087],[-.612-k*.03,.074,.08]],k%2?P.wrap:P.wrapD,{sub:1});fist(A,s,P.skin,P.skinD,1.02,-.765);E(A,.062,.03,.075,0,-.73,-.005,P.wrap);});
    aimLimb(arms[1],.12,.8,-.62);aimLimb(arms[0],-.08,.86,-.5);legs[1].rotation.x=.08;legs[0].rotation.x=-.12;
    return finish(g,hips,torso,head,arms,legs,{armSwing:.2});
  }

  // ───────────────────────────── PANDA MAN ─────────────────────────────
  function makePanda(){
    const P={w:0xf4f2ec,wD:0xe2ded3,k:0x222226,kD:0x34343b,pad:0x5a4a4a,nose:0x0d0d0f,scarf:0xc6372d,scarfD:0x9a281f,rope:0xb08a4a,ropeD:0x8a6a34,bamboo:0x86b83e,bambooD:0x5d8029};
    const g=new THREE.Group();g.name='panda';const hips=pivot(g,0,1.08,0),torso=pivot(hips,0,.02,0),legs=[-1,1].map(s=>pivot(hips,.2*s,0,0));
    legs.forEach(l=>{L(l,[[.08,.13,.15],[-.05,.18,.195],[-.3,.185,.2],[-.6,.165,.18],[-.85,.155,.17],[-.98,.15,.165]],P.k);
      E(l,.17,.11,.23,0,-.985,-.05,P.k);E(l,.1,.012,.1,0,-1.075,-.05,P.pad);
      for(const x of [-.095,0,.095]){E(l,.05,.05,.05,x,-1.0,-.245+Math.abs(x)*.25,P.kD);K(l,.014,.05,x,-1.015,-.285+Math.abs(x)*.25,P.wD,{rx:-1.7});}});
    body(torso,.76,.46,[[.95,.1,.1],[.9,.2,.16],[.82,.31,.21],[.66,.375,.25],[.45,.4,.285,0,-.02],[.22,.4,.29,0,-.03],[.05,.35,.25,0,-.015],[-.08,.24,.18]],P.w,{seg:22});
    L(torso,[[.92,.17,.14],[.86,.285,.2],[.76,.36,.243],[.68,.384,.262],[.62,.378,.258]],P.k,{seg:22});
    E(torso,.25,.27,.1,0,.32,-.235,P.wD);
    L(torso,[[.14,.385,.285,0,-.024],[.1,.4,.298,0,-.024],[.06,.385,.28,0,-.022]],P.rope,{seg:22});E(torso,.045,.045,.035,.1,.1,-.325,P.ropeD);
    for(const [x,r] of [[.075,.1],[.13,-.12]])L(torso,[[.1,.018,.018,x,-.325],[-.02,.02,.02,x+r*.2,-.33],[-.1,.028,.026,x+r*.35,-.32]],P.rope,{seg:8});
    L(torso,[[.99,.19,.18],[.95,.235,.215],[.89,.245,.222],[.85,.21,.19]],P.scarf,{seg:18});L(torso,[[.93,.2,.19],[.915,.246,.224],[.9,.24,.216]],P.scarfD,{seg:18});
    E(torso,.06,.055,.05,-.13,.88,-.21,P.scarf);L(torso,[[.88,.04,.02,-.14,-.24],[.66,.058,.02,-.17,-.285],[.46,.066,.018,-.18,-.315]],P.scarf,{seg:12});B(torso,.13,.045,.045,-.18,.48,-.312,P.scarfD,{free:1});
    const st=pivot(torso,0,.5,.31);st.rotation.z=.7;for(let i=0;i<6;i++){C(st,.038,.038,.3,0,-.75+i*.3,0,i%2?P.bamboo:0x78a836,null,12);E(st,.05,.018,.05,0,-.6+i*.3,0,P.bambooD);}
    for(const s of [-1,1])E(st,.012,.09,.035,.05*s,.92,0,P.bamboo,{rz:-.6*s});
    const head=pivot(torso,0,.94,0);
    body(head,.48,.44,[[.47,.06,.06],[.455,.14,.14],[.39,.215,.205],[.27,.25,.235],[.16,.25,.232],[.06,.2,.195],[-.01,.12,.12]],P.w,{seg:22});
    E(head,.2,.13,.1,0,.13,-.135,P.w);E(head,.115,.085,.085,0,.125,-.225,P.w);E(head,.044,.03,.03,0,.172,-.302,P.nose);
    E(head,.007,.026,.012,0,.128,-.31,P.kD,{seg:6,seg2:5});for(const s of [-1,1])E(head,.034,.008,.012,.028*s,.1,-.3,P.kD,{seg:8,seg2:5,rz:.35*s,ry:-.3*s});
    for(const s of [-1,1]){E(head,.062,.075,.03,.112*s,.262,-.205,P.k,{rz:.5*s,ry:-.32*s});E(head,.024,.026,.016,.1*s,.27,-.233,0xffffff);E(head,.016,.018,.012,.097*s,.27,-.243,0x120c08);E(head,.005,.005,.005,.092*s,.278,-.254,0xffffff,{seg:6,seg2:5});
      E(head,.08,.08,.05,.185*s,.445,.02,P.k);E(head,.045,.046,.02,.183*s,.443,-.022,P.pad);}
    const arms=[-1,1].map(s=>pivot(torso,.44*s,.72,0));
    arms.forEach((A,i)=>{L(A,[[.12,.07,.08],[.07,.13,.14],[-.08,.16,.17],[-.3,.148,.158],[-.5,.145,.155],[-.68,.138,.146],[-.78,.12,.13]],P.k);
      E(A,.125,.115,.135,0,-.78,-.015,P.k);E(A,.066,.052,.02,0,-.79,-.142,P.pad);for(const x of [-.07,0,.07]){E(A,.04,.045,.045,x,-.86,-.08,P.kD);K(A,.014,.055,x,-.88,-.11,P.w,{rx:-2.2});}});
    arms[0].rotation.z=-.2;arms[1].rotation.z=.2;arms[0].rotation.x=arms[1].rotation.x=-.15;
    return finish(g,hips,torso,head,arms,legs,{hipY:1.08,wide:{t:1.12,l:1.1,a:1.08,h:1.06}});
  }

  // ───────────────────────────── HOODED MAN WITH IRON BOOTS ─────────────────────────────
  function makeHooded(){
    const P={cloak:0x35323e,cloakD:0x24222b,cloakL:0x484454,void:0x07070a,eye:0x7ff3ff,leather:0x5a3e2b,leatherD:0x3d2a1e,iron:0x7a8089,ironD:0x50565e,ironK:0x33373d,rivet:0xa8afb8,shirt:0x3b3742,glove:0x2c2019,lamp:0xffc861},M={metal:1};
    const g=new THREE.Group();g.name='hooded';const hips=pivot(g,0,1.14,0),torso=pivot(hips,0,.02,0),legs=[-1,1].map(s=>pivot(hips,.17*s,0,0));
    legs.forEach(l=>{leg(l,P.shirt,1,1);
      L(l,[[-.5,.135,.15],[-.54,.158,.172],[-.7,.156,.172,0,.01],[-.88,.138,.154],[-.94,.15,.166]],P.iron,M);
      for(const y of [-.55,-.74])L(l,[[y,.15,.165],[y-.02,.166,.182],[y-.045,.156,.172]],P.ironD,{metal:1,sub:1});
      E(l,.085,.095,.05,0,-.56,-.145,P.ironD,M);E(l,.024,.024,.02,0,-.56,-.195,P.rivet,M);
      for(const y of [-.67,-.86])for(const s of [-1,1])E(l,.016,.016,.014,.075*s,y,-.143,P.rivet,{metal:1,seg:8,seg2:6});
      E(l,.17,.14,.18,0,-1.01,.01,P.iron,M);E(l,.17,.11,.2,0,-1.04,-.12,P.iron,M);E(l,.15,.09,.1,0,-1.045,-.235,P.ironD,M);
      B(l,.35,.06,.54,0,-1.115,-.07,P.ironK,{metal:1,free:1,R:.15,r:.48});L(l,[[-.9,.155,.17],[-.925,.176,.192],[-.955,.17,.186]],P.ironK,{metal:1,sub:1});
      for(const s of [-1,1])E(l,.018,.018,.016,.09*s,-1.0,-.285,P.rivet,{metal:1,seg:8,seg2:6});});
    body(torso,.56,.32,TORSO(1,1,1),P.shirt);
    B(torso,.58,.08,.34,0,.15,0,P.leather);B(torso,.09,.09,.03,0,.15,-.178,P.rivet,M);
    B(torso,.075,.8,.03,.02,.46,-.172,P.leather,{rz:-.62});B(torso,.075,.8,.03,-.02,.46,-.18,P.leatherD,{rz:.62});E(torso,.045,.045,.02,0,.46,-.205,P.rivet,M);
    for(const s of [-1,1])B(torso,.11,.13,.09,.16*s,.06,-.2,P.leatherD);
    B(torso,.05,.28,.05,.33,-.06,-.02,P.ironD,{metal:1,free:1});B(torso,.04,.12,.045,.33,.13,-.02,P.leather,{free:1});
    C(torso,.045,.045,.09,-.34,-.05,-.03,P.lamp,{glow:1});for(const y of [.01,-.11])C(torso,.06,.06,.025,-.34,y,-.03,P.ironK,M);for(let k=0;k<4;k++)C(torso,.006,.006,.12,-.34+Math.cos(k*1.57+.8)*.05,-.05,-.03+Math.sin(k*1.57+.8)*.05,P.ironK,null,5);
    // the cloak: open front panels, a full back and a rounded mantle over the shoulders
    for(const s of [-1,1]){L(torso,[[.8,.08,.05,.16*s,-.12],[.62,.1,.03,.225*s,-.175],[.3,.095,.026,.25*s,-.185],[0,.1,.026,.27*s,-.2],[-.32,.115,.026,.29*s,-.2]],P.cloak,{n:3,seg:14});L(torso,[[.78,.018,.02,.11*s,-.185],[.4,.02,.02,.155*s,-.21],[-.3,.022,.02,.18*s,-.222]],P.cloakL,{seg:8});}
    L(torso,[[.92,.14,.14,0,.01],[.86,.25,.19,0,.01],[.77,.345,.225,0,.01],[.68,.372,.24,0,.01],[.62,.35,.225,0,.01]],P.cloakD,{seg:20});
    const cape=pivot(torso,0,.72,.2);L(cape,[[.04,.26,.04,0,-.02],[-.2,.33,.05],[-.6,.36,.05,0,.03],[-1.04,.4,.05,0,.04]],P.cloak,{n:3,seg:20});
    for(let i=0;i<5;i++)L(cape,[[-.1,.014,.014,(i-2)*.1,.05],[-.6,.022,.02,(i-2)*.14,.08],[-1.03,.03,.024,(i-2)*.16,.09]],i%2?P.cloakL:P.cloakD,{seg:8});
    const head=pivot(torso,0,.8,0);
    E(head,.15,.18,.13,0,.24,.0,P.void);
    // deep hood: an open, teardrop cowl
    {const R=[],n=15,m=10,PP=[],I=[];for(let i=0;i<=m;i++){const t=i/m,z=-.21+t*.46,k=Math.sin(Math.min(1,t*1.25+.0)*Math.PI*.5),cl=t>.62?Math.sqrt(Math.max(0,1-Math.pow((t-.62)/.38,2))):1;
      for(let j=0;j<=n;j++){const a=-.95+j/n*(Math.PI+1.9),rx=(.185+.045*k)*cl,ry=(.225+.05*k)*cl;PP.push(Math.cos(a)*rx,.27+Math.sin(a)*ry*(Math.sin(a)<0?1.05:1)+(t>.5?(t-.5)*.16:0)+(Math.sin(a)>.8?.02:0),z-(Math.sin(a)>.6?.03*(1-t):0));}}
     for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1, a,a+n+1,a+1,a+1,a+n+1,a+n+2);}
     const mk=ii=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(PP,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(PP.length/3*2).fill(0),2));q.setIndex(ii);q.computeVertexNormals();return q;};
     const out=[],inn=[];for(let i=0;i<I.length;i+=12){out.push(...I.slice(i,i+6));inn.push(...I.slice(i+6,i+12));}
     // whichever winding faces out is the cloth, the other is its dark lining
     put(head,mk(out),0,0,0,P.cloak);const li=put(head,mk(inn),0,0,0,P.void);li.scale.set(.985,.995,.985);
     for(let j=0;j<n;j++){const a=j*3,b=a+3,p1=new THREE.Vector3(PP[a],PP[a+1],PP[a+2]),p2=new THREE.Vector3(PP[b],PP[b+1],PP[b+2]),mid=p1.clone().add(p2).multiplyScalar(.5);const e=E(head,.02,p1.distanceTo(p2)*.72,.022,mid.x,mid.y,mid.z,P.cloakL,{seg:8,seg2:6});e.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),p2.sub(p1).normalize());}}
    L(head,[[.44,.09,.06,0,.13],[.3,.17,.09,0,.14],[.14,.165,.1,0,.12],[0,.15,.11,0,.09],[-.08,.16,.1,0,.07]],P.cloak);
    for(const s of [-1,1])E(head,.032,.013,.014,.062*s,.265,-.128,P.eye,{glow:1,rz:.14*s});
    L(head,[[.2,.12,.12,0,-.012],[.14,.13,.135,0,-.012],[.04,.11,.12,0,-.01],[-.04,.13,.13]],0x1d1b23);
    const arms=[-1,1].map(s=>pivot(torso,.36*s,.7,0));
    arms.forEach((A,i)=>{const s=i?1:-1;body(A,.2,.22,ARM(1,1),P.shirt);L(A,[[.11,.05,.06],[.06,.12,.13],[-.08,.142,.15],[-.28,.135,.145],[-.4,.148,.158],[-.42,.12,.13]],P.cloak);
      L(A,[[-.4,.092,.098],[-.45,.108,.112],[-.6,.092,.096],[-.66,.086,.09]],P.leather);for(let k=0;k<3;k++)B(A,.205,.02,.225,0,-.47-k*.07,0,P.leatherD);fist(A,s,P.glove,0x3a2b22,1.08);});
    arms[0].rotation.z=-.13;arms[1].rotation.z=.13;
    return finish(g,hips,torso,head,arms,legs,{cape,hipY:1.14});
  }

  // ───────────────────────────── MAN IN A SUIT (bulky chest, black glasses) ─────────────────────────────
  function makeAgent(){
    const P={suit:0x1d1f25,suitL:0x31343d,suitK:0x121317,shirt:0xf1f1ee,tie:0x0b0b0d,skin:0xc99272,skinD:0xa87556,hair:0x1f1813,glass:0x08090c,frame:0x2a2c30,shoe:0x0e0e10,sole:0x2a2a2a,cuff:0xe4e4e0,link:0xc9b26a,wire:0xd6d6d6},M={metal:1};
    const g=new THREE.Group();g.name='agent';const hips=pivot(g,0,1.12,0),torso=pivot(hips,0,.02,0),legs=[-1,1].map(s=>pivot(hips,.17*s,0,0));
    legs.forEach(l=>{body(l,.27,.3,[[.06,.13,.15],[-.06,.158,.176],[-.3,.148,.162],[-.55,.128,.142],[-.8,.12,.134],[-1.0,.116,.132]],P.suit);
      B(l,.012,.9,.014,0,-.5,-.15,P.suitL);shoe(l,P.shoe,P.sole,.98);E(l,.06,.02,.05,0,-.99,-.18,0x3a3c42);});
    body(torso,.72,.42,[[.93,.09,.09],[.885,.17,.13],[.83,.31,.17],[.74,.385,.205],[.6,.39,.226,0,-.012],[.44,.345,.212,0,-.01],[.27,.295,.186],[.12,.29,.182],[-.02,.305,.192],[-.14,.31,.196]],P.suit,{seg:22});
    for(const s of [-1,1])E(torso,.17,.13,.09,.16*s,.61,-.165,P.suit);
    // shirt, tie and lapels follow the chest
    L(torso,[[.87,.07,.02,0,-.105],[.8,.085,.02,0,-.17],[.62,.07,.02,0,-.236],[.45,.035,.02,0,-.228],[.37,.008,.015,0,-.212]],P.shirt,{n:3,seg:12});
    L(torso,[[.85,.034,.02,0,-.13],[.8,.026,.02,0,-.178],[.62,.034,.016,0,-.25],[.47,.044,.016,0,-.246],[.41,.008,.012,0,-.23]],P.tie,{n:3,seg:10});E(torso,.036,.032,.026,0,.835,-.15,P.tie);
    for(const s of [-1,1]){L(torso,[[.87,.03,.018,.1*s,-.09],[.78,.055,.02,.13*s,-.188],[.66,.056,.018,.112*s,-.25],[.5,.036,.016,.062*s,-.248],[.36,.01,.012,.012*s,-.218]],P.suitL,{n:3,seg:12});}
    for(let k=0;k<2;k++)E(torso,.017,.017,.01,0,.31-k*.1,-.2,0x4a4c54,{seg:10});B(torso,.012,.42,.012,.012,.12,-.196,P.suitK,{free:1});
    B(torso,.1,.045,.03,-.22,.7,-.215,P.shirt,{rz:.1});for(const s of [-1,1])B(torso,.17,.05,.03,.2*s,.17,-.205,P.suitK);
    B(torso,.014,.3,.02,0,.02,.205,P.suitK);
    const head=pivot(torso,0,.86,0);NECK(head,P.skinD,.1);
    L(head,[[.06,.112,.112],[.03,.122,.122],[-.01,.14,.135]],P.shirt);
    body(head,.36,.36,HEAD(1.05,1.12).map(r=>[r[0]+.02,r[1],r[2],r[3],r[4]]),P.skin,{n:2.5});face(head,P,{d:.182,y:.285,noEyes:1,frown:.05});
    L(head,[[.505,.06,.07,0,.02],[.49,.14,.15,0,.02],[.44,.183,.193,0,.018],[.38,.19,.18,0,.03],[.28,.186,.15,0,.055],[.19,.16,.12,0,.075],[.16,.12,.08,0,.08]],P.hair,{seg:20,n:2.5});
    E(head,.15,.05,.06,.01,.455,-.13,P.hair,{rx:.4});for(const s of [-1,1])E(head,.012,.055,.03,.178*s,.31,-.035,P.hair);
    for(const s of [-1,1]){B(head,.14,.075,.03,.082*s,.3,-.192,P.glass,{metal:1,free:1,R:.045,r:.48,ry:-.16*s});B(head,.014,.018,.2,.182*s,.315,-.09,P.frame,{free:1});}
    B(head,.33,.018,.028,0,.336,-.19,P.frame);B(head,.05,.018,.02,0,.31,-.2,P.frame,{free:1});
    E(head,.03,.018,.03,0,.088,-.155,P.skin);
    E(head,.018,.022,.02,.195,.25,-.005,P.wire);for(let k=0;k<6;k++)E(head,.009,.014,.009,.186-.004*k+(k%2?.008:0),.21-k*.026,.03+k*.006,P.wire,{seg:6,seg2:5});
    const arms=[-1,1].map(s=>pivot(torso,.44*s,.72,0));
    arms.forEach((A,i)=>{const s=i?1:-1;L(A,[[.115,.06,.07],[.07,.13,.14],[-.06,.16,.168],[-.22,.146,.152],[-.38,.122,.13],[-.52,.12,.128],[-.7,.1,.108],[-.72,.085,.092]],P.suit);
      L(A,[[-.7,.09,.098],[-.745,.092,.1],[-.75,.08,.088]],P.cuff);E(A,.012,.014,.014,.088*s,-.73,-.03,P.link,M);fist(A,s,P.skin,P.skinD,1.14,-.82);});
    arms[0].rotation.z=-.2;arms[1].rotation.z=.2;
    return finish(g,hips,torso,head,arms,legs,{wide:{t:1.16,l:1.16,a:1.12,h:1.05}});
  }

  // ───────────────────────────── ORC (original design) ─────────────────────────────
  function makeOrc(){
    const P={skin:0x6f8f3c,skinD:0x557030,skinL:0x86a64c,hair:0x17130f,bone:0xe9dfc4,boneD:0xc4b48e,lip:0x4a5a2a,leather:0x5d3d25,leatherD:0x3f2918,fur:0x6d533a,furD:0x4b3827,furL:0x8b6c4c,iron:0x7c8188,ironD:0x50545b,red:0x9c2b1f,cloth:0x6b2a20,paint:0xb23322,eye:0xffb52e},M={metal:1};
    const g=new THREE.Group();g.name='orc';const hips=pivot(g,0,1.1,0),torso=pivot(hips,0,.02,0),legs=[-1,1].map(s=>pivot(hips,.2*s,0,0));
    legs.forEach(l=>{body(l,.32,.35,LEG(1.22,1.18),P.skin);
      L(l,[[.07,.16,.18],[-.08,.19,.212],[-.3,.186,.204],[-.42,.175,.19],[-.45,.15,.165]],P.leather);
      for(const [x,h] of [[-.11,.05],[-.04,.075],[.04,.055],[.11,.07]])E(l,.04,h,.026,x,-.45,-.165+Math.abs(x)*.35,P.leather);
      L(l,[[-.68,.142,.16,0,.01],[-.73,.176,.194,0,.01],[-.8,.17,.188],[-.84,.15,.166]],P.furD);
      for(let k=0;k<11;k++){const a=k/11*6.283;E(l,.045,.07,.03,Math.cos(a)*.162,-.785,Math.sin(a)*.178,k%2?P.fur:P.furL,{ry:-a+1.57,seg:8,seg2:6});}
      L(l,[[-.82,.13,.144],[-.95,.126,.142],[-1.03,.13,.15]],P.leatherD);for(const y of [-.88,-.95])L(l,[[y,.13,.146],[y-.014,.14,.156],[y-.03,.13,.146]],P.leather,{sub:1});
      E(l,.142,.105,.17,0,-1.015,.01,P.leatherD);E(l,.15,.082,.2,0,-1.045,-.12,P.leatherD);B(l,.3,.045,.5,0,-1.1,-.055,0x1d150e,{free:1,R:.14,r:.48});
      E(l,.115,.06,.07,0,-1.04,-.265,P.iron,M);});
    // big bare torso: thick trapezius, slab chest, belly
    body(torso,.74,.44,[[.98,.11,.1,0,-.02],[.93,.2,.14,0,-.01],[.86,.33,.185],[.75,.41,.225],[.6,.4,.236,0,-.014],[.42,.345,.222,0,-.014],[.25,.325,.22,0,-.018],[.1,.33,.218,0,-.01],[-.04,.32,.205],[-.1,.24,.16]],P.skin,{seg:22});
    for(const s of [-1,1]){E(torso,.185,.125,.09,.175*s,.67,-.165,P.skinL,{rz:.12*s});E(torso,.018,.018,.012,.215*s,.625,-.252,P.skinD);
      for(let k=0;k<3;k++)E(torso,.092,.058,.03,.084*s,.48-k*.105,-.214,P.skin);E(torso,.05,.15,.07,.285*s,.42,-.1,P.skinD,{rz:-.15*s});E(torso,.13,.09,.11,.16*s,.9,.03,P.skin,{rz:-.5*s});}
    // war paint on the chest
    for(let k=0;k<3;k++)B(torso,.03,.2,.02,-.2+k*.06,.67,-.262+k*.004,P.paint,{free:1,rz:.28});
    // belt with a skull buckle, hide loincloth and a bone-tooth necklace
    L(torso,[[.14,.33,.222,0,-.012],[.1,.352,.24,0,-.012],[.0,.352,.238,0,-.008],[-.03,.33,.22,0,-.006]],P.leatherD,{seg:22});for(const s of [-1,1])for(const x of [.16,.26])E(torso,.02,.02,.014,x*s,.05,-.232+x*.2*(x>.2?1.6:.9),P.iron,{metal:1,seg:8,seg2:6});
    E(torso,.072,.07,.045,0,.065,-.25,P.bone);E(torso,.046,.036,.035,0,.0,-.255,P.bone);for(const s of [-1,1])E(torso,.02,.022,.014,.028*s,.06,-.29,0x1c120c,{seg:8,seg2:6});for(const x of [-.022,0,.022])E(torso,.007,.016,.008,x,-.018,-.288,P.boneD,{seg:6,seg2:5});
    for(const z of [-1,1]){L(torso,[[.0,.15,.02,0,z*.225],[-.2,.165,.02,0,z*.25],[-.42,.15,.018,0,z*.25]],P.cloth,{n:3,seg:14});for(const [x,h] of [[-.11,.05],[-.04,.08],[.04,.055],[.11,.075]])E(torso,.042,h,.018,x,-.42,z*.25,P.cloth);}
    for(let k=0;k<9;k++){const a=(k-4)*.3,x=Math.sin(a)*.215,y=.93-Math.cos(a)*.155;E(torso,.014,.014,.014,x,y+.01,-.235+Math.abs(x)*.3,P.leatherD,{seg:6,seg2:5});K(torso,.018,.07+(k===4?.03:0),x,y,-.25+Math.abs(x)*.32,k%2?P.boneD:P.bone,{rx:Math.PI,rz:-a*.5});}
    B(torso,.09,.86,.04,0,.52,-.23,P.leather,{rz:-.72});B(torso,.09,.86,.04,0,.52,.23,P.leather,{rz:.72});
    const head=pivot(torso,0,.88,-.035);L(head,[[.12,.13,.13],[0,.15,.15],[-.08,.19,.16]],P.skin);
    // heavy head: low brow, wide jaw
    body(head,.4,.38,[[.46,.05,.06,0,.02],[.445,.11,.12,0,.015],[.4,.158,.17,0,.01],[.32,.18,.188],[.24,.186,.19,0,-.004],[.15,.196,.196,0,-.014],[.08,.178,.186,0,-.026],[.02,.12,.13,0,-.034]],P.skin,{seg:20});
    E(head,.165,.036,.05,0,.33,-.155,P.skinD);for(const s of [-1,1]){E(head,.08,.028,.04,.08*s,.33,-.178,P.skin,{rz:.3*s});B(head,.09,.022,.024,.082*s,.352,-.198,P.hair,{free:1,rz:.34*s,ry:-.25*s});
      E(head,.032,.02,.016,.08*s,.282,-.178,0x2a1c0c);E(head,.022,.016,.014,.08*s,.282,-.186,P.eye,{glow:1,seg:10});E(head,.007,.013,.007,.08*s,.282,-.198,0x0a0502,{seg:6,seg2:5});
      E(head,.06,.045,.05,.125*s,.205,-.13,P.skinL);
      // long pointed ears, the left one with an iron ring
      const er=K(head,.055,.24,.165*s,.24,.01,P.skin,{rz:-1.15*s,bendz:.06});er.scale.z=.45;const ei=K(head,.034,.17,.18*s,.245,-.012,P.skinD,{rz:-1.15*s,bendz:.05});ei.scale.z=.4;
      // tusks
      K(head,.03,.14,.082*s,.1,-.2,P.bone,{rz:-.16*s,rx:.14,bendz:.02});E(head,.036,.024,.03,.082*s,.105,-.196,P.lip);}
    E(head,.045,.05,.045,0,.225,-.2,P.skin);E(head,.062,.032,.042,0,.2,-.208,P.skinD);for(const s of [-1,1])E(head,.012,.01,.01,.026*s,.19,-.244,0x27330f,{seg:6,seg2:5});
    E(head,.125,.06,.06,0,.09,-.17,P.skinL);E(head,.1,.014,.03,0,.128,-.208,0x2a2114);for(const x of [-.03,0,.03])E(head,.012,.012,.008,x,.127,-.234,P.boneD,{seg:6,seg2:5});E(head,.09,.018,.03,0,.108,-.212,P.lip);
    B(head,.016,.15,.014,-.115,.27,-.176,P.paint,{free:1,rz:-.1,ry:.4});
    {const t=new THREE.TorusGeometry(.03,.007,6,14);put(head,t,-.27,.265,.0,P.iron,M);}
    // topknot bound with a leather band
    E(head,.1,.05,.12,0,.44,.03,P.hair);C(head,.036,.045,.07,0,.5,.05,P.leather);L(head,[[.6,.03,.03,0,.08],[.57,.055,.055,0,.1],[.48,.06,.055,0,.17],[.3,.05,.045,0,.225],[.12,.03,.028,0,.23],[.04,.008,.008,0,.22]],P.hair,{seg:12});
    const arms=[-1,1].map(s=>pivot(torso,.47*s,.73,0));
    arms.forEach((A,i)=>{const s=i?1:-1;arm(A,P.skin,1.42,1.36);E(A,.1,.13,.08,0,-.17,-.085,P.skinL);E(A,.085,.13,.07,.015*s,-.2,.09,P.skinD);
      if(i){ // spiked iron pauldron
        E(A,.215,.13,.215,.02,.05,0,P.iron,M);L(A,[[.03,.205,.205,.02],[.0,.226,.226,.02],[-.03,.215,.215,.02]],P.ironD,{metal:1,seg:18});K(A,.045,.16,.05,.15,0,P.boneD,{rz:-.35});K(A,.036,.12,.16,.08,-.06,P.bone,{rz:-1.0});K(A,.036,.12,.16,.08,.08,P.bone,{rz:-1.0});
      }else{E(A,.18,.1,.19,-.01,.05,0,P.furD);for(let k=0;k<16;k++){const a=k/16*6.283;E(A,.055,.095,.035,-.01+Math.cos(a)*.155,.01-(k%2)*.03,Math.sin(a)*.165,k%3===0?P.furL:k%3===1?P.fur:P.furD,{ry:-a+1.57,rx:-.25,seg:8,seg2:6});}}
      L(A,[[-.4,.12,.128],[-.44,.146,.152],[-.6,.126,.132],[-.67,.106,.112]],P.leather);for(const y of [-.46,-.6])L(A,[[y,.138,.144],[y-.015,.148,.154],[y-.035,.136,.142]],P.iron,{metal:1,sub:1});
      for(const z of [-.05,.05])K(A,.02,.06,.13*s,-.55,z,P.bone,{rz:-1.5*s});fist(A,s,P.skin,P.skinD,1.52,-.8);});
    arms[0].rotation.z=-.2;arms[1].rotation.z=.2;arms[0].rotation.x=arms[1].rotation.x=-.1;torso.rotation.x=.05;
    return finish(g,hips,torso,head,arms,legs,{hipY:1.1,wide:{t:1.1,l:1.12,a:1.05,h:1.04}});
  }

  // ── bake: widen the build, then merge each pivot's pieces into one mesh per material
  function bake(g){
    const w=Object.assign({t:1.24,l:1.2,a:1.18,h:1.08},g.userData.wide),p=g.userData.parts;
    p.armL.position.x*=w.t;p.armR.position.x*=w.t;p.legL.position.x*=w.l;p.legR.position.x*=w.l;
    const scaleOf=o=>{for(let q=o;q;q=q.parent){if(q===p.head)return [w.h,1,w.h*.98];if(q===p.armL||q===p.armR)return [w.a,1,w.a];if(q===p.legL||q===p.legR)return [w.l,1,1+(w.l-1)*.6];if(q===p.torso)return [w.t,1,1+(w.t-1)*.45];}return [1,1,1];};
    const groups=[];g.traverse(o=>{if(o.isGroup)groups.push(o);});
    for(const G of groups){
      const ms=G.children.filter(c=>c.isMesh);if(!ms.length)continue;const by={},S=new THREE.Matrix4().makeScale(...scaleOf(G)),col=new THREE.Color();
      for(const m of ms){m.updateMatrix();const q=m.geometry.clone();q.applyMatrix4(new THREE.Matrix4().multiplyMatrices(S,m.matrix));(by[m.userData.k]=by[m.userData.k]||[]).push([q,m.userData.c]);G.remove(m);m.geometry.dispose();}
      for(const k in by){let nv=0,ni=0;for(const [q] of by[k]){nv+=q.attributes.position.count;ni+=q.index.count;}
        const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),V=new Float32Array(nv*3),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let a=0,b=0;
        for(const [q,c] of by[k]){const n=q.attributes.position.count;P.set(q.attributes.position.array,a*3);N.set(q.attributes.normal.array,a*3);U.set(q.attributes.uv.array,a*2);col.setHex(c);for(let i=0;i<n;i++){V[(a+i)*3]=col.r;V[(a+i)*3+1]=col.g;V[(a+i)*3+2]=col.b;}
          const ix=q.index.array;for(let i=0;i<ix.length;i++)I[b+i]=ix[i]+a;a+=n;b+=ix.length;q.dispose();}
        const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(P,3));o.setAttribute('normal',new THREE.BufferAttribute(N,3));
        if(MATS[k].map)o.setAttribute('uv',new THREE.BufferAttribute(U,2));else o.setAttribute('color',new THREE.BufferAttribute(V,3));o.setIndex(new THREE.BufferAttribute(I,1));
        const mesh=new THREE.Mesh(o,MATS[k]);mesh.castShadow=k!=='glow';mesh.receiveShadow=true;G.add(mesh);}
    }
    return g;
  }
  // a copy that shares the baked geometry
  function copyOf(t){const map=new Map();
    const cp=o=>{const n=o.isMesh?new THREE.Mesh(o.geometry,o.material):new THREE.Group();n.name=o.name;n.position.copy(o.position);n.rotation.copy(o.rotation);n.castShadow=o.castShadow;n.receiveShadow=o.receiveShadow;map.set(o,n);for(const c of o.children)n.add(cp(c));return n;};
    const g=cp(t),u=t.userData;g.userData={parts:{},rest:{armL:u.rest.armL.clone(),armR:u.rest.armR.clone()}};for(const k in u.parts)g.userData.parts[k]=map.get(u.parts[k]);
    if(u.hipY)g.userData.hipY=u.hipY;if(u.armSwing!=null)g.userData.armSwing=u.armSwing;g.userData.lean=u.parts.torso.rotation.x;return g;}

  // idle breathing and a walk cycle; walk 0..1 blends between them
  function animateCharacter(g,t,walk){
    const p=g.userData.parts,r=g.userData.rest,w=walk||0,s=Math.sin(t*7);
    if(!g.userData.restL){g.userData.restL=p.legL.rotation.x;g.userData.restR=p.legR.rotation.x;}
    p.legL.rotation.x=g.userData.restL*(1-w)+s*0.6*w;p.legR.rotation.x=g.userData.restR*(1-w)-s*0.6*w;
    const sw=(g.userData.armSwing??1)*0.25;
    p.armL.rotation.x=r.armL.x+(-s*sw*w);p.armR.rotation.x=r.armR.x+(s*sw*w);
    p.armL.rotation.z=r.armL.z;p.armR.rotation.z=r.armR.z;p.armL.rotation.y=r.armL.y;p.armR.rotation.y=r.armR.y;
    p.hips.position.y=(g.userData.hipY||1.12)+Math.abs(Math.cos(t*7))*0.05*w+Math.sin(t*2)*0.008*(1-w);
    p.torso.rotation.y=s*0.08*w;p.torso.rotation.x=(g.userData.lean||0)+0.03*w;
    p.head.rotation.y=Math.sin(t*0.7)*0.15*(1-w);
    if(p.cape)p.cape.rotation.x=0.08+(0.15+Math.sin(t*5)*0.05)*w+Math.sin(t*1.5)*0.02;
  }
  const LIST=[
    {key:'soldier',name:'Soldier',make:makeSoldier},{key:'knight',name:'Knight',make:makeKnight},
    {key:'fighter',name:'Martial Artist',make:makeFighter},{key:'panda',name:'Panda',make:makePanda},{key:'hooded',name:'Iron Wanderer',make:makeHooded},{key:'agent',name:'The Suit',make:makeAgent},
    {key:'orc',name:'Orc',make:makeOrc}];
  const baked={};
  const make=k=>{const c=LIST.find(x=>x.key===k)||LIST[0];return copyOf(baked[c.key]||(baked[c.key]=bake(c.make())));};
  window.CBMChars={setEmissive:hex=>{for(const k in MATS){const m=MATS[k];if(m.emissive)m.emissive.setHex(hex);}},animateCharacter,LIST,make};
})();
