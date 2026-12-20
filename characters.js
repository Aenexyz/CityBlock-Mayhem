// CityBlock Mayhem — block-built characters (Three.js r128)
// makeSoldier() and makeKnight() each return a THREE.Group about 2.6m tall (the game's player height),
// standing on y=0 and facing -Z (the game's forward). Limbs hang from pivot groups so they can be animated:
//   g.userData.parts = {hips, torso, head, armL, armR, legL, legR}
//   animateCharacter(g, t, walk)  // t = seconds, walk = 0 (idle) .. 1 (full walk cycle)
(function(){
  const matCache={};
  function mat(c,o){
    const k=c+'|'+(o?JSON.stringify(o):'');
    if(!matCache[k]){
      matCache[k]=o&&o.glow?new THREE.MeshBasicMaterial({color:c})
        :o&&o.metal?new THREE.MeshStandardMaterial({color:c,metalness:Math.min(o.metal,0.45),roughness:Math.max(o.rough??0.35,0.4),flatShading:true})
        :new THREE.MeshLambertMaterial({color:c,flatShading:true});
    }
    return matCache[k];
  }
  // add a block: size w,h,d at x,y,z (centre) to parent; rx/ry/rz optional rotation
  function B(p,w,h,d,x,y,z,c,o){
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c,o));
    m.position.set(x,y,z);
    if(o){if(o.rx)m.rotation.x=o.rx;if(o.ry)m.rotation.y=o.ry;if(o.rz)m.rotation.z=o.rz;}
    m.castShadow=true;m.receiveShadow=true;p.add(m);return m;
  }
  function C(p,rt,rb,h,x,y,z,c,o,seg){ // cylinder
    const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||10),mat(c,o));
    m.position.set(x,y,z);if(o){if(o.rx)m.rotation.x=o.rx;if(o.rz)m.rotation.z=o.rz;}
    m.castShadow=true;p.add(m);return m;
  }
  // point a limb (which hangs along -Y) toward a target given in its parent's space
  function aimLimb(L,tx,ty,tz){const d=new THREE.Vector3(tx-L.position.x,ty-L.position.y,tz-L.position.z).normalize();L.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),d);}
  function pivot(p,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;}
  // scatter small camo blocks over a box face area (deterministic)
  function camo(p,w,h,d,x,y,z,cols,n,seed){
    let s=seed||7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let i=0;i<n;i++){
      const face=(R()*4)|0,pw=0.06+R()*0.1,ph=0.05+R()*0.12,c=cols[(R()*cols.length)|0];
      const u=(R()-.5),v=(R()-.5);
      if(face===0)B(p,pw,ph,0.012,x+u*(w-pw),y+v*(h-ph),z-d/2-0.004,c);
      else if(face===1)B(p,pw,ph,0.012,x+u*(w-pw),y+v*(h-ph),z+d/2+0.004,c);
      else if(face===2)B(p,0.012,ph,pw,x-w/2-0.004,y+v*(h-ph),z+u*(d-pw),c);
      else B(p,0.012,ph,pw,x+w/2+0.004,y+v*(h-ph),z+u*(d-pw),c);
    }
  }

  // ───────────────────────────── SOLDIER ─────────────────────────────
  function makeSoldier(){
    const P={
      skin:0xc89070,skinD:0xa8735a,shirt:0x4b5530,pants:0x6f6a4c,camoA:0x3e4428,camoB:0x8c7f58,camoC:0x2d2a20,
      coyote:0x7d6a48,coyoteD:0x625237,black:0x1c1d1f,gun:0x2a2c2f,gunL:0x3d4045,boot:0x4a3a28,sole:0x1f1a15,
      helm:0x6a5f46,helmD:0x4f4634,nvg:0x2b2f2a,lens:0x45ff8a,tan:0xb59b6b,flagR:0xb3262e,flagW:0xeeeeee,flagB:0x2a3f8f,strap:0x3b3326
    };
    const g=new THREE.Group();g.name='soldier';
    const hips=pivot(g,0,1.12,0);
    // ── legs (pivot at the hip joint)
    const legs=[];
    for(const sx of [-1,1]){
      const L=pivot(hips,0.17*sx,0,0);legs.push(L);
      B(L,0.27,0.52,0.3,0,-0.27,0,P.pants);camo(L,0.27,0.52,0.3,0,-0.27,0,[P.camoA,P.camoB,P.camoC],10,sx>0?11:23);
      B(L,0.29,0.06,0.32,0,-0.08,0,P.pants);                            // cargo seam
      B(L,0.07,0.16,0.14,0.15*sx,-0.32,0.02,P.pants);                   // cargo pocket
      B(L,0.025,0.03,0.15,0.17*sx,-0.25,0.02,P.camoC);                  // pocket flap
      B(L,0.25,0.5,0.27,0,-0.78,0.01,P.pants);camo(L,0.25,0.5,0.27,0,-0.78,0.01,[P.camoA,P.camoB,P.camoC],8,sx>0?31:47);
      B(L,0.24,0.2,0.08,0,-0.58,-0.16,P.black);                         // knee pad
      B(L,0.18,0.1,0.02,0,-0.58,-0.205,0x2f3134);                       // knee pad cap
      B(L,0.27,0.03,0.29,0,-0.52,0,P.strap);B(L,0.27,0.03,0.29,0,-0.65,0,P.strap); // knee pad straps
      // boots
      B(L,0.28,0.24,0.34,0,-1.0,-0.03,P.boot);
      B(L,0.29,0.06,0.42,0,-1.09,-0.07,P.sole);
      B(L,0.26,0.1,0.12,0,-0.98,-0.2,P.boot);                           // toe cap
      for(let i=0;i<3;i++)B(L,0.2,0.012,0.012,0,-0.92-i*0.045,-0.155,0x111111); // laces
    }
    // thigh holster on the right leg with a pistol grip
    B(legs[1],0.08,0.24,0.16,0.17,-0.3,0.02,P.black);B(legs[1],0.06,0.1,0.06,0.17,-0.15,0.06,P.gun);
    // ── torso (pivot at the waist)
    const torso=pivot(hips,0,0.02,0);
    B(torso,0.62,0.12,0.34,0,0.04,0,P.pants);                           // seat of the trousers
    B(torso,0.64,0.07,0.36,0,0.1,0,P.strap);                             // riggers belt
    B(torso,0.1,0.06,0.02,0,0.1,-0.19,0x8a8a8a,{metal:.8});              // buckle
    B(torso,0.12,0.12,0.1,-0.26,0.06,0.13,P.coyoteD);                    // dump pouch
    B(torso,0.1,0.14,0.08,0.29,0.06,-0.08,P.black);                      // IFAK
    B(torso,0.03,0.08,0.002,0.29,0.08,-0.122,0xc0302a);                  // red cross tab
    B(torso,0.58,0.62,0.32,0,0.46,0,P.shirt);camo(torso,0.58,0.62,0.32,0,0.46,0,[P.camoA,P.camoC],10,5);
    // plate carrier
    B(torso,0.54,0.5,0.06,0,0.5,-0.19,P.coyote);                          // front plate
    B(torso,0.54,0.52,0.06,0,0.5,0.19,P.coyote);                          // back plate
    B(torso,0.66,0.2,0.4,0,0.34,0,P.coyoteD);                             // cummerbund
    for(const sx of [-1,1])B(torso,0.12,0.06,0.42,0.2*sx,0.76,0,P.coyoteD); // shoulder straps
    for(let i=0;i<3;i++){                                                // triple mag pouch
      const x=-0.16+i*0.16;
      B(torso,0.13,0.18,0.09,x,0.36,-0.255,P.coyoteD);
      B(torso,0.09,0.05,0.07,x,0.475,-0.25,P.gun);                       // magazine tops
      B(torso,0.13,0.03,0.095,x,0.44,-0.255,P.strap);                    // bungee
    }
    B(torso,0.3,0.12,0.06,0,0.6,-0.245,P.coyoteD);                        // admin pouch
    B(torso,0.18,0.04,0.005,0,0.63,-0.278,P.tan);                         // name tape
    // MOLLE webbing rows on the front plate
    for(let r=0;r<3;r++)B(torso,0.5,0.012,0.008,0,0.55+r*0.05,-0.222,P.strap);
    // radio on the left side, with antenna
    B(torso,0.09,0.2,0.09,-0.36,0.5,-0.02,P.gunL);B(torso,0.07,0.05,0.07,-0.36,0.62,-0.02,P.black);
    C(torso,0.008,0.008,0.5,-0.36,0.86,0.02,P.black,null,6);
    // assault pack + hydration tube
    B(torso,0.46,0.5,0.2,0,0.47,0.32,P.coyoteD);
    B(torso,0.44,0.12,0.04,0,0.32,0.43,P.coyote);B(torso,0.3,0.03,0.05,0,0.62,0.43,P.strap);
    B(torso,0.28,0.18,0.06,0,0.5,0.45,P.coyote);                          // front pocket
    C(torso,0.015,0.015,0.55,0.22,0.66,-0.05,P.black,{rx:0.4},6);
    // ── head (pivot at the neck)
    const head=pivot(torso,0,0.8,0);
    B(head,0.16,0.08,0.16,0,0.02,0,P.skinD);                              // neck
    B(head,0.34,0.36,0.34,0,0.24,0,P.skin);
    B(head,0.06,0.03,0.02,-0.08,0.27,-0.172,0x1b1b1b);B(head,0.06,0.03,0.02,0.08,0.27,-0.172,0x1b1b1b); // eyes
    B(head,0.07,0.02,0.02,-0.08,0.305,-0.172,0x3a2a1c);B(head,0.07,0.02,0.02,0.08,0.305,-0.172,0x3a2a1c); // brows
    B(head,0.05,0.06,0.04,0,0.21,-0.18,P.skinD);                          // nose
    B(head,0.3,0.12,0.02,0,0.12,-0.172,0x40362c);                         // shemagh / face covering
    B(head,0.34,0.12,0.34,0,0.12,0.004,0x40362c);
    // high-cut helmet
    B(head,0.4,0.16,0.4,0,0.47,0,P.helm);B(head,0.34,0.06,0.34,0,0.57,0,P.helm);
    B(head,0.42,0.06,0.42,0,0.38,0.01,P.helmD);                            // brim
    for(const sx of [-1,1]){
      B(head,0.03,0.08,0.22,0.215*sx,0.43,0.02,P.black);                  // side rails
      B(head,0.06,0.13,0.11,0.2*sx,0.25,0.01,P.black);                    // headset ear cups
      B(head,0.02,0.05,0.07,0.235*sx,0.25,0.01,0x3a3c40);
    }
    B(head,0.02,0.02,0.2,-0.2,0.18,-0.1,P.black,{ry:0.3});                // boom mic
    B(head,0.1,0.05,0.05,0,0.43,-0.215,P.gunL);                            // NVG shroud
    // NVG: mount arm + twin tubes with glowing lenses
    B(head,0.05,0.1,0.06,0,0.37,-0.25,P.nvg);
    for(const sx of [-1,1]){C(head,0.035,0.035,0.12,0.055*sx,0.33,-0.3,P.nvg,{rx:Math.PI/2},10);C(head,0.025,0.025,0.01,0.055*sx,0.33,-0.365,P.lens,{rx:Math.PI/2,glow:1},10);}
    B(head,0.12,0.08,0.06,0,0.44,0.22,P.black);                            // counterweight pouch
    B(head,0.05,0.03,0.03,0.12,0.54,0.17,0xff3030,{glow:1});              // IR strobe
    // ── arms (pivot at the shoulder)
    const arms=[];
    for(const sx of [-1,1]){
      const A=pivot(torso,0.4*sx,0.72,0);arms.push(A);
      B(A,0.2,0.36,0.22,0,-0.17,0,P.shirt);camo(A,0.2,0.36,0.22,0,-0.17,0,[P.camoA,P.camoB,P.camoC],6,sx>0?61:73);
      B(A,0.22,0.08,0.24,0,-0.03,0,P.coyoteD);                             // shoulder pad
      B(A,0.18,0.32,0.2,0,-0.5,0,P.shirt);camo(A,0.18,0.32,0.2,0,-0.5,0,[P.camoA,P.camoB],5,sx>0?83:97);
      B(A,0.2,0.1,0.06,0,-0.37,0.1,P.black);                               // elbow pad
      B(A,0.17,0.14,0.2,0,-0.72,-0.01,P.black);                             // glove
      B(A,0.13,0.04,0.06,0,-0.79,-0.11,0x2a2b2e);                           // knuckles
    }
    // US flag patch on the right shoulder
    const fl=arms[1];B(fl,0.005,0.08,0.12,0.103,-0.15,0,P.flagW);
    for(let i=0;i<3;i++)B(fl,0.006,0.012,0.12,0.104,-0.12-i*0.026,0,P.flagR);
    B(fl,0.007,0.04,0.05,0.105,-0.13,-0.035,P.flagB);
    // arms relaxed at the sides (no rifle)
    arms[0].rotation.z=-0.1;arms[1].rotation.z=0.1;
    g.userData.parts={hips,torso,head,armL:arms[0],armR:arms[1],legL:legs[0],legR:legs[1]};
    g.userData.rest={armL:arms[0].rotation.clone(),armR:arms[1].rotation.clone()};
    return g;
  }

  // ───────────────────────────── KNIGHT ─────────────────────────────
  function makeKnight(){
    const P={steel:0xb9c0c9,steelD:0x7c848f,steelK:0x4d535b,gold:0xd6ab3c,goldD:0x9c7a22,red:0x9b1b22,redD:0x6e1117,
      mail:0x8a9099,leather:0x5a3a22,blade:0xdfe6ee,dark:0x111317,plume:0xc4232e,plumeL:0xe8424a};
    const M={metal:.75,rough:.35},MD={metal:.7,rough:.45},G={metal:.9,rough:.3};
    const g=new THREE.Group();g.name='knight';
    const hips=pivot(g,0,1.12,0);
    const legs=[];
    for(const sx of [-1,1]){
      const L=pivot(hips,0.17*sx,0,0);legs.push(L);
      B(L,0.27,0.5,0.3,0,-0.26,0,P.mail);                                    // mail chausses
      B(L,0.29,0.44,0.16,0,-0.26,-0.08,P.steel,M);                            // cuisse (thigh plate)
      B(L,0.3,0.04,0.17,0,-0.07,-0.085,P.gold,G);                             // gold edge
      // poleyn (knee) with a point and a side wing
      B(L,0.26,0.18,0.12,0,-0.56,-0.12,P.steel,M);B(L,0.12,0.12,0.06,0,-0.56,-0.19,P.steelD,{...MD,rz:Math.PI/4});
      B(L,0.04,0.16,0.14,0.15*sx,-0.56,-0.05,P.steelD,MD);
      B(L,0.25,0.42,0.27,0,-0.82,0,P.steel,M);                               // greave
      B(L,0.04,0.4,0.03,0,-0.82,-0.14,P.steelD,MD);                            // shin ridge
      for(const y of [-0.66,-0.98])B(L,0.27,0.025,0.29,0,y,0,P.steelK,MD);   // rivet bands
      // sabaton: overlapping lames
      B(L,0.27,0.12,0.32,0,-1.06,-0.02,P.steel,M);
      for(let i=0;i<4;i++)B(L,0.25-i*0.02,0.09-i*0.012,0.07,0,-1.07-i*0.005,-0.19-i*0.055,i%2?P.steelD:P.steel,M);
      B(L,0.28,0.03,0.44,0,-1.12,-0.08,P.steelK,MD);
    }
    const torso=pivot(hips,0,0.02,0);
    // faulds: three overlapping hoop plates, tassets on the thighs
    for(let i=0;i<3;i++)B(torso,0.66+i*0.03,0.08,0.38+i*0.02,0,0.12-i*0.07,0,i%2?P.steelD:P.steel,M);
    for(const sx of [-1,1]){B(torso,0.24,0.22,0.06,0.17*sx,-0.08,-0.21,P.steel,M);B(torso,0.25,0.025,0.065,0.17*sx,-0.18,-0.21,P.gold,G);}
    B(torso,0.66,0.07,0.38,0,0.2,0,P.leather);B(torso,0.1,0.09,0.03,0,0.2,-0.2,P.gold,G); // sword belt + buckle
    B(torso,0.6,0.62,0.34,0,0.52,0,P.mail);                                     // mail shirt
    // breastplate with a centre ridge and gold trim
    B(torso,0.56,0.5,0.08,0,0.56,-0.19,P.steel,M);B(torso,0.06,0.5,0.06,0,0.56,-0.23,P.steelD,MD);
    B(torso,0.58,0.04,0.09,0,0.8,-0.19,P.gold,G);
    B(torso,0.56,0.52,0.06,0,0.54,0.19,P.steel,M);                               // backplate
    // tabard: red with a gold cross, hanging over the faulds
    B(torso,0.4,0.86,0.02,0,0.28,-0.245,P.red);B(torso,0.4,0.86,0.02,0,0.28,0.225,P.red);
    B(torso,0.07,0.5,0.01,0,0.36,-0.258,P.gold);B(torso,0.28,0.07,0.01,0,0.44,-0.258,P.gold);
    B(torso,0.42,0.03,0.025,0,-0.135,-0.245,P.gold);B(torso,0.42,0.03,0.025,0,-0.135,0.225,P.gold);
    // gorget (neck guard)
    B(torso,0.34,0.08,0.3,0,0.86,0,P.steel,M);B(torso,0.3,0.06,0.26,0,0.92,0,P.steelD,MD);
    // cape
    const cape=pivot(torso,0,0.86,0.2);cape.rotation.x=0.08;
    B(cape,0.62,1.32,0.03,0,-0.66,0.03,P.redD);B(cape,0.64,0.05,0.04,0,-1.31,0.03,P.gold);
    // ── head: great helm
    const head=pivot(torso,0,0.88,0);
    B(head,0.4,0.44,0.4,0,0.28,0,P.steel,M);
    B(head,0.42,0.06,0.42,0,0.06,0,P.steelD,MD);
    B(head,0.36,0.08,0.36,0,0.53,0,P.steel,M);B(head,0.3,0.04,0.3,0,0.58,0,P.steelD,MD);
    B(head,0.34,0.035,0.02,0,0.34,-0.205,P.dark);                             // eye slit
    B(head,0.04,0.14,0.02,0,0.35,-0.208,P.gold,G);                            // nasal / cross upright
    B(head,0.36,0.035,0.02,0,0.405,-0.208,P.gold,G);                          // brow band
    for(let r=0;r<2;r++)for(let i=0;i<4;i++)B(head,0.025,0.025,0.02,0.05+i*0.035,0.2+r*0.05,-0.206,P.dark); // breaths
    for(const sx of [-1,1])B(head,0.02,0.3,0.42,0.205*sx,0.28,0,P.steelD,MD);
    // crest + plume
    B(head,0.05,0.1,0.32,0,0.65,0,P.gold,G);
    for(let i=0;i<7;i++){const t=i/6;B(head,0.06,0.18,0.08,0,0.72+Math.sin(t*Math.PI)*0.06,-0.12+t*0.42,i%2?P.plumeL:P.plume,{rx:-0.5+t*1.3});}
    // ── arms
    const arms=[];
    for(const sx of [-1,1]){
      const A=pivot(torso,0.4*sx,0.74,0);arms.push(A);
      // layered pauldron
      for(let i=0;i<3;i++)B(A,0.3-i*0.02,0.09,0.36-i*0.02,0.02*sx,0.06-i*0.075,0,i===0?P.steel:i===1?P.steelD:P.steel,M);
      B(A,0.31,0.025,0.37,0.02*sx,0.105,0,P.gold,G);
      B(A,0.19,0.32,0.21,0,-0.2,0,P.mail);B(A,0.2,0.26,0.22,0,-0.22,0,P.steel,M); // rerebrace
      // couter with fan
      B(A,0.21,0.12,0.22,0,-0.38,0.02,P.steelD,MD);B(A,0.04,0.14,0.14,0.11*sx,-0.38,0.05,P.steel,M);
      B(A,0.18,0.28,0.2,0,-0.55,0,P.steel,M);                                 // vambrace
      B(A,0.19,0.025,0.21,0,-0.44,0,P.gold,G);
      // gauntlet: cuff flare + plated fingers
      B(A,0.22,0.08,0.24,0,-0.69,0,P.steelD,MD);
      B(A,0.17,0.12,0.18,0,-0.77,-0.01,P.steel,M);
      for(let i=0;i<4;i++)B(A,0.035,0.07,0.05,-0.06+i*0.04,-0.85,-0.06,P.steelK,MD);
    }
    // arms relaxed at the sides (no sword or shield)
    arms[0].rotation.z=-0.12;arms[1].rotation.z=0.12;
    g.userData.parts={hips,torso,head,armL:arms[0],armR:arms[1],legL:legs[0],legR:legs[1],cape};
    g.userData.rest={armL:arms[0].rotation.clone(),armR:arms[1].rotation.clone()};
    return g;
  }


  // ───────────────────────────── MARTIAL ARTIST (original design) ─────────────────────────────
  function makeFighter(){
    const P={skin:0xe2b38c,skinD:0xc4936c,hair:0x17110f,top:0xb3261e,topD:0x86190f,trim:0xf2ede4,sash:0x151515,pants:0x23232a,wrap:0xeae4d6,leather:0x6b4429,shoe:0x121214,band:0xd7342a};
    const g=new THREE.Group();g.name='fighter';
    const hips=pivot(g,0,1.12,0);const legs=[];
    for(const sx of [-1,1]){
      const L=pivot(hips,0.14*sx,0,0);legs.push(L);
      B(L,0.26,0.5,0.28,0,-0.26,0,P.pants);B(L,0.27,0.04,0.29,0,-0.4,0,0x2d2d35);   // loose trousers
      B(L,0.25,0.44,0.27,0.0,-0.74,0,P.pants);
      for(let i=0;i<4;i++)B(L,0.2,0.04,0.22,0,-0.86-i*0.04,0,i%2?P.wrap:0xd9d2c2); // ankle wraps
      B(L,0.2,0.1,0.3,0,-1.04,-0.04,P.shoe);B(L,0.21,0.03,0.33,0,-1.1,-0.05,0x2a2a2a);      // cloth shoes
    }
    const torso=pivot(hips,0,0.02,0);
    B(torso,0.5,0.14,0.3,0,0.05,0,P.pants);
    B(torso,0.54,0.1,0.32,0,0.16,0,P.sash);                                        // black sash
    B(torso,0.08,0.3,0.03,0.18,-0.02,-0.17,P.sash,{rz:0.12});B(torso,0.08,0.26,0.03,0.25,-0.02,-0.165,P.sash,{rz:-0.1}); // sash tails
    B(torso,0.5,0.54,0.3,0,0.48,0,P.top);                                         // sleeveless top
    B(torso,0.5,0.06,0.31,0,0.24,0,P.topD);                                        // hem
    B(torso,0.06,0.36,0.02,-0.06,0.58,-0.16,P.trim,{rz:-0.5});B(torso,0.06,0.3,0.02,0.07,0.55,-0.165,P.trim,{rz:0.5}); // crossed collar
    B(torso,0.12,0.12,0.02,0.14,0.42,-0.16,P.trim);B(torso,0.06,0.06,0.022,0.14,0.42,-0.162,P.band); // chest emblem
    for(const sx of [-1,1])B(torso,0.12,0.06,0.31,0.21*sx,0.73,0,P.topD);          // shoulder seams
    const head=pivot(torso,0,0.78,0);
    B(head,0.14,0.08,0.14,0,0.02,0,P.skinD);
    B(head,0.3,0.34,0.3,0,0.22,0,P.skin);
    B(head,0.06,0.035,0.02,-0.07,0.25,-0.152,0x1b1b1b);B(head,0.06,0.035,0.02,0.07,0.25,-0.152,0x1b1b1b);
    B(head,0.06,0.015,0.02,-0.07,0.285,-0.152,P.hair);B(head,0.06,0.015,0.02,0.07,0.285,-0.152,P.hair);
    B(head,0.08,0.02,0.02,0,0.13,-0.152,0xa0453a);                                 // mouth
    B(head,0.32,0.12,0.32,0,0.39,0.01,P.hair);B(head,0.32,0.22,0.06,0,0.28,0.15,P.hair); // hair
    B(head,0.06,0.1,0.02,-0.12,0.33,-0.152,P.hair);B(head,0.08,0.06,0.02,0.1,0.36,-0.152,P.hair); // fringe
    B(head,0.33,0.05,0.33,0,0.34,0,P.band);                                        // headband
    B(head,0.05,0.22,0.02,-0.05,0.24,0.18,P.band,{rz:0.25});B(head,0.05,0.2,0.02,0.04,0.25,0.18,P.band,{rz:-0.2}); // band tails
    for(let i=0;i<5;i++)B(head,0.1-i*0.01,0.1,0.1-i*0.01,0,0.42-i*0.09,0.2+i*0.035,P.hair); // high ponytail
    B(head,0.11,0.05,0.11,0,0.46,0.2,P.band);
    const arms=[];
    for(const sx of [-1,1]){
      const A=pivot(torso,0.33*sx,0.7,0);arms.push(A);
      B(A,0.15,0.34,0.16,0,-0.17,0,P.skin);B(A,0.14,0.3,0.15,0,-0.48,0,P.skin);
      B(A,0.16,0.12,0.17,0,-0.5,0,P.leather);B(A,0.17,0.02,0.18,0,-0.46,0,0xb89060);      // wrist guards
      for(let i=0;i<3;i++)B(A,0.15,0.035,0.16,0,-0.6-i*0.035,0,i%2?P.wrap:0xd9d2c2);     // hand wraps
      B(A,0.14,0.12,0.16,0,-0.71,-0.01,P.skinD);
    }
    // fighting stance: fists up in front of the chin
    aimLimb(arms[1],0.12,0.8,-0.62);aimLimb(arms[0],-0.08,0.86,-0.5);
    legs[1].rotation.x=0.08;legs[0].rotation.x=-0.12;
    g.userData.parts={hips,torso,head,armL:arms[0],armR:arms[1],legL:legs[0],legR:legs[1]};
    g.userData.rest={armL:arms[0].rotation.clone(),armR:arms[1].rotation.clone()};g.userData.armSwing=0.2;
    return g;
  }

  // ───────────────────────────── PANDA MAN ─────────────────────────────
  function makePanda(){
    const P={w:0xf2f0ea,wD:0xd8d4ca,k:0x1b1b1f,kD:0x2a2a30,pad:0x3f3a3a,nose:0x0d0d0f,scarf:0xc6372d,scarfD:0x8f241c,rope:0xb08a4a,bamboo:0x7fae3a,bambooD:0x587a26};
    const g=new THREE.Group();g.name='panda';
    const hips=pivot(g,0,1.08,0);const legs=[];
    for(const sx of [-1,1]){
      const L=pivot(hips,0.2*sx,0,0);legs.push(L);
      B(L,0.34,0.56,0.36,0,-0.3,0,P.k);B(L,0.34,0.06,0.37,0,-0.05,0,P.kD);
      B(L,0.32,0.4,0.34,0,-0.78,0,P.k);
      B(L,0.36,0.16,0.44,0,-1.0,-0.04,P.k);                                         // big feet
      B(L,0.3,0.02,0.3,0,-1.085,-0.05,P.pad);
      for(const tx of [-0.09,0,0.09])B(L,0.07,0.06,0.04,tx,-0.97,-0.27,P.kD);       // toes
    }
    const torso=pivot(hips,0,0.02,0);
    B(torso,0.74,0.36,0.46,0,0.14,0,P.w);                                         // round lower body
    B(torso,0.8,0.42,0.5,0,0.48,0,P.w);
    B(torso,0.5,0.5,0.06,0,0.36,-0.27,P.wD);                                       // belly
    B(torso,0.8,0.22,0.52,0,0.74,0,P.k);                                           // black shoulder band
    B(torso,0.78,0.06,0.48,0,0.1,0,P.rope);B(torso,0.08,0.18,0.04,0.12,0.0,-0.26,P.rope); // rope belt + knot
    // scarf
    B(torso,0.56,0.1,0.52,0,0.88,0,P.scarf);B(torso,0.12,0.36,0.04,-0.18,0.66,-0.28,P.scarf,{rz:0.15});B(torso,0.12,0.06,0.045,-0.2,0.47,-0.28,P.scarfD);
    // bamboo staff across the back
    const st=pivot(torso,0,0.5,0.3);st.rotation.z=0.7;
    for(let i=0;i<6;i++){C(st,0.04,0.04,0.3,0,-0.75+i*0.3,0,i%2?P.bamboo:P.bambooD,null,8);C(st,0.048,0.048,0.03,0,-0.6+i*0.3,0,P.bambooD,null,8);}
    const head=pivot(torso,0,0.94,0);
    B(head,0.5,0.44,0.44,0,0.22,0,P.w);B(head,0.44,0.08,0.4,0,0.47,0,P.w);
    B(head,0.22,0.14,0.08,0,0.12,-0.25,P.w);                                       // muzzle
    B(head,0.09,0.06,0.04,0,0.17,-0.3,P.nose);B(head,0.08,0.02,0.02,0,0.08,-0.29,P.kD); // nose + mouth
    for(const sx of [-1,1]){
      B(head,0.13,0.11,0.03,0.12*sx,0.255,-0.225,P.k,{rz:-0.35*sx});                  // eye patches
      B(head,0.035,0.035,0.02,0.11*sx,0.27,-0.24,0xffffff);B(head,0.02,0.02,0.015,0.11*sx,0.27,-0.252,0x000000);
      B(head,0.14,0.14,0.1,0.21*sx,0.5,0.02,P.k);B(head,0.08,0.08,0.02,0.21*sx,0.5,-0.035,P.pad); // ears
    }
    const arms=[];
    for(const sx of [-1,1]){
      const A=pivot(torso,0.5*sx,0.72,0);arms.push(A);
      B(A,0.26,0.42,0.3,0,-0.2,0,P.k);B(A,0.24,0.36,0.28,0,-0.56,0,P.k);
      B(A,0.25,0.14,0.27,0,-0.78,-0.02,P.kD);B(A,0.16,0.08,0.03,0,-0.8,-0.16,P.pad);   // paws
      for(const tx of [-0.07,0,0.07])B(A,0.05,0.04,0.05,tx,-0.86,-0.12,P.w);          // claws
    }
    arms[0].rotation.z=-0.18;arms[1].rotation.z=0.18;arms[0].rotation.x=-0.15;arms[1].rotation.x=-0.15;
    g.userData.parts={hips,torso,head,armL:arms[0],armR:arms[1],legL:legs[0],legR:legs[1]};
    g.userData.rest={armL:arms[0].rotation.clone(),armR:arms[1].rotation.clone()};g.userData.hipY=1.08;
    return g;
  }

  // ───────────────────────────── HOODED MAN WITH IRON BOOTS ─────────────────────────────
  function makeHooded(){
    const P={cloak:0x2c2a33,cloakD:0x1e1c24,cloakL:0x3a3744,void:0x07070a,eye:0x7ff3ff,leather:0x4b3324,leatherD:0x33231a,iron:0x6e747c,ironD:0x464b52,ironK:0x2c3035,rivet:0x9aa1aa,shirt:0x34313a,glove:0x241a14,lamp:0xffc861};
    const IM={metal:.6,rough:.5};
    const g=new THREE.Group();g.name='hooded';
    const hips=pivot(g,0,1.14,0);const legs=[];
    for(const sx of [-1,1]){
      const L=pivot(hips,0.16*sx,0,0);legs.push(L);
      B(L,0.24,0.48,0.26,0,-0.25,0,P.shirt);
      // iron greaves and heavy iron boots
      B(L,0.3,0.42,0.32,0,-0.74,0,P.iron,IM);
      B(L,0.32,0.05,0.34,0,-0.54,0,P.ironD,IM);B(L,0.32,0.05,0.34,0,-0.76,0,P.ironD,IM);
      B(L,0.2,0.14,0.06,0,-0.6,-0.18,P.ironD,IM);                                    // knee plate
      for(const y of [-0.66,-0.86])for(const x of [-0.1,0.1])B(L,0.035,0.035,0.02,x,y,-0.17,P.rivet,IM);
      B(L,0.36,0.24,0.46,0,-1.0,-0.05,P.iron,IM);                                    // boot
      B(L,0.34,0.12,0.16,0,-1.02,-0.27,P.ironD,IM);                                  // toe cap
      B(L,0.38,0.06,0.5,0,-1.11,-0.06,P.ironK,IM);                                   // thick sole
      for(const x of [-0.14,0.14])B(L,0.03,0.03,0.03,x,-0.94,-0.29,P.rivet,IM);
      B(L,0.38,0.05,0.48,0,-0.89,-0.04,P.ironK,IM);                                  // cuff
    }
    const torso=pivot(hips,0,0.02,0);
    B(torso,0.56,0.62,0.32,0,0.44,0,P.shirt);
    B(torso,0.6,0.08,0.34,0,0.14,0,P.leather);B(torso,0.08,0.08,0.02,0,0.14,-0.18,P.rivet,IM);   // belt
    B(torso,0.1,0.12,0.08,-0.24,0.06,-0.12,P.leatherD);B(torso,0.1,0.12,0.08,0.24,0.06,-0.1,P.leatherD); // pouches
    B(torso,0.08,0.86,0.02,0.1,0.42,-0.17,P.leather,{rz:-0.6});                         // crossed straps
    B(torso,0.08,0.86,0.02,-0.1,0.42,-0.172,P.leatherD,{rz:0.6});
    B(torso,0.05,0.26,0.04,0.3,-0.06,-0.02,P.ironD,IM);B(torso,0.04,0.12,0.04,0.3,0.12,-0.02,P.leather); // dagger at the hip
    // lantern hanging from the belt
    B(torso,0.1,0.14,0.1,-0.3,-0.04,0.02,P.ironK,IM);B(torso,0.07,0.09,0.07,-0.3,-0.04,0.02,P.lamp,{glow:1});
    // long cloak: front panels open over the chest, long back
    B(torso,0.62,1.1,0.05,0,0.22,0.2,P.cloak);B(torso,0.64,0.06,0.06,0,-0.32,0.2,P.cloakD);
    for(const sx of [-1,1]){B(torso,0.18,1.0,0.05,0.24*sx,0.28,-0.19,P.cloak);B(torso,0.04,1.0,0.055,0.15*sx,0.28,-0.19,P.cloakL);}
    B(torso,0.7,0.2,0.4,0,0.74,0,P.cloakD);                                         // mantle
    const cape=pivot(torso,0,0.7,0.22);B(cape,0.6,0.9,0.03,0,-0.45,0.01,P.cloakD);
    const head=pivot(torso,0,0.8,0);
    B(head,0.36,0.38,0.36,0,0.24,0.01,P.void);
    // deep hood with a peak
    B(head,0.44,0.08,0.46,0,0.46,0.02,P.cloak);B(head,0.06,0.42,0.46,-0.21,0.24,0.02,P.cloak);B(head,0.06,0.42,0.46,0.21,0.24,0.02,P.cloak);
    B(head,0.44,0.44,0.06,0,0.24,0.23,P.cloak);B(head,0.3,0.12,0.2,0,0.53,0.14,P.cloak,{rx:-0.4});B(head,0.16,0.1,0.14,0,0.59,0.24,P.cloakD,{rx:-0.7});
    B(head,0.36,0.05,0.06,0,0.42,-0.2,P.cloakL);                                    // hood rim
    B(head,0.05,0.025,0.02,-0.07,0.25,-0.19,P.eye,{glow:1});B(head,0.05,0.025,0.02,0.07,0.25,-0.19,P.eye,{glow:1}); // glowing eyes
    B(head,0.3,0.12,0.04,0,0.12,-0.18,0x1a1820);                                    // face mask
    const arms=[];
    for(const sx of [-1,1]){
      const A=pivot(torso,0.38*sx,0.7,0);arms.push(A);
      B(A,0.2,0.4,0.22,0,-0.2,0,P.cloak);B(A,0.22,0.1,0.24,0,-0.36,0,P.cloakD);
      B(A,0.17,0.26,0.19,0,-0.54,0,P.leather);                                      // bracer
      for(let i=0;i<3;i++)B(A,0.18,0.02,0.2,0,-0.46-i*0.07,0,P.leatherD);
      B(A,0.16,0.14,0.18,0,-0.73,-0.01,P.glove);
    }
    arms[0].rotation.z=-0.1;arms[1].rotation.z=0.1;
    g.userData.parts={hips,torso,head,armL:arms[0],armR:arms[1],legL:legs[0],legR:legs[1],cape};
    g.userData.rest={armL:arms[0].rotation.clone(),armR:arms[1].rotation.clone()};g.userData.hipY=1.14;
    return g;
  }


  // ───────────────────────────── MAN IN A SUIT (bulky chest, black glasses) ─────────────────────────────
  function makeAgent(){
    const P={suit:0x16171b,suitL:0x23252b,suitK:0x0d0e10,shirt:0xf1f1ee,tie:0x0b0b0d,skin:0xc99272,skinD:0xa87556,hair:0x1c1612,glass:0x050608,frame:0x2a2c30,shoe:0x0a0a0b,sole:0x2a2a2a,cuff:0xd8d8d4,link:0xc9b26a,wire:0xd6d6d6};
    const g=new THREE.Group();g.name='agent';
    const hips=pivot(g,0,1.12,0);const legs=[];
    for(const sx of [-1,1]){
      const L=pivot(hips,0.16*sx,0,0);legs.push(L);
      B(L,0.27,0.52,0.3,0,-0.27,0,P.suit);B(L,0.02,0.5,0.01,0,-0.27,-0.152,P.suitL);   // trouser crease
      B(L,0.25,0.48,0.28,0,-0.78,0,P.suit);B(L,0.02,0.46,0.01,0,-0.78,-0.142,P.suitL);
      B(L,0.24,0.12,0.36,0,-1.04,-0.05,P.shoe);B(L,0.25,0.03,0.38,0,-1.105,-0.05,P.sole);  // polished shoes
      B(L,0.18,0.03,0.08,0,-0.985,-0.19,0x2b2d31);                                            // shine
    }
    const torso=pivot(hips,0,0.02,0);
    B(torso,0.62,0.14,0.34,0,0.05,0,P.suit);
    B(torso,0.64,0.05,0.35,0,0.13,0,P.suitK);B(torso,0.07,0.04,0.02,0,0.13,-0.18,0x8a8a8a,{metal:.8}); // belt + buckle
    // jacket: a big barrel chest that widens toward the shoulders
    B(torso,0.66,0.3,0.38,0,0.3,0,P.suit);
    B(torso,0.8,0.36,0.46,0,0.6,-0.01,P.suit);
    B(torso,0.7,0.2,0.1,0,0.6,-0.26,P.suit);                                                // pecs pushing the jacket out
    B(torso,0.86,0.12,0.44,0,0.8,0,P.suit);                                                  // shoulder line
    // shirt, tie and lapels
    B(torso,0.2,0.44,0.02,0,0.6,-0.315,P.shirt);
    B(torso,0.07,0.36,0.025,0,0.6,-0.325,P.tie);B(torso,0.09,0.07,0.03,0,0.79,-0.325,P.tie);  // tie + knot
    B(torso,0.09,0.12,0.03,0,0.41,-0.322,P.tie,{rz:Math.PI/4});                               // tie point
    B(torso,0.1,0.5,0.03,-0.14,0.6,-0.322,P.suitL,{rz:-0.22});B(torso,0.1,0.5,0.03,0.14,0.6,-0.322,P.suitL,{rz:0.22}); // lapels
    for(let i=0;i<2;i++)B(torso,0.035,0.035,0.02,0,0.34+i*0.09,-0.2,0x3a3a3e);                // jacket buttons
    B(torso,0.12,0.06,0.03,-0.22,0.7,-0.31,P.shirt);                                          // pocket square
    B(torso,0.2,0.08,0.03,0.2,0.3,-0.2,P.suitK);B(torso,0.2,0.08,0.03,-0.2,0.3,-0.2,P.suitK); // pocket flaps
    B(torso,0.6,0.5,0.03,0,0.25,0.2,P.suitK);                                                  // back vent shadow
    const head=pivot(torso,0,0.86,0);
    B(head,0.2,0.1,0.2,0,0.03,0,P.skinD);                                                      // thick neck
    B(head,0.22,0.05,0.22,0,0.06,0,P.shirt);                                                    // collar
    B(head,0.36,0.38,0.36,0,0.27,0,P.skin);
    B(head,0.38,0.08,0.38,0,0.47,0,P.hair);B(head,0.38,0.2,0.06,0,0.37,0.16,P.hair);           // short hair
    for(const sx of [-1,1])B(head,0.03,0.1,0.3,0.185*sx,0.38,0.02,P.hair);
    // black glasses
    B(head,0.36,0.03,0.03,0,0.33,-0.19,P.frame);
    for(const sx of [-1,1]){B(head,0.14,0.08,0.03,0.085*sx,0.3,-0.19,P.glass,{metal:.6,rough:.15});B(head,0.02,0.02,0.2,0.185*sx,0.33,-0.08,P.frame);}
    B(head,0.06,0.07,0.05,0,0.23,-0.2,P.skinD);                                                // nose
    B(head,0.12,0.02,0.02,0,0.15,-0.182,0x6e3b30);                                             // mouth
    B(head,0.3,0.06,0.04,0,0.1,-0.16,P.skinD);                                                 // square jaw
    // earpiece with a curly wire
    B(head,0.03,0.05,0.04,0.19,0.27,0.01,P.wire);C(head,0.006,0.006,0.22,0.19,0.13,0.05,P.wire,null,6);
    const arms=[];
    for(const sx of [-1,1]){
      const A=pivot(torso,0.48*sx,0.74,0);arms.push(A);
      B(A,0.26,0.4,0.28,0,-0.2,0,P.suit);B(A,0.22,0.34,0.24,0,-0.54,0,P.suit);              // big sleeves
      B(A,0.2,0.04,0.22,0,-0.7,0,P.cuff);B(A,0.04,0.03,0.03,0.07*sx,-0.7,-0.08,P.link,{metal:.8});
      B(A,0.17,0.14,0.18,0,-0.79,-0.01,P.skin);                                               // hands
    }
    arms[0].rotation.z=-0.2;arms[1].rotation.z=0.2;
    g.userData.parts={hips,torso,head,armL:arms[0],armR:arms[1],legL:legs[0],legR:legs[1]};
    g.userData.rest={armL:arms[0].rotation.clone(),armR:arms[1].rotation.clone()};
    return g;
  }

  // idle breathing and a walk cycle; walk 0..1 blends between them
  function animateCharacter(g,t,walk){
    const p=g.userData.parts,r=g.userData.rest,w=walk||0,s=Math.sin(t*7);
    if(!g.userData.restL){g.userData.restL=p.legL.rotation.x;g.userData.restR=p.legR.rotation.x;}
    p.legL.rotation.x=g.userData.restL*(1-w)+s*0.6*w;p.legR.rotation.x=g.userData.restR*(1-w)-s*0.6*w;
    const sw=(g.userData.armSwing??1)*0.25;
    p.armL.rotation.x=r.armL.x+(-s*sw*w);p.armR.rotation.x=r.armR.x+(s*sw*w);
    p.armL.rotation.z=r.armL.z;p.armR.rotation.z=r.armR.z;p.armL.rotation.y=r.armL.y;p.armR.rotation.y=r.armR.y;
    p.hips.position.y=(g.userData.hipY||1.12)+Math.abs(Math.cos(t*7))*0.05*w+Math.sin(t*2)*0.008*(1-w);
    p.torso.rotation.y=s*0.08*w;p.torso.rotation.x=0.03*w;
    p.head.rotation.y=Math.sin(t*0.7)*0.15*(1-w);
    if(p.cape)p.cape.rotation.x=0.08+(0.15+Math.sin(t*5)*0.05)*w+Math.sin(t*1.5)*0.02;
  }
  // broader shoulders: the chest and everything on it is widened and the arms sit further out (the waist stays put)
  function broaden(g,k){k=k||1.22;const p=g.userData.parts;if(!p||g.userData.broad)return g;g.userData.broad=1;
    for(const c of p.torso.children){if(c===p.head||c===p.armL||c===p.armR||!c.isMesh)continue;if(c.position.y>0.28){c.scale.x*=k;c.position.x*=k;}}
    for(const A of [p.armL,p.armR])A.position.x*=k;return g;}
  const LIST=[
    {key:'soldier',name:'Soldier',make:makeSoldier},{key:'knight',name:'Knight',make:makeKnight},
    {key:'fighter',name:'Martial Artist',make:makeFighter},{key:'panda',name:'Panda',make:makePanda},{key:'hooded',name:'Iron Wanderer',make:makeHooded},{key:'agent',name:'The Suit',make:makeAgent}];
  window.CBMChars={setEmissive:hex=>{for(const k in matCache){const m=matCache[k];if(m.emissive)m.emissive.setHex(hex);}},makeSoldier,makeKnight,makeFighter,makePanda,makeHooded,makeAgent,animateCharacter,LIST,make:k=>broaden((LIST.find(c=>c.key===k)||LIST[0]).make())};
})();
