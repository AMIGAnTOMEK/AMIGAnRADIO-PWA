/* Native build 178: fixed Vintage Round meters, one layout, six finishes.
 * Pure presentation: no audio graph, stream, station list or RDS mutations.
 */
(function(root){
  'use strict';
  const skins=[
    {id:'classic',name:'Classic',panel:['#E0E2E4','#C0C4C8','#BEC2C5'],ink:'#202221',accent:'#9A5200',lcd:'#FFBD58',lcdInk:'#FFE0A2',frame:'#858785',key:['#F2F4F5','#B9BEC2','#DCE0E3'],down:['#999B99','#C9CAC8'],keyInk:'#202221',keyActive:'#9A5200',knob:['#F0F2F3','#A8AEB2','#E9EBED','#B8BEC2'],dial:['#FFFDF5','#F0EEE6','#DAD8D0'],rim:'#C1C6C9',scale:'#202223',needle:'#A64B18',select:'#69471C'},
    {id:'black-diamond',name:'Black Diamond',panel:['#30343A','#111418','#25292E'],ink:'#DCE4EA',accent:'#91D9FF',lcd:'#91D9FF',lcdInk:'#DCE4EA',frame:'#68727B',key:['#424A52','#191E23','#353D44'],down:['#15191D','#353D44'],keyInk:'#DCE4EA',keyActive:'#91D9FF',knob:['#4F5C66','#262F37','#606D77','#323C44'],dial:['#46525C','#303940','#20272D'],rim:'#626F79',scale:'#DCE4EA',needle:'#91D9FF',select:'#23475B'},
    {id:'sapphire',name:'Sapphire',panel:['#244D88','#0B2044','#183D72'],ink:'#E7F2FF',accent:'#B8E5FF',lcd:'#B8E5FF',lcdInk:'#E7F2FF',frame:'#779CC6',key:['#DCE8F2','#718BA5','#B5C9DB'],down:['#536B87','#BAC8D5'],keyInk:'#142C49',keyActive:'#004D91',knob:['#8CB2D8','#436D97','#A6C7E4','#527DA8'],dial:['#D6E8F7','#A9C9E6','#759BBC'],rim:'#315B83',scale:'#17314B',needle:'#173B62',select:'#245A9D'},
    {id:'champagne',name:'Champagne',panel:['#B89460','#755536','#BFA071'],ink:'#F9EBD5',accent:'#FFCF85',lcd:'#FFCF85',lcdInk:'#F9EBD5',frame:'#D8BD8D',key:['#FFEBD0','#C09D6A','#E7CCA0'],down:['#9A794E','#D8BC8D'],keyInk:'#392719',keyActive:'#804000',knob:['#EED4A0','#B08A50','#F5DFB7','#C9A36A'],dial:['#FFEBD0','#E9D1A3','#B59560'],rim:'#B59560',scale:'#50351D',needle:'#91451E',select:'#75502A'},
    {id:'walnut',name:'Walnut',panel:['#8E6040','#3C2519','#69452E'],ink:'#F3E3CC',accent:'#FFC26D',lcd:'#FFC26D',lcdInk:'#F3E3CC',frame:'#CB9B69',key:['#AB7B50','#70452B','#966039'],down:['#4F3020','#95613B'],keyInk:'#FFEBD3',keyActive:'#FFC26D',knob:['#CDA477','#94653E','#E0B787','#AC794A'],dial:['#F4DFC1','#DCC19A','#B08C61'],rim:'#65422B',scale:'#4A3020',needle:'#99441E',select:'#694123'},
    {id:'vintage-pionier',name:'Vintage Pionier',panel:['#805435','#382015','#59331E'],ink:'#F4DFC1',accent:'#FFC779',lcd:'#FFC779',lcdInk:'#F4DFC1',frame:'#B88C50',key:['#805435','#382015','#59331E'],down:['#2C180F','#684125'],keyInk:'#F4DFC1',keyActive:'#FFC779',knob:['#D8B960','#98763A','#EBD08B','#B69852'],dial:['#F1DE9B','#D6C26E','#AD914B'],rim:'#805132',scale:'#382B19',needle:'#8D291B',select:'#82512A'}
  ];
  let selected=0;
  const storageKey='amiganradio.skin.v1';
  const get=()=>skins[selected];
  function apply(id,save=true){
    const i=skins.findIndex(s=>s.id===id);
    selected=i<0?0:i;
    const s=get(),d=root.document;
    if(d){
      const style=d.documentElement.style;
      d.documentElement.dataset.radioSkin=s.id;
      const vars={'skin-ink':s.ink,'skin-accent':s.accent,'skin-lcd':s.lcd,'skin-lcd-ink':s.lcdInk,'skin-frame':s.frame,'skin-key-ink':s.keyInk,'skin-key-active':s.keyActive,'skin-selection':s.select,'skin-panel':(s.id==='walnut'?'repeating-linear-gradient(5deg,#00000014 0 1px,transparent 1px 5px),':'repeating-linear-gradient(0deg,#ffffff06 0 1px,transparent 1px 3px),')+'linear-gradient(135deg,'+s.panel.join(',')+')','skin-key':'linear-gradient(180deg,'+s.key.join(',')+')','skin-down':'linear-gradient(180deg,'+s.down.join(',')+')','skin-knob':'conic-gradient(from 25deg,'+[...s.knob,s.knob[0]].join(',')+')','skin-knob-edge':s.rim,'skin-knob-light':s.knob[2]};
      for(const [k,v] of Object.entries(vars))style.setProperty('--'+k,v);
      const button=d.getElementById('skinToggle');
      if(button){button.title=s.name;button.setAttribute('aria-label','Kolorystyka panelu: '+s.name);button.dataset.skin=s.id;}
    }
    if(save)try{root.localStorage.setItem(storageKey,s.id)}catch{}
    return s.id;
  }
  function drawMeter(canvas,value,label){
    if(!canvas)return;
    const c=canvas.getContext('2d');if(!c)return;
    const s=get(),w=canvas.width,h=canvas.height;
    if(!(w>0&&h>0))return;
    c.save();c.clearRect(0,0,w,h);const size=Math.min(w,h);c.translate((w-size)/2,(h-size)/2);c.scale(size/256,size/256);
    const circle=(x,y,r,fill)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()};
    const line=(a,b,color,width)=>{c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=width;c.stroke()};
    const bevel=c.createLinearGradient(0,0,256,256);bevel.addColorStop(0,s.rim);bevel.addColorStop(.52,s.id==='classic'?'#A5ACB0':'#151719');bevel.addColorStop(1,s.rim);
    c.fillStyle=bevel;c.fillRect(0,0,256,256);
    for(const x of [25,231])for(const y of [25,231]){circle(x,y,10,'#292929');circle(x,y,7,s.rim);line([x-4,y-4],[x+4,y+4],'#494949',1.8)}
    circle(128,128,122,s.rim);circle(128,128,118,'#171819');circle(128,128,111,s.rim);
    const dial=c.createRadialGradient(114,95,5,128,128,119);s.dial.forEach((v,i)=>dial.addColorStop(i/2,v));circle(128,128,107,dial);
    const px=128,py=191;
    const pt=(db,r)=>{const a=(-137+94*(db+40)/40)*Math.PI/180;return [px+Math.cos(a)*r,py+Math.sin(a)*r]};
    const red=s.id==='black-diamond'?'#FF7868':'#B32B18';
    c.textAlign='center';c.textBaseline='middle';c.font='bold 14px Arial';
    for(let db=-40;db<=0;db+=2){const major=db%10===0,col=db>=-6?red:s.scale;line(pt(db,major?98:103),pt(db,114),col,major?2.3:1.2);if(major){const p=pt(db,127);c.fillStyle=col;c.fillText(String(db),...p)}}
    c.fillStyle=s.scale;c.font='bold 18px Arial';c.fillText('dBFS',128,132);c.font='bold 12px Arial';c.fillText(label,128,149);
    circle(px,py,27,s.rim);
    const tip=pt(-40+40*Math.min(1,Math.max(0,Number(value)||0)),114);
    line([px+2,py+2],[tip[0]+2,tip[1]+2],'#00000045',3.3);line([px,py],tip,s.needle,2.1);circle(px,py,11,s.rim);circle(px,py,5,s.needle);
    c.beginPath();c.arc(128,128,108,35*Math.PI/180,145*Math.PI/180);c.strokeStyle=s.id==='classic'?'#8D9498':'#151515';c.lineWidth=30;c.stroke();
    circle(128,224,12,s.rim);line([124,218],[132,230],'#494949',2);
    c.beginPath();c.arc(128,128,110,202*Math.PI/180,288*Math.PI/180);c.strokeStyle='#ffffff38';c.lineWidth=2.5;c.stroke();c.restore();
  }
  const api={skins,apply,drawMeter,get};
  root.RadioSkin=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root.document){
    let pref='classic';try{pref=root.localStorage.getItem(storageKey)||pref}catch{}
    apply(pref,false);
    const button=root.document.getElementById('skinToggle');
    if(button)button.addEventListener('click',()=>apply(skins[(selected+1)%skins.length].id));
  }
})(typeof window!=='undefined'?window:globalThis);
