/* Muñoz Awards · temporal y aparte de Faro. Usa su propio proyecto de Supabase (munoz-awards).
   Para borrarlo: quitar este archivo, las líneas "munoz" de admin.html y el proyecto de Supabase. */
window.FaroMunoz=(function(){
  const API='https://vxisnmcqslkoznffesfj.supabase.co/functions/v1/api';
  const PUBLICO='https://munozawards.jorgedamartinez20.workers.dev';
  const ESTILOS={oro:['Pizarra y oro','#222830','#d6b36a','#f5f3ee','#343c49','#2e3540','#f4e2b0','#2b2212'],noche:['Azul medianoche y oro','#111a33','#d6b36a','#f5f3ee','#27365f','#1e2b4c','#f4e2b0','#2b2212'],marfil:['Esmeralda y champán','#0f2a27','#dcc38a','#f5f3ee','#21504a','#1a3f3a','#f6e7bf','#2b2212'],fiesta:['Ciruela y oro rosa','#261a2c','#e0a892','#f7f2f4','#4a3454','#3a2944','#f8d8c9','#321a12']};
  const pintaEstilo=(el,k)=>{const e=ESTILOS[k]||ESTILOS.oro;['bg','ac','txt','bg2','card','ac2','on'].forEach((n,i)=>el.style.setProperty('--'+n,e[i+1]))};
  const ESTADOS={preparando:'⏸️ Preparando',ronda1:'🗳️ Nominaciones abiertas por enlace',envivo:'🔴 Gala en vivo',cerrada:'🏁 Gala terminada'};
  const FASES={espera:'Presentando nominados',votando:'Votación abierta',cerrada:'Votación cerrada',tercero:'Revelando el tercer lugar',ganador:'Ganador en pantalla'};
  const PASOS={espera:'Abrir votación',votando:'Cerrar votación',cerrada:'Mostrar tercer lugar',tercero:'Mostrar ganador',ganador:'Siguiente premio'};
  const ETAPAS=[['espera','Nominados'],['votando','Votan'],['cerrada','Conteo'],['tercero','3.er lugar'],['ganador','Ganador']];
  let root,ctx,D=null,verRes=false,ocupado=false,cambio=0;
  const h=(t,a,...k)=>{const e=document.createElement(t);for(const x in a||{}){const v=a[x];if(v==null||v===false)continue;if(x.startsWith('on'))e[x]=v;else if(x==='value')e.value=v;else if(x==='checked')e.checked=v;else e.setAttribute(x,v)}k.flat().forEach(c=>{if(c!=null&&c!==false)e.append(c)});return e};
  const css=`.mun{display:block;width:100%}.mun-hb{display:flex;gap:8px;flex-wrap:wrap}.mun-bar{display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin:14px 0 4px}
  .mun-av{width:52px;height:52px;border-radius:16px;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;font:400 1.3rem/1 var(--display);color:var(--oro);background:var(--soft);border:1px solid var(--line);box-shadow:0 8px 16px -12px rgba(0,0,0,.6);flex:none}
  .mun-av.ch{width:34px;height:34px;border-radius:50%;font-size:.9rem}.mun-av img,.fc-av .mun-img{width:100%;height:100%;object-fit:cover;display:block}
  .mun-cab{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.mun-cab>div{flex:1;min-width:0}.mun-cab h3{margin:0;overflow-wrap:anywhere}
  .mun-bts{margin-top:10px;display:flex;gap:6px;flex-wrap:wrap}.mun .dp a.btn{text-decoration:none}
  .mun-titulo{display:flex;gap:8px;align-items:flex-start;margin:12px 0}
  .mun-titulo input{box-sizing:border-box;min-height:48px;padding:10px 14px;border:1px solid var(--line);border-radius:12px;background:var(--input);color:var(--text);font:inherit;min-width:0}
  .mun-titulo textarea{box-sizing:border-box;min-height:48px;padding:11px 14px;border:1px solid var(--line);border-radius:12px;background:var(--input);color:var(--text);font:inherit;line-height:1.4;min-width:0;resize:none;overflow:hidden}
  .mun-titulo textarea:focus,.mun-titulo input:focus{outline:none;border-color:var(--oro)}.mun-titulo .mun-em{width:60px;flex:none;text-align:center;padding:10px 4px}.mun-titulo .mun-nm{flex:1;font-size:1.05rem}
  .mun-cab.fija{flex-wrap:nowrap}.mun-cab.fija .tag{flex:none;min-width:10.5em;text-align:center;white-space:nowrap}
  .mun-gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:16px 8px;margin-top:13px}
  .mun-p{position:relative;display:grid;justify-items:center;align-content:start;gap:7px;min-width:0;padding:0;border:0;background:none;color:var(--text);cursor:pointer;font:inherit;font-size:.85rem;line-height:1.3;text-align:center}
  .mun-p .mun-av{width:68px;height:68px;border-radius:50%;font-size:1.5rem;transition:box-shadow .2s}.mun-p>span:nth-child(2){max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .mun-p>i{position:absolute;top:0;left:calc(50% + 16px);width:22px;height:22px;border-radius:50%;background:var(--oro);color:#17120a;font:700 13px/22px var(--display);font-style:normal;visibility:hidden}
  .mun-p[aria-pressed="true"] .mun-av{box-shadow:0 0 0 2px var(--surface),0 0 0 4px var(--oro)}.mun-p[aria-pressed="true"]>i{visibility:visible}
  .mun-guardar{display:flex;gap:12px;align-items:center;margin-top:18px;padding-top:14px;border-top:1px solid var(--line)}.mun-guardar small{flex:1;min-width:0;min-height:2.6em;display:flex;align-items:center}
  .mun-guardar .btn{flex:none;min-width:11em;justify-content:center}.mun-guardar .btn:disabled{opacity:.4;cursor:default}
  .mun-graf{display:grid;gap:10px;margin-top:10px;text-align:left}.mun-graf>div{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px}
  .mun-graf i{grid-column:1/-1;height:8px;border-radius:8px;background:var(--line);overflow:hidden}.mun-graf u{display:block;height:100%;background:var(--oro);border-radius:8px;transition:width .6s}
  .mun-etapas{display:flex;gap:4px;width:100%;margin:6px 0}.mun-etapas span{flex:1;min-width:0;font-size:.72rem;padding-top:8px;border-top:3px solid var(--line);color:var(--muted,#888);text-align:center}
  .mun-etapas span.ya{border-color:var(--oro)}.mun-etapas span.ahora{border-color:var(--oro);color:var(--text);font-weight:700}
  .munm{position:fixed;inset:0;z-index:9990;background:rgba(0,0,0,.55);display:flex;align-items:safe center;justify-content:center;overflow:auto;padding:13px}
  .munm>.caja{background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:20px;padding:21px;width:min(560px,100%);display:grid;gap:13px;justify-items:center;text-align:center;margin:auto;box-shadow:0 30px 60px -30px rgba(0,0,0,.7)}
  .recorte{position:relative;width:min(78vw,320px);aspect-ratio:1;touch-action:none;cursor:grab;border-radius:13px;overflow:hidden;background:#000}.recorte canvas{width:100%;height:100%;display:block}.recorte:after{content:'';position:absolute;inset:0;border-radius:50%;border:3px solid #e8c45a;box-shadow:0 0 0 999px #000a;pointer-events:none}
.mung{position:fixed;inset:0;z-index:9980;background:var(--bg)}
.esc{container-type:size;position:relative;width:100%;height:100%;overflow:hidden;background:var(--bg) linear-gradient(160deg,var(--bg2),var(--bg) 65%);color:var(--txt);font-family:Jost,system-ui,sans-serif;font-weight:300;text-align:center}
.esc .dentro{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.2cqh;padding:3cqh 4cqw}
.esc .dentro>*{animation:munSubir .8s var(--del) both}
.esc .eye{font-size:min(1.5cqw,2.6cqh);font-weight:500;letter-spacing:.36em;text-transform:uppercase;color:var(--ac)}
.esc h1{font:300 min(4cqw,7.1cqh)/1.18 Jost,system-ui,sans-serif;margin:0;max-width:88cqw;text-wrap:balance;padding:1.8cqh 3.4cqw;border-radius:3cqh;color:var(--on);background:linear-gradient(135deg,var(--ac),var(--ac2) 48%,var(--ac));box-shadow:0 2.4cqh 5cqh -2.4cqh #0009,inset 0 1px 0 #fff8}
.esc h1.largo{font-size:min(3cqw,5.3cqh)}.esc h1.muylargo{font-size:min(2.3cqw,4cqh)}
.esc h2{font:300 min(2.8cqw,4.9cqh)/1.2 Jost,system-ui,sans-serif;margin:0;color:var(--txt)}
.esc .raya{width:12cqw;height:1px;background:linear-gradient(90deg,transparent,var(--ac),transparent)}
.esc .tro path,.mun-telon .tro path{fill:none;stroke:var(--ac);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.esc .tro{animation:munFlota 3.4s ease-in-out infinite;overflow:visible}
.esc .noms{display:flex;gap:2.4cqw;justify-content:center;align-items:flex-start;width:100%;flex-wrap:wrap;animation:none}
.esc .n{--d:min(14cqw,24cqh);width:calc(var(--d) + 6cqh);display:grid;justify-items:center;align-content:start;gap:1.8cqh;padding:2.4cqh 0 1.8cqh;border-radius:3.4cqh;background:var(--card);border:1px solid #ffffff17;box-shadow:0 3cqh 5cqh -3cqh #000b,inset 0 1px 0 #ffffff12;font:300 min(2.6cqw,4.4cqh)/1.15 Jost,system-ui,sans-serif;animation:munSubir .9s cubic-bezier(.2,.9,.3,1) both}
.esc.muchos .n{--d:min(10cqw,17cqh);font-size:min(2cqw,3.4cqh)}
.esc .c{width:var(--d);height:var(--d);border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:calc(var(--d)/2.6);color:var(--ac);background:#ffffff0d;box-shadow:0 0 0 .25cqh var(--ac),0 3cqh 7cqh -2cqh #000a}
.esc .c img{width:100%;height:100%;object-fit:cover}
.esc .gana{--d:min(15cqw,25cqh);font-size:min(3.3cqw,5.8cqh);color:var(--ac2);border-color:var(--ac)}.esc .gana .c{box-shadow:0 0 0 .4cqh var(--ac),0 0 0 1.4cqh var(--card),0 0 0 1.6cqh #ffffff22,0 0 10cqh -1cqh var(--ac);animation:munHalo 2.6s ease-in-out infinite}
.esc .quienes{display:flex;gap:.8cqw;justify-content:center;flex-wrap:wrap;max-width:82cqw}
.esc .q{width:min(3.6cqw,6.2cqh);height:min(3.6cqw,6.2cqh);border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:min(1.5cqw,2.6cqh);background:#ffffff12;filter:grayscale(1);opacity:.28;transition:.6s}
.esc .q img{width:100%;height:100%;object-fit:cover}.esc .q.ok{filter:none;opacity:1;box-shadow:0 0 0 .25cqh var(--ac);transform:scale(1.1)}
.esc .cuantos{font-size:min(2.4cqw,4.2cqh)}
.esc .graf{display:grid;gap:1cqh;width:min(56cqw,100%);text-align:left;font-size:min(1.7cqw,2.9cqh)}
.esc .graf div{display:grid;grid-template-columns:14cqw minmax(0,1fr) 3cqw;gap:1.2cqw;align-items:center}.esc .graf span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.esc .graf i{height:1.3cqh;border-radius:2cqh;background:#ffffff14;overflow:hidden}.esc .graf u{display:block;height:100%;background:var(--ac);animation:munCrece 1.6s calc(var(--del) + .5s) cubic-bezier(.2,.8,.2,1) both}
.esc .res{display:grid;grid-template-columns:1fr 1fr;gap:1.4cqh 4cqw;font-size:min(2cqw,3.4cqh);text-align:left;max-width:90cqw}
.esc .linea{width:18cqw;height:2px;background:#ffffff1c;overflow:hidden}.esc .linea i{display:block;width:40%;height:100%;background:var(--ac);animation:munCorre 1.4s cubic-bezier(.6,0,.3,1) infinite}
.mun-telon{position:absolute;inset:0;z-index:3;background:linear-gradient(160deg,var(--bg2),var(--bg) 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.5cqh;animation:munTelon var(--t) both;pointer-events:none}
.mun-telon b{font:200 min(4cqw,7cqh) Jost,system-ui,sans-serif}
.mung .mandos{position:absolute;right:13px;bottom:13px;display:flex;gap:8px;opacity:.3;z-index:4}.mung .mandos:hover,.mung .mandos:focus-within{opacity:1}.mung .mandos button{font:inherit;padding:9px 16px;border-radius:999px;border:1px solid var(--ac);background:var(--bg);color:var(--txt);cursor:pointer}
.munc{position:absolute;top:-4cqh;width:.55cqw;height:2cqh;border-radius:2px;background:var(--ac);animation:munCae 3.6s linear forwards;pointer-events:none}
.vista{display:flex;flex-wrap:wrap;gap:13px;justify-content:center;align-items:flex-start;width:100%}.vista .izq{width:min(640px,100%);display:flex;flex-direction:column;align-items:stretch;gap:13px}.vista .tv{box-sizing:border-box;width:100%;flex:none;aspect-ratio:16/9;border:5px solid #000;border-radius:13px;overflow:hidden}.vista iframe{width:min(360px,100%);height:680px;border:5px solid #000;border-radius:32px;background:#222830}
@keyframes munSubir{from{opacity:0;transform:translateY(3cqh)}}@keyframes munFlota{50%{transform:translateY(-1.5cqh)}}@keyframes munCrece{from{width:0}}
@keyframes munHalo{50%{box-shadow:0 0 0 .4cqh var(--ac),0 0 0 1.4cqh var(--card),0 0 0 1.6cqh var(--ac),0 0 14cqh 0 var(--ac)}}
@keyframes munCorre{from{transform:translateX(-100%)}to{transform:translateX(260%)}}@keyframes munTelon{0%{opacity:0}12%,80%{opacity:1}100%{opacity:0;visibility:hidden}}
@keyframes munCae{to{transform:translateY(112cqh) rotate(620deg);opacity:.3}}@media (prefers-reduced-motion:reduce){.esc *{animation:none!important}.munc,.mun-telon{display:none}}`;
  async function api(accion,extra){
    const t=await ctx.token();let r;
    try{r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json','x-faro-token':t||''},body:JSON.stringify(Object.assign({accion},extra||{}))})}catch(e){throw new Error('Sin conexión')}
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'No se pudo completar');return j;
  }
  const oyentes=new Set();
  const avisar=()=>{pintar();vistas.forEach(f=>f());oyentes.forEach(f=>f())};
  async function hacer(accion,extra,msg){
    if(ocupado)return false;ocupado=true;cambio++;let bien=false;
    try{D=await api(accion,extra);bien=true;if(msg)ctx.toast(msg)}catch(e){ctx.toast(e.message)}
    ocupado=false;cambio++;avisar();return bien;
  }
  // Pantalla y control se mantienen al día consultando cada 2 segundos.
  let reloj=0;
  function seguir(){
    if(reloj)return;
    const paso=async()=>{
      if(!oyentes.size){reloj=0;return}
      const n=cambio;
      if(!ocupado&&!document.hidden)try{const d=await api('panel');if(n===cambio&&!ocupado){D=d;oyentes.forEach(f=>f())}}catch(e){}
      reloj=setTimeout(paso,2000);
    };
    reloj=setTimeout(paso,2000);
  }
  const persona=id=>D.personas.find(p=>p.id===id);
  const sinNombre=k=>/^Premio \d+$/.test(k.nombre);
  const eb=(t,ic,fn,cls)=>enBtn(t,ic,fn,cls);
  const vistas=new Set(); let seg='gente',q='';
  const btn=(t,fn,cls)=>h('button',{type:'button',class:'btn btn-sm '+(cls||'btn-ghost'),onclick:fn},t);
  const card=(t,...k)=>h('div',{class:'card'},h('h3',{},t),...k);
  const av=(p,cls)=>h('span',{class:cls||'mun-av'},p.foto?h('img',{src:p.foto,alt:''}):(p.nombre[0]||'?').toUpperCase());
  function modal(...k){
    const o=h('div',{class:'munm',role:'dialog','aria-modal':'true'},h('div',{class:'caja'},...k));document.body.append(o);return o;
  }

  /* ---------- foto: encuadrar en círculo ---------- */
  function recortar(src){return new Promise(res=>{
    const im=new Image();if(!/^(blob|data):/.test(src))im.crossOrigin='anonymous';
    im.onerror=()=>{ctx.toast('No pude leer esa foto. Prueba con JPG o PNG.');res(null)};
    im.onload=()=>{
      const L=800,c=h('canvas',{width:L,height:L}),x=c.getContext('2d'),min=Math.max(L/im.naturalWidth,L/im.naturalHeight);
      let z=1,px=(L-im.naturalWidth*min)/2,py=(L-im.naturalHeight*min)/2;
      const dib=()=>{const w=im.naturalWidth*min*z,hh=im.naturalHeight*min*z;px=Math.min(0,Math.max(L-w,px));py=Math.min(0,Math.max(L-hh,py));x.fillStyle='#000';x.fillRect(0,0,L,L);x.drawImage(im,px,py,w,hh)};
      const zoom=n=>{n=Math.min(5,Math.max(1,n));const k=n/z;px=L/2-(L/2-px)*k;py=L/2-(L/2-py)*k;z=n;desl.value=n;dib()};
      const desl=h('input',{type:'range',min:'1',max:'5',step:'0.01',value:'1',style:'width:100%','aria-label':'Acercar'});desl.oninput=()=>zoom(+desl.value);
      const caja=h('div',{class:'recorte'},c),dedos=new Map();let dist=0;
      caja.onpointerdown=e=>{caja.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.clientX,e.clientY]);dist=0};
      caja.onpointermove=e=>{const a=dedos.get(e.pointerId);if(!a)return;const b=[e.clientX,e.clientY];dedos.set(e.pointerId,b);
        if(dedos.size===1){const k=L/caja.clientWidth;px+=(b[0]-a[0])*k;py+=(b[1]-a[1])*k;dib()}
        else{const [p,q]=[...dedos.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(dist)zoom(z*d/dist);dist=d}};
      caja.onpointerup=caja.onpointercancel=e=>{dedos.delete(e.pointerId);dist=0};
      caja.onwheel=e=>{e.preventDefault();zoom(z*(e.deltaY<0?1.08:.92))};
      const fin=v=>{o.remove();res(v)};
      const o=modal(h('h2',{},'Encuadra la foto'),h('p',{class:'muted'},'Arrastra para mover y usa la barra para acercar.'),caja,desl,h('div',{class:'fila'},h('button',{type:'button',class:'btn btn-ghost btn-sm',onclick:()=>fin(null)},'Cancelar'),h('button',{type:'button',class:'btn btn-gold btn-sm',onclick:()=>{try{fin(c.toDataURL('image/jpeg',.92).split(',')[1])}catch(e){ctx.toast('No pude recortar esa foto. Súbela de nuevo.');fin(null)}}},'Usar foto')));
      dib();
    };
    im.src=src;
  })}
  function elegirArchivo(){return new Promise(res=>{const i=h('input',{type:'file',accept:'image/*'});i.onchange=()=>res(i.files[0]||null);i.oncancel=()=>res(null);i.click()})}
  async function subirRecorte(id,src){const datos=await recortar(src);if(datos){ctx.toast('Subiendo foto…');await hacer('persona_foto',{id,datos},'Foto guardada')}}
  async function fotoNueva(id){const f=await elegirArchivo();if(!f)return;const u=URL.createObjectURL(f);await subirRecorte(id,u);URL.revokeObjectURL(u)}
  async function agregarConFoto(nombre){
    nombre=nombre.trim().slice(0,40);if(!nombre){ctx.toast('Escribe el nombre primero');return}
    const f=await elegirArchivo();if(!f)return;const u=URL.createObjectURL(f),datos=await recortar(u);URL.revokeObjectURL(u);if(!datos)return;
    if(!await hacer('persona_crear',{nombres:nombre}))return;
    const p=D.personas.find(x=>x.nombre===nombre);if(p)await hacer('persona_foto',{id:p.id,datos},'Participante agregado');
  }

  /* ---------- paneles laterales (igual que la ficha de Clientes) ---------- */
  function panel(titulo,dibuja){
    const P=enDrawer(titulo,'min(760px,100vw)');
    const pintaP=()=>{if(!P.bg.isConnected){vistas.delete(pintaP);return}const y=P.body.scrollTop;P.body.textContent='';dibuja(P);P.body.scrollTop=y};
    vistas.add(pintaP);pintaP();return P;
  }
  const sec=(t,sub,...k)=>h('div',{class:'fc-sec'},h('h4',{},t),sub?h('small',{class:'muted'},sub):null,...k);

  function fichaPersona(id){
    panel('Ficha del participante',P=>{
      const p=persona(id),c=D.config;if(!p){P.cerrar();return}
      P.titulo(p.nombre);
      const mias=D.categorias.filter(k=>k.finalistas.includes(id));
      const nom=h('input',{value:p.nombre,maxlength:'40'});
      P.body.append(h('div',{class:'fc-head'},
        h('div',{class:'fc-avw'},h('div',{class:'fc-av'},p.foto?h('img',{class:'mun-img',src:p.foto,alt:''}):icoEl('user'))),
        h('div',{class:'fc-hi'},h('h2',{},p.nombre),
          h('div',{class:'fc-tags'},h('span',{class:'tag '+(p.foto?'confirmada':'pendiente')},p.foto?'Con foto':'Sin foto'),h('span',{class:'tag'},mias.length+(mias.length===1?' nominación':' nominaciones')),c.pedir_codigo?h('span',{class:'tag completada'},'Código '+p.codigo):null),
          h('div',{class:'fc-acts'},eb(p.foto?'Cambiar foto':'Poner foto','camera',()=>fotoNueva(id),'btn-gold'),p.foto?eb('Encuadrar','image',()=>subirRecorte(id,p.foto)):null,c.pedir_codigo?eb('Desbloquear','key',()=>hacer('liberar',{id},'Desbloqueado')):null))),
        sec('Datos',null,h('div',{class:'field'},h('label',{},'Nombre'),nom),
          h('div',{class:'fc-acts'},eb('Guardar','check',()=>{if(nom.value.trim())hacer('persona_editar',{id,nombre:nom.value},'Guardado')},'btn-gold'),
            eb('Quitar participante','trash',async()=>{if(confirm('¿Quitar a '+p.nombre+'? Se borran su foto y los votos relacionados.')&&await hacer('persona_borrar',{id}))P.cerrar()},'btn-red'))),
        sec('Nominaciones','Marca en qué premios participa.',h('div',{class:'plist',style:'margin-top:8px'},D.categorias.map(k=>{
          const chk=h('input',{type:'checkbox',checked:k.finalistas.includes(id),onchange:()=>(delete borradores[k.id],hacer('nominados',{id:k.id,ids:chk.checked?[...k.finalistas,id]:k.finalistas.filter(x=>x!==id)},'Guardado'))});
          return h('label',{class:'prow'},h('span',{style:'flex:1;min-width:0'},k.emoji+' '+k.nombre),chk)}))));
    });
  }

  function agregar(){
    if(seg==='cats'){
      const n=Math.max(D.categorias.length,...D.categorias.map(k=>sinNombre(k)?+k.nombre.slice(7):0))+1;
      hacer('categoria_crear',{emoji:'🏆',nombre:'Premio '+n},'Premio agregado al final').then(ok=>{if(ok){const t=root.querySelectorAll('.mun-premio');if(t.length)t[t.length-1].scrollIntoView({behavior:'smooth',block:'center'})}});
      return;
    }
    panel('Agregar participante',P=>{
      const nombre=h('input',{placeholder:'Nombre',maxlength:'40'}),lista=h('textarea',{placeholder:'Un nombre por línea'});
      P.body.append(sec('Participante',null,h('div',{class:'field'},h('label',{},'Nombre'),nombre),
        h('div',{class:'fc-acts'},eb('Agregar con foto','camera',()=>agregarConFoto(nombre.value),'btn-gold'),eb('Agregar sin foto','plus',()=>{if(nombre.value.trim())hacer('persona_crear',{nombres:nombre.value},'Agregado')}))),
        sec('Varios de una vez',null,h('div',{class:'field'},lista),h('div',{class:'fc-acts'},eb('Agregar todos','users',()=>{if(lista.value.trim())hacer('persona_crear',{nombres:lista.value},'Agregados')},'btn-gold'))));
    });
  }

  /* ---------- premios: se marcan y se guardan con su botón ---------- */
  const borradores={};
  const iguales=(x,y)=>x.length===y.length&&x.every(v=>y.includes(v));
  function sinNominados(){const n=D.categorias.filter(k=>!k.finalistas.length).length,c=D.personas.filter(p=>p.foto).length;return c+' con foto · '+n+' premio'+(n===1?'':'s')+' sin nominados'}
  function tarjetaPremio(id){
    const cat=()=>D.categorias.find(x=>x.id===id),k=cat(),i=D.categorias.indexOf(k);
    const borr=()=>borradores[id]||(borradores[id]={emoji:cat().emoji,nombre:cat().nombre,ids:[...cat().finalistas]});
    const actual=()=>borradores[id]||{emoji:cat().emoji,nombre:cat().nombre,ids:cat().finalistas};
    const cambiado=()=>{const b=borradores[id],c=cat();return !!b&&(b.emoji!==c.emoji||b.nombre!==c.nombre||!iguales(b.ids,c.finalistas))};
    const estado=h('small',{class:'muted',role:'status'}),tag=h('span',{class:'tag'});
    const guarda=eb('Guardar premio','check',guardar,'btn-gold');
    const marca=recien=>{const n=actual().ids.length,sucio=cambiado();
      tag.className='tag '+(n?'confirmada':'pendiente');tag.textContent=n?n+' nominado'+(n===1?'':'s'):'Sin nominados';
      guarda.disabled=!sucio;estado.textContent=sucio?'● Cambios sin guardar':recien?'✓ Guardado':n?'Guardado':'Toca las caras para nominar'};
    async function guardar(){
      const b=borr();if(!b.nombre.trim()){ctx.toast('El premio necesita un nombre');return}
      const envio={emoji:b.emoji.trim()||'🏆',nombre:b.nombre.trim(),ids:[...b.ids]};
      guarda.disabled=true;estado.textContent='Guardando…';cambio++;
      try{await api('categoria_editar',{id,emoji:envio.emoji,nombre:envio.nombre});D=await api('nominados',{id,ids:envio.ids})}
      catch(e){ctx.toast(e.message);marca();estado.textContent='No se guardó. Intenta otra vez.';return}
      cambio++;delete borradores[id];marca(true);ctx.toast('Premio guardado');oyentes.forEach(f=>f());
      const s=root.querySelector('.mun-sin');if(s)s.textContent=sinNominados();
    }
    const em=h('input',{value:actual().emoji,maxlength:'16','aria-label':'Ícono del premio',class:'mun-em'});
    const nm=h('textarea',{rows:'1',maxlength:'250',placeholder:'Escribe el nombre del premio','aria-label':'Nombre del premio',class:'mun-nm'});
    nm.value=sinNombre(actual())?'':actual().nombre;const alto=()=>{nm.style.height='auto';nm.style.height=(nm.scrollHeight+2)+'px'};requestAnimationFrame(alto);
    em.oninput=()=>{borr().emoji=em.value;marca()};
    nm.oninput=()=>{borr().nombre=nm.value.trim()?nm.value:cat().nombre;alto();marca()};
    nm.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();nm.blur()}};
    const caras=D.personas.map(p=>{
      const b=h('button',{type:'button',class:'mun-p','aria-pressed':String(actual().ids.includes(p.id))},av(p),h('span',{},p.nombre),h('i',{'aria-hidden':'true'},'✓'));
      b.onclick=()=>{const d=borr(),si=!d.ids.includes(p.id);d.ids=si?[...d.ids,p.id]:d.ids.filter(x=>x!==p.id);b.setAttribute('aria-pressed',String(si));marca()};
      return b});
    marca();
    return h('div',{class:'card dp w6 mun-premio'},
      h('div',{class:'mun-cab fija'},h('div',{},h('small',{class:'muted'},'Premio '+(i+1)+' de '+D.categorias.length)),tag),
      h('div',{class:'mun-titulo'},em,nm),
      h('small',{class:'muted'},D.personas.length?'Toca para nominar (lo ideal son 3) y luego guarda:':'Primero agrega participantes.'),
      h('div',{class:'mun-gr'},caras),
      h('div',{class:'mun-guardar'},estado,guarda),
      h('div',{class:'mun-bts'},eb('Subir','up',()=>hacer('categoria_mover',{id,dir:-1})),eb('Bajar','download',()=>hacer('categoria_mover',{id,dir:1})),
        eb('Borrar','trash',()=>{if(confirm('¿Borrar este premio y sus votos?')){delete borradores[id];hacer('categoria_borrar',{id})}},'btn-red')));
  }
  addEventListener('beforeunload',e=>{if(D&&Object.keys(borradores).some(id=>{const c=D.categorias.find(x=>x.id===id),b=borradores[id];return c&&(b.nombre!==c.nombre||b.emoji!==c.emoji||!iguales(b.ids,c.finalistas))}))e.preventDefault()});

  /* ---------- la pantalla (TV) ---------- */
  const trofeo=t=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 96 96');s.setAttribute('class','tro');s.setAttribute('aria-hidden','true');s.style.cssText='width:'+t+'cqh;height:'+t+'cqh;flex:none';
    s.innerHTML='<path d="M28 14h40v18c0 14-9 24-20 24S28 46 28 32V14z"/><path d="M28 20H16v5c0 10 6 16 15 17M68 20h12v5c0 10-6 16-15 17"/><path d="M48 56v14M38 82h20l-3-12H41l-3 12zM30 82h36"/><path d="M48 24l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z"/>';return s};
  // Mismas reglas que el servidor: lugar = 1 + cuántos tienen más votos.
  const puestos=(ids,n)=>ids.map(id=>({id,votos:n[id]||0})).sort((a,b)=>b.votos-a.votos).map((x,_,l)=>Object.assign(x,{lugar:1+l.filter(y=>y.votos>x.votos).length}));
  const revelar=res=>{if(!res.length||!res[0].votos)return null;let t=res.filter(r=>r.lugar===3);if(!t.length)t=res.filter(r=>r.lugar===2);return t.length?{lugar:t[0].lugar,ids:t.map(r=>r.id),votos:t[0].votos}:null};
  const paso=d=>d.fase==='cerrada'?(d.rev?(d.rev.lugar===3?'Mostrar tercer lugar':'Mostrar segundo lugar'):'Mostrar ganador'):d.fase==='ganador'&&d.indice===d.total?'Terminar la gala':PASOS[d.fase];
  const etapas=fase=>{const n=ETAPAS.findIndex(e=>e[0]===fase);return h('div',{class:'mun-etapas'},ETAPAS.map((e,i)=>h('span',{class:i===n?'ahora':i<n?'ya':''},e[1])))};
  const grafica=d=>{const max=Math.max(1,...d.res.map(r=>r.votos));return h('div',{class:'mun-graf'},d.res.map(r=>{const p=d.noms.find(x=>x.id===r.id);return h('div',{},h('span',{},p?p.nombre:''),h('b',{},r.votos+(r.votos===1?' voto':' votos')),h('i',{},h('u',{style:'width:'+r.votos/max*100+'%'})))}))};
  function escenaDe(o){const res=puestos(o.noms.map(p=>p.id),o.n);return Object.assign(o,{res,rev:revelar(res),ganadores:o.fase==='ganador'&&res[0]&&res[0].votos?o.noms.filter(p=>res.find(r=>r.id===p.id).lugar===1):[]})}
  function datosEscena(){
    const c=D.config,i=D.categorias.findIndex(k=>k.id===c.cat_actual),k=D.categorias[i],v=D.conteo[3]||{};
    return escenaDe({titulo:c.titulo,estado:c.estado,estilo:c.estilo,fase:c.fase,cat:k,indice:i+1,total:D.categorias.length,
      noms:k?k.finalistas.map(persona).filter(Boolean):[],n:k?v[k.id]||{}:{},votaron:k?D.votaron[k.id]||[]:[],gente:D.personas,
      resumen:D.categorias.map(x=>{const m=v[x.id]||{},t=Math.max(0,...Object.values(m));return t?x.nombre+' — '+Object.keys(m).filter(i=>m[i]===t&&persona(i)).map(i=>persona(i).nombre).join(' y '):null}).filter(Boolean)});
  }
  function nodoEscena(){
    const dentro=h('div',{class:'dentro'}),o=h('div',{class:'esc'},dentro);
    let firma='',antes='',relojes=[];
    o.ver=d=>{
      pintaEstilo(o,d.estilo);
      const contar=()=>{const t=dentro.querySelector('.cuantos');if(t)t.textContent=d.votaron.length+' de '+d.gente.length+' ya votaron';dentro.querySelectorAll('.q').forEach(q=>q.classList.toggle('ok',d.votaron.includes(q.dataset.id)))};
      const f=JSON.stringify([d.titulo,d.estado,d.fase,d.cat&&[d.cat.id,d.cat.nombre],d.noms.map(p=>[p.id,p.nombre,p.foto]),d.ganadores.map(p=>p.id),d.fase==='ganador'||d.fase==='tercero'?d.res:0]);
      if(f===firma){contar();return}firma=f;
      // Cortina con trofeo al cambiar de paso.
      const marca=[d.estado,d.fase,d.cat&&d.cat.id].join(),cambio=antes&&marca!==antes&&d.estado==='envivo';antes=marca;
      relojes.forEach(clearTimeout);relojes=[];o.querySelectorAll('.mun-telon,.munc').forEach(x=>x.remove());
      const t=cambio?(d.fase==='ganador'?2.8:d.fase==='tercero'?2.2:1.6):0;
      if(t){const msg=d.fase==='tercero'?'Y en '+(d.rev&&d.rev.lugar===2?'segundo':'tercer')+' lugar…':{espera:'Siguiente premio',votando:'Se abre la votación',cerrada:'Cerrando la votación',ganador:'Y el premio es para…'}[d.fase];
        const telon=h('div',{class:'mun-telon',style:'--t:'+t+'s'},trofeo(24),h('b',{},msg));o.append(telon);relojes.push(setTimeout(()=>telon.remove(),t*1000+100))}
      const del=t?t*.82:0;o.style.setProperty('--del',del+'s');
      dentro.textContent='';o.classList.toggle('muchos',d.noms.length>4);
      const pon=(...k)=>dentro.append(...k);
      const circulo=p=>h('div',{class:'c'},p.foto?h('img',{src:p.foto,alt:''}):(p.nombre[0]||'?').toUpperCase());
      const n=(p,i,cls)=>h('div',{class:'n'+(cls?' '+cls:''),style:'animation-delay:'+(del+i*.3)+'s'},circulo(p),h('span',{},p.nombre));
      const fila=(l,cls)=>h('div',{class:'noms'},l.map((p,i)=>n(p,i,cls)));
      if(d.estado==='cerrada'&&d.resumen.length){pon(trofeo(16),h('div',{class:'eye'},'Gracias, familia'),h('h1',{},d.titulo),h('div',{class:'res'},d.resumen.map(t=>h('div',{},t))));return}
      if(d.estado!=='envivo'||!d.cat){pon(trofeo(30),h('div',{class:'eye'},'La gala'),h('h1',{},d.titulo),h('div',{class:'raya'}),h('h2',{},'Está por comenzar'),h('div',{class:'linea'},h('i')));return}
      const largo=d.cat.nombre.length;
      pon(h('div',{class:'eye'},'Premio '+d.indice+' de '+d.total),h('h1',{class:largo>140?'muylargo':largo>60?'largo':null},d.cat.nombre),h('div',{class:'raya'}));
      if(!d.noms.length){pon(h('h2',{},'Este premio aún no tiene nominados'));return}
      if(d.fase==='espera')pon(fila(d.noms),h('div',{class:'eye'},'Los nominados'));
      else if(d.fase==='votando')pon(fila(d.noms),h('h2',{class:'cuantos'},''),h('div',{class:'quienes'},d.gente.map(p=>h('span',{class:'q','data-id':p.id,title:p.nombre},p.foto?h('img',{src:p.foto,alt:''}):(p.nombre[0]||'?').toUpperCase()))),h('div',{class:'eye'},'Voten desde su celular'));
      else if(d.fase==='cerrada')pon(trofeo(30),h('h2',{},'Contando los votos…'),h('div',{class:'linea'},h('i')));
      else if(d.fase==='tercero'&&d.rev){const q=d.rev.ids.map(persona).filter(Boolean);
        pon(h('div',{class:'eye'},(d.rev.lugar===3?'Tercer':'Segundo')+' lugar'),fila(q,'gana'),h('h2',{},d.rev.votos+(d.rev.votos===1?' voto':' votos')))}
      else{
        if(!d.ganadores.length){pon(h('h2',{},'Nadie votó en este premio'));return}
        const max=d.res[0].votos;
        pon(h('div',{class:'eye'},d.ganadores.length>1?'Empate':'Ganador'),fila(d.ganadores,'gana'),
          h('div',{class:'graf'},d.res.map(r=>{const p=persona(r.id)||d.noms.find(x=>x.id===r.id);return h('div',{},h('span',{},p?p.nombre:''),h('i',{},h('u',{style:'width:'+r.votos/max*100+'%'})),h('b',{},String(r.votos)))})));
        for(let i=0;i<60;i++){const s=h('span',{class:'munc',style:'left:'+Math.random()*100+'%;animation-delay:'+(del+Math.random()*1.6)+'s;animation-fill-mode:both;opacity:.8'});o.append(s);relojes.push(setTimeout(()=>s.remove(),(del+5.5)*1000))}
      }
      contar();
    };
    return o;
  }
  const avanzar=()=>{const c=D.config;return c.estado==='envivo'?hacer('avanzar',{cat:c.cat_actual,fase:c.fase}):hacer('vivo_ir')};
  function pantalla(){
    const esc=nodoEscena(),o=h('div',{class:'mung',role:'dialog','aria-label':'Pantalla principal',tabindex:'0'},esc);
    let luz=null;const despierta=async()=>{try{luz=await navigator.wakeLock.request('screen')}catch(e){}};
    const salir=()=>{o.remove();oyentes.delete(ver);document.removeEventListener('keydown',tecla);if(luz)luz.release().catch(()=>{});if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})};
    const tecla=ev=>{if(document.querySelector('.munm'))return;if(ev.key==='Escape')salir();else if(['ArrowRight',' ','Enter','PageDown'].includes(ev.key)){if(ev.target.closest&&ev.target.closest('.mandos'))return;ev.preventDefault();avanzar()}};
    const sig=h('button',{type:'button',onclick:()=>{avanzar();o.focus()}});
    o.append(h('div',{class:'mandos'},sig,h('button',{type:'button',onclick:salir},'Salir')));
    const ver=()=>{const c=D.config,d=datosEscena(),_=pintaEstilo(o,c.estilo);esc.ver(d);sig.textContent=c.estado==='envivo'&&d.cat?paso(d):'Empezar la gala'};
    document.body.append(o);document.addEventListener('keydown',tecla);oyentes.add(ver);ver();seguir();o.focus();despierta();
    if(o.requestFullscreen)o.requestFullscreen().catch(()=>{});
  }
  /* ---------- control ---------- */
  function control(){
    const P=enDrawer('Control de la gala','min(560px,100vw)');
    let firma='';
    const ver=()=>{
      if(!P.bg.isConnected){oyentes.delete(ver);return}
      const d=datosEscena(),c=D.config,y=P.body.scrollTop;
      const f=JSON.stringify([c.estado,c.cat_actual,c.fase,d.votaron.length,d.res,D.categorias.map(k=>[k.id,k.nombre,k.finalistas.length]),d.gente.length]);
      if(f===firma)return;firma=f;P.body.textContent='';
      const principal=(t,fn)=>{const b=eb(t,'check',fn,'btn-gold');b.style.cssText='width:100%;justify-content:center;font-size:1.05rem;padding:15px;margin-top:12px';return b};
      if(c.estado==='envivo'&&d.cat){
        const faltan=d.gente.filter(p=>!d.votaron.includes(p.id)).map(p=>p.nombre);
        P.body.append(sec(d.cat.nombre,'Premio '+d.indice+' de '+d.total,etapas(c.fase),
          h('div',{class:'fc-tags'},h('span',{class:'tag confirmada'},FASES[c.fase])),
          principal(paso(d),avanzar),
          h('div',{class:'fc-acts'},c.fase==='cerrada'?eb('Reabrir votación','refresh',()=>hacer('reabrir')):null,
            eb('Repetir esta','repeat',()=>{if(confirm('¿Borrar los votos de esta categoría y repetirla?'))hacer('repetir',{cat:d.cat.id})}),
            eb('Pausar','hourglass',()=>{if(confirm('¿Pausar la gala? Los votos se conservan.'))hacer('estado',{estado:'preparando'})}))));
        P.body.append(sec('Cómo van los votos','Solo tú lo ves. '+d.votaron.length+' de '+d.gente.length+' ya votaron.',grafica(d),faltan.length&&c.fase==='votando'?h('small',{class:'muted'},'Faltan: '+faltan.join(', ')):null));
      }else P.body.append(sec(ESTADOS[c.estado].replace(/^\S+ /,''),'Cuando todos tengan el enlace abierto, empieza.',principal('Empezar la gala',()=>hacer('vivo_ir'))));
      P.body.append(sec('Orden de los premios','Toca uno para saltar a él.',h('div',{class:'plist',style:'margin-top:8px'},D.categorias.map((k,i)=>
        h('div',{class:'prow',onclick:()=>{if(confirm('¿Ir a «'+k.nombre+'»?'))hacer('vivo_ir',{cat:k.id})}},h('span',{style:'flex:1;min-width:0'},(i+1)+'. '+k.nombre),
          h('span',{class:'tag '+(k.id===c.cat_actual?'completada':D.votaron[k.id]?'confirmada':'')},k.id===c.cat_actual?'Ahora':D.votaron[k.id]?'Votado':k.finalistas.length+' nom.'))))));
      P.body.scrollTop=y;
    };
    oyentes.add(ver);ver();seguir();
  }
  /* ---------- vista previa: ensayo de todo el recorrido, sin guardar nada ---------- */
  function vistaPrevia(){
    const demo=D.personas.length<3;
    const gente=demo?['Ana','Beto','Carla','Diego','Elena','Fer'].map((n,i)=>({id:'d'+i,nombre:n,foto:null})):D.personas;
    let cats=D.categorias.map(k=>({id:k.id,emoji:k.emoji,nombre:k.nombre,noms:k.finalistas.filter(i=>gente.some(p=>p.id===i))})).filter(k=>k.noms.length);
    const inventadas=!cats.length;
    if(inventadas)cats=D.categorias.slice(0,3).map(k=>({id:k.id,emoji:k.emoji,nombre:k.nombre,noms:gente.slice(0,3).map(p=>p.id)}));
    if(!cats.length){ctx.toast('Agrega un premio primero');return}
    let i=0,fase='espera',fin=false,votos={},auto=false,goteo=0,tAuto=0,cerrado=false;
    let yo=(gente.find(p=>!cats[0].noms.includes(p.id))||gente[0]).id;
    const esc=nodoEscena(),marco=h('iframe',{src:'munoz-vista.html?vista=1&t='+Date.now(),title:'Así se ve en el teléfono'});
    const sig=h('button',{type:'button',class:'btn btn-gold btn-sm'}),todo=h('button',{type:'button',class:'btn btn-ghost btn-sm'});
    const linea=h('div',{style:'width:100%'}),panelMod=h('div',{class:'card dp',style:'text-align:left'});
    const cuenta=()=>{const n={};Object.values(votos).forEach(x=>n[x]=(n[x]||0)+1);return n};
    const datos=()=>{const k=cats[i],c=D.config;return escenaDe({titulo:c.titulo,estado:fin?'cerrada':'envivo',estilo:c.estilo,fase,cat:k,indice:i+1,total:cats.length,
      noms:k.noms.map(id=>gente.find(p=>p.id===id)),n:cuenta(),votaron:Object.keys(votos),gente,resumen:fin?['Aquí sale la lista de todos los ganadores']:[]})};
    const votoDe=p=>{const op=cats[i].noms.filter(x=>x!==p);if(op.length)votos[p]=op[Math.random()<.5?0:Math.floor(Math.random()*op.length)]};
    const pintaV=()=>{
      const d=datos(),k=cats[i],c=D.config;
      esc.ver(d);
      if(marco.contentWindow)marco.contentWindow.postMessage({tipo:'mun',yo:fin?null:yo,D:{config:{titulo:c.titulo,estado:d.estado,estilo:c.estilo,pedir_codigo:false,cierre:null},personas:gente.map(p=>({id:p.id,nombre:p.nombre,foto:p.foto})),categorias:cats,
        vivo:fin?undefined:{cat:{id:k.id,emoji:k.emoji,nombre:k.nombre},fase,nominados:k.noms,indice:i+1,total:cats.length,ya:!!votos[yo],ganadores:d.ganadores.map(p=>p.id),resultados:fase==='ganador'?d.res:undefined,revelado:fase==='tercero'?d.rev:undefined}}},location.origin);
      linea.textContent='';linea.append(etapas(fin?'ganador':fase));
      panelMod.textContent='';panelMod.append(h('h3',{},'Lo que ve el moderador'),h('small',{class:'muted'},d.votaron.length+' de '+gente.length+' ya votaron'),grafica(d));
      sig.textContent=fin?'Empezar de nuevo':paso(d);todo.textContent=auto?'Detener':'Ver todo solo';
    };
    const parar=()=>{clearInterval(goteo);goteo=0};
    const seguirAuto=()=>{clearTimeout(tAuto);if(!auto)return;tAuto=setTimeout(()=>{if(fin){auto=false;pintaV();return}avanza()},fase==='votando'?Math.max(6000,gente.length*550+2500):fase==='ganador'?8000:5000)};
    const avanza=()=>{
      parar();
      if(fin){fin=false;i=0;fase='espera';votos={}}
      else if(fase==='espera'){fase='votando';
        // Los votos van llegando uno por uno, como en la gala.
        goteo=setInterval(()=>{if(!o.isConnected){parar();return}const f=gente.find(p=>!votos[p.id]&&(auto||p.id!==yo));if(!f){parar();return}votoDe(f.id);pintaV()},550)}
      else if(fase==='votando'){gente.forEach(p=>{if(p.id!==yo&&!votos[p.id])votoDe(p.id)});fase='cerrada'}
      else if(fase==='cerrada')fase=datos().rev?'tercero':'ganador';
      else if(fase==='tercero')fase='ganador';
      else{votos={};fase='espera';if(i<cats.length-1)i++;else fin=true}
      pintaV();seguirAuto();
    };
    sig.onclick=()=>{auto=false;clearTimeout(tAuto);avanza()};
    todo.onclick=()=>{auto=!auto;if(auto){parar();fin=false;i=0;fase='espera';votos={};pintaV();seguirAuto()}else{clearTimeout(tAuto);pintaV()}};
    const oir=ev=>{if(cerrado||ev.origin!==location.origin||ev.source!==marco.contentWindow||!ev.data)return;if(ev.data.tipo==='mun-voto')votos[ev.data.votante]=ev.data.nominado;pintaV()};
    addEventListener('message',oir);
    const quien=h('select',{style:'font:inherit;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--input);color:var(--text)','aria-label':'Ver como',onchange:ev=>{yo=ev.target.value;pintaV()}},gente.map(p=>h('option',{value:p.id},p.nombre)));quien.value=yo;
    const pendientes=Object.keys(borradores).length;
    const o=modal(h('h2',{},'Vista previa'),h('p',{class:'muted'},'Ensayo completo: no guarda nada. Vota desde el teléfono de abajo.'+(inventadas?' Todavía no hay nominados guardados, así que se muestran de ejemplo.':'')+(pendientes?' Ojo: tienes premios sin guardar y aquí no salen.':'')),
      h('div',{class:'fila',style:'justify-content:center'},sig,todo,h('label',{},'Teléfono de: ',quien),h('button',{type:'button',class:'btn btn-ghost btn-sm',onclick:()=>{cerrado=true;auto=false;parar();clearTimeout(tAuto);o.remove();removeEventListener('message',oir)}},'Cerrar')),
      linea,h('div',{class:'vista'},h('div',{class:'izq'},h('div',{class:'tv'},esc),panelMod),marco));
    o.firstChild.style.width='min(1080px,100%)';pintaV();
  }

  function pintar(){
    if(!root||!D)return;const c=D.config,y=window.scrollY,activo=document.activeElement&&document.activeElement.classList.contains('fc-q');root.textContent='';
    
    root.append(h('div',{class:'dh'},h('div',{},h('h1',{},'Muñoz Awards'),h('p',{class:'muted'},'Gala familiar: participantes, premios y votación. Aparte de Faro.')),
      eb(seg==='cats'?'Agregar premio':'Agregar','plus',agregar,'btn-gold')));

    const gala=h('div',{class:'card dp w12'},
      h('div',{class:'mun-cab'},h('div',{},h('h3',{},'La gala'),h('small',{class:'muted'},'Un solo enlace para todos, sin login: '+PUBLICO.replace('https://',''))),h('span',{class:'tag '+(c.estado==='envivo'?'confirmada':c.estado==='preparando'?'pendiente':'completada')},ESTADOS[c.estado].replace(/^\S+ /,''))),
      h('div',{class:'mun-bts'},eb('Pantalla principal','image',pantalla,'btn-gold'),eb('Control','sliders',control,'btn-gold'),eb('Vista previa','eye',vistaPrevia),
        eb('Copiar enlace','link',()=>navigator.clipboard.writeText(PUBLICO).then(()=>ctx.toast('Enlace copiado'))),
        h('a',{class:'btn btn-ghost btn-sm',href:PUBLICO,target:'_blank',rel:'noopener'},'Abrir enlace'),eb('Actualizar','refresh',()=>hacer('panel'))));
    root.append(h('div',{class:'dgrid'},gala));

    const sg=h('div',{class:'seg',role:'group','aria-label':'Sección'});
    [['gente','Participantes '+D.personas.length],['cats','Premios '+D.categorias.length],['aju','Ajustes']].forEach(([k,t])=>sg.append(h('button',{type:'button','aria-pressed':String(seg===k),onclick:()=>{seg=k;q='';pintar()}},t)));
    const busca=h('input',{class:'fc-q',type:'search',placeholder:'Buscar…','aria-label':'Buscar',value:q,style:'max-width:300px;flex:1 1 200px'});
    root.append(h('div',{class:'mun-bar'},sg,seg==='aju'?null:busca,h('span',{class:'muted mun-sin',style:'font-size:.85rem'},sinNominados())));
    const g=h('div',{class:'dgrid'});root.append(g);
    const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const vacio=(t,s)=>h('div',{class:'card dp w12'},h('h3',{},t),h('p',{class:'muted'},s));
    const lista=()=>{
      g.textContent='';const t=norm(q);
      if(seg==='gente'){
        const l=D.personas.filter(p=>norm(p.nombre).includes(t));
        const gr=h('div',{class:'mun-gr',style:'margin:0'});
        l.forEach(p=>{const n=D.categorias.filter(k=>k.finalistas.includes(p.id)).length;
          gr.append(h('button',{type:'button',class:'mun-p',onclick:()=>fichaPersona(p.id)},av(p),h('span',{},p.nombre),h('small',{class:'muted'},n?n+(n===1?' premio':' premios'):p.foto?'—':'Sin foto')))});
        if(l.length)g.append(h('div',{class:'card dp w12'},h('small',{class:'muted',style:'display:block;margin-bottom:14px'},'Toca una cara para cambiar su foto, encuadrarla o editar su nombre.'),gr));
        if(!l.length)g.append(vacio(t?'Nada coincide':'Todavía no hay participantes',t?'Prueba con otro nombre.':'Toca “Agregar”.'));
      }else if(seg==='cats'){
        const l=D.categorias.filter(k=>norm(k.nombre).includes(t));
        l.forEach(k=>g.append(tarjetaPremio(k.id)));
        if(!l.length)g.append(vacio(t?'Nada coincide':'Todavía no hay premios',t?'Prueba con otro nombre.':'Toca “Agregar premio”.'));
      }else{
        const tit=h('input',{value:c.titulo,maxlength:'60'}),cod=h('input',{type:'checkbox',checked:c.pedir_codigo,onchange:ev=>hacer('config',{pedir_codigo:ev.target.checked})});
        g.append(h('div',{class:'card dp w6'},h('h3',{},'Estilo de la gala'),h('p',{class:'muted'},'Cambia la pantalla y los teléfonos.'),h('div',{class:'mun-bts'},Object.entries(ESTILOS).map(([k,v])=>eb((c.estilo===k?'✓ ':'')+v[0],null,()=>hacer('config',{estilo:k},'Estilo: '+v[0]),c.estilo===k?'btn-gold':'btn-ghost')))),
          h('div',{class:'card dp w6'},h('h3',{},'Título y acceso'),h('div',{class:'fc-sec',style:'margin-top:8px'},h('div',{class:'field'},h('label',{},'Título'),tit),h('div',{class:'fc-acts'},eb('Guardar título','check',()=>hacer('config',{titulo:tit.value},'Guardado'),'btn-gold'))),h('label',{class:'prow'},cod,h('span',{},'Pedir un código de 4 números a cada persona'))),
          h('div',{class:'card dp w6'},h('h3',{},'Nominaciones por enlace'),h('p',{class:'muted'},'Opcional. Al cerrar, los 3 más votados reemplazan a los nominados.'+(c.estado==='ronda1'?' Ya nominaron '+D.participo[1].length+' de '+D.personas.length+'.':'')),h('div',{class:'mun-bts'},
            c.estado==='ronda1'?eb('Cerrar y elegir los 3','award',()=>{if(confirm('Se reemplazan los nominados de todos los premios por los más votados. ¿Seguir?'))hacer('estado',{estado:'elegir'},'Nominados listos')},'btn-gold'):eb('Abrir nominaciones','mail',()=>hacer('estado',{estado:'ronda1'},'Nominaciones abiertas')))),
          h('div',{class:'card dp w6'},h('h3',{},'Después de ensayar'),h('p',{class:'muted'},'Borra los votos; participantes, fotos y nominados se quedan.'),h('div',{class:'mun-bts'},eb('Borrar todos los votos','trash',()=>{if(confirm('¿Borrar TODOS los votos? Los participantes, fotos y nominados se quedan.'))hacer('reiniciar',{},'Votos borrados')},'btn-red'))));
      }
    };
    busca.oninput=()=>{q=busca.value;lista()};lista();
    if(activo)busca.focus();window.scrollTo(0,y);
  }

  async function iniciar(el,c){
    ctx=c;if(!document.getElementById('mun-font'))document.head.append(h('link',{id:'mun-font',rel:'stylesheet',href:'https://fonts.googleapis.com/css2?family=Jost:wght@200;300;400;500&display=swap'}));
    if(!document.getElementById('mun-css'))document.head.append(h('style',{id:'mun-css'},css));
    el.textContent='';root=h('div',{class:'mun'});el.append(root);
    root.append(h('p',{class:'muted'},'Cargando…'));
    try{D=await api('panel');pintar()}catch(e){root.textContent='';root.append(h('div',{class:'msg'},e.message),btn('Reintentar',()=>iniciar(el,c)))}
  }
  return{iniciar};
})();
