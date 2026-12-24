/* Muñoz Awards · temporal y aparte de Faro. Usa su propio proyecto de Supabase (munoz-awards).
   Para borrarlo: quitar este archivo, las líneas "munoz" de admin.html y el proyecto de Supabase. */
window.FaroMunoz=(function(){
  const API='https://vxisnmcqslkoznffesfj.supabase.co/functions/v1/api';
  const PUBLICO='https://munozawards.jorgedamartinez20.workers.dev';
  const ESTILOS={oro:['Balón de Oro','#07060a','#e8c45a','#fbf3dc'],noche:['Noche azul','#081230','#e8c45a','#f4f6ff'],marfil:['Marfil','#f6efe0','#8a5a00','#1f1a14'],fiesta:['Fiesta','#2b1166','#ffdd33','#ffffff']};
  const ESTADOS={preparando:'⏸️ Preparando',ronda1:'🗳️ Nominaciones abiertas por enlace',envivo:'🔴 Gala en vivo',cerrada:'🏁 Gala terminada'};
  const FASES={espera:'Presentando nominados',votando:'Votación abierta',cerrada:'Votación cerrada',ganador:'Ganador en pantalla'};
  const PASOS={espera:'🗳️ Abrir votación',votando:'✋ Cerrar votación',cerrada:'🏆 Mostrar ganador',ganador:'➡️ Siguiente categoría'};
  let root,ctx,D=null,verRes=false,ocupado=false,cambio=0;
  const h=(t,a,...k)=>{const e=document.createElement(t);for(const x in a||{}){const v=a[x];if(v==null||v===false)continue;if(x.startsWith('on'))e[x]=v;else if(x==='value')e.value=v;else if(x==='checked')e.checked=v;else e.setAttribute(x,v)}k.flat().forEach(c=>{if(c!=null&&c!==false)e.append(c)});return e};
  const css=`.mun{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;width:100%}.mun .card{margin:0}.mun-cats{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:13px}.mun .card,.munm .card{display:grid;gap:10px}.mun h3{margin:0}.mun .fila,.munm .fila{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.mun input:not([type=checkbox]):not([type=file]),.mun textarea,.mun select{font:inherit;padding:9px 11px;border-radius:10px;border:1px solid #8886;background:transparent;color:inherit;min-width:0}
.mun-acc{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:13px}.mun-acc button{font-size:1.15rem;padding:21px 13px;justify-content:center;text-align:center}
.mun .gente,.munm .gente{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:21px 13px;text-align:center}.mun .av,.munm .av,.mun-av{width:89px;height:89px;border-radius:50%;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;font-size:34px;background:#8882;border:3px solid #8885;box-shadow:0 3px 8px #0003;flex-shrink:0}
.av img,.mun-av img{width:100%;height:100%;object-fit:cover;display:block}.mun .av.ch,.mun-av.ch{width:55px;height:55px;font-size:21px}.mun .per{display:grid;gap:5px;justify-items:center;align-content:start}.mun .cat{border:1px solid var(--line);border-radius:13px;padding:13px;display:grid;gap:8px;align-content:start;min-width:0}.mun .cat input[aria-label=Nombre]{width:100px}
.munm{position:fixed;inset:0;z-index:9990;background:#000b;display:flex;align-items:safe center;justify-content:center;overflow:auto;padding:13px}.munm>.caja{background:#17151a;color:#f7f2e6;border-radius:21px;padding:21px;width:min(560px,100%);display:grid;gap:13px;justify-items:center;text-align:center;margin:auto}
.munm button{font:inherit;padding:11px 17px;border-radius:11px;border:1px solid #8888;background:transparent;color:inherit;cursor:pointer}.munm button.pri{background:#e8c45a;color:#1b1400;border-color:#e8c45a;font-weight:700}.munm button.g{font-size:23px;padding:21px;width:100%}
.munm .sel{background:none;border:0;padding:5px;display:grid;justify-items:center;gap:5px}.munm .sel.on .av{border-color:#e8c45a;box-shadow:0 0 0 4px #e8c45a}.munm .sel.on b{color:#e8c45a}
.recorte{position:relative;width:min(78vw,320px);aspect-ratio:1;touch-action:none;cursor:grab;border-radius:13px;overflow:hidden;background:#000}.recorte canvas{width:100%;height:100%;display:block}.recorte:after{content:'';position:absolute;inset:0;border-radius:50%;border:3px solid #e8c45a;box-shadow:0 0 0 999px #000a;pointer-events:none}
.mung{position:fixed;inset:0;z-index:9980;background:var(--bg)}
.esc{container-type:size;position:relative;width:100%;height:100%;overflow:hidden;background:var(--bg) radial-gradient(rgba(150,130,90,.16) 1px,transparent 1.5px);background-size:21px 21px;color:var(--txt);font-family:Lato,sans-serif;text-align:center}
.esc .dentro{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.5cqh;padding:3cqh 3cqw}
.esc h1{font-size:min(5cqw,9cqh);color:var(--ac);text-transform:uppercase;letter-spacing:.05em;margin:0;line-height:1.1}.esc h2{font-size:min(3cqw,5.5cqh);margin:0;color:var(--txt);font-weight:400}.esc .tro{font-size:20cqh;line-height:1.15;animation:munFlota 3s ease-in-out infinite}
.esc .noms{display:flex;gap:3cqw;justify-content:center;align-items:center;flex-wrap:wrap;width:100%}
.esc .n{--d:min(21cqw,38cqh);width:var(--d);display:grid;justify-items:center;gap:1.5cqh;font-size:min(2.8cqw,5cqh);animation:munIn .9s cubic-bezier(.2,1.4,.4,1) both}
.esc.muchos .n{--d:min(14cqw,23cqh);font-size:min(2cqw,3.6cqh)}
.esc .c{width:var(--d);height:var(--d);border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:calc(var(--d)/2.6);color:var(--ac);background:#ffffff14;border:.6cqh solid var(--ac);box-shadow:0 2cqh 5cqh #0007;animation:munFlota 4s ease-in-out infinite}
.esc .c img{width:100%;height:100%;object-fit:cover}.esc .n:nth-child(2n) .c{animation-delay:-1.3s}.esc .n:nth-child(3n) .c{animation-delay:-2.6s}
.esc .duda .c{animation:munFoco 1.8s linear infinite}
.esc .dentro.fin{gap:1.5cqh}.esc .gana{--d:min(26cqw,31cqh);font-size:min(3.6cqw,6cqh);color:var(--ac);font-weight:700}.esc .gana .c{box-shadow:0 0 9cqh var(--ac);animation:munLate 1.6s ease-in-out infinite}.esc .pierde{opacity:.35;--d:min(9cqw,11cqh);font-size:min(1.6cqw,2.6cqh)}
.esc .av-voto{font-size:min(4cqw,7cqh);color:var(--ac);font-weight:700;animation:munLate 1.4s ease-in-out infinite}.esc .barra{width:50cqw;height:1.6cqh;border-radius:9px;background:#ffffff1f;overflow:hidden}.esc .barra i{display:block;height:100%;background:var(--ac);transition:width .6s}
.esc .res{display:grid;grid-template-columns:1fr 1fr;gap:1cqh 4cqw;font-size:min(2.2cqw,3.6cqh);text-align:left}
.esc .luz{position:absolute;bottom:-5cqh;color:var(--ac);opacity:.5;animation:munSube linear infinite;pointer-events:none;font-size:2.4cqh}
.mung .mandos{position:absolute;right:13px;bottom:13px;display:flex;gap:8px;opacity:.35}.mung .mandos:hover,.mung .mandos:focus-within{opacity:1}.mung .mandos button{font:inherit;padding:9px 15px;border-radius:11px;border:1px solid var(--ac);background:var(--bg);color:var(--txt);cursor:pointer}
.munc{position:absolute;top:-6cqh;font-size:4cqh;animation:munCae 3.2s linear forwards;pointer-events:none}
.vista{display:flex;flex-wrap:wrap;gap:13px;justify-content:center;width:100%}.vista .tv{width:min(640px,100%);aspect-ratio:16/9;border:5px solid #000;border-radius:13px;overflow:hidden}.vista iframe{width:min(330px,100%);height:600px;border:5px solid #000;border-radius:28px;background:#07060a}
@keyframes munIn{from{opacity:0;transform:translateY(8cqh) scale(.3)}}@keyframes munFlota{50%{transform:translateY(-1.5cqh)}}@keyframes munLate{50%{transform:scale(1.05)}}@keyframes munFoco{0%,40%,100%{filter:brightness(.45);transform:scale(1)}20%{filter:brightness(1.25);transform:scale(1.1);box-shadow:0 0 7cqh var(--ac)}}
@keyframes munCae{to{transform:translateY(115cqh) rotate(540deg)}}@keyframes munSube{to{transform:translateY(-115cqh) rotate(360deg)}}@media (prefers-reduced-motion:reduce){.esc *{animation:none!important}.munc,.esc .luz{display:none}}`;
  async function api(accion,extra){
    const t=await ctx.token();let r;
    try{r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json','x-faro-token':t||''},body:JSON.stringify(Object.assign({accion},extra||{}))})}catch(e){throw new Error('Sin conexión')}
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'No se pudo completar');return j;
  }
  const oyentes=new Set();
  const avisar=()=>{pintar();oyentes.forEach(f=>f())};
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
  const btn=(t,fn,cls)=>h('button',{type:'button',class:'btn btn-sm '+(cls||'btn-ghost'),onclick:fn},t);
  const card=(t,...k)=>h('div',{class:'card'},h('h3',{},t),...k);
  const av=(p,cls)=>h('span',{class:cls||'av'},p.foto?h('img',{src:p.foto,alt:''}):(p.nombre[0]||'?').toUpperCase());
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
      const o=modal(h('h3',{},'Encuadra la foto'),h('p',{},'Arrastra para mover y usa la barra para acercar.'),caja,desl,h('div',{class:'fila'},h('button',{type:'button',onclick:()=>fin(null)},'Cancelar'),h('button',{type:'button',class:'pri',onclick:()=>{try{fin(c.toDataURL('image/jpeg',.92).split(',')[1])}catch(e){ctx.toast('No pude recortar esa foto. Súbela de nuevo.');fin(null)}}},'Usar foto')));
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

  /* ---------- nominados por categoría ---------- */
  function elegirNominados(k){
    if(!D.personas.length){ctx.toast('Primero agrega participantes');return}
    const sel=new Set(k.finalistas),cuenta=h('p',{});
    const n=()=>cuenta.textContent=sel.size+' nominado'+(sel.size===1?'':'s')+' · lo ideal son 3';
    const o=modal(h('h3',{},k.emoji+' '+k.nombre),cuenta,h('div',{class:'gente',style:'width:100%'},D.personas.map(p=>{
      const b=h('button',{type:'button',class:'sel'+(sel.has(p.id)?' on':''),'aria-pressed':String(sel.has(p.id)),onclick:()=>{sel.has(p.id)?sel.delete(p.id):sel.add(p.id);b.classList.toggle('on');b.setAttribute('aria-pressed',String(sel.has(p.id)));n()}},av(p),h('b',{},p.nombre));return b})),
      h('div',{class:'fila'},h('button',{type:'button',onclick:()=>o.remove()},'Cancelar'),h('button',{type:'button',class:'pri',onclick:async()=>{if(await hacer('nominados',{id:k.id,ids:[...sel]},'Nominados guardados'))o.remove()}},'Guardar nominados')));
    n();
  }

  /* ---------- la pantalla (TV) ---------- */
  function datosEscena(){
    const c=D.config,i=D.categorias.findIndex(k=>k.id===c.cat_actual),k=D.categorias[i],v=D.conteo[3]||{};
    const noms=k?k.finalistas.map(persona).filter(Boolean):[],n=k?v[k.id]||{}:{},max=Math.max(0,...Object.values(n));
    return{titulo:c.titulo,estado:c.estado,estilo:c.estilo,fase:c.fase,cat:k,indice:i+1,total:D.categorias.length,noms,
      votos:k?(D.votaron[k.id]||[]).length:0,gente:D.personas.length,ganadores:c.fase==='ganador'&&max?noms.filter(p=>n[p.id]===max):[],max,
      resumen:D.categorias.map(x=>{const m=v[x.id]||{},t=Math.max(0,...Object.values(m));return t?x.emoji+' '+x.nombre+': '+Object.keys(m).filter(i=>m[i]===t&&persona(i)).map(i=>persona(i).nombre).join(' y '):null}).filter(Boolean)};
  }
  function nodoEscena(){
    const dentro=h('div',{class:'dentro'}),o=h('div',{class:'esc'},dentro);
    for(let i=0;i<14;i++)o.append(h('span',{class:'luz','aria-hidden':'true',style:'left:'+(i*7+3)+'%;animation-duration:'+(9+i*5%11)+'s;animation-delay:-'+(i*13%10)+'s'},i%2?'✦':'★'));
    let firma='';
    o.ver=d=>{
      const e=ESTILOS[d.estilo]||ESTILOS.oro;o.style.setProperty('--bg',e[1]);o.style.setProperty('--ac',e[2]);o.style.setProperty('--txt',e[3]);
      const f=JSON.stringify([d.titulo,d.estado,d.fase,d.cat&&[d.cat.id,d.cat.nombre,d.cat.emoji],d.noms.map(p=>[p.id,p.nombre,p.foto]),d.ganadores.map(p=>p.id)]);
      if(f===firma){const b=dentro.querySelector('.barra i'),t=dentro.querySelector('.cuantos');if(b)b.style.width=(d.gente?d.votos/d.gente*100:0)+'%';if(t)t.textContent=d.votos+' de '+d.gente+' ya votaron';return}
      firma=f;dentro.textContent='';dentro.classList.toggle('fin',d.fase==='ganador');o.classList.toggle('muchos',d.noms.length>4);
      const n=(p,i,cls)=>h('div',{class:'n'+(cls?' '+cls:''),style:'animation-delay:'+i*.45+'s'},h('div',{class:'c',style:cls==='duda'?'animation-delay:'+i*(1.8/Math.max(1,d.noms.length))+'s':null},p.foto?h('img',{src:p.foto,alt:''}):(p.nombre[0]||'?').toUpperCase()),h('b',{},p.nombre));
      if(d.estado==='cerrada'&&d.resumen.length){dentro.append(h('div',{class:'tro',style:'font-size:13cqh'},'🎉'),h('h1',{},'Gracias, familia'),h('div',{class:'res'},d.resumen.map(t=>h('div',{},t))));return}
      if(d.estado!=='envivo'||!d.cat){dentro.append(h('div',{class:'tro'},'🏆'),h('h1',{},d.titulo),h('h2',{},'La gala está por comenzar'));return}
      dentro.append(h('h2',{},'Premio '+d.indice+' de '+d.total),h('h1',{},d.cat.emoji+' '+d.cat.nombre));
      if(d.fase==='ganador'){
        if(!d.ganadores.length){dentro.append(h('h2',{},'Nadie votó en este premio'));return}
        const otros=d.noms.filter(p=>!d.ganadores.includes(p));
        dentro.append(h('h2',{},d.ganadores.length>1?'¡Empate!':'Y el premio es para…'),h('div',{class:'noms'},d.ganadores.map((p,i)=>n(p,i,'gana'))),h('h2',{},'🏆 '+d.max+(d.max===1?' voto':' votos')));
        if(otros.length&&d.ganadores.length<3)dentro.append(h('div',{class:'noms'},otros.map((p,i)=>n(p,i,'pierde'))));
        for(let i=0;i<70;i++){const s=h('span',{class:'munc',style:'left:'+Math.random()*100+'%;animation-delay:'+Math.random()*1.5+'s'},['🎊','✨','⭐','🎉'][i%4]);o.append(s);setTimeout(()=>s.remove(),5200)}
        return;
      }
      dentro.append(h('div',{class:'noms'},d.noms.length?d.noms.map((p,i)=>n(p,i,d.fase==='cerrada'?'duda':'')):h('h2',{},'Esta categoría aún no tiene nominados')));
      if(d.fase==='espera')dentro.append(h('h2',{},'Los nominados'));
      if(d.fase==='votando')dentro.append(h('div',{class:'av-voto'},'📱 ¡A votar!'),h('div',{class:'barra'},h('i',{style:'width:'+(d.gente?d.votos/d.gente*100:0)+'%'})),h('h2',{class:'cuantos'},d.votos+' de '+d.gente+' ya votaron'));
      if(d.fase==='cerrada')dentro.append(h('div',{class:'av-voto'},'🥁 Y el ganador es…'));
    };
    return o;
  }
  const avanzar=()=>{const c=D.config;return c.estado==='envivo'?hacer('avanzar',{cat:c.cat_actual,fase:c.fase}):hacer('vivo_ir')};
  function pantalla(){
    const esc=nodoEscena(),o=h('div',{class:'mung',role:'dialog','aria-label':'Pantalla principal',tabindex:'0'},esc);
    let luz=null;const despierta=async()=>{try{luz=await navigator.wakeLock.request('screen')}catch(e){}};
    const salir=()=>{o.remove();oyentes.delete(ver);document.removeEventListener('keydown',tecla);if(luz)luz.release().catch(()=>{});if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})};
    const tecla=ev=>{if(document.querySelector('.munm'))return;if(ev.key==='Escape')salir();else if(['ArrowRight',' ','Enter','PageDown'].includes(ev.key)){if(ev.target.closest&&ev.target.closest('.mandos'))return;ev.preventDefault();avanzar()}};
    const paso=h('button',{type:'button',onclick:()=>{avanzar();o.focus()}});
    const mandos=h('div',{class:'mandos'},paso,h('button',{type:'button',onclick:salir},'Salir'));o.append(mandos);
    const ver=()=>{const c=D.config,e=ESTILOS[c.estilo]||ESTILOS.oro;o.style.setProperty('--bg',e[1]);o.style.setProperty('--ac',e[2]);o.style.setProperty('--txt',e[3]);esc.ver(datosEscena());paso.textContent=c.estado==='envivo'?PASOS[c.fase]:'▶️ Empezar la gala'};
    document.body.append(o);document.addEventListener('keydown',tecla);oyentes.add(ver);ver();seguir();o.focus();despierta();
    if(o.requestFullscreen)o.requestFullscreen().catch(()=>{});
  }

  /* ---------- control ---------- */
  function control(){
    const caja=h('div',{style:'display:grid;gap:13px;width:100%;justify-items:center'});
    let firma='';
    const salir=()=>{o.remove();oyentes.delete(ver)};
    const o=modal(h('div',{class:'fila',style:'justify-content:space-between;width:100%'},h('h3',{style:'margin:0'},'🎛️ Control de la gala'),h('button',{type:'button',onclick:salir},'Cerrar')),caja);
    const ver=()=>{
      const d=datosEscena(),c=D.config,y=o.scrollTop,pon=(...k)=>caja.append(...k.filter(Boolean));
      const f=JSON.stringify([c.estado,c.cat_actual,c.fase,d.votos,D.categorias.map(k=>[k.id,k.nombre,k.finalistas.length]),d.gente]);
      if(f===firma)return;firma=f;caja.textContent='';
      if(c.estado==='envivo'&&d.cat){
        const faltan=D.personas.filter(p=>!(D.votaron[d.cat.id]||[]).includes(p.id)).map(p=>p.nombre);
        pon(h('div',{},'Premio '+d.indice+' de '+d.total),h('h3',{style:'margin:0'},d.cat.emoji+' '+d.cat.nombre),h('div',{},'🔴 '+FASES[c.fase]),
          c.fase==='votando'||c.fase==='cerrada'?h('div',{},d.votos+' de '+d.gente+' votaron'+(faltan.length&&faltan.length<=19?' · faltan: '+faltan.join(', '):'')):null,
          h('button',{type:'button',class:'pri g',onclick:avanzar},c.fase==='ganador'&&d.indice===d.total?'🏁 Terminar la gala':PASOS[c.fase]),
          h('div',{class:'fila',style:'justify-content:center'},c.fase==='cerrada'?h('button',{type:'button',onclick:()=>hacer('reabrir')},'↩️ Reabrir votación'):null,
            h('button',{type:'button',onclick:()=>{if(confirm('¿Borrar los votos de esta categoría y repetirla?'))hacer('repetir',{cat:d.cat.id})}},'🔁 Repetir esta'),
            h('button',{type:'button',onclick:()=>{if(confirm('¿Pausar la gala? Los votos se conservan.'))hacer('estado',{estado:'preparando'})}},'⏸️ Pausar')));
      }else pon(h('div',{},ESTADOS[c.estado]),h('button',{type:'button',class:'pri g',onclick:()=>hacer('vivo_ir')},'▶️ Empezar la gala'));
      pon(h('div',{style:'width:100%;display:grid;gap:8px'},h('b',{},'Orden de las categorías (toca para saltar)'),D.categorias.map((k,i)=>h('button',{type:'button',style:'text-align:left'+(k.id===c.cat_actual?';border-color:#e8c45a;color:#e8c45a':''),onclick:()=>{if(confirm('¿Ir a «'+k.nombre+'»?'))hacer('vivo_ir',{cat:k.id})}},(i+1)+'. '+k.emoji+' '+k.nombre+' · '+k.finalistas.length+' nom.'+(D.votaron[k.id]?' ✅':'')))));
      o.scrollTop=y;
    };
    oyentes.add(ver);ver();seguir();
  }

  /* ---------- vista previa: ensayo que no guarda nada ---------- */
  function vistaPrevia(){
    const demo=!D.personas.length;
    const gente=demo?['Ana','Beto','Carla','Diego'].map((n,i)=>({id:'d'+i,nombre:n,foto:null})):D.personas;
    let cats=D.categorias.filter(k=>k.finalistas.length).map(k=>({id:k.id,emoji:k.emoji,nombre:k.nombre,noms:k.finalistas.filter(i=>gente.some(p=>p.id===i))}));
    const inventadas=!cats.length;
    if(inventadas)cats=D.categorias.slice(0,3).map(k=>({id:k.id,emoji:k.emoji,nombre:k.nombre,noms:gente.slice(0,3).map(p=>p.id)}));
    if(!cats.length){ctx.toast('Agrega una categoría primero');return}
    let i=0,fase='espera',fin=false,votos={},yo=gente[gente.length-1].id;
    const esc=nodoEscena(),marco=h('iframe',{src:'munoz-vista.html?vista=1',title:'Así se ve en el teléfono'}),paso=h('button',{type:'button',class:'pri'});
    const g=id=>gente.find(p=>p.id===id);
    const cuenta=()=>{const n={};Object.values(votos).forEach(x=>n[x]=(n[x]||0)+1);return n};
    const pintaV=()=>{
      const k=cats[i],n=cuenta(),max=Math.max(0,...Object.values(n)),noms=k.noms.map(g);
      const gan=fase==='ganador'&&max?noms.filter(p=>n[p.id]===max):[],estado=fin?'cerrada':'envivo',c=D.config;
      esc.ver({titulo:c.titulo,estado,estilo:c.estilo,fase,cat:k,indice:i+1,total:cats.length,noms,votos:Object.keys(votos).length,gente:gente.length,ganadores:gan,max,resumen:fin?['Así termina la gala']:[]});
      if(marco.contentWindow)marco.contentWindow.postMessage({tipo:'mun',yo:fin?null:yo,D:{config:{titulo:c.titulo,estado,estilo:c.estilo,pedir_codigo:false,cierre:null},personas:gente.map(p=>({id:p.id,nombre:p.nombre,foto:p.foto})),categorias:cats,
        vivo:fin?undefined:{cat:{id:k.id,emoji:k.emoji,nombre:k.nombre},fase,nominados:k.noms,indice:i+1,total:cats.length,ya:!!votos[yo],ganadores:gan.map(p=>p.id)}}},location.origin);
      paso.textContent=fin?'🔁 Empezar de nuevo':PASOS[fase];
    };
    paso.onclick=()=>{
      if(fin){fin=false;i=0;fase='espera';votos={}}
      else if(fase==='espera')fase='votando';
      else if(fase==='votando'){const k=cats[i];gente.forEach(p=>{if(p.id!==yo&&!votos[p.id]){const op=k.noms.filter(x=>x!==p.id);if(op.length)votos[p.id]=op[Math.floor(Math.random()*op.length)]}});fase='cerrada'}
      else if(fase==='cerrada')fase='ganador';
      else{votos={};fase='espera';if(i<cats.length-1)i++;else fin=true}
      pintaV();
    };
    const oir=ev=>{if(ev.origin!==location.origin||ev.source!==marco.contentWindow||!ev.data)return;if(ev.data.tipo==='mun-voto')votos[ev.data.votante]=ev.data.nominado;pintaV()};
    addEventListener('message',oir);
    const quien=h('select',{style:'font:inherit;padding:9px;border-radius:10px;background:#222;color:#fff','aria-label':'Ver como',onchange:ev=>{yo=ev.target.value;pintaV()}},gente.map(p=>h('option',{value:p.id},p.nombre)));quien.value=yo;
    const o=modal(h('h3',{style:'margin:0'},'👀 Vista previa (ensayo, no guarda nada)'),inventadas?h('p',{},(demo?'Con nombres de ejemplo. ':'')+'Todavía no hay nominados: se muestran de ejemplo.'):null,
      h('div',{class:'fila',style:'justify-content:center'},paso,h('label',{},'Teléfono de: ',quien),h('button',{type:'button',onclick:()=>{o.remove();removeEventListener('message',oir)}},'Cerrar')),
      h('div',{class:'vista'},h('div',{class:'tv'},esc),marco));
    o.firstChild.style.width='min(1040px,100%)';pintaV();
  }

  function pintar(){
    if(!root||!D)return;const c=D.config,y=window.scrollY;root.textContent='';
    const sin=D.categorias.filter(k=>!k.finalistas.length).length;
    root.append(h('div',{class:'mun-acc'},btn('📺 Pantalla principal',pantalla,'btn-gold'),btn('🎛️ Control',control,'btn-gold'),btn('👀 Vista previa',vistaPrevia)));
    root.append(card(ESTADOS[c.estado],h('div',{class:'fila'},h('code',{},PUBLICO),btn('Copiar enlace',()=>navigator.clipboard.writeText(PUBLICO).then(()=>ctx.toast('Enlace copiado'))),h('a',{class:'btn btn-sm btn-ghost',href:PUBLICO,target:'_blank',rel:'noopener'},'Abrir'),btn('🔄 Actualizar',()=>hacer('panel'))),
      h('p',{class:'muted'},'Un solo enlace para todos, sin login: cada quien elige su nombre y vota lo que esté abierto.'+(sin?' Categorías sin nominados: '+sin+'.':''))));
    const nombre=h('input',{placeholder:'Nombre del participante',maxlength:'40',style:'flex:1'}),lista=h('textarea',{rows:'3',placeholder:'Un nombre por línea'});
    root.append(card('👨‍👩‍👧‍👦 Participantes ('+D.personas.length+')',
      h('div',{class:'fila'},nombre,btn('📷 Agregar con foto',()=>agregarConFoto(nombre.value),'btn-gold'),btn('Agregar sin foto',()=>{if(nombre.value.trim())hacer('persona_crear',{nombres:nombre.value},'Agregado')})),
      h('details',{},h('summary',{},'Pegar varios nombres de una vez'),lista,btn('Agregar todos',()=>hacer('persona_crear',{nombres:lista.value},'Agregados'))),
      h('div',{class:'gente'},D.personas.map(p=>h('div',{class:'per'},av(p),h('b',{},p.nombre),c.pedir_codigo?h('div',{},'Código: '+p.codigo):null,
        btn(p.foto?'📷 Cambiar':'📷 Poner foto',()=>fotoNueva(p.id),p.foto?null:'btn-gold'),p.foto?btn('🔍 Encuadrar',()=>subirRecorte(p.id,p.foto)):null,
        h('div',{class:'fila',style:'justify-content:center'},btn('✏️',()=>{const n=prompt('Nombre',p.nombre);if(n&&n.trim())hacer('persona_editar',{id:p.id,nombre:n})}),c.pedir_codigo?btn('🔓',()=>hacer('liberar',{id:p.id},'Desbloqueado')):null,btn('🗑️',()=>{if(confirm('¿Quitar a '+p.nombre+'? Se borran su foto y los votos relacionados.'))hacer('persona_borrar',{id:p.id})})))))));
    const em=h('input',{value:'🏆',maxlength:'4',style:'width:64px','aria-label':'Emoji'}),nm=h('input',{placeholder:'Nueva categoría',maxlength:'90',style:'flex:1'});
    root.append(card('🏷️ Categorías y nominados ('+D.categorias.length+')',h('div',{class:'mun-cats'},D.categorias.map((k,i)=>{
      const a=h('input',{value:k.emoji,maxlength:'4',style:'width:56px','aria-label':'Emoji'}),b=h('input',{value:k.nombre,maxlength:'90',style:'flex:1','aria-label':'Nombre'});
      a.onchange=b.onchange=()=>hacer('categoria_editar',{id:k.id,emoji:a.value,nombre:b.value},'Guardado');
      return h('div',{class:'cat'},h('div',{class:'fila'},h('b',{},(i+1)+'.'),a,b),
        h('div',{class:'fila'},k.finalistas.map(persona).filter(Boolean).map(p=>{const s=av(p,'mun-av ch');s.title=p.nombre;return s}),btn(k.finalistas.length?'✏️ Cambiar nominados':'➕ Agregar nominados',()=>elegirNominados(k),k.finalistas.length?null:'btn-gold')),
        h('div',{class:'fila'},btn('⬆️',()=>hacer('categoria_mover',{id:k.id,dir:-1})),btn('⬇️',()=>hacer('categoria_mover',{id:k.id,dir:1})),btn('🗑️',()=>{if(confirm('¿Borrar «'+k.nombre+'» y sus votos?'))hacer('categoria_borrar',{id:k.id})})))})),
      h('div',{class:'fila'},em,nm,btn('Agregar categoría',()=>{if(nm.value.trim())hacer('categoria_crear',{emoji:em.value,nombre:nm.value},'Categoría agregada')},'btn-gold'))));
    const tit=h('input',{value:c.titulo,maxlength:'60',style:'flex:1'}),cod=h('input',{type:'checkbox',checked:c.pedir_codigo,onchange:ev=>hacer('config',{pedir_codigo:ev.target.checked})});
    root.append(card('🎨 Estilo y opciones',h('div',{class:'fila'},Object.entries(ESTILOS).map(([k,v])=>h('button',{type:'button',class:'btn btn-sm',style:'background:'+v[1]+';color:'+v[3]+';border:2px solid '+v[2],'aria-pressed':String(c.estilo===k),onclick:()=>hacer('config',{estilo:k},'Estilo: '+v[0])},(c.estilo===k?'✓ ':'')+v[0]))),
      h('div',{class:'fila'},tit,btn('Guardar título',()=>hacer('config',{titulo:tit.value},'Guardado'))),h('label',{class:'fila'},cod,'Pedir un código de 4 números a cada persona (para que nadie vote por otro)'),
      h('details',{},h('summary',{},'Que la familia nomine por el enlace (opcional)'),h('p',{class:'muted'},'Al cerrar, los 3 más votados reemplazan a los nominados de cada categoría.'),h('div',{class:'fila'},
        c.estado==='ronda1'?btn('🥇 Cerrar y elegir los 3',()=>{if(confirm('Se reemplazan los nominados de todas las categorías por los más votados. ¿Seguir?'))hacer('estado',{estado:'elegir'},'Nominados listos')},'btn-gold'):btn('🗳️ Abrir nominaciones',()=>hacer('estado',{estado:'ronda1'},'Nominaciones abiertas')),
        h('span',{},c.estado==='ronda1'?'Ya nominaron: '+D.participo[1].length+' de '+D.personas.length:''))),
      h('div',{class:'fila'},btn('🧹 Borrar todos los votos (después de ensayar)',()=>{if(confirm('¿Borrar TODOS los votos? Los participantes, fotos y nominados se quedan.'))hacer('reiniciar',{},'Votos borrados')}))));
    window.scrollTo(0,y);
  }
  async function iniciar(el,c){
    ctx=c;if(!document.getElementById('mun-css'))document.head.append(h('style',{id:'mun-css'},css));
    el.textContent='';root=h('div',{class:'mun'});el.append(h('div',{class:'dh'},h('div',{},h('h1',{},'Muñoz Awards'),h('p',{class:'muted'},'Aparte de Faro: tiene su propia base de datos.'))),root);
    root.append(h('p',{class:'muted'},'Cargando…'));
    try{D=await api('panel');pintar()}catch(e){root.textContent='';root.append(h('div',{class:'msg'},e.message),btn('Reintentar',()=>iniciar(el,c)))}
  }
  return{iniciar};
})();
