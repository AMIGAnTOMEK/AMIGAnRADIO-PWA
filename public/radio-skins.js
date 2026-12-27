/* Premium Hi-Fi: color roles ported from native HiFiPalette.kt / PremiumHifi.kt.
 * Appearance only; audio, RDS, playlist and playback state are not owned here.
 */
(function(root){
  'use strict';
  const skins=[
    {id:'graphite-gold',name:'Graphite Gold',accent:'#FFB547',hue:38,sat:1,dialHue:38,dialSat:1,metal:[1,1,1]},
    {id:'sapphire',name:'Sapphire',accent:'#68B8EF',hue:205,sat:.86,dialHue:207,dialSat:.80,metal:[.58,.91,1.50]},
    {id:'black-diamond',name:'Black Diamond',accent:'#A5DDF5',hue:198,sat:.56,dialHue:210,dialSat:.09,metal:[.63,.65,.68]},
    {id:'titanium-copper',name:'Titanium Copper',accent:'#CC8967',hue:20,sat:.80,dialHue:38,dialSat:.42,metal:[1.23,1.19,1.15]}
  ];
  const modes=['auto','standard','automotive','tv'];
  const skinKey='amiganradio.skin.v1',modeKey='amiganradio.layout.v1';
  const read=(key,fallback)=>{try{return root.localStorage.getItem(key)||fallback}catch{return fallback}};
  const write=(key,value)=>{try{root.localStorage.setItem(key,value)}catch{}};
  const normalizeSkin=id=>skins.some(s=>s.id===id)?id:(id==='champagne'?'titanium-copper':'graphite-gold');
  const normalizeMode=id=>modes.includes(id)?id:'auto';
  const resolveMode=(mode,{width=0,height=0,coarse=false,tv=false}={})=>{
    mode=normalizeMode(mode);
    if(mode!=='auto')return mode;
    if(tv)return 'tv';
    if(coarse&&width>height&&height<=600)return 'automotive';
    return 'standard';
  };
  let selected=skins[0],modePref='auto';
  const get=()=>selected;
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  const hex=values=>'#'+values.map(v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0')).join('');
  function metal(color,s=get()){
    if(s.id==='graphite-gold')return color;
    const [r,g,b]=rgb(color),l=r*.2126+g*.7152+b*.0722;
    return hex(s.metal.map(v=>l*v));
  }
  function tint(color,s=get(),dial=false){
    if(s.id==='graphite-gold')return color;
    const [r,g,b]=rgb(color),v=Math.max(r,g,b),delta=v-Math.min(r,g,b);
    let h=0,ss=v?delta/v:0;
    if(delta){h=60*(v===r?((g-b)/delta+6)%6:v===g?(b-r)/delta+2:(r-g)/delta+4)}
    if(dial&&(h<16||h>75||ss<.075))return color;
    h=dial?s.dialHue:s.hue;ss=Math.min(1,ss*(dial?s.dialSat:s.sat));
    const c=v*ss,x=c*(1-Math.abs(h/60%2-1)),m=v-c;
    const p=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
    return hex(p.map(z=>z+m));
  }
  const volumeFromPosition=(x,left,width)=>width>0?Math.round(Math.max(0,Math.min(1,(x-left)/width))*100):0;
  const outsideRect=(x,y,r)=>x<r.left||x>r.right||y<r.top||y>r.bottom;
  const volumeSegmentCount=value=>Math.ceil(Math.max(0,Math.min(100,Number(value)||0))*24/100);
  const linear=(colors,angle='180deg')=>'linear-gradient('+angle+','+colors.join(',')+')';
  function apply(id,save=true){
    selected=skins.find(s=>s.id===normalizeSkin(id));
    const s=get(),d=root.document;
    if(d){
      const el=d.documentElement,style=el.style;
      el.dataset.radioSkin=s.id;
      const m=c=>metal(c,s),a=c=>tint(c,s);
      const vars={
        'skin-ink':'#F5F2EE','skin-accent':s.accent,'skin-lcd':s.accent,'skin-lcd-ink':'#F5F2EE',
        'skin-frame':'#929A9D','skin-key-ink':'#F5F2EE','skin-key-active':a('#FFF1D1'),
        'skin-selection':a('#392819'),'skin-panel':'repeating-linear-gradient(0deg,#ffffff06 0 1px,#00000008 1px 2px,transparent 2px 4px),'+linear(['#303538','#222629','#121618','#0D1012','#1C2022'].map(m)),
        'skin-key':linear(['#2C3032','#202426','#101214','#171A1C'].map(m)),
        'skin-down':linear(['#392819','#18140F','#15110D','#35200C'].map(a)),
        'skin-knob':'conic-gradient(from 25deg,#f4f7f9,#929a9d,#353b3d,#d1d7d9,#4a5054,#dfe5e8,#646c70,#f4f7f9)',
        'skin-knob-edge':'#929A9D','skin-knob-light':'#D1D7D9',
        'skin-display':linear(['#090B0D','#141719','#080A0B'].map(m)),
        'skin-cabinet':linear(['#1D2123','#080A0C','#141719'].map(m)),
        'skin-lit':linear(['#392819','#18140F','#15110D','#35200C'].map(a)),
        'skin-volume-on':linear(['#9D5010','#FFC26B','#FFF3C6','#E99B32','#9F4B0D'].map(a),'90deg'),
        'skin-volume-off':linear(['#2B2C2B','#171918'].map(m))
      };
      for(const [k,v] of Object.entries(vars))style.setProperty('--'+k,v);
      const button=d.getElementById('skinToggle'),select=d.getElementById('appearancePalette');
      if(button){button.title=s.name;button.dataset.skin=s.id;}
      if(select)select.value=s.id;
    }
    if(save)write(skinKey,s.id);
    return s.id;
  }
  const device=()=>({width:root.innerWidth,height:root.innerHeight,
    coarse:!!root.matchMedia?.('(pointer: coarse)').matches,
    tv:/smart.?tv|hbbtv|netcast|webos|tizen|googletv|android tv|aft[a-z0-9]+|bravia/i.test(root.navigator?.userAgent||'')});
  function applyMode(id,save=true){
    modePref=normalizeMode(id);
    const resolved=resolveMode(modePref,device()),d=root.document;
    if(d){
      d.documentElement.dataset.radioMode=resolved;
      d.documentElement.dataset.radioModePreference=modePref;
      const shape=meterShape(resolved,root.innerWidth,root.innerHeight);
      d.documentElement.dataset.meterShape=shape;
      for(const id of ['leftMeter','rightMeter']){const c=d.getElementById(id);if(c&&typeof c.getContext==='function'){const width=shape==='rect'?480:512,height=shape==='rect'?240:512;if(c.width!==width)c.width=width;if(c.height!==height)c.height=height;}}
      const select=d.getElementById('appearanceMode');if(select)select.value=modePref;
    }
    if(save)write(modeKey,modePref);
    return resolved;
  }
  // The face is cached per canvas and palette; only the needle is drawn every audio frame.
  const faces=new WeakMap();
  function face(canvas,label,s){
    const old=faces.get(canvas);
    if(old&&old.id===s.id&&old.label===label)return old.bitmap;
    const bitmap=canvas.ownerDocument.createElement('canvas');bitmap.width=512;bitmap.height=512;
    const c=bitmap.getContext('2d');c.scale(512/200,512/200);
    const tone=color=>tint(color,s,true);
    const circle=(r,fill,x=100,y=100)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()};
    const ring=(r,col,w)=>{c.beginPath();c.arc(100,100,r,0,Math.PI*2);c.strokeStyle=tone(col);c.lineWidth=w;c.stroke()};
    const grad=(colors,stops,x=0,y=0,x1=165,y1=200)=>{const g=c.createLinearGradient(x,y,x1,y1);colors.forEach((v,i)=>g.addColorStop(stops[i],tone(v)));return g};
    const rad=(x,y,r,colors,stops)=>{const g=c.createRadialGradient(x,y,0,x,y,r);colors.forEach((v,i)=>g.addColorStop(stops[i],tone(v)));return g};
    const line=(x,y,X,Y,col,w)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=tone(col);c.lineWidth=w;c.lineCap='round';c.stroke()};
    const arc=(r,start,sweep,col,w,x=100,y=133)=>{c.beginPath();c.arc(x,y,r,start*Math.PI/180,(start+sweep)*Math.PI/180);c.strokeStyle=tone(col);c.lineWidth=w;c.lineCap='round';c.stroke()};
    const txt=(label,x,y,size,col)=>{c.fillStyle=tone(col);c.font='bold '+size+'px Arial, sans-serif';c.textAlign='center';c.textBaseline='alphabetic';c.fillText(label,x,y)};
    circle(99,'#030405');
    circle(96,grad(['#FAFCFD','#858D92','#252A2D','#C9D0D3','#373C3F','#E7ECEF','#525A60'],[0,.14,.32,.48,.64,.83,1]));
    ring(94.4,'#C7CED1',.9);circle(91.4,'#0A0C0D');ring(91.4,'#E1E4E5',.65);
    circle(87.5,grad(['#070809','#4C5255','#0C0E0F','#787B7D'],[0,.42,.8,1]));ring(85.7,'#BEAA91',.7);
    circle(83.4,rad(101,122,110,['#FFF5CE','#FFE3AD','#E1AB64','#8D552B','#49301B','#1C130D'],[0,.38,.65,.84,.95,1]));
    c.save();c.beginPath();c.arc(100,100,82,0,Math.PI*2);c.clip();
    const shade=c.createRadialGradient(100,100,0,100,100,83);shade.addColorStop(0,'transparent');shade.addColorStop(.65,'transparent');shade.addColorStop(.88,tone('#38200C')+'24');shade.addColorStop(1,tone('#100A05')+'C0');circle(82,shade);
    c.beginPath();c.moveTo(18,146);c.quadraticCurveTo(100,178,182,146);c.lineTo(184,191);c.lineTo(16,191);c.closePath();c.fillStyle=tone('#171412');c.fill();
    arc(69,-148,93,'#39271B',1.7);arc(69,-55,23,'#AC2715',2.3);
    for(let i=0;i<=20;i++){const a=(-148+116*i/20)*Math.PI/180,pt=r=>[100+Math.cos(a)*r,133+Math.sin(a)*r],major=i%5===0,col=i>=16?'#AC2715':'#39271B';line(...pt(major?69:75),...pt(81),col,major?1.8:1.1);if(major){const [x,y]=pt(86);txt(String(i*2-40),x,y+2.4,9.4,col)}}
    txt('dBFS',100,104,12,'#35261B');txt(label,100,116,10,'#30261B');
    circle(18,tone('#302619'),100,133);c.fillStyle=grad(['#4F4333','#292522','#131211','#050505'],[0,.3,.55,1],48,130,48,151);c.beginPath();if(c.roundRect)c.roundRect(48,130,104,21,8);else c.rect(48,130,104,21);c.fill();
    for(const x of [58,142]){circle(3,tone('#7E7565'),x,140);line(x-1.6,138.4,x+1.6,141.6,'#25221E',.85);line(x+1.6,138.4,x-1.6,141.6,'#25221E',.85)}
    const glow=c.createRadialGradient(100,133,0,100,133,17);['#FFF7CA','#FFE29A','#FFAC29'].forEach((v,i)=>glow.addColorStop([0,.27,.55][i],tone(v)));glow.addColorStop(1,'transparent');circle(17,glow,100,133);
    circle(7,'#171918',100,168);c.beginPath();c.arc(100,168,7,0,Math.PI*2);c.strokeStyle=tone('#AAA08D');c.lineWidth=1.2;c.stroke();line(98,162,102,174,'#B2A898',1.2);
    const glass=c.createLinearGradient(35,18,140,182);glass.addColorStop(0,'#ffffff35');glass.addColorStop(.29,'transparent');glass.addColorStop(.48,'transparent');glass.addColorStop(1,'#00000065');circle(82,glass);c.restore();
    arc(89,-150,111,'#D8E0E2',1.3,100,100);arc(90,35,110,'#B9BFC1',1,100,100);
    faces.set(canvas,{id:s.id,label,bitmap});return bitmap;
  }
  // Native HiFiRectMeter: 2:1 glass face, same normalized dBFS input.
  const rectPoint=(value,r)=>{const a=(-155+130*Math.max(0,Math.min(1,value)))*Math.PI/180;return [100+Math.cos(a)*85*r,86+Math.sin(a)*65*r]};
  const meterShape=(profile,width,height)=>profile==='automotive'&&!(width>=800&&height>0&&width>height*2.3)?'round':'rect';
  const rectFaces=new WeakMap();
  function drawRectMeter(canvas,value,label){
    const c=canvas.getContext('2d');if(!c)return;
    const s=get(),w=canvas.width,h=canvas.height;if(!w||!h)return;
    let old=rectFaces.get(canvas);
    if(!old||old.id!==s.id||old.label!==label){
      const bitmap=canvas.ownerDocument.createElement('canvas');bitmap.width=480;bitmap.height=240;
      const b=bitmap.getContext('2d');b.scale(2.4,2.4);
      const tone=v=>tint(v,s,true);
      const rect=(x,y,X,Y,r,fill)=>{b.beginPath();if(b.roundRect)b.roundRect(x,y,X-x,Y-y,r);else b.rect(x,y,X-x,Y-y);b.fillStyle=fill;b.fill()};
      const line=(p,q,col,width)=>{b.beginPath();b.moveTo(...p);b.lineTo(...q);b.lineWidth=width;b.lineCap='round';b.strokeStyle=tone(col);b.stroke()};
      const text=(v,x,y,sz,col)=>{b.fillStyle=tone(col);b.font='bold '+sz+'px Arial,sans-serif';b.textAlign='center';b.textBaseline='alphabetic';b.fillText(v,x,y)};
      const gradient=(g,colors,stops)=>{colors.forEach((v,i)=>g.addColorStop(stops[i],tone(v)));return g};
      rect(0,0,200,100,5,tone('#080A0B'));
      rect(1,1,199,99,5,gradient(b.createLinearGradient(0,0,180,100),['#F1F4F5','#62696D','#DDE1E3','#34383B','#BFC6C9'],[0,.26,.49,.73,1]));
      rect(3.2,3.2,196.8,96.8,4,tone('#181A1B'));rect(5,5,195,95,3,tone('#746044'));
      rect(6,6,194,94,2.5,gradient(b.createRadialGradient(100,45,0,100,45,115),['#FFF5CE','#FFE3AD','#E1AB64','#9C6535'],[0,.42,.77,1]));
      for(let i=0;i<80;i++){const v=i/80;line(rectPoint(v,.88),rectPoint((i+1)/80,.88),v>=.875?'#AA2E22':'#493523',1)}
      for(let i=0;i<=20;i++){const v=i/20,major=i%5===0,col=v>=.875?'#AA2E22':'#39271B';line(rectPoint(v,major?.77:.82),rectPoint(v,.96),col,major?1.3:.65);if(major){const [x,y]=rectPoint(v,1.08);text(String(i*2-40),x,y+2.6,9,col)}}
      text('VU · dBFS',100,59,10,'#39271B');text(label,100,73,9,'#39271B');
      rect(6,90,194,94,1,tone('#2B241D'));const glass=b.createLinearGradient(0,6,0,42);glass.addColorStop(0,'#ffffff35');glass.addColorStop(1,'transparent');rect(6,6,194,42,2.5,glass);
      old={id:s.id,label,bitmap};rectFaces.set(canvas,old);
    }
    const a=col=>tint(col,s),[x,y]=rectPoint(Math.max(0,Math.min(1,Number(value)||0)),.96);
    const scale=Math.min(w/200,h/100);
    c.save();c.clearRect(0,0,w,h);c.translate((w-200*scale)/2,(h-100*scale)/2);c.scale(scale,scale);c.drawImage(old.bitmap,0,0,200,100);
    const line=(x0,y0,x1,y1,color,width)=>{c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.lineWidth=width;c.lineCap='round';c.strokeStyle=color;c.stroke()};
    const dot=(r,color)=>{c.beginPath();c.arc(100,86,r,0,Math.PI*2);c.fillStyle=color;c.fill()};
    line(101,87,x+1,y+1,a('#503320')+'59',1.6);line(100,86,x,y,a('#682712'),1.25);line(100,86,x,y,a('#DA9A58'),.45);dot(3.7,a('#78420D'));dot(2.6,a('#F2BE66'));c.restore();
  }
  function drawMeter(canvas,value,label){
    if(canvas?.ownerDocument?.documentElement?.dataset.meterShape==='rect')return drawRectMeter(canvas,value,label);
    if(!canvas)return;const c=canvas.getContext('2d');if(!c)return;
    const w=canvas.width,h=canvas.height,size=Math.min(w,h);if(size<=0)return;
    const s=get(),a=col=>tint(col,s),angle=(-148+116*Math.max(0,Math.min(1,Number(value)||0)))*Math.PI/180;
    c.save();c.clearRect(0,0,w,h);c.translate((w-size)/2,(h-size)/2);c.scale(size/200,size/200);c.drawImage(face(canvas,label,s),0,0,200,200);
    const x=100+Math.cos(angle)*83.2,y=133+Math.sin(angle)*83.2;
    const line=(x0,y0,x1,y1,color,width)=>{c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke()};
    const dot=(r,color,X=100,Y=133)=>{c.beginPath();c.arc(X,Y,r,0,Math.PI*2);c.fillStyle=color;c.fill()};
    line(101.2,134.8,x+1.4,y+1.8,a('#503320')+'66',2.8);line(100,133,x,y,a('#682712'),1.8);line(100,133,x,y,a('#DA9A58'),.6);
    dot(6.4,a('#78420D'));dot(6,a('#EDB449'));dot(4.2,a('#FFC145'));dot(1.5,a('#FFF1B1'),99,132);c.restore();
  }
  // TV: horizontal keys edit controls; vertical keys leave them. Native Enter opens select pickers.
  function tvKeys(e){
    const d=root.document;
    if(d.documentElement.dataset.radioMode!=='tv'||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    const from=d.activeElement;
    const horizontal=e.key==='ArrowLeft'||e.key==='ArrowRight';
    const editing=from?.matches('input:not([type=checkbox]):not([type=button]),textarea,select,[contenteditable=true],[role=slider]');
    if(editing&&horizontal)return;
    const scope=d.querySelector('dialog[open]')||d.getElementById('deck');
    if(!scope)return;
    const nodes=[...scope.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),a[href],[tabindex="0"]')].filter(n=>n.tabIndex>=0&&n.getClientRects().length&&root.getComputedStyle(n).visibility!=='hidden');
    if(!nodes.length)return;
    if(!nodes.includes(from)){e.preventDefault();nodes[0].focus();return}
    const p=from.getBoundingClientRect(),cx=p.left+p.width/2,cy=p.top+p.height/2;
    const sign=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;
    let best=null,score=Infinity;
    for(const n of nodes){if(n===from)continue;const r=n.getBoundingClientRect(),dx=r.left+r.width/2-cx,dy=r.top+r.height/2-cy,main=(horizontal?dx:dy)*sign,cross=Math.abs(horizontal?dy:dx);if(main<2)continue;const s=main+cross*3;if(s<score){score=s;best=n}}
    if(best){e.preventDefault();e.stopPropagation();best.focus();}
  }
  const api={skins,modes,apply,applyMode,resolveMode,normalizeMode,normalizeSkin,meterShape,rectPoint,volumeSegmentCount,volumeFromPosition,outsideRect,drawMeter,get,metal,tint};
  root.RadioSkin=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root.document){
    apply(read(skinKey,'graphite-gold'),false);applyMode(read(modeKey,'auto'),false);
    const d=root.document,button=d.getElementById('skinToggle'),palette=d.getElementById('appearancePalette'),layout=d.getElementById('appearanceMode');
    if(button)button.addEventListener('click',()=>apply(skins[(skins.indexOf(get())+1)%skins.length].id));
    if(palette)palette.addEventListener('change',()=>apply(palette.value));
    if(layout)layout.addEventListener('change',()=>applyMode(layout.value));
    root.addEventListener('resize',()=>applyMode(modePref,false));
    root.matchMedia?.('(pointer: coarse)').addEventListener?.('change',()=>{if(modePref==='auto')applyMode('auto',false)});
    d.addEventListener('keydown',tvKeys,true);
  }
})(typeof window!=='undefined'?window:globalThis);
