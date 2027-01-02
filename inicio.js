/* Faro Workspace · Inicio: lo de hoy, pendientes, agenda, galerías, clientes, SAT y accesos. Solo lee datos; no modifica nada. */
window.FaroInicio=(function(){
  let D=null,cuando=0,cargando=null,caja=null,c=null;
  const GT='America/Guatemala';
  const h=(t,a,...k)=>{const e=document.createElement(t);for(const x in a||{}){const v=a[x];if(v==null||v===false)continue;if(x.startsWith('on'))e[x]=v;else if(x==='checked')e.checked=v;else e.setAttribute(x,v)}k.flat().forEach(n=>{if(n!=null&&n!==false)e.append(n)});return e};
  const css=`.ini{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:13px;margin-bottom:21px}
  .ini>*{grid-column:span 4;min-width:0}.ini>.a8{grid-column:span 8}.ini>.a12{grid-column:1/-1}
  @media(max-width:1200px){.ini>*{grid-column:span 6}.ini>.a8,.ini>.a12{grid-column:1/-1}}@media(max-width:700px){.ini>*{grid-column:1/-1}}
  .ini h3{display:flex;gap:8px;align-items:center;margin:0 0 8px;font-size:1.15rem}.ini h3 .sv{color:var(--oro-t);width:20px;height:20px}
  .ini-ac{display:grid;grid-template-columns:repeat(auto-fit,minmax(112px,1fr));gap:8px}
  .ini-ac>*{display:grid;justify-items:center;gap:8px;padding:13px 8px;border:1px solid var(--line);border-radius:13px;background:var(--surface);color:var(--text);font:inherit;font-size:.9rem;cursor:pointer;text-decoration:none;text-align:center;box-shadow:var(--shadow);transition:transform .2s}
  .ini-ac>*:hover{transform:translateY(-3px);border-color:var(--oro)}.ini-ac .sv{width:24px;height:24px;color:var(--oro-t)}
  .ini-f{display:flex;gap:10px;align-items:center;width:100%;padding:9px 8px;border:0;border-top:1px solid var(--line);background:none;color:var(--text);font:inherit;text-align:left;cursor:pointer}
  .ini-f:hover{background:var(--soft)}.ini-f>span{flex:1;min-width:0}.ini-f small{display:block;color:var(--muted)}
  .ini-p{width:10px;height:10px;border-radius:50%;flex:none;background:var(--oro)}.ini-p.r{background:#c0392b}.ini-p.v{background:#5E9E6B}.ini-p.g{background:var(--muted)}
  .ini-n{font:400 1.6rem/1 var(--display);min-width:2ch;text-align:right}
  .ini-hoy label{display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line);cursor:pointer}.ini-hoy input{width:18px;height:18px;flex:none}
  .ini-hoy label span{flex:1}.ini-hoy input:checked+span{text-decoration:line-through;opacity:.55}.ini-hoy button{border:0;background:none;color:var(--oro-t);cursor:pointer;font:inherit}`;
  const iso=d=>d.toLocaleDateString('en-CA',{timeZone:GT});
  const mas=(f,n)=>{const d=new Date(f+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
  const dif=(a,b)=>Math.round((Date.parse(a+'T12:00:00Z')-Date.parse(b+'T12:00:00Z'))/864e5);
  const corta=f=>new Date(f+'T12:00:00Z').toLocaleDateString('es-GT',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short'});
  async function lee(ruta){try{const r=await c.api('/rest/v1/'+ruta);return r.ok?await r.json():null}catch(e){return null}}
  async function cargar(){
    const t=c.today(),desde=mas(t,-30),fin=mas(t,14);
    const q={proy:'en_proyectos?select=id,titulo,vence,visible&limit=1000',
      ev:'en_eventos?select=tipo,n,proyecto_id&creado=gte.'+desde+'&limit=10000',
      cont:'contenido?select=fecha,titulo,aprobacion,c_publicado&fecha=gte.'+t+'&fecha=lte.'+fin+'&order=fecha.asc',
      porAp:'contenido?select=id&aprobacion=eq.pendiente&limit=500',
      rec:'recordatorios?select=*&activo=is.true',
      seg:'prospectos?select=empresa,proximo_seguimiento&proximo_seguimiento=lte.'+t+'&order=proximo_seguimiento.asc&limit=100',
      prod:'prod_producciones?select=titulo,fecha,hora_llamado&fecha=gte.'+t+'&fecha=lte.'+fin,
      ses:'cl_sesiones?select=titulo,fecha,entrega_fecha,lista_en&limit=500',
      cli:'cl_clientes?select=nombre,creado&order=creado.desc&limit=200',
      docs:'doc_documentos?select=total,moneda,creado&tipo=eq.recibo&estado=eq.emitido&order=creado.desc&limit=1000'};
    const k=Object.keys(q),v=await Promise.all(k.map(x=>lee(q[x])));
    D={};k.forEach((x,i)=>D[x]=v[i]||[]);D.fallas=v.filter(x=>x===null).length;cuando=Date.now();
  }
  const ico=n=>c.icoEl(n);
  const carta=(cls,icono,titulo,...k)=>h('div',{class:'card dp '+cls},h('h3',{},ico(icono),titulo),...k);
  const fila=(punto,l1,l2,tab,n)=>h('button',{type:'button',class:'ini-f',onclick:()=>c.showTab(tab)},h('i',{class:'ini-p '+punto}),h('span',{},l1,l2?h('small',{},l2):null),n!=null?h('b',{class:'ini-n'},String(n)):null);
  const vacio=x=>h('p',{class:'muted'},x);

  /* sugerencias por día de la semana (0 = domingo) */
  const DIA={0:[['Corte y registro de Music Pro','mp'],['Mira la agenda de la semana que viene','cal']],
    1:[['Planifica la semana y aprueba contenido','con'],['Seguimiento a prospectos','pro']],
    2:[['Contacta prospectos nuevos','vag'],['Revisa reservas por atender','res']],
    3:[['Revisa galerías y entregas','en'],['Graba o edita el contenido de la semana','con']],
    4:[['Da seguimiento a cotizaciones','cot'],['Seguimiento a prospectos','pro']],
    5:[['Recibos y cobros de la semana','dcs'],['Confirma lo del fin de semana','cal']],
    6:[['Registra las ventas de Music Pro','mp'],['Revisa la agenda de hoy','cal']]};
  function hoy(t){
    const k='faro_hoy_'+t;let hecho=[];try{hecho=JSON.parse(localStorage.getItem(k)||'[]')}catch(e){}
    const l=[...DIA[new Date(t+'T12:00:00Z').getUTCDay()]];
    if(+t.slice(8)<=5)l.unshift(['SAT: cierra el libro del mes anterior','dcs']);
    const card=carta('ini-hoy','check','Para hoy');
    l.forEach(([txt,tab])=>{const i=h('input',{type:'checkbox',checked:hecho.includes(txt),onchange:()=>{hecho=i.checked?[...hecho,txt]:hecho.filter(x=>x!==txt);try{localStorage.setItem(k,JSON.stringify(hecho))}catch(e){}}});
      card.append(h('label',{},i,h('span',{},txt),h('button',{type:'button',onclick:e=>{e.preventDefault();c.showTab(tab)}},'Ir →')))});
    return card;
  }
  function pendientes(t){
    const out=[],venc=D.proy.filter(p=>p.visible&&p.vence&&p.vence<t),pronto=D.proy.filter(p=>p.visible&&p.vence&&p.vence>=t&&dif(p.vence,t)<=15);
    const res=(c.agenda()||[]).filter(r=>r.estado==='pendiente'&&r.fecha>=t);
    const rec=D.rec.map(r=>({r,n:c.recSiguiente(r,t)})).filter(x=>x.n&&dif(x.n.due,t)<=(x.r.aviso_dias||0));
    if(res.length)out.push(['r','Reservas por atender','', 'res',res.length]);
    if(venc.length)out.push(['r','Galerías vencidas (ocultas al cliente)',venc.map(p=>p.titulo).join(' · '),'en',venc.length]);
    if(pronto.length)out.push(['','Galerías por vencer (15 días)',pronto.map(p=>p.titulo).join(' · '),'en',pronto.length]);
    if(rec.length)out.push(['r','Recordatorios por cumplir',rec.map(x=>x.r.titulo).join(' · '),'rec',rec.length]);
    if(D.porAp.length)out.push(['','Publicaciones por aprobar','','con',D.porAp.length]);
    if(D.seg.length)out.push(['','Prospectos con seguimiento al día de hoy',D.seg.slice(0,3).map(x=>x.empresa).join(' · '),'pro',D.seg.length]);
    const card=carta('','bell','Pendientes');
    out.forEach(x=>card.append(fila(...x)));if(!out.length)card.append(vacio('Todo al día.'));
    return card;
  }
  function agenda(t){
    const fin=mas(t,14),l=[],add=(f,titulo,tipo,tab,punto)=>{if(f&&f>=t&&f<=fin)l.push({f,titulo,tipo,tab,punto})};
    (c.agenda()||[]).filter(r=>r.estado!=='cancelada').forEach(r=>add(r.fecha,r.categoria+' · '+r.nombre,'Reserva','cal','r'));
    D.prod.forEach(p=>add(p.fecha,p.titulo,'Producción','prd',''));
    D.ses.forEach(s=>{add(s.fecha,s.titulo,'Sesión','cli','r');if(!s.lista_en)add(s.entrega_fecha,s.titulo,'Entrega','en','v')});
    D.cont.filter(p=>!p.c_publicado).forEach(p=>add(p.fecha,p.titulo,'Contenido','con','g'));
    l.sort((a,b)=>a.f.localeCompare(b.f));
    const card=carta('','calendar','Próximos 14 días');
    l.slice(0,8).forEach(x=>card.append(fila(x.punto,x.titulo,corta(x.f)+' · '+x.tipo,x.tab)));
    if(l.length>8)card.append(h('p',{class:'muted'},'y '+(l.length-8)+' más'));
    if(!l.length)card.append(vacio('No hay nada programado.'));
    return card;
  }
  function galerias(t){
    const suma=(tipo,id)=>D.ev.filter(e=>e.tipo===tipo&&(!id||e.proyecto_id===id)).reduce((s,e)=>s+(e.n||1),0);
    const card=carta('a8','camera','Galerías · últimos 30 días',h('p',{class:'sub'},suma('entrada')+' entradas · '+suma('descarga')+' descargas'));
    const l=D.proy.filter(p=>p.visible).sort((a,b)=>(a.vence||'9999').localeCompare(b.vence||'9999'));
    l.forEach(p=>{const d=p.vence?dif(p.vence,t):null;
      card.append(fila(d==null?'g':d<0?'r':d<=15?'':'v',p.titulo,(d==null?'Sin vencimiento':d<0?'Venció '+corta(p.vence):'Vence '+corta(p.vence)+' · faltan '+d+' días')+' · '+suma('entrada',p.id)+' entradas · '+suma('descarga',p.id)+' descargas','en'))});
    if(!l.length)card.append(vacio('No hay galerías visibles.'));
    return card;
  }
  function clientes(t){
    const mes=D.cli.filter(x=>iso(new Date(x.creado)).slice(0,7)===t.slice(0,7));
    const card=carta('','users','Clientes',h('p',{class:'sub'},mes.length+' nuevo(s) este mes · '+D.cli.length+' en total'));
    D.cli.slice(0,4).forEach(x=>card.append(fila('v',x.nombre,'Desde '+corta(iso(new Date(x.creado))),'cli')));
    return card;
  }
  function sat(t){
    const ultimoHabil=(y,m)=>{const d=new Date(Date.UTC(y,m,0,12));while(d.getUTCDay()%6===0)d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)};
    let y=+t.slice(0,4),m=+t.slice(5,7);let vence=ultimoHabil(y,m);
    if(t>vence){m++;if(m>12){m=1;y++}vence=ultimoHabil(y,m)}
    const per=new Date(Date.UTC(y,m-2,15)).toISOString().slice(0,7),nom=new Date(per+'-15T12:00:00Z').toLocaleDateString('es-GT',{timeZone:'UTC',month:'long',year:'numeric'});
    const tot={};D.docs.filter(x=>iso(new Date(x.creado)).slice(0,7)===per).forEach(x=>tot[x.moneda]=(tot[x.moneda]||0)+Number(x.total||0));
    const lineas=Object.entries(tot).map(([mo,v])=>(mo==='USD'?'US$':'Q')+v.toFixed(2)+' (5%: '+(mo==='USD'?'US$':'Q')+(v*.05).toFixed(2)+')');
    const enlace=(txt,u)=>h('a',{class:'btn btn-ghost btn-sm',href:u,target:'_blank',rel:'noopener'},txt);
    return carta('','file','SAT · Pequeño Contribuyente',
      h('p',{},h('b',{},'IVA de '+nom+': '),'antes del '+corta(vence)+' ('+dif(vence,t)+' días). Confirma feriados.'),
      h('p',{class:'sub'},lineas.length?'Recibos del Workspace de ese mes: '+lineas.join(' · '):'No hay recibos del Workspace en ese mes. Declara según tus facturas.'),
      h('div',{style:'display:flex;gap:8px;flex-wrap:wrap'},enlace('Declaraguate','https://declaraguate.sat.gob.gt/'),enlace('Portal SAT','https://portal.sat.gob.gt/'),
        h('button',{type:'button',class:'btn btn-gold btn-sm',onclick:()=>c.showTab('rec')},'Recordatorios')));
  }
  function accesos(){
    const b=(txt,icono,tab)=>h('button',{type:'button',onclick:()=>c.showTab(tab)},ico(icono),txt);
    return h('div',{class:'ini-ac a12'},b('Clientes','users','cli'),b('Formularios','file','dcs'),b('Galerías','camera','en'),b('Subir material','upload','mat'),b('Agenda','calendar','cal'),b('Producciones','film','prd'),b('Prospectos','trend','pro'),b('Correo','mail','cor'));
  }
  function dibujar(){
    if(!caja)return;const t=c.today();caja.textContent='';
    caja.append(accesos(),hoy(t),pendientes(t),agenda(t),galerias(t),clientes(t),sat(t));
    if(D.fallas)caja.append(h('div',{class:'msg a12'},'No se pudo leer parte de los datos. Recarga la página.'));
  }
  function pintar(root,ctx){
    c=ctx;if(!document.getElementById('ini-css'))document.head.append(h('style',{id:'ini-css'},css));
    caja=h('div',{class:'ini'});root.append(caja);
    if(D)dibujar();else caja.append(h('p',{class:'muted a12'},'Cargando tu resumen…'));
    if(!cargando&&Date.now()-cuando>60000)cargando=cargar().then(dibujar).catch(e=>{console.error(e)}).finally(()=>{cargando=null});
  }
  return {pintar};
})();
