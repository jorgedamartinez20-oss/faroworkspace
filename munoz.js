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
  const css=`.mun{display:block;width:100%}.mun-hb{display:flex;gap:8px;flex-wrap:wrap}.mun-bar{display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin:14px 0 4px}
  .mun-av{width:52px;height:52px;border-radius:16px;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;font:400 1.3rem/1 var(--display);color:var(--oro);background:var(--soft);border:1px solid var(--line);box-shadow:0 8px 16px -12px rgba(0,0,0,.6);flex:none}
  .mun-av.ch{width:34px;height:34px;border-radius:50%;font-size:.9rem}.mun-av img,.fc-av .mun-img{width:100%;height:100%;object-fit:cover;display:block}
  .mun-cab{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.mun-cab>div{flex:1;min-width:0}.mun-cab h3{margin:0;overflow-wrap:anywhere}
  .mun-bts{margin-top:10px;display:flex;gap:6px;flex-wrap:wrap}.mun .dp a.btn{text-decoration:none}
  .mun-titulo{display:flex;gap:8px;align-items:flex-start;margin:12px 0}
  .mun-titulo input{box-sizing:border-box;min-height:48px;padding:10px 14px;border:1px solid var(--line);border-radius:12px;background:var(--input);color:var(--text);font:inherit;min-width:0}
  .mun-titulo textarea{box-sizing:border-box;min-height:48px;padding:11px 14px;border:1px solid var(--line);border-radius:12px;background:var(--input);color:var(--text);font:inherit;line-height:1.4;min-width:0;resize:none;overflow:hidden}
  .mun-titulo textarea:focus,.mun-titulo input:focus{outline:none;border-color:var(--oro)}.mun-titulo .mun-em{width:60px;flex:none;text-align:center;padding:10px 4px}.mun-titulo .mun-nm{flex:1;font-size:1.05rem}
  .mun-chips{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;margin-top:8px}
  .mun-chip{display:flex;gap:8px;align-items:center;min-width:0;padding:5px 10px 5px 5px;border-radius:999px;border:1px solid var(--line);background:var(--soft);color:var(--text);cursor:pointer;font:inherit;font-size:.9rem;text-align:left}
  .mun-chip span:nth-child(2){flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mun-chip i{font-style:normal;font-weight:700;color:var(--oro);visibility:hidden}
  .mun-chip[aria-pressed="true"]{border-color:var(--oro);background:var(--surface);box-shadow:0 0 0 2px var(--oro)}.mun-chip[aria-pressed="true"] i{visibility:visible}
  .munm{position:fixed;inset:0;z-index:9990;background:rgba(0,0,0,.55);display:flex;align-items:safe center;justify-content:center;overflow:auto;padding:13px}
  .munm>.caja{background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:20px;padding:21px;width:min(560px,100%);display:grid;gap:13px;justify-items:center;text-align:center;margin:auto;box-shadow:0 30px 60px -30px rgba(0,0,0,.7)}
  .recorte{position:relative;width:min(78vw,320px);aspect-ratio:1;touch-action:none;cursor:grab;border-radius:13px;overflow:hidden;background:#000}.recorte canvas{width:100%;height:100%;display:block}.recorte:after{content:'';position:absolute;inset:0;border-radius:50%;border:3px solid #e8c45a;box-shadow:0 0 0 999px #000a;pointer-events:none}
.mung{position:fixed;inset:0;z-index:9980;background:var(--bg)}
.esc{container-type:size;position:relative;width:100%;height:100%;overflow:hidden;background:var(--bg) radial-gradient(rgba(150,130,90,.16) 1px,transparent 1.5px);background-size:21px 21px;color:var(--txt);font-family:Lato,sans-serif;text-align:center}
.esc .dentro{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.5cqh;padding:3cqh 3cqw}
.esc h1{font-size:min(5cqw,9cqh);color:var(--ac);text-transform:uppercase;letter-spacing:.05em;margin:0;line-height:1.1}.esc h2{font-size:min(3cqw,5.5cqh);margin:0;color:var(--txt);font-weight:400}.esc h1.largo{font-size:min(3.4cqw,6cqh);text-transform:none;max-width:92cqw}.esc h1.muylargo{font-size:min(2.4cqw,4.3cqh);text-transform:none;max-width:92cqw}.esc .tro{font-size:20cqh;line-height:1.15;animation:munFlota 3s ease-in-out infinite}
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
          const chk=h('input',{type:'checkbox',checked:k.finalistas.includes(id),onchange:()=>hacer('nominados',{id:k.id,ids:chk.checked?[...k.finalistas,id]:k.finalistas.filter(x=>x!==id)},'Guardado')});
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

  /* ---------- premios: se editan en la misma página y se guardan solos ---------- */
  let cola=Promise.resolve(),enCola=0;
  function guardarYa(accion,extra,estado){
    enCola++;cambio++;estado.textContent='Guardando…';
    cola=cola.then(async()=>{
      let r=null;try{r=await api(accion,extra)}catch(e){ctx.toast(e.message)}
      enCola--;cambio++;
      if(r){estado.textContent='✓ Guardado';if(!enCola){D=r;oyentes.forEach(f=>f())}}
      else{estado.textContent='No se guardó';if(!enCola){try{D=await api('panel');pintar()}catch(e){}}}
    });
  }
  function tarjetaPremio(id){
    const cat=()=>D.categorias.find(x=>x.id===id),k=cat(),i=D.categorias.indexOf(k);
    const estado=h('small',{class:'muted',role:'status'});
    const tag=h('span',{class:'tag'});
    const marca=()=>{const n=cat().finalistas.length;tag.className='tag '+(n?'confirmada':'pendiente');tag.textContent=n?n+' nominado'+(n===1?'':'s'):'Sin nominados'};
    const em=h('input',{value:k.emoji,maxlength:'16','aria-label':'Ícono del premio',class:'mun-em'});
    const nm=h('textarea',{rows:'1',maxlength:'250',placeholder:'Escribe el nombre del premio','aria-label':'Nombre del premio',class:'mun-nm'});
    nm.value=sinNombre(k)?'':k.nombre;const alto=()=>{nm.style.height='auto';nm.style.height=(nm.scrollHeight+2)+'px'};nm.oninput=alto;requestAnimationFrame(alto);
    em.onchange=nm.onchange=()=>{const c=cat();c.emoji=em.value.trim()||'🏆';c.nombre=nm.value.trim()||c.nombre;guardarYa('categoria_editar',{id,emoji:c.emoji,nombre:c.nombre},estado)};
    nm.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();nm.blur()}};
    const chips=D.personas.map(p=>{
      const b=h('button',{type:'button',class:'mun-chip','aria-pressed':String(k.finalistas.includes(p.id))},av(p,'mun-av ch'),h('span',{},p.nombre),h('i',{'aria-hidden':'true'},'✓'));
      b.onclick=()=>{const c=cat(),si=!c.finalistas.includes(p.id);c.finalistas=si?[...c.finalistas,p.id]:c.finalistas.filter(x=>x!==p.id);
        b.setAttribute('aria-pressed',String(si));marca();guardarYa('nominados',{id,ids:c.finalistas},estado)};
      return b});
    const despues=(accion,extra)=>cola.then(()=>hacer(accion,extra));
    marca();
    return h('div',{class:'card dp w6 mun-premio'},
      h('div',{class:'mun-cab'},h('div',{},h('small',{class:'muted'},'Premio '+(i+1)+' de '+D.categorias.length)),estado,tag),
      h('div',{class:'mun-titulo'},em,nm),
      h('small',{class:'muted'},D.personas.length?'Toca para nominar (lo ideal son 3):':'Primero agrega participantes.'),
      h('div',{class:'mun-chips'},chips),
      h('div',{class:'mun-bts'},eb('Subir','up',()=>despues('categoria_mover',{id,dir:-1})),eb('Bajar','download',()=>despues('categoria_mover',{id,dir:1})),
        eb('Borrar','trash',()=>{if(confirm('¿Borrar este premio y sus votos?'))despues('categoria_borrar',{id})},'btn-red')));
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
      dentro.append(h('h2',{},'Premio '+d.indice+' de '+d.total),h('h1',{class:d.cat.nombre.length>140?'muylargo':d.cat.nombre.length>60?'largo':null},d.cat.emoji+' '+d.cat.nombre));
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
    const P=enDrawer('Control de la gala','min(560px,100vw)');
    let firma='';
    const ver=()=>{
      if(!P.bg.isConnected){oyentes.delete(ver);return}
      const d=datosEscena(),c=D.config,y=P.body.scrollTop;
      const f=JSON.stringify([c.estado,c.cat_actual,c.fase,d.votos,D.categorias.map(k=>[k.id,k.nombre,k.finalistas.length]),d.gente]);
      if(f===firma)return;firma=f;P.body.textContent='';
      const principal=(t,ic,fn)=>{const b=eb(t,ic,fn,'btn-gold');b.style.cssText='width:100%;justify-content:center;font-size:1.05rem;padding:14px';return b};
      if(c.estado==='envivo'&&d.cat){
        const faltan=D.personas.filter(p=>!(D.votaron[d.cat.id]||[]).includes(p.id)).map(p=>p.nombre);
        P.body.append(sec(d.cat.emoji+' '+d.cat.nombre,'Premio '+d.indice+' de '+d.total,
          h('div',{class:'fc-tags'},h('span',{class:'tag confirmada'},FASES[c.fase])),
          c.fase==='votando'||c.fase==='cerrada'?h('p',{class:'muted'},d.votos+' de '+d.gente+' votaron'+(faltan.length?' · faltan: '+faltan.join(', '):'')):'',
          principal(c.fase==='ganador'&&d.indice===d.total?'Terminar la gala':PASOS[c.fase].replace(/^\S+ /,''),'check',avanzar),
          h('div',{class:'fc-acts'},c.fase==='cerrada'?eb('Reabrir votación','refresh',()=>hacer('reabrir')):null,
            eb('Repetir esta','repeat',()=>{if(confirm('¿Borrar los votos de esta categoría y repetirla?'))hacer('repetir',{cat:d.cat.id})}),
            eb('Pausar','hourglass',()=>{if(confirm('¿Pausar la gala? Los votos se conservan.'))hacer('estado',{estado:'preparando'})}))));
      }else P.body.append(sec(ESTADOS[c.estado].replace(/^\S+ /,''),'Cuando todos tengan el enlace abierto, empieza.',h('div',{class:'fc-acts'},principal('Empezar la gala','check',()=>hacer('vivo_ir')))));
      P.body.append(sec('Orden de los premios','Toca uno para saltar a él.',h('div',{class:'plist',style:'margin-top:8px'},D.categorias.map((k,i)=>
        h('div',{class:'prow',onclick:()=>{if(confirm('¿Ir a «'+k.nombre+'»?'))hacer('vivo_ir',{cat:k.id})}},h('span',{style:'flex:1;min-width:0'},(i+1)+'. '+k.emoji+' '+k.nombre),
          h('span',{class:'tag '+(k.id===c.cat_actual?'completada':D.votaron[k.id]?'confirmada':'')},k.id===c.cat_actual?'Ahora':D.votaron[k.id]?'Votado':k.finalistas.length+' nom.'))))));
      P.body.scrollTop=y;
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
    const esc=nodoEscena(),marco=h('iframe',{src:'munoz-vista.html?vista=1',title:'Así se ve en el teléfono'}),paso=h('button',{type:'button',class:'btn btn-gold btn-sm'});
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
    const quien=h('select',{style:'font:inherit;padding:7px 10px;border-radius:10px;border:1px solid var(--line);background:var(--input);color:var(--text)','aria-label':'Ver como',onchange:ev=>{yo=ev.target.value;pintaV()}},gente.map(p=>h('option',{value:p.id},p.nombre)));quien.value=yo;
    const o=modal(h('h2',{},'Vista previa'),h('p',{class:'muted'},'Es un ensayo: no guarda nada.'),inventadas?h('p',{class:'muted'},(demo?'Con nombres de ejemplo. ':'')+'Todavía no hay nominados: se muestran de ejemplo.'):null,
      h('div',{class:'fila',style:'justify-content:center'},paso,h('label',{},'Teléfono de: ',quien),h('button',{type:'button',class:'btn btn-ghost btn-sm',onclick:()=>{o.remove();removeEventListener('message',oir)}},'Cerrar')),
      h('div',{class:'vista'},h('div',{class:'tv'},esc),marco));
    o.firstChild.style.width='min(1040px,100%)';pintaV();
  }

  function pintar(){
    if(!root||!D)return;const c=D.config,y=window.scrollY,activo=document.activeElement&&document.activeElement.classList.contains('fc-q');root.textContent='';
    const sin=D.categorias.filter(k=>!k.finalistas.length).length,conFoto=D.personas.filter(p=>p.foto).length;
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
    root.append(h('div',{class:'mun-bar'},sg,seg==='aju'?null:busca,h('span',{class:'muted',style:'font-size:.85rem'},conFoto+' con foto · '+sin+' premio'+(sin===1?'':'s')+' sin nominados')));
    const g=h('div',{class:'dgrid'});root.append(g);
    const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const vacio=(t,s)=>h('div',{class:'card dp w12'},h('h3',{},t),h('p',{class:'muted'},s));
    const lista=()=>{
      g.textContent='';const t=norm(q);
      if(seg==='gente'){
        const l=D.personas.filter(p=>norm(p.nombre).includes(t));
        l.forEach(p=>{const n=D.categorias.filter(k=>k.finalistas.includes(p.id)).length;
          g.append(h('div',{class:'card dp w6'},h('div',{class:'mun-cab'},av(p),h('div',{},h('h3',{},p.nombre),h('small',{class:'muted'},n?n+(n===1?' nominación':' nominaciones'):'Sin nominaciones')),h('span',{class:'tag '+(p.foto?'confirmada':'pendiente')},p.foto?'Con foto':'Sin foto')),
            h('div',{class:'mun-bts'},eb('Abrir ficha','folder',()=>fichaPersona(p.id),'btn-gold'),eb(p.foto?'Cambiar foto':'Poner foto','camera',()=>fotoNueva(p.id)),p.foto?eb('Encuadrar','image',()=>subirRecorte(p.id,p.foto)):null)))});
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
    ctx=c;if(!document.getElementById('mun-css'))document.head.append(h('style',{id:'mun-css'},css));
    el.textContent='';root=h('div',{class:'mun'});el.append(root);
    root.append(h('p',{class:'muted'},'Cargando…'));
    try{D=await api('panel');pintar()}catch(e){root.textContent='';root.append(h('div',{class:'msg'},e.message),btn('Reintentar',()=>iniciar(el,c)))}
  }
  return{iniciar};
})();
