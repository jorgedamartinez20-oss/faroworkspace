/* Muñoz Awards · temporal y aparte de Faro. Usa su propio proyecto de Supabase (munoz-awards).
   Para borrarlo: quitar este archivo, las líneas "munoz" de admin.html y el proyecto de Supabase. */
window.FaroMunoz=(function(){
  const API='https://vxisnmcqslkoznffesfj.supabase.co/functions/v1/api';
  const PUBLICO='https://munozawards.jorgedamartinez20.workers.dev';
  const ESTILOS={oro:['Balón de Oro','#07060a','#e8c45a','#fbf3dc'],noche:['Noche azul','#081230','#e8c45a','#f4f6ff'],marfil:['Marfil','#f6efe0','#8a5a00','#1f1a14'],fiesta:['Fiesta','#2b1166','#ffdd33','#ffffff']};
  const ESTADOS={preparando:'⏸️ Preparando (nadie puede votar)',ronda1:'🗳️ Ronda 1 abierta: nominaciones',ronda2:'🥇 Ronda 2 abierta: final entre 3',cerrada:'🔒 Votación cerrada'};
  let root,ctx,D=null,verRes=false,ocupado=false;
  const h=(t,a,...k)=>{const e=document.createElement(t);for(const x in a||{}){const v=a[x];if(v==null||v===false)continue;if(x.startsWith('on'))e[x]=v;else if(x==='value')e.value=v;else if(x==='checked')e.checked=v;else e.setAttribute(x,v)}k.flat().forEach(c=>{if(c!=null&&c!==false)e.append(c)});return e};
  const css=`.mun{display:grid;gap:14px;max-width:900px}.mun .card{display:grid;gap:10px}.mun h3{margin:0}.mun .fila{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.mun input:not([type=checkbox]):not([type=file]),.mun textarea{font:inherit;padding:9px 11px;border-radius:10px;border:1px solid #8886;background:transparent;color:inherit;min-width:0}
.mun .gente{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.mun .per{border:1px solid #8884;border-radius:13px;overflow:hidden;text-align:center;padding-bottom:8px;box-shadow:0 3px 8px #0002}.mun .foto{display:flex;align-items:center;justify-content:center;aspect-ratio:1/1.25;font-size:40px;background:#8882;cursor:pointer;margin-bottom:6px}.mun .foto img{width:100%;height:100%;object-fit:cover}
.mung{position:fixed;inset:0;z-index:9999;overflow:auto;background:var(--bg) radial-gradient(rgba(150,130,90,.16) 1px,transparent 1.5px);background-size:21px 21px;color:var(--txt);display:flex;flex-direction:column;align-items:center;justify-content:safe center;text-align:center;padding:2vh 3vw;gap:2vh;font-family:Lato,sans-serif}
.mung>*{flex-shrink:0}.mung h1{font-size:clamp(30px,min(4.5vw,8vh),89px);color:var(--ac);text-transform:uppercase;letter-spacing:.05em;margin:0;line-height:1.1}.mung h2{font-size:clamp(21px,min(2.8vw,5vh),55px);margin:0;color:var(--txt)}.mung .pod{display:flex;gap:2vw;justify-content:center;align-items:flex-end;width:100%}
.mung .nom{width:min(24vw,32vh);border:2px solid var(--ac);border-radius:21px;overflow:hidden;background:#ffffff0d;box-shadow:0 13px 34px #0008;padding-bottom:13px;font-size:clamp(18px,2.2vw,34px);animation:munIn .8s ease-out}.mung .nom .f{display:flex;align-items:center;justify-content:center;aspect-ratio:1/1.25;font-size:clamp(40px,6vw,89px);color:var(--ac);overflow:hidden;margin-bottom:8px}.mung .nom img{width:100%;height:100%;object-fit:cover}
.mung .nom.oro{width:min(29vw,39vh);box-shadow:0 0 55px var(--ac)}.mung .nom.no{filter:none;opacity:.35;font-size:55px}.mung button{font:inherit;font-size:21px;padding:13px 21px;border-radius:13px;border:1px solid var(--ac);background:transparent;color:var(--txt);cursor:pointer}.mung button.pri{background:var(--ac);color:var(--bg);font-weight:700}
@keyframes munIn{from{opacity:0;transform:translateY(34px) scale(.9)}}@keyframes munCae{to{transform:translateY(110vh) rotate(540deg)}}.munc{position:fixed;top:-30px;font-size:26px;animation:munCae 3s linear forwards;pointer-events:none;z-index:10000}@media (prefers-reduced-motion:reduce){.mung .nom{animation:none}.munc{display:none}}`;
  async function api(accion,extra){
    const t=await ctx.token();let r;
    try{r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json','x-faro-token':t||''},body:JSON.stringify(Object.assign({accion},extra||{}))})}catch(e){throw new Error('Sin conexión')}
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'No se pudo completar');return j;
  }
  async function hacer(accion,extra,msg){
    if(ocupado)return;ocupado=true;
    try{D=await api(accion,extra);if(msg)ctx.toast(msg)}catch(e){ctx.toast(e.message)}
    ocupado=false;pintar();
  }
  const persona=id=>D.personas.find(p=>p.id===id);
  const btn=(t,fn,cls)=>h('button',{type:'button',class:'btn btn-sm '+(cls||'btn-ghost'),onclick:fn},t);
  const card=(t,...k)=>h('div',{class:'card'},h('h3',{},t),...k);
  const local=iso=>{if(!iso)return '';const d=new Date(iso);return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)};
  function foto(p){
    const i=h('input',{type:'file',accept:'image/*'});
    i.onchange=async()=>{const f=i.files[0];if(!f)return;ctx.toast('Subiendo foto…');
      try{const im=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
        await hacer('persona_foto',{id:p.id,datos:c.toDataURL('image/jpeg',.92).split(',')[1]},'Foto guardada')}catch(e){ctx.toast('No pude leer esa foto. Prueba con JPG o PNG.')}};
    i.click();
  }
  function resultados(cat){
    const r2=D.conteo[2][cat.id],base=r2||D.conteo[1][cat.id]||{};
    let ids=cat.finalistas.length?cat.finalistas.filter(persona):Object.keys(base).filter(persona);
    const l=ids.map(id=>({id,n:r2?(r2[id]||0):((D.conteo[1][cat.id]||{})[id]||0)})).sort((a,b)=>b.n-a.n);
    let puesto=0,ant=null;l.forEach(x=>{if(x.n!==ant){puesto++;ant=x.n}x.puesto=puesto});
    return l.filter(x=>x.puesto<=3);
  }
  function gala(){
    const e=ESTILOS[D.config.estilo]||ESTILOS.oro,cats=D.categorias;let g=-1,rev=0;
    const o=h('div',{class:'mung',style:'--bg:'+e[1]+';--ac:'+e[2]+';--txt:'+e[3],role:'dialog','aria-label':'Gala',tabindex:'0'});
    const salir=()=>{o.remove();document.removeEventListener('keydown',tecla);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})};
    const confeti=()=>{for(let i=0;i<60;i++){const s=h('span',{class:'munc'},['🎊','✨','⭐'][i%3]);s.style.left=Math.random()*100+'vw';s.style.animationDelay=Math.random()+'s';document.body.append(s);setTimeout(()=>s.remove(),4500)}};
    const puestos=()=>[...new Set(resultados(cats[g]).map(x=>x.puesto))].sort((a,b)=>b-a);
    const sigue=()=>{if(g<0){g=0;rev=0}else if(g>=cats.length)return salir();else if(rev<puestos().length){rev++;if(rev===puestos().length)confeti()}else{g++;rev=0}pinta()};
    const antes=()=>{if(g<0)return;if(rev>0)rev--;else{g--;rev=0}pinta()};
    const tecla=ev=>{if(ev.key==='Escape')salir();else if(['ArrowRight',' ','Enter','PageDown'].includes(ev.key)){ev.preventDefault();sigue()}else if(['ArrowLeft','PageUp'].includes(ev.key))antes()};
    function pinta(){
      o.textContent='';
      if(g<0){o.append(h('div',{style:'font-size:13vh'},'🏆'),h('h1',{},D.config.titulo),h('h2',{},'La gala'))}
      else if(g>=cats.length){o.append(h('div',{style:'font-size:13vh'},'🎉'),h('h1',{},'Gracias, familia'),h('h2',{},'Nos vemos el próximo año'))}
      else{const c=cats[g],l=resultados(c),ps=puestos(),vistos=ps.slice(0,rev),orden=[...l.filter((x,i)=>i%2),...l.filter((x,i)=>!(i%2))];
        o.append(h('h2',{},'Premio '+(g+1)+' de '+cats.length),h('h1',{},c.emoji+' '+c.nombre),
          h('div',{class:'pod'},l.length?orden.map(x=>{const p=persona(x.id);return vistos.includes(x.puesto)?h('div',{class:'nom'+(x.puesto===1?' oro':'')},h('div',{class:'f'},p.foto?h('img',{src:p.foto,alt:''}):p.nombre[0]),h('b',{},['🥇','🥈','🥉'][x.puesto-1]+' '+p.nombre),h('div',{},x.n+(x.n===1?' voto':' votos'))):h('div',{class:'nom no'},h('div',{class:'f'},'?'),h('b',{},'…'))}):h('h2',{},'Nadie recibió votos aquí')))}
      o.append(h('div',{style:'display:flex;gap:13px;flex-wrap:wrap;justify-content:center'},h('button',{type:'button',onclick:antes},'←'),h('button',{type:'button',class:'pri',onclick:sigue},g<0?'Empezar':g>=cats.length?'Terminar':rev<puestos().length?'🥁 Revelar':'Siguiente →'),h('button',{type:'button',onclick:salir},'Salir')));
      o.focus();
    }
    document.body.append(o);document.addEventListener('keydown',ev=>{if(o.isConnected&&!(ev.target.closest&&ev.target.closest('button')&&(ev.key===' '||ev.key==='Enter')))tecla(ev)});
    if(o.requestFullscreen)o.requestFullscreen().catch(()=>{});pinta();
  }
  function pintar(){
    if(!root||!D)return;const c=D.config,y=window.scrollY;root.textContent='';
    const r=c.estado==='ronda1'?1:c.estado==='ronda2'?2:0;
    const cambiar=(estado,preg)=>()=>{if(!preg||confirm(preg))hacer('estado',{estado},'Listo')};
    const cierre=(k,t)=>{const i=h('input',{type:'datetime-local',value:local(c[k])});return h('label',{class:'fila'},t,i,btn('Guardar',()=>hacer('config',{[k]:i.value?new Date(i.value).toISOString():null},'Fecha guardada')))};
    const acciones=h('div',{class:'fila'},
      c.estado==='preparando'?btn('▶️ Abrir ronda 1',cambiar('ronda1'),'btn-gold'):null,
      r===1?btn('🥇 Cerrar ronda 1 y elegir los 3',cambiar('ronda2','¿Cerrar nominaciones? Se eligen solos los 3 más votados de cada categoría.'),'btn-gold'):null,
      r===2?btn('🔒 Cerrar la final',cambiar('cerrada','¿Cerrar la votación final?'),'btn-gold'):null,
      r===2?btn('↩️ Volver a ronda 1',cambiar('ronda1','Se borran los votos de la final. ¿Volver a la ronda 1?')):null,
      c.estado==='cerrada'?btn('Reabrir la final',cambiar('ronda2')):null,
      r?btn('⏸️ Pausar',cambiar('preparando','¿Pausar? Los votos de la ronda 1 se conservan; los de la final se borran.')):null);
    root.append(card('🚦 '+ESTADOS[c.estado],acciones,
      h('div',{class:'fila'},h('code',{},PUBLICO),btn('Copiar enlace',()=>navigator.clipboard.writeText(PUBLICO).then(()=>ctx.toast('Enlace copiado'))),h('a',{class:'btn btn-sm btn-ghost',href:PUBLICO,target:'_blank',rel:'noopener'},'Abrir'),btn('🔄 Actualizar',()=>hacer('panel'))),
      cierre('cierre1','Cierre ronda 1'),cierre('cierre2','Cierre final'),h('p',{class:'muted'},'La fecha es opcional. Al llegar la hora, la ronda se cierra sola.')));
    root.append(card('📺 Gala para la TV',h('p',{class:'muted'},'Pantalla completa. Avanza con las flechas, espacio o el botón.'),h('div',{class:'fila'},btn('🏆 Iniciar gala',()=>{if(c.estado==='cerrada'||confirm('La votación aún no está cerrada. ¿Abrir la gala de todos modos?'))gala()},'btn-gold'),btn(verRes?'Ocultar conteo':'👀 Ver conteo',()=>{verRes=!verRes;pintar()})),
      verRes?D.categorias.map(k=>h('p',{},h('b',{},k.emoji+' '+k.nombre+': '),[1,2].map(n=>{const m=D.conteo[n][k.id];return m?(n===1?' Ronda 1 → ':' Final → ')+Object.entries(m).filter(([i])=>persona(i)).sort((a,b)=>b[1]-a[1]).map(([i,v])=>persona(i).nombre+' '+v).join(', '):''}).join(' ·')||' sin votos')):null));
    const nombres=h('textarea',{rows:'3',placeholder:'Un nombre por línea (puedes pegar los 19 de una vez)'});
    root.append(card('👨‍👩‍👧‍👦 Participantes y nominados ('+D.personas.length+')',r?h('p',{class:'muted'},'Ya votaron en esta ronda: '+D.participo[r].length+' de '+D.personas.length):null,nombres,h('div',{class:'fila'},btn('Agregar',()=>hacer('persona_crear',{nombres:nombres.value},'Agregado'),'btn-gold')),
      h('div',{class:'gente'},D.personas.map(p=>h('div',{class:'per'},h('div',{class:'foto',role:'button',tabindex:'0',title:'Cambiar foto',onclick:()=>foto(p)},p.foto?h('img',{src:p.foto,alt:p.nombre}):'📷'),h('b',{},p.nombre+(r&&D.participo[r].includes(p.id)?' ✅':'')),c.pedir_codigo?h('div',{},'Código: '+p.codigo):null,
        h('div',{class:'fila',style:'justify-content:center'},btn('✏️',()=>{const n=prompt('Nombre',p.nombre);if(n&&n.trim())hacer('persona_editar',{id:p.id,nombre:n})}),p.foto?btn('🚫📷',()=>{if(confirm('¿Quitar la foto?'))hacer('persona_foto',{id:p.id})}):null,btn('🔓',()=>{const voto=r?confirm('¿Borrar también su voto de esta ronda para que vote otra vez? (Cancelar solo desbloquea el código)'):false;hacer('liberar',{id:p.id,voto},'Listo')}),btn('🗑️',()=>{if(confirm('¿Quitar a '+p.nombre+'? Se borran su foto y los votos relacionados.'))hacer('persona_borrar',{id:p.id})})))))));
    const em=h('input',{value:'🏆',maxlength:'4',style:'width:64px','aria-label':'Emoji'}),nm=h('input',{placeholder:'Nueva categoría',maxlength:'90',style:'flex:1'});
    root.append(card('🏷️ Categorías ('+D.categorias.length+')',D.categorias.map(k=>{const a=h('input',{value:k.emoji,maxlength:'4',style:'width:64px','aria-label':'Emoji'}),b=h('input',{value:k.nombre,maxlength:'90',style:'flex:1','aria-label':'Nombre'});return h('div',{class:'fila'},a,b,btn('Guardar',()=>hacer('categoria_editar',{id:k.id,emoji:a.value,nombre:b.value},'Guardado')),btn('🗑️',()=>{if(confirm('¿Borrar «'+k.nombre+'» y sus votos?'))hacer('categoria_borrar',{id:k.id})}))}),
      h('div',{class:'fila'},em,nm,btn('Agregar',()=>{if(nm.value.trim())hacer('categoria_crear',{emoji:em.value,nombre:nm.value},'Categoría agregada')},'btn-gold'))));
    const tit=h('input',{value:c.titulo,maxlength:'60',style:'flex:1'}),cod=h('input',{type:'checkbox',checked:c.pedir_codigo,onchange:ev=>hacer('config',{pedir_codigo:ev.target.checked})});
    root.append(card('🎨 Estilo y opciones',h('div',{class:'fila'},Object.entries(ESTILOS).map(([k,v])=>h('button',{type:'button',class:'btn btn-sm',style:'background:'+v[1]+';color:'+v[3]+';border:2px solid '+v[2],'aria-pressed':String(c.estilo===k),onclick:()=>hacer('config',{estilo:k},'Estilo: '+v[0])},(c.estilo===k?'✓ ':'')+v[0]))),
      h('div',{class:'fila'},tit,btn('Guardar título',()=>hacer('config',{titulo:tit.value},'Guardado'))),h('label',{class:'fila'},cod,'Pedir un código de 4 números a cada persona (para que nadie vote por otro)'),
      h('div',{class:'fila'},btn('🧹 Borrar todos los votos',()=>{if(confirm('¿Borrar TODOS los votos? No se puede deshacer.'))hacer('reiniciar',{},'Votos borrados')}))));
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
