/* RoboCap adapter. Video tiles, poses and labels are drawn for the same frame. */
(() => {
'use strict';
const D=window.FT_ROBOCAP_MOTION;if(!D)return;
const $=id=>document.getElementById(id);
const B=[['前视左','Front L'],['前视右','Front R'],['眼位左','Eye L'],['眼位右','Eye R'],['侧视左','Side L'],['侧视右','Side R']];
const LINKS=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[0,9],[9,10],[10,11],[11,12],[0,13],[13,14],[14,15],[15,16],[0,17],[17,18],[18,19],[19,20],[5,9],[9,13],[13,17]];
const RIG=[[0,1],[0,2],[0,3],[0,4],[1,2],[2,3],[3,4],[4,1]];
const cL='#5CC8FF',cR='#FF9F43',cH='#E0C341';
const v=$('rc-video'), scene=$('rc-3d'), main=$('rc-main'), strip=$('rc-segments');
let lang='zh',active=false,init=false,ready=false,pending=null,current=0,view=0,tiles=[],units=[],yaw=.65,pitch=.41,zoom=1,drag=null,oldFrame=-1;
const loc=(zh,en)=>lang==='en'?en:zh;
const T=(id,zh,en)=>{$(id).textContent=loc(zh,en)};
const el=(tag,text,cls)=>{const a=document.createElement(tag);if(text!==undefined)a.textContent=text;if(cls)a.className=cls;return a;};
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const sec=x=>x.toFixed(3).padStart(6,'0');
const H=D.frames.map(x=>x.rig[0]);
const dist=H.map(x=>Math.hypot(...x));
const aim=(()=>{const samples=[];for(let i=0;i<D.n;i+=24){const f=D.frames[i];samples.push(f.rig[0],...(f.left||[]),...(f.right||[]));}return [0,1,2].map(k=>samples.reduce((a,p)=>a+p[k],0)/samples.length);})();
function measures(){return [
 [loc('六路视频帧数','Video frames by view'),'486 × 6',1],
 [loc('六路采集时间戳差','Max camera capture offset'),'0 ns',1],
 [loc('头部姿态时间戳差','Max pose/video timestamp delta'),D.head_max_delta_ns+' ns',1],
 [loc('双手可用帧','Usable hand frames'),D.hands.left[0]+' + '+D.hands.right[0],1],
 [loc('左手插值帧（发布方）','Left-hand interpolated (source)'),D.hands.left[1]+' / '+D.n,D.hands.left[1]/D.n]
];}
function syncLang(){
 T('rc-source','RoboCap-10k · 真实第三方样例','RoboCap-10k · Real third-party sample');
 T('rc-title','拆卸汽车车顶饰条','Remove automotive roof trim');
 T('rc-intro','六路头戴相机、左右手 3D 关键点、头部轨迹和动作标注，沿同一帧号审阅。没有腕部视频、全身骨架或音频。','Review six head-mounted cameras, 3D hands, head trajectory and action labels on the same frame. No wrist video, body skeleton or audio.');
 T('rc-audit','审计 JSON','Audit JSON');
 T('rc-3d-label','3D 动作','3D motion');T('rc-reset','重置视角','Reset view');
 T('rc-meta-title','片段信息','Episode details');T('rc-qa-title','同步与质量','Sync and quality');T('rc-fact','已核对','Checked');
 T('rc-left-legend','左手 21 点','Left hand · 21 points');T('rc-right-legend','右手 21 点','Right hand · 21 points');T('rc-head-legend','头部轨迹和朝向','Head path & direction');
 T('rc-timeline','共享时间轴','Shared timeline');T('rc-labels-title','动作标注','Annotations');T('rc-displ-label','头部位移','Head displacement');T('rc-hands-label','手部状态','Hand state');T('rc-current-label','当前动作','Current action');
 const meta=[
 [loc('数据源','Dataset'),'RoboCap-10k'],[loc('许可','License'),'CC BY 4.0'],
 [loc('片段','Episode'),D.id],[loc('时长','Duration'),loc('16.2 秒','16.2 s')],
 [loc('视频','Video'),loc('6 路头戴 · 30 fps','6 head views · 30 fps')],
 [loc('手部','Hands'),loc('双手各 21 点','21 points per hand')],
 [loc('姿态','Pose'),loc('头部 6DoF；无全身骨架','Head 6DoF; no full body')],
 [loc('音频 / 腕相机','Audio / wrist cams'),loc('该样本无','Not in this sample')],
 [loc('显示版本','Web export'),loc('降分辨率 · 未加模糊 · 不抽帧','Downscaled; no added blur; all frames kept')]
 ];$('rc-meta').replaceChildren(...meta.flatMap(([k,x])=>[el('dt',k),el('dd',x)]));
 $('rc-qa').replaceChildren(...measures().map(([k,x,n])=>{const row=el('div',undefined,'row'),bar=el('span',undefined,'bar'),i=el('i');i.style.width=Math.max(3,n*100)+'%';bar.append(i);row.append(el('span',k,'nm'),el('span',x,'vl'),bar);return row;}));
 const src=$('rc-src');const link=el('a',loc('官方录制','Source recording'));link.href='https://robocap10k.com/viewer?ep='+D.id;link.target='_blank';link.rel='noopener noreferrer';
 src.replaceChildren(document.createTextNode(loc('来源：Grounded Superintelligence / RoboCap-10k。第三方，非 FixTrace 自采。保留发布方原有处理；本页仅降分辨率、拼接与转码。3D 使用发布方估计值。','Grounded Superintelligence / RoboCap-10k; not FixTrace capture. Publisher processing retained. Video downscaled, tiled and re-encoded only; 3D uses provider estimates.')),el('br'),link,document.createTextNode(' · '));const lic=el('a','CC BY 4.0');lic.href='https://creativecommons.org/licenses/by/4.0/';lic.target='_blank';lic.rel='noopener noreferrer';src.append(lic);
 $('rc-id').textContent='RoboCap-10k / '+D.id;
 scene.setAttribute('aria-label',loc('可旋转的三维头部和双手。方向键旋转。','Rotatable 3D head and hands. Use arrow keys to rotate.'));
 $('rc-prev').setAttribute('aria-label',loc('上一帧','Previous frame'));$('rc-next').setAttribute('aria-label',loc('下一帧','Next frame'));
 tiles.forEach((t,i)=>{t.lastChild.textContent=loc(...B[i]);t.setAttribute('aria-label',loc(...B[i]))});
 units.forEach((b,i)=>{let u=D.units[i];b.textContent=loc(u.zh,u.low_level_task);b.title=b.textContent+' · '+sec(u.start_s)+'–'+sec(u.end_s)});
 labelView(); report(current,true); playbackLabel();
}
function labelView(){T('rc-view-title',...B[view]);tiles.forEach((b,i)=>{b.classList.toggle('on',i===view);b.setAttribute('aria-pressed',String(i===view));});}
function playbackLabel(){ $('rc-play').textContent=v.paused?'▶':'Ⅱ';$('rc-play').setAttribute('aria-label',v.paused?loc('播放','Play'):loc('暂停','Pause')); }
function report(i,force=false){
 i=clamp(i|0,0,D.n-1);
 if(!force&&oldFrame===i)return;oldFrame=i;current=i;$('rc-seek').value=i+1;
 $('rc-frame').textContent=loc('帧 ','Frame ')+String(i+1).padStart(3,'0')+' / '+D.n;
 $('rc-time').textContent='00:'+sec(i/D.fps);
 $('rc-capture').textContent=loc('采集 +','Capture +')+(D.capture_delta_ns[i]/1e9).toFixed(3)+' s';
 const u=D.units.findIndex(x=>i>=x.start_frame&&i<x.end_frame);const f=D.frames[i];
 $('rc-current').textContent=(u<0?'—':loc(D.units[u].zh,D.units[u].low_level_task))+((f.left_state==='interpolated'||f.right_state==='interpolated')?loc(' · 当前有手部插值',' · Interpolated hand data here'):'');
 units.forEach((b,j)=>{b.classList.toggle('on',j===u);b.setAttribute('aria-current',j===u?'step':'false')}); graphs();
}
function setFrame(i){
 if(!ready)return;let f=clamp(i|0,0,D.n-1);v.pause();pending=f;report(f,true);v.currentTime=(f+.35)/D.fps;
}
function pixels(c){const rect=c.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));if(c.width!==w||c.height!==h){c.width=w;c.height=h}return [c.getContext('2d'),w,h,dpr]}
function tilesPaint(){
 if(v.readyState<2)return;
 tiles.forEach((b,i)=>{const c=b.firstChild, g=c.getContext('2d');g.drawImage(v,(i%2)*480,Math.floor(i/2)*270,480,270,0,0,c.width,c.height);});
 const [g,w,h]=pixels(main),s=Math.min(w/480,h/270);g.fillStyle='#080b0e';g.fillRect(0,0,w,h);g.drawImage(v,(view%2)*480,Math.floor(view/2)*270,480,270,(w-480*s)/2,(h-270*s)/2,480*s,270*s);
}
function scenePaint(){
 if(!active)return;
 const [g,w,h,dpr]=pixels(scene), f=D.frames[current];
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch), scale=Math.min(w,h)*1.27*zoom;
 const p=pos=>{const x=-(pos[1]-aim[1]),y=pos[2]-aim[2],z=-(pos[0]-aim[0]),a=cy*x+sy*z,c=-sy*x+cy*z,b=cp*y-sp*c,d=sp*y+cp*c,k=scale/(1.25+d);return [w*.5+a*k,h*.49-b*k,d]};
 const draw=(a,b,stroke,lw,opacity=1)=>{g.globalAlpha=opacity;g.strokeStyle=stroke;g.lineWidth=lw*dpr;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.globalAlpha=1};
 const q=(a,b,c,l,opa)=>draw(p(a),p(b),c,l,opa);
 g.fillStyle='#0b1118';g.fillRect(0,0,w,h);g.lineCap='round';
 for(let i=-7;i<=7;i++){let u=i*.115;q([u,-.88,-.46],[u,.88,-.46],i?'#263541':'#405569',.65);q([-.8,u,-.46],[.8,u,-.46],i?'#263541':'#405569',.65);}
 for(let i=1;i<H.length;i++)q(H[i-1],H[i],cH, i<=current?1.35:.7,i<=current?.45:.19);
 const rr=f.rig.map(p);RIG.forEach(([i,j])=>draw(rr[i],rr[j],cH,1.5,.9));
 g.fillStyle=cH;g.beginPath();g.arc(rr[0][0],rr[0][1],3*dpr,0,2*Math.PI);g.fill();
 ['left','right'].forEach((s,j)=>{const P=f[s];if(!P)return;const pts=P.map(p),col=j?cR:cL,al=f[s+'_state']==='interpolated'?.56:.97;LINKS.forEach(([a,b])=>draw(pts[a],pts[b],col,1.6,al));g.globalAlpha=al;g.fillStyle=col;
 pts.forEach((v,i)=>{g.beginPath();g.arc(v[0],v[1],(i===0?3.3:2.45)*dpr,0,2*Math.PI);g.fill()});g.globalAlpha=1;});
 g.font=`${11*dpr}px monospace`;g.fillStyle='#a0b1bf';g.fillText('WORLD / FLU · m',11*dpr,17*dpr);g.fillText('↔ ' + loc('旋转','orbit')+'   ⤢ '+loc('缩放','zoom'),11*dpr,34*dpr);
}
function graphs(){
 if(!active)return;
 let [g,w,h,d]=pixels($('rc-displ'));g.clearRect(0,0,w,h);g.strokeStyle='#35444e';g.lineWidth=d;g.beginPath();g.moveTo(0,h*.8);g.lineTo(w,h*.8);g.stroke();
 const max=Math.max(...dist)||1;g.strokeStyle=cH;g.beginPath();dist.forEach((x,i)=>{const a=i/(D.n-1)*w,b=h*(.82-.65*x/max);i?g.lineTo(a,b):g.moveTo(a,b);});g.stroke();
 g.font=`${10*d}px monospace`;g.fillStyle='#d0bdd6';g.fillText(dist[current].toFixed(3)+' m',7*d,11*d);g.fillStyle='#edf8f2';g.fillRect(current/(D.n-1)*w,0,d,h);
 [g,w,h,d]=pixels($('rc-hand-track'));g.clearRect(0,0,w,h);const width=w/D.n;
 for(let i=0;i<D.n;i++){const f=D.frames[i];for(const [j,k,c] of [[0,'left',cL],[1,'right',cR]]){g.fillStyle=f[k+'_state']==='tracked'?c:f[k+'_state']==='interpolated'?'#ECD184':'#444b56';g.fillRect(i*width,(.19+j*.4)*h,Math.max(1,width),h*.24);}}
 g.fillStyle='#edf8f2';g.fillRect(current/(D.n-1)*w,0,d,h);
}
function render(all=true){if(active){if(all)tilesPaint();scenePaint();}}
function reset(){yaw=.65;pitch=.41;zoom=1;scenePaint();}
function gesture(){
 scene.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,pitch];scene.setPointerCapture(e.pointerId)};
 scene.onpointermove=e=>{if(!drag)return;yaw=drag[2]+(e.clientX-drag[0])*.012;pitch=clamp(drag[3]+(e.clientY-drag[1])*.012,-1.35,1.35);scenePaint()};
 scene.onpointerup=scene.onpointercancel=scene.onlostpointercapture=()=>drag=null;
 scene.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0012),.52,2.2);scenePaint()},{passive:false});
 scene.onkeydown=e=>{const delta={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];if(!delta)return;e.preventDefault();yaw+=delta[0];pitch=clamp(pitch+delta[1],-1.35,1.35);scenePaint()};
 $('rc-reset').onclick=reset;
}
function initOnce(){
 if(init)return;init=true;
 B.forEach((_,i)=>{const b=el('button',undefined,'vt'),c=el('canvas');b.type='button';c.width=240;c.height=135;b.append(c,el('span'));b.onclick=()=>{view=i;labelView();tilesPaint()};$('rc-views').append(b);tiles.push(b)});
 D.units.forEach(u=>{const b=el('button');b.type='button';b.style.flexGrow=String(u.end_frame-u.start_frame);b.style.flexBasis='0';b.onclick=()=>setFrame(u.start_frame);strip.append(b);units.push(b)});
 $('rc-seek').oninput=e=>setFrame(Number(e.currentTarget.value)-1);$('rc-prev').onclick=()=>setFrame(current-1);$('rc-next').onclick=()=>setFrame(current+1);
 $('rc-play').onclick=async()=>{if(v.paused){if(v.ended)v.currentTime=0;pending=null;try{await v.play()}catch{ $('rc-error').textContent=loc('浏览器没能开始播放，请重试。','Could not start playback. Try again.');}}else v.pause()};
 $('rc-speeds').onclick=e=>{const b=e.target.closest('button');if(!b)return;v.playbackRate=Number(b.dataset.rcSpeed);$('rc-speeds').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))};
 for(const id of ['rc-displ','rc-hand-track'])$(id).onclick=e=>{let r=e.currentTarget.getBoundingClientRect();setFrame(Math.floor((e.clientX-r.left)/r.width*D.n))};
 $('rc-audit').onclick=()=>{const j={episode_id:D.id,frames:D.n,playback_fps:D.fps,views:B.map(x=>x[1]),capture_delta_ns:D.capture_delta_ns,head_max_timestamp_offset_ns:D.head_max_delta_ns,hand_quality:D.hands,units:D.units,coordinates:D.origin,web_video_edits:['downscaled camera views','six-view tiling','H.264 transcode at 30 fps without frame removal'],source:'https://robocap10k.com/viewer?ep='+D.id,license:'https://creativecommons.org/licenses/by/4.0/'};const u=URL.createObjectURL(new Blob([JSON.stringify(j,null,2)],{type:'application/json'})),a=el('a');a.href=u;a.download='robocap-roof-audit.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2500)};
 v.addEventListener('loadeddata',()=>{ready=true;['rc-play','rc-prev','rc-next','rc-seek'].forEach(id=>$(id).disabled=false);$('rc-error').textContent='';render();});
 v.addEventListener('error',()=>{$('rc-error').textContent=loc('视频未就绪：请保留 data/robocap/roof-six.mp4，或用附带的离线预览。','Video unavailable. Keep data/robocap/roof-six.mp4 or use the offline preview.')});
 v.addEventListener('seeked',()=>{if(pending!==null){report(pending,true);pending=null}else report(Math.floor(v.currentTime*D.fps+1e-6),true);render()});
 v.addEventListener('ended',()=>{report(D.n-1,true);render()});['play','pause'].forEach(x=>v.addEventListener(x,playbackLabel));
 const cb=(_,meta)=>{if(active&&!v.paused&&!v.seeking&&pending===null){report(Math.round(meta.mediaTime*D.fps));render();}v.requestVideoFrameCallback(cb)};
 if(typeof v.requestVideoFrameCallback==='function')v.requestVideoFrameCallback(cb);
 else {const animate=()=>{if(active&&!v.paused&&!v.seeking){report(Math.floor(v.currentTime*D.fps));render();}requestAnimationFrame(animate)};requestAnimationFrame(animate);}
 new ResizeObserver(()=>{if(active){render();graphs()}}).observe($('v-robocap'));gesture();
 const url=window.FT_ROBOCAP_INLINE||('./data/robocap/roof-six.mp4'+(location.protocol==='file:'?'':'?v=source-views-2'));
 if(location.protocol==='file:'&&!window.FT_ROBOCAP_INLINE)v.src=url;
 else fetch(url).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.blob()}).then(blob=>v.src=URL.createObjectURL(blob)).catch(()=>v.src=url);
}
window.FTRoboCap={enter(x){lang=x;active=true;initOnce();syncLang();requestAnimationFrame(()=>{render();graphs()});},leave(){active=false;v.pause()}};
})();
