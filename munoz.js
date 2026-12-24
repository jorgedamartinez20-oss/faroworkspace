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
  const ETAPAS=[['sala','Sala'],['espera','Nominados'],['votando','Votan'],['cerrada','Conteo'],['tercero','3.er lugar'],['ganador','Ganador']];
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
  .mun-p .mun-av{width:68px;height:68px;border-radius:50%;font-size:1.5rem;transition:box-shadow .2s,transform .2s}.mun-p:active .mun-av{transform:scale(.92)}.mun-p[aria-pressed="true"] .mun-av{animation:munPop .45s cubic-bezier(.2,1.6,.4,1)}@keyframes munPop{40%{transform:scale(1.18)}}.mun-p>span:nth-child(2){max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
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
.esc .tro{animation:munTrofeo 1.1s calc(var(--del,0s) + .1s) cubic-bezier(.2,1.5,.4,1) both,munMece 3.6s 1.4s ease-in-out infinite;overflow:visible;filter:drop-shadow(0 1cqh 2cqh #0006)}
.esc .tro .copa,.mun-telon .tro .copa{fill:#d6b36a24}.esc .tro .chispa,.mun-telon .tro .chispa{fill:var(--ac2);stroke:none;transform-box:fill-box;transform-origin:center;opacity:0;animation:munChispa 2.4s ease-in-out infinite}
.mun-telon .tro{animation:munTrofeo 1s cubic-bezier(.2,1.5,.4,1) both;overflow:visible}
.esc .brillo{background:linear-gradient(100deg,var(--txt) 35%,#fff 46%,var(--ac) 54%,var(--txt) 67%) 0 0/260% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:munSubir .8s var(--del,0s) both,munBrillo 2.8s linear infinite}
.esc .entrada{display:flex;gap:3cqw;align-items:center;justify-content:center;text-align:left;padding:2.4cqh 2.4cqw;border-radius:3cqh;background:var(--card);border:1px solid #ffffff17;box-shadow:0 3cqh 5cqh -3cqh #000b}.esc .entrada .tro{display:block;margin-bottom:1cqh}.esc .entrada small{display:block;font-size:min(1.4cqw,2.4cqh);opacity:.75;margin-top:1cqh}
.esc .qr{width:min(19cqw,33cqh);aspect-ratio:1;background:#fff;border-radius:2cqh;fill:#1d232c;flex:none}
.esc .faltan{font-size:min(1.6cqw,2.7cqh);max-width:86cqw;opacity:.85}
.esc .podio{display:grid;grid-template-columns:repeat(3,min(19cqw,34cqh));gap:1.4cqw;align-items:end;animation:none}
.esc .podio>div{display:grid;justify-items:center;gap:1cqh;min-width:0;animation:munPodio 1.1s cubic-bezier(.2,1.35,.4,1) both;font-size:min(2.3cqw,4cqh)}
.esc .podio .c{--d:min(8cqw,13cqh)}.esc .podio b{font-weight:300;line-height:1.1}.esc .podio small{font-size:min(1.4cqw,2.4cqh);opacity:.75}
.esc .podio em{font-style:normal;font-weight:200;width:100%;height:7cqh;display:flex;align-items:center;justify-content:center;border-radius:2cqh 2cqh .5cqh .5cqh;background:linear-gradient(180deg,#ffffff1c,#ffffff0a);border:1px solid #ffffff1f;color:var(--ac2);font-size:min(3cqw,5cqh)}
.esc .podio .l2 em{height:11cqh}
.esc .podio .l1{font-size:min(3.2cqw,5.6cqh);color:var(--ac2)}.esc .podio .l1 .c{--d:min(13cqw,21cqh);box-shadow:0 0 0 .4cqh var(--ac),0 0 0 1.4cqh var(--bg),0 0 0 1.6cqh var(--ac),0 0 10cqh -1cqh var(--ac);animation:munLatido 2.4s 2s ease-in-out infinite;margin-bottom:1cqh}
.esc .podio .l1 em{height:17cqh;font-size:min(5cqw,9cqh);color:var(--on);border:0;background:linear-gradient(135deg,var(--ac),var(--ac2) 48%,var(--ac));box-shadow:inset 0 1px 0 #fff9}
.esc .trio{display:grid;grid-template-columns:repeat(2,min(30cqw,44cqh));justify-content:center;justify-items:center;gap:2.6cqh 4cqw;animation:none}
.esc .trio .nomi:first-child{grid-column:1/-1}.esc .trio.dos .nomi:first-child{grid-column:auto}
.esc .nomi{--d:min(11cqw,18cqh);display:grid;justify-items:center;gap:1.2cqh;font-size:min(2.6cqw,4.4cqh);animation:munMeceN 4.6s var(--f) ease-in-out infinite}
.esc.muchos .nomi{--d:min(7cqw,11cqh);font-size:min(1.8cqw,3cqh)}
.esc .nomi .giro{position:relative;width:var(--d);height:var(--d);perspective:90cqw}.esc .nomi .giro .c{position:absolute;inset:0}
.esc .nomi .incog{font-size:calc(var(--d)/2);color:var(--ac2);animation:munSeva .45s var(--t) ease-in forwards}
.esc .nomi .giro .c:not(.incog){animation:munLlega .9s calc(var(--t) + .4s) cubic-bezier(.2,1.5,.4,1) both;box-shadow:0 0 0 .35cqh var(--ac),0 0 7cqh -1cqh var(--ac)}
.esc .nomi b{font-weight:300;animation:munSubir .7s calc(var(--t) + .8s) both}
.esc.presenta .raya{display:none}
.mun-telon.premio b{font-size:min(9cqw,15cqh);font-weight:200;color:var(--ac)}.mun-telon.premio p{margin:0;max-width:82cqw;font-size:min(4.4cqw,7.4cqh);line-height:1.25;font-weight:300;color:var(--txt)}
.esc .esquina{position:absolute;left:1.4cqw;bottom:2cqh;z-index:5;display:grid;justify-items:center;gap:.6cqh;font-size:min(1.05cqw,1.8cqh)}.esc .esquina .qr{width:min(9.6cqw,17cqh);border-radius:1cqh}.esc .esquina span{padding:.2cqh .6cqw;border-radius:1cqh;background:var(--bg)}.esc.en-sala .esquina{display:none}
.esc:not(.en-sala) .dentro{padding-left:12.5cqw;padding-right:12.5cqw}.esc:not(.en-sala) .quienes{max-width:74cqw}
.esc .q.q.off i{filter:grayscale(1);opacity:.5;box-shadow:0 0 0 .25cqh #e5736d;animation:none}.esc .q.q.off small{color:#e5736d;opacity:1}
.mun-ctl .fc-sec{border:0;box-shadow:none;background:none;padding:0;margin:0}.mun-ctl>.card{min-width:0}.mun-listo{display:flex;align-items:center;gap:10px;width:100%;margin-top:12px;padding:13px 16px;border-radius:14px;font-weight:500;color:#fff;background:#b3261e;transition:background .4s}.mun-listo.si{background:#2e7d4f}.mun-listo::before{content:'';width:14px;height:14px;flex:none;border-radius:50%;background:#fff}.mun-listo:not(.si)::before{animation:munPulso 1s ease-in-out infinite}@keyframes munPulso{50%{opacity:.25}}
.mung .mandos button.si::before,.mung .mandos button.no::before{content:'●';margin-right:7px;color:#e5534b}.mung .mandos button.si::before{color:#3fbf6f}
@keyframes munSeva{to{transform:rotateY(90deg) scale(.8);opacity:0;filter:blur(1.2cqh)}}
@keyframes munLlega{0%{transform:rotateY(-90deg) scale(.7);opacity:0;filter:blur(1.6cqh)}100%{transform:none;opacity:1;filter:blur(0)}}
@keyframes munMeceN{50%{transform:translateY(-1.3cqh)}}
.esc .noms{display:flex;gap:2.4cqw;justify-content:center;align-items:flex-start;width:100%;flex-wrap:wrap;animation:none}
.esc .n{--d:min(14cqw,24cqh);width:calc(var(--d) + 6cqh);display:grid;justify-items:center;align-content:start;gap:1.8cqh;padding:2.4cqh 0 1.8cqh;border-radius:3.4cqh;background:var(--card);border:1px solid #ffffff17;box-shadow:0 3cqh 5cqh -3cqh #000b,inset 0 1px 0 #ffffff12;font:300 min(2.6cqw,4.4cqh)/1.15 Jost,system-ui,sans-serif;animation:munSubir .9s cubic-bezier(.2,.9,.3,1) both}
.esc.muchos .n{--d:min(10cqw,17cqh);font-size:min(2cqw,3.4cqh)}
.esc .c{width:var(--d);height:var(--d);border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:calc(var(--d)/2.6);color:var(--ac);background:#ffffff0d;box-shadow:0 0 0 .25cqh var(--ac),0 3cqh 7cqh -2cqh #000a}
.esc .c img{width:100%;height:100%;object-fit:cover}
.esc .gana{--d:min(15cqw,25cqh);font-size:min(3.3cqw,5.8cqh);color:var(--ac2);border-color:var(--ac)}.esc .gana .c{box-shadow:0 0 0 .4cqh var(--ac),0 0 0 1.4cqh var(--card),0 0 0 1.6cqh #ffffff22,0 0 10cqh -1cqh var(--ac);animation:munHalo 2.6s ease-in-out infinite}
.esc .quienes{display:flex;gap:1cqh .5cqw;justify-content:center;flex-wrap:wrap;max-width:88cqw}
.esc .q{display:grid;justify-items:center;gap:.5cqh;width:min(5cqw,8.6cqh);font-size:min(1.15cqw,2cqh)}
.esc .q i{font-style:normal;width:min(3.8cqw,6.4cqh);aspect-ratio:1;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:min(1.6cqw,2.7cqh);background:#ffffff12;filter:grayscale(1);opacity:.3;transition:.6s}
.esc .q img{width:100%;height:100%;object-fit:cover}.esc .q small{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.45;font-size:inherit}
.esc .q.ok i{filter:none;opacity:1;box-shadow:0 0 0 .25cqh var(--ac);animation:munSalta .8s cubic-bezier(.2,1.5,.4,1) both}.esc .q.ok small{opacity:1}
.esc.votando .n{--d:min(11cqw,18cqh)}.esc.votando.muchos .n{--d:min(8cqw,13cqh)}
.esc .cuantos{font-size:min(2.4cqw,4.2cqh)}
.esc .graf{display:grid;gap:1cqh;width:min(56cqw,100%);text-align:left;font-size:min(1.7cqw,2.9cqh)}
.esc .graf div{display:grid;grid-template-columns:14cqw minmax(0,1fr) 3cqw;gap:1.2cqw;align-items:center}.esc .graf span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.esc .graf i{height:1.3cqh;border-radius:2cqh;background:#ffffff14;overflow:hidden}.esc .graf u{display:block;height:100%;background:var(--ac);animation:munCrece 1.6s calc(var(--del) + .5s) cubic-bezier(.2,.8,.2,1) both}
.esc .res{display:grid;grid-template-columns:1fr 1fr;gap:1.4cqh 4cqw;font-size:min(2cqw,3.4cqh);text-align:left;max-width:90cqw}
.esc .hoja,.esc .pag{display:contents}.esc .pag>*{animation:munRes .9s both}@keyframes munRes{from{opacity:0;transform:translateY(3cqh);filter:blur(8px)}}
.esc .palmares{display:flex;gap:2cqw;justify-content:center;align-items:flex-start;max-width:90cqw}
.esc .gan{display:grid;justify-items:center;align-content:start;gap:1cqh;width:27cqw;padding:2cqh 1.4cqw;border-radius:2.4cqh;background:#ffffff0d;border:1px solid #ffffff22}
.esc .gan .c{width:min(9cqw,15cqh);aspect-ratio:1;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:min(3cqw,5cqh);background:#ffffff14;box-shadow:0 0 0 .4cqh var(--ac)}.esc .gan.mucho .c{width:min(6cqw,10cqh)}
.esc .gan img,.esc .sinp img{width:100%;height:100%;object-fit:cover}
.esc .gan:only-child{width:54cqw}.esc .gan:only-child li{font-size:min(1.5cqw,2.6cqh)}.esc .gan b{font-weight:400;font-size:min(2.4cqw,4cqh)}.esc .gan small{color:var(--ac);font-size:min(1.5cqw,2.6cqh)}
.esc .gan ul{list-style:none;margin:0;padding:0;display:grid;gap:.8cqh}.esc .gan li{font-size:min(1.35cqw,2.3cqh);line-height:1.3;padding-top:.8cqh;border-top:1px solid #ffffff1c;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.esc .gan.mucho li{font-size:min(1.05cqw,1.8cqh);-webkit-line-clamp:2}
.esc .sinp{display:flex;flex-wrap:wrap;justify-content:center;gap:3cqh 2cqw;max-width:80cqw}
.esc .sinp>div{display:grid;justify-items:center;gap:1cqh;width:min(10cqw,17cqh);font-size:min(1.6cqw,2.7cqh)}
.esc .sinp .c{width:min(8cqw,13cqh);aspect-ratio:1;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:min(3cqw,5cqh);background:#ffffff14}
.esc .linea{width:18cqw;height:2px;background:#ffffff1c;overflow:hidden}.esc .linea i{display:block;width:40%;height:100%;background:var(--ac);animation:munCorre 1.4s cubic-bezier(.6,0,.3,1) infinite}
.mun-telon{position:absolute;inset:0;z-index:3;background:linear-gradient(160deg,var(--bg2),var(--bg) 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.5cqh;animation:munTelon var(--t) both;pointer-events:none}
.mun-telon b{font:200 min(4cqw,7cqh) Jost,system-ui,sans-serif}
.mung .mandos{position:absolute;right:13px;bottom:13px;display:flex;gap:8px;opacity:.3;z-index:4}.mung .mandos:hover,.mung .mandos:focus-within{opacity:1}.mun-sub{margin:4px 0 12px;padding:11px 14px;border-radius:12px;border:1px solid #8883}.mun-sub b{font-weight:500}.mun-sub.lista{border-color:#2e8b57;background:#2e8b5718}.mun-sub.error{border-color:#b3261e;background:#b3261e14}.mun-sub .riel{height:8px;margin-top:8px;border-radius:8px;background:#8883;overflow:hidden}.mun-sub .riel[hidden]{display:none}.mun-sub .riel i{display:block;height:100%;background:#b8975a;transition:width .3s}.mung .mandos [hidden]{display:none}.mung .mandos input{width:96px;accent-color:var(--ac)}.mung .mandos button{font:inherit;padding:9px 16px;border-radius:999px;border:1px solid var(--ac);background:var(--bg);color:var(--txt);cursor:pointer}
.munc{position:absolute;top:-4cqh;width:.55cqw;height:2.4cqh;filter:blur(.12cqh);border-radius:2px;background:var(--ac);animation:munCae 3.6s linear both;pointer-events:none;z-index:3}.munc:nth-of-type(3n){width:1cqw;height:1.3cqh}.munc.canon{top:100%;animation:munCanon 3.2s cubic-bezier(.15,.7,.45,1) both}
@keyframes munCanon{0%{transform:translate(0,0) rotate(0)}45%{transform:translate(var(--x),var(--y)) rotate(420deg);opacity:1}100%{transform:translate(calc(var(--x)*1.25),8cqh) rotate(960deg);opacity:0}}
.vista{display:flex;flex-wrap:wrap;gap:13px;justify-content:center;align-items:flex-start;width:100%}.vista .izq{width:min(640px,100%);display:flex;flex-direction:column;align-items:stretch;gap:13px}.vista .tv{box-sizing:border-box;width:100%;flex:none;aspect-ratio:16/9;border:5px solid #000;border-radius:13px;overflow:hidden}.vista iframe{width:min(360px,100%);height:680px;border:5px solid #000;border-radius:32px;background:#222830}
@keyframes munSubir{0%{opacity:0;transform:translateY(7cqh) scale(.95);filter:blur(1.4cqh)}60%{opacity:1;transform:translateY(-.8cqh);filter:blur(.2cqh)}100%{transform:none;filter:blur(0)}}
@keyframes munPodio{0%{opacity:0;transform:translateY(24cqh) scaleY(1.25);filter:blur(2cqh)}60%{opacity:1;transform:translateY(-2cqh) scaleY(.96);filter:blur(.2cqh)}80%{transform:translateY(.5cqh)}100%{transform:none;filter:blur(0)}}
@keyframes munTrofeo{0%{opacity:0;transform:translateY(8cqh) scale(.4,.7);filter:blur(1.6cqh)}55%{opacity:1;transform:translateY(-2cqh) scale(1.1,.94);filter:blur(.2cqh)}78%{transform:translateY(.4cqh) scale(.97,1.03)}100%{transform:none;filter:blur(0)}}
@keyframes munMece{25%{transform:translateY(-1.2cqh) rotate(-4deg)}50%{transform:translateY(-.3cqh)}75%{transform:translateY(-1.4cqh) rotate(4deg)}}
@keyframes munChispa{0%,100%{opacity:0;transform:scale(.2)}45%{opacity:1;transform:scale(1.15) rotate(90deg)}}@keyframes munBrillo{from{background-position:110% 0}to{background-position:-50% 0}}
@keyframes munSalta{0%{transform:scale(.4);filter:blur(1cqh)}55%{transform:scale(1.35);filter:blur(.1cqh)}100%{transform:scale(1.08)}}@keyframes munLatido{50%{transform:scale(1.06)}}@keyframes munFlota{50%{transform:translateY(-1.5cqh)}}@keyframes munCrece{from{width:0}}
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
      reloj=setTimeout(paso,1200);
    };
    reloj=setTimeout(paso,1200);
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
  const QR=['37','M2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM5 2h1v1h-1zM6 2h1v1h-1zM7 2h1v1h-1zM8 2h1v1h-1zM11 2h1v1h-1zM14 2h1v1h-1zM16 2h1v1h-1zM18 2h1v1h-1zM20 2h1v1h-1zM21 2h1v1h-1zM22 2h1v1h-1zM23 2h1v1h-1zM25 2h1v1h-1zM28 2h1v1h-1zM29 2h1v1h-1zM30 2h1v1h-1zM31 2h1v1h-1zM32 2h1v1h-1zM33 2h1v1h-1zM34 2h1v1h-1zM2 3h1v1h-1zM8 3h1v1h-1zM13 3h1v1h-1zM14 3h1v1h-1zM17 3h1v1h-1zM18 3h1v1h-1zM20 3h1v1h-1zM26 3h1v1h-1zM28 3h1v1h-1zM34 3h1v1h-1zM2 4h1v1h-1zM4 4h1v1h-1zM5 4h1v1h-1zM6 4h1v1h-1zM8 4h1v1h-1zM10 4h1v1h-1zM12 4h1v1h-1zM13 4h1v1h-1zM16 4h1v1h-1zM17 4h1v1h-1zM21 4h1v1h-1zM23 4h1v1h-1zM24 4h1v1h-1zM25 4h1v1h-1zM26 4h1v1h-1zM28 4h1v1h-1zM30 4h1v1h-1zM31 4h1v1h-1zM32 4h1v1h-1zM34 4h1v1h-1zM2 5h1v1h-1zM4 5h1v1h-1zM5 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM10 5h1v1h-1zM13 5h1v1h-1zM17 5h1v1h-1zM20 5h1v1h-1zM21 5h1v1h-1zM25 5h1v1h-1zM28 5h1v1h-1zM30 5h1v1h-1zM31 5h1v1h-1zM32 5h1v1h-1zM34 5h1v1h-1zM2 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM13 6h1v1h-1zM16 6h1v1h-1zM17 6h1v1h-1zM18 6h1v1h-1zM19 6h1v1h-1zM22 6h1v1h-1zM23 6h1v1h-1zM25 6h1v1h-1zM28 6h1v1h-1zM30 6h1v1h-1zM31 6h1v1h-1zM32 6h1v1h-1zM34 6h1v1h-1zM2 7h1v1h-1zM8 7h1v1h-1zM10 7h1v1h-1zM13 7h1v1h-1zM14 7h1v1h-1zM15 7h1v1h-1zM19 7h1v1h-1zM21 7h1v1h-1zM23 7h1v1h-1zM26 7h1v1h-1zM28 7h1v1h-1zM34 7h1v1h-1zM2 8h1v1h-1zM3 8h1v1h-1zM4 8h1v1h-1zM5 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1zM10 8h1v1h-1zM12 8h1v1h-1zM14 8h1v1h-1zM16 8h1v1h-1zM18 8h1v1h-1zM20 8h1v1h-1zM22 8h1v1h-1zM24 8h1v1h-1zM26 8h1v1h-1zM28 8h1v1h-1zM29 8h1v1h-1zM30 8h1v1h-1zM31 8h1v1h-1zM32 8h1v1h-1zM33 8h1v1h-1zM34 8h1v1h-1zM10 9h1v1h-1zM13 9h1v1h-1zM14 9h1v1h-1zM18 9h1v1h-1zM21 9h1v1h-1zM22 9h1v1h-1zM23 9h1v1h-1zM24 9h1v1h-1zM25 9h1v1h-1zM26 9h1v1h-1zM2 10h1v1h-1zM4 10h1v1h-1zM5 10h1v1h-1zM6 10h1v1h-1zM7 10h1v1h-1zM8 10h1v1h-1zM11 10h1v1h-1zM12 10h1v1h-1zM15 10h1v1h-1zM16 10h1v1h-1zM19 10h1v1h-1zM21 10h1v1h-1zM24 10h1v1h-1zM28 10h1v1h-1zM29 10h1v1h-1zM30 10h1v1h-1zM31 10h1v1h-1zM32 10h1v1h-1zM7 11h1v1h-1zM11 11h1v1h-1zM12 11h1v1h-1zM15 11h1v1h-1zM16 11h1v1h-1zM18 11h1v1h-1zM19 11h1v1h-1zM21 11h1v1h-1zM22 11h1v1h-1zM24 11h1v1h-1zM25 11h1v1h-1zM28 11h1v1h-1zM29 11h1v1h-1zM31 11h1v1h-1zM32 11h1v1h-1zM34 11h1v1h-1zM2 12h1v1h-1zM3 12h1v1h-1zM4 12h1v1h-1zM5 12h1v1h-1zM6 12h1v1h-1zM8 12h1v1h-1zM11 12h1v1h-1zM12 12h1v1h-1zM13 12h1v1h-1zM15 12h1v1h-1zM16 12h1v1h-1zM17 12h1v1h-1zM18 12h1v1h-1zM19 12h1v1h-1zM24 12h1v1h-1zM27 12h1v1h-1zM30 12h1v1h-1zM32 12h1v1h-1zM33 12h1v1h-1zM4 13h1v1h-1zM12 13h1v1h-1zM14 13h1v1h-1zM15 13h1v1h-1zM17 13h1v1h-1zM18 13h1v1h-1zM19 13h1v1h-1zM20 13h1v1h-1zM21 13h1v1h-1zM22 13h1v1h-1zM23 13h1v1h-1zM25 13h1v1h-1zM27 13h1v1h-1zM28 13h1v1h-1zM30 13h1v1h-1zM31 13h1v1h-1zM32 13h1v1h-1zM34 13h1v1h-1zM2 14h1v1h-1zM3 14h1v1h-1zM6 14h1v1h-1zM7 14h1v1h-1zM8 14h1v1h-1zM11 14h1v1h-1zM12 14h1v1h-1zM16 14h1v1h-1zM18 14h1v1h-1zM21 14h1v1h-1zM22 14h1v1h-1zM24 14h1v1h-1zM25 14h1v1h-1zM27 14h1v1h-1zM30 14h1v1h-1zM31 14h1v1h-1zM33 14h1v1h-1zM34 14h1v1h-1zM3 15h1v1h-1zM5 15h1v1h-1zM10 15h1v1h-1zM11 15h1v1h-1zM14 15h1v1h-1zM15 15h1v1h-1zM17 15h1v1h-1zM20 15h1v1h-1zM23 15h1v1h-1zM25 15h1v1h-1zM28 15h1v1h-1zM31 15h1v1h-1zM32 15h1v1h-1zM33 15h1v1h-1zM34 15h1v1h-1zM2 16h1v1h-1zM3 16h1v1h-1zM4 16h1v1h-1zM5 16h1v1h-1zM6 16h1v1h-1zM8 16h1v1h-1zM10 16h1v1h-1zM13 16h1v1h-1zM15 16h1v1h-1zM17 16h1v1h-1zM18 16h1v1h-1zM19 16h1v1h-1zM20 16h1v1h-1zM22 16h1v1h-1zM24 16h1v1h-1zM27 16h1v1h-1zM28 16h1v1h-1zM29 16h1v1h-1zM30 16h1v1h-1zM31 16h1v1h-1zM32 16h1v1h-1zM33 16h1v1h-1zM2 17h1v1h-1zM4 17h1v1h-1zM7 17h1v1h-1zM9 17h1v1h-1zM15 17h1v1h-1zM16 17h1v1h-1zM17 17h1v1h-1zM20 17h1v1h-1zM23 17h1v1h-1zM24 17h1v1h-1zM27 17h1v1h-1zM28 17h1v1h-1zM30 17h1v1h-1zM31 17h1v1h-1zM32 17h1v1h-1zM3 18h1v1h-1zM4 18h1v1h-1zM5 18h1v1h-1zM6 18h1v1h-1zM8 18h1v1h-1zM9 18h1v1h-1zM13 18h1v1h-1zM17 18h1v1h-1zM19 18h1v1h-1zM24 18h1v1h-1zM26 18h1v1h-1zM27 18h1v1h-1zM29 18h1v1h-1zM30 18h1v1h-1zM31 18h1v1h-1zM34 18h1v1h-1zM3 19h1v1h-1zM4 19h1v1h-1zM5 19h1v1h-1zM9 19h1v1h-1zM11 19h1v1h-1zM13 19h1v1h-1zM14 19h1v1h-1zM15 19h1v1h-1zM16 19h1v1h-1zM18 19h1v1h-1zM20 19h1v1h-1zM21 19h1v1h-1zM23 19h1v1h-1zM25 19h1v1h-1zM28 19h1v1h-1zM29 19h1v1h-1zM31 19h1v1h-1zM32 19h1v1h-1zM34 19h1v1h-1zM2 20h1v1h-1zM3 20h1v1h-1zM6 20h1v1h-1zM7 20h1v1h-1zM8 20h1v1h-1zM9 20h1v1h-1zM10 20h1v1h-1zM13 20h1v1h-1zM16 20h1v1h-1zM17 20h1v1h-1zM18 20h1v1h-1zM20 20h1v1h-1zM22 20h1v1h-1zM23 20h1v1h-1zM24 20h1v1h-1zM26 20h1v1h-1zM27 20h1v1h-1zM28 20h1v1h-1zM29 20h1v1h-1zM30 20h1v1h-1zM32 20h1v1h-1zM33 20h1v1h-1zM4 21h1v1h-1zM5 21h1v1h-1zM9 21h1v1h-1zM10 21h1v1h-1zM12 21h1v1h-1zM13 21h1v1h-1zM14 21h1v1h-1zM15 21h1v1h-1zM17 21h1v1h-1zM21 21h1v1h-1zM23 21h1v1h-1zM25 21h1v1h-1zM27 21h1v1h-1zM28 21h1v1h-1zM29 21h1v1h-1zM30 21h1v1h-1zM31 21h1v1h-1zM32 21h1v1h-1zM33 21h1v1h-1zM8 22h1v1h-1zM10 22h1v1h-1zM11 22h1v1h-1zM12 22h1v1h-1zM13 22h1v1h-1zM14 22h1v1h-1zM17 22h1v1h-1zM20 22h1v1h-1zM24 22h1v1h-1zM25 22h1v1h-1zM26 22h1v1h-1zM27 22h1v1h-1zM29 22h1v1h-1zM30 22h1v1h-1zM31 22h1v1h-1zM34 22h1v1h-1zM2 23h1v1h-1zM3 23h1v1h-1zM4 23h1v1h-1zM6 23h1v1h-1zM7 23h1v1h-1zM9 23h1v1h-1zM11 23h1v1h-1zM12 23h1v1h-1zM16 23h1v1h-1zM17 23h1v1h-1zM18 23h1v1h-1zM22 23h1v1h-1zM23 23h1v1h-1zM25 23h1v1h-1zM27 23h1v1h-1zM28 23h1v1h-1zM29 23h1v1h-1zM34 23h1v1h-1zM2 24h1v1h-1zM7 24h1v1h-1zM8 24h1v1h-1zM9 24h1v1h-1zM10 24h1v1h-1zM11 24h1v1h-1zM13 24h1v1h-1zM15 24h1v1h-1zM19 24h1v1h-1zM21 24h1v1h-1zM23 24h1v1h-1zM27 24h1v1h-1zM28 24h1v1h-1zM29 24h1v1h-1zM33 24h1v1h-1zM2 25h1v1h-1zM5 25h1v1h-1zM9 25h1v1h-1zM13 25h1v1h-1zM16 25h1v1h-1zM18 25h1v1h-1zM21 25h1v1h-1zM22 25h1v1h-1zM23 25h1v1h-1zM24 25h1v1h-1zM25 25h1v1h-1zM26 25h1v1h-1zM27 25h1v1h-1zM29 25h1v1h-1zM32 25h1v1h-1zM33 25h1v1h-1zM2 26h1v1h-1zM4 26h1v1h-1zM7 26h1v1h-1zM8 26h1v1h-1zM16 26h1v1h-1zM19 26h1v1h-1zM21 26h1v1h-1zM22 26h1v1h-1zM24 26h1v1h-1zM25 26h1v1h-1zM26 26h1v1h-1zM27 26h1v1h-1zM28 26h1v1h-1zM29 26h1v1h-1zM30 26h1v1h-1zM31 26h1v1h-1zM10 27h1v1h-1zM11 27h1v1h-1zM12 27h1v1h-1zM14 27h1v1h-1zM18 27h1v1h-1zM19 27h1v1h-1zM20 27h1v1h-1zM21 27h1v1h-1zM22 27h1v1h-1zM23 27h1v1h-1zM24 27h1v1h-1zM26 27h1v1h-1zM30 27h1v1h-1zM32 27h1v1h-1zM34 27h1v1h-1zM2 28h1v1h-1zM3 28h1v1h-1zM4 28h1v1h-1zM5 28h1v1h-1zM6 28h1v1h-1zM7 28h1v1h-1zM8 28h1v1h-1zM12 28h1v1h-1zM17 28h1v1h-1zM19 28h1v1h-1zM23 28h1v1h-1zM24 28h1v1h-1zM25 28h1v1h-1zM26 28h1v1h-1zM28 28h1v1h-1zM30 28h1v1h-1zM32 28h1v1h-1zM33 28h1v1h-1zM2 29h1v1h-1zM8 29h1v1h-1zM10 29h1v1h-1zM12 29h1v1h-1zM14 29h1v1h-1zM15 29h1v1h-1zM17 29h1v1h-1zM18 29h1v1h-1zM19 29h1v1h-1zM20 29h1v1h-1zM22 29h1v1h-1zM23 29h1v1h-1zM24 29h1v1h-1zM25 29h1v1h-1zM26 29h1v1h-1zM30 29h1v1h-1zM31 29h1v1h-1zM32 29h1v1h-1zM2 30h1v1h-1zM4 30h1v1h-1zM5 30h1v1h-1zM6 30h1v1h-1zM8 30h1v1h-1zM10 30h1v1h-1zM11 30h1v1h-1zM12 30h1v1h-1zM13 30h1v1h-1zM15 30h1v1h-1zM16 30h1v1h-1zM17 30h1v1h-1zM18 30h1v1h-1zM24 30h1v1h-1zM26 30h1v1h-1zM27 30h1v1h-1zM28 30h1v1h-1zM29 30h1v1h-1zM30 30h1v1h-1zM31 30h1v1h-1zM33 30h1v1h-1zM2 31h1v1h-1zM4 31h1v1h-1zM5 31h1v1h-1zM6 31h1v1h-1zM8 31h1v1h-1zM10 31h1v1h-1zM13 31h1v1h-1zM16 31h1v1h-1zM17 31h1v1h-1zM20 31h1v1h-1zM23 31h1v1h-1zM24 31h1v1h-1zM25 31h1v1h-1zM26 31h1v1h-1zM27 31h1v1h-1zM30 31h1v1h-1zM32 31h1v1h-1zM33 31h1v1h-1zM34 31h1v1h-1zM2 32h1v1h-1zM4 32h1v1h-1zM5 32h1v1h-1zM6 32h1v1h-1zM8 32h1v1h-1zM10 32h1v1h-1zM15 32h1v1h-1zM17 32h1v1h-1zM18 32h1v1h-1zM25 32h1v1h-1zM26 32h1v1h-1zM27 32h1v1h-1zM28 32h1v1h-1zM29 32h1v1h-1zM2 33h1v1h-1zM8 33h1v1h-1zM11 33h1v1h-1zM13 33h1v1h-1zM15 33h1v1h-1zM16 33h1v1h-1zM17 33h1v1h-1zM21 33h1v1h-1zM22 33h1v1h-1zM23 33h1v1h-1zM30 33h1v1h-1zM32 33h1v1h-1zM2 34h1v1h-1zM3 34h1v1h-1zM4 34h1v1h-1zM5 34h1v1h-1zM6 34h1v1h-1zM7 34h1v1h-1zM8 34h1v1h-1zM10 34h1v1h-1zM12 34h1v1h-1zM13 34h1v1h-1zM17 34h1v1h-1zM19 34h1v1h-1zM24 34h1v1h-1zM25 34h1v1h-1zM26 34h1v1h-1zM28 34h1v1h-1zM29 34h1v1h-1zM31 34h1v1h-1zM33 34h1v1h-1z'];
  const trofeo=t=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 96 96');s.setAttribute('class','tro');s.setAttribute('aria-hidden','true');s.style.cssText='width:'+t+'cqh;height:'+t+'cqh;flex:none';
    s.innerHTML=[[10,10,1],[86,8,.8],[90,52,.55],[8,56,.65]].map((c,i)=>'<g transform="translate('+c[0]+' '+c[1]+') scale('+c[2]+')"><path class="chispa" style="animation-delay:'+i*.55+'s" d="M0-8L2-2 8 0 2 2 0 8-2 2-8 0-2-2z"/></g>').join('')+'<path class="copa" d="M28 14h40v18c0 14-9 24-20 24S28 46 28 32V14z"/><path d="M28 20H16v5c0 10 6 16 15 17M68 20h12v5c0 10-6 16-15 17"/><path d="M48 56v14M38 82h20l-3-12H41l-3 12zM30 82h36"/><path d="M48 24l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z"/>';return s};
  // Mismas reglas que el servidor: lugar = 1 + cuántos tienen más votos.
  const puestos=(ids,n)=>ids.map(id=>({id,votos:n[id]||0})).sort((a,b)=>b.votos-a.votos).map((x,_,l)=>Object.assign(x,{lugar:1+l.filter(y=>y.votos>x.votos).length}));
  const revelar=res=>{if(!res.length||!res[0].votos)return null;let t=res.filter(r=>r.lugar===3);if(!t.length)t=res.filter(r=>r.lugar===2);return t.length?{lugar:t[0].lugar,ids:t.map(r=>r.id),votos:t[0].votos}:null};
  const paso=d=>d.fase==='cerrada'?(d.rev?(d.rev.lugar===3?'Mostrar tercer lugar':'Mostrar segundo lugar'):'Mostrar ganador'):d.fase==='ganador'?(d.indice===d.total?'Terminar la gala':'Premio '+(d.indice+1)):PASOS[d.fase];
  const etapas=fase=>{const n=ETAPAS.findIndex(e=>e[0]===fase);return h('div',{class:'mun-etapas'},ETAPAS.map((e,i)=>h('span',{class:i===n?'ahora':i<n?'ya':''},e[1])))};
  const grafica=d=>{const max=Math.max(1,...d.res.map(r=>r.votos));return h('div',{class:'mun-graf'},d.res.map(r=>{const p=d.noms.find(x=>x.id===r.id);return h('div',{},h('span',{},p?p.nombre:''),h('b',{},r.votos+(r.votos===1?' voto':' votos')),h('i',{},h('u',{style:'width:'+r.votos/max*100+'%'})))}))};
  function escenaDe(o){const res=puestos(o.noms.map(p=>p.id),o.n);return Object.assign(o,{res,rev:revelar(res),ganadores:o.fase==='ganador'&&res[0]&&res[0].votos?o.noms.filter(p=>res.find(r=>r.id===p.id).lugar===1):[]})}
  function datosEscena(){
    const c=D.config,i=D.categorias.findIndex(k=>k.id===c.cat_actual),k=D.categorias[i],v=D.conteo[3]||{};
    return escenaDe({titulo:c.titulo,estado:c.estado,estilo:c.estilo,fase:c.fase,hace:D.hace,cat:k,indice:i+1,total:D.categorias.length,unidos:D.personas.filter(p=>p.unido).map(p=>p.id),caidos:D.personas.filter(p=>p.unido&&p.conectado===false).map(p=>p.id),
      noms:k?k.finalistas.map(persona).filter(Boolean):[],n:k?v[k.id]||{}:{},votaron:k?D.votaron[k.id]||[]:[],gente:D.personas,
      resumen:D.categorias.map(x=>{const m=v[x.id]||{},t=Math.max(0,...Object.values(m)),ids=Object.keys(m).filter(i=>m[i]===t&&persona(i));return t&&ids.length?{nombre:x.nombre,ids}:null}).filter(Boolean)});
  }
  function codigoQR(){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 '+QR[0]+' '+QR[0]);s.setAttribute('class','qr');s.setAttribute('shape-rendering','crispEdges');s.innerHTML='<path d="'+QR[1]+'"/>';return s}
  // En cada premio votan todos menos los nominados.
  const votan=d=>d.gente.filter(p=>!(d.noms||[]).some(n=>n.id===p.id));
  function nodoEscena(){
    // Resumen final en pantallas que van pasando solas: premiados, sin premio y despedida.
    function resumenFinal(d,pon,circulo,relojes){
      const de={};d.resumen.forEach(r=>r.ids.forEach(id=>(de[id]=de[id]||[]).push(r.nombre)));
      const con=d.gente.filter(p=>de[p.id]).sort((a,b)=>de[b.id].length-de[a.id].length||a.nombre.localeCompare(b.nombre)),sin=d.gente.filter(p=>!de[p.id]);
      // Hasta 3 personas o 7 premios por pantalla, para que se alcance a leer.
      const grupos=[];let g=[],n=0;
      con.forEach(p=>{const k=de[p.id].length;if(g.length&&(g.length===3||n+k>7)){grupos.push(g);g=[];n=0}g.push(p);n+=k});if(g.length)grupos.push(g);
      const paginas=grupos.map((l,i)=>[9+l.reduce((a,p)=>a+de[p.id].length,0),()=>[h('div',{class:'eye'},'Resumen de la gala'+(grupos.length>1?' · '+(i+1)+' de '+grupos.length:'')),h('h2',{},i?'Y también ganaron':'Los más premiados'),
        h('div',{class:'palmares'},l.map(p=>h('div',{class:'gan'+(de[p.id].length>4?' mucho':'')},circulo(p),h('b',{},p.nombre),h('small',{},de[p.id].length+(de[p.id].length===1?' premio':' premios')),h('ul',{},de[p.id].map(t=>h('li',{},t))))))]]);
      if(con.length&&sin.length)paginas.push([10,()=>[h('div',{class:'eye'},'Resumen de la gala'),h('h2',{},'Esta vez sin premio'),h('div',{class:'sinp'},sin.map(p=>h('div',{},circulo(p),h('span',{},p.nombre))))]]);
      paginas.push([14,()=>[trofeo(22),h('h1',{},'Gracias por participar en los '+d.titulo),h('h2',{class:'brillo'},'¡Te esperamos en la próxima gala!')]]);
      let i=0;const hoja=h('div',{class:'hoja'});pon(hoja);
      const pasa=()=>{const [seg,arma]=paginas[i];hoja.textContent='';const x=h('div',{class:'dentro pag'},arma());hoja.append(x);
        i=(i+1)%paginas.length;relojes.push(setTimeout(()=>{if(hoja.isConnected)pasa()},seg*1000))};
      pasa();
    }
    const dentro=h('div',{class:'dentro'}),o=h('div',{class:'esc'},dentro);
    let firma='',antes='',relojes=[];
    o.append(h('div',{class:'esquina'},codigoQR(),h('span',{},'¿Se salió? Escaneá')));
    o.ver=d=>{
      pintaEstilo(o,d.estilo);
      o.classList.toggle('en-sala',d.estado!=='envivo'||!d.cat);
      const contar=()=>{
        const enSala=d.estado==='preparando',todos=enSala?d.gente:votan(d),ids=enSala?d.unidos||[]:d.votaron,t=dentro.querySelector('.cuantos'),f=dentro.querySelector('.faltan');
        const caidos=(d.caidos||[]).filter(i=>todos.some(p=>p.id===i));
        if(t)t.textContent=ids.length+' de '+todos.length+(enSala?' en la sala':' ya votaron')+(caidos.length?' · '+caidos.length+(caidos.length===1?' desconectado':' desconectados'):'');
        const pend=todos.filter(p=>!ids.includes(p.id)).map(p=>p.nombre+(caidos.includes(p.id)?' (desconectado)':''));
        if(f)f.textContent=pend.length?'Faltan: '+pend.join(', '):enSala?'¡Ya están todos!':'¡Ya votaron todos!';
        dentro.querySelectorAll('.q').forEach(q=>{q.classList.toggle('ok',ids.includes(q.dataset.id));q.classList.toggle('off',caidos.includes(q.dataset.id))})};
      const caritas=()=>h('div',{class:'quienes'},(d.estado==='preparando'?d.gente:votan(d)).map(p=>h('span',{class:'q','data-id':p.id},h('i',{},p.foto?h('img',{src:p.foto,alt:''}):(p.nombre[0]||'?').toUpperCase()),h('small',{},p.nombre))));
      const f=JSON.stringify([d.titulo,d.estado,d.fase,d.cat&&[d.cat.id,d.cat.nombre],d.noms.map(p=>[p.id,p.nombre,p.foto]),d.ganadores.map(p=>p.id),d.fase==='ganador'||d.fase==='tercero'?d.res:0,d.estado==='cerrada'?d.resumen:0]);
      if(f===firma){contar();return}firma=f;
      // Cortina con trofeo al cambiar de paso.
      const marca=[d.estado,d.fase,d.cat&&d.cat.id].join(),cambio=antes&&marca!==antes&&d.estado==='envivo';antes=marca;
      relojes.forEach(clearTimeout);relojes=[];o.querySelectorAll('.mun-telon,.munc').forEach(x=>x.remove());
      const t=cambio?(d.fase==='espera'?Math.max(1.6,5-(d.hace||0)/1000):d.fase==='ganador'?2.8:d.fase==='tercero'?2.2:1.6):0;
      if(t){const presenta=d.fase==='espera',msg=presenta?'Premio '+d.indice:d.fase==='tercero'?'Y en '+(d.rev&&d.rev.lugar===2?'segundo':'tercer')+' lugar…':{votando:'Se abre la votación',cerrada:'Cerrando la votación',ganador:'Y el premio es para…'}[d.fase];
        const telon=h('div',{class:'mun-telon'+(presenta?' premio':''),style:'--t:'+t+'s'},trofeo(24),h('b',{},msg),presenta?h('p',{},d.cat.nombre):null);o.append(telon);relojes.push(setTimeout(()=>telon.remove(),t*1000+100))}
      const del=t?t*.82:0;o.style.setProperty('--del',del+'s');
      dentro.textContent='';o.classList.toggle('muchos',d.noms.length>4);
      const pon=(...k)=>dentro.append(...k);
      const circulo=p=>h('div',{class:'c'},p.foto?h('img',{src:p.foto,alt:''}):(p.nombre[0]||'?').toUpperCase());
      o.classList.toggle('votando',d.fase==='votando');o.classList.remove('presenta');
      const n=(p,i,cls)=>h('div',{class:'n'+(cls?' '+cls:''),style:'animation-delay:'+(del+i*.3)+'s'},circulo(p),h('span',{},p.nombre));
      const fila=(l,cls)=>h('div',{class:'noms'},l.map((p,i)=>n(p,i,cls)));
      if(d.estado==='cerrada'){resumenFinal(d,pon,circulo,relojes);return}
      if(d.estado!=='envivo'||!d.cat){
        const qr=codigoQR();
        pon(h('h1',{},d.titulo),h('div',{class:'entrada'},qr,h('div',{},trofeo(14),h('div',{class:'eye'},'Entren desde su celular'),h('h2',{class:'brillo'},'¿Quién sos? Elegí tu nombre'),h('small',{},'munozawards.jorgedamartinez20.workers.dev'))),h('h2',{class:'cuantos'},''),caritas(),h('div',{class:'faltan'},''));contar();return}
      const largo=d.cat.nombre.length;
      pon(h('div',{class:'eye'},'Premio '+d.indice+' de '+d.total),h('h1',{class:largo>140?'muylargo':largo>60?'largo':null},d.cat.nombre),h('div',{class:'raya'}));
      if(!d.noms.length){pon(h('h2',{},'Este premio aún no tiene nominados'));return}
      o.classList.toggle('presenta',d.fase==='espera');
      if(d.fase==='espera'){
        const azar=s=>{let n=7;for(const c of s)n=(n*31+c.charCodeAt(0))%100003;return n},l=[...d.noms].sort((a,b)=>azar(d.cat.id+a.id)-azar(d.cat.id+b.id));
        pon(h('h2',{class:'brillo'},'Los nominados son…'),h('div',{class:'trio'+(l.length===2?' dos':'')},l.map((p,i)=>h('div',{class:'nomi',style:'--t:'+(5.6+i*1.8-(d.hace||0)/1000).toFixed(2)+'s;--f:'+(-i*1.3)+'s'},h('div',{class:'giro'},h('div',{class:'c incog'},'?'),circulo(p)),h('b',{},p.nombre)))))}
      else if(d.fase==='votando')pon(fila(d.noms),h('h2',{class:'cuantos'},''),caritas(),h('div',{class:'faltan brillo'},''));
      else if(d.fase==='cerrada')pon(trofeo(30),h('h2',{},'Contando los votos…'),h('div',{class:'linea'},h('i')));
      else if(d.fase==='tercero'&&d.rev){const q=d.rev.ids.map(persona).filter(Boolean);
        pon(h('div',{class:'eye'},(d.rev.lugar===3?'Tercer':'Segundo')+' lugar'),fila(q,'gana'),h('h2',{},d.rev.votos+(d.rev.votos===1?' voto':' votos')))}
      else{
        if(!d.ganadores.length){pon(h('h2',{},'Nadie votó en este premio'));return}
        const persona3=r=>persona(r.id)||d.noms.find(x=>x.id===r.id);
        const col=(r,i)=>{if(!r)return h('span');const p=persona3(r);return h('div',{class:'l'+Math.min(r.lugar,3),style:'animation-delay:'+(del+[.7,1.4,.1][i])+'s'},circulo(p),h('b',{},p.nombre),h('small',{},r.votos+(r.votos===1?' voto':' votos')),h('em',{},String(r.lugar)))};
        pon(h('div',{class:'eye'},d.ganadores.length>1?'Empate':'Y el ganador es'),h('div',{class:'podio'},[d.res[1],d.res[0],d.res[2]].map(col)));
        const tonos=['var(--ac)','var(--ac)','var(--ac2)','#fff','#ff8fab','#7ee0c3','#8fb8ff'],azar=(x,y)=>x+Math.random()*(y-x);
        const papel=(cls,css,dur)=>{const s=h('span',{class:cls,style:'background:'+tonos[Math.floor(azar(0,tonos.length))]+';'+css});o.append(s);relojes.push(setTimeout(()=>s.remove(),dur*1000))};
        // dos cañones desde las esquinas y luego tres lluvias
        for(let i=0;i<120;i++){const izq=i%2,w=del+1.2+azar(0,.35);papel('munc canon',(izq?'left:0;':'right:0;')+'--x:'+(izq?'':'-')+azar(8,62)+'cqw;--y:-'+azar(35,108)+'cqh;animation-delay:'+w+'s',w+3.4)}
        for(let i=0;i<210;i++){const w=del+1.4+Math.floor(i/70)*2+azar(0,1.8);papel('munc','left:'+azar(0,100)+'%;animation-delay:'+w+'s;animation-duration:'+azar(2.8,4.2)+'s',w+4.4)}
      }
      contar();
    };
    return o;
  }
  const avanzar=()=>{const c=D.config;return c.estado==='envivo'?hacer('avanzar',{cat:c.cat_actual,fase:c.fase}):hacer('vivo_ir')};
  let sonido=null;
  let subida={estado:'',pct:0,msg:''};
  const tarjetas=new Set();
  const avisoSalir=ev=>{ev.preventDefault();ev.returnValue=''};
  function estadoMusica(){
    const caja=h('div',{class:'mun-sub',role:'status','aria-live':'polite'}),texto=h('b',{}),barra=h('i',{}),riel=h('div',{class:'riel'},barra);caja.append(texto,riel);
    const ver=()=>{const e=subida.estado,lista=!!D.config.musica;
      caja.className='mun-sub '+(e||(lista?'lista':'nada'));
      texto.textContent=e==='subiendo'?'⬆ Subiendo… '+subida.pct+'% · no cerrés esta pantalla':e==='guardando'?'Guardando…':e==='error'?'✕ No se subió: '+subida.msg:lista?'✓ Música subida y lista':'Todavía no hay música';
      riel.hidden=e!=='subiendo'&&e!=='guardando';barra.style.width=subida.pct+'%'};
    tarjetas.forEach(f=>{if(!f.caja.isConnected)tarjetas.delete(f)});ver.caja=caja;tarjetas.add(ver);ver();return caja;
  }
  const marca=s=>{Object.assign(subida,s);tarjetas.forEach(f=>f())};
  const ponerParte=(url,tipo,trozo,avance)=>new Promise((ok,mal)=>{
    const x=new XMLHttpRequest();x.open('PUT',url);x.setRequestHeader('Content-Type',tipo);
    x.upload.onprogress=ev=>avance(ev.loaded);
    x.onload=()=>x.status<300?ok():mal(new Error('el servidor no aceptó el audio. Probá de nuevo.'));
    x.onerror=x.onabort=()=>mal(new Error('se cortó la conexión. Probá de nuevo.'));x.send(trozo)});
  // Si la canción se subió en partes, se juntan aquí antes de sonar.
  let armada={u:'',src:null};
  function fuenteMusica(u){
    if(armada.u===u&&armada.src)return armada.src;
    const partes=u.split('\n');
    const src=partes.length<2?Promise.resolve(u):Promise.all(partes.map(p=>fetch(p).then(r=>{if(!r.ok)throw new Error('No se pudo cargar la música');return r.blob()})))
      .then(l=>URL.createObjectURL(new Blob(l,{type:l[0].type||'audio/mpeg'})));
    armada={u,src};src.catch(()=>{armada={u:'',src:null}});return src;
  }
  const volumen=()=>{try{const v=parseFloat(localStorage.getItem('mun_vol'));return v>=0&&v<=1?v:.5}catch(e){return .5}};
  function pantalla(){
    const esc=nodoEscena(),o=h('div',{class:'mung',role:'dialog','aria-label':'Pantalla principal',tabindex:'0'},esc);
    let luz=null;const despierta=async()=>{try{luz=await navigator.wakeLock.request('screen')}catch(e){}};
    const salir=()=>{o.remove();oyentes.delete(ver);if(sonido){sonido.pause();sonido=null}document.removeEventListener('keydown',tecla);if(luz)luz.release().catch(()=>{});if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})};
    const tecla=ev=>{if(document.querySelector('.munm'))return;if(ev.key==='Escape')salir();else if(ev.key==='m'||ev.key==='M')nota.click();else if(['ArrowRight',' ','Enter','PageDown'].includes(ev.key)&&D.config.estado!=='cerrada'){if(ev.target.closest&&ev.target.closest('.mandos'))return;ev.preventDefault();avanzar()}};
    const sig=h('button',{type:'button',onclick:()=>{avanzar();o.focus()}});
    const nota=h('button',{type:'button','aria-label':'Música',onclick:()=>{if(!sonido)return;if(sonido.paused)sonido.play().catch(()=>{});else sonido.pause();pintaNota()}});
    const vol=h('input',{type:'range',min:'0',max:'1',step:'0.05','aria-label':'Volumen de la música',value:String(volumen()),oninput:ev=>{if(sonido)sonido.volume=+ev.target.value;try{localStorage.setItem('mun_vol',ev.target.value)}catch(e){}}});
    const pintaNota=()=>{const hay=!!D.config.musica;nota.hidden=vol.hidden=!hay;nota.textContent=!sonido||!sonido.src?'Cargando música…':sonido.paused?'▶ Música':'❚❚ Música'};
    const suena=()=>{const u=D.config.musica||'';if(sonido&&sonido.dataset.u!==u){sonido.pause();sonido=null}
      if(u&&!sonido){const s=sonido=new Audio();s.dataset.u=u;s.loop=true;s.volume=volumen();s.onplay=s.onpause=pintaNota;
        const toca=x=>{if(sonido!==s)return;s.src=x;s.play().catch(()=>{});pintaNota()};
        // Con una sola parte suena de inmediato, dentro del mismo toque.
        if(u.includes('\n'))fuenteMusica(u).then(toca).catch(e=>{if(sonido===s)sonido=null;ctx.toast(e.message)});else toca(u)}
      pintaNota()};
    o.append(h('div',{class:'mandos'},vol,nota,sig,h('button',{type:'button',onclick:salir},'Salir')));
    const luzSig=()=>{if(!D)return;const s=listo(datosEscena());sig.classList.toggle('si',s.ok);sig.classList.toggle('no',!s.ok);sig.title=s.msg};
    const tic=setInterval(()=>{if(!o.isConnected){clearInterval(tic);return}luzSig()},500);
    const ver=()=>{haceAhora();const c=D.config,d=datosEscena(),_=pintaEstilo(o,c.estilo);suena();esc.ver(d);sig.textContent=c.estado==='envivo'&&d.cat?paso(d):'Empezar la gala';sig.hidden=c.estado==='cerrada'};
    document.body.append(o);document.addEventListener('keydown',tecla);oyentes.add(ver);ver();seguir();o.focus();despierta();
    if(o.requestFullscreen)o.requestFullscreen().catch(()=>{});
  }
  /* ---------- semáforo: solo avisa, nunca bloquea ---------- */
  let ultimoD=null,llego=0;
  const haceAhora=()=>{if(D!==ultimoD){ultimoD=D;llego=performance.now()}return (D.hace||0)+performance.now()-llego};
  function listo(d){
    const estado=D.config.estado,caidos=d.caidos||[];
    if(estado!=='envivo'||!d.cat){const n=d.gente.filter(p=>!d.unidos.includes(p.id)||caidos.includes(p.id)).length;return {ok:!n,msg:n?'Esperando · faltan '+n+' en la sala':'Listo · ya están todos'}}
    if(d.fase==='votando'){
      const base=d.unidos.length?votan(d).filter(p=>d.unidos.includes(p.id)):votan(d),n=base.filter(p=>!d.votaron.includes(p.id)).length;
      return {ok:!n,msg:n?'Esperando votos · faltan '+n:'Listo · ya votaron todos'}}
    // Lo que dura la animación de cada paso, en segundos.
    const dura=d.fase==='espera'?(d.noms.length?5.6+(d.noms.length-1)*1.8+1.6:5):d.fase==='cerrada'?2:d.fase==='tercero'?4:9;
    const falta=Math.ceil(dura-haceAhora()/1000);
    return {ok:falta<=0,msg:falta>0?(d.fase==='espera'?'Presentando nominados… ':'Animación en pantalla… ')+falta+' s':'Listo para avanzar'};
  }
  /* ---------- control ---------- */
  const cajaCtl=h('div',{class:'dgrid'});
  let firmaCtl='',semaforo=null,ticCtl=0;
  const encender=()=>{if(!semaforo||!D)return;const s=listo(datosEscena());semaforo.classList.toggle('si',s.ok);semaforo.textContent=s.msg};
  function verControl(){
      if(!cajaCtl.isConnected){oyentes.delete(verControl);clearInterval(ticCtl);ticCtl=0;return}
      haceAhora();const d=datosEscena(),c=D.config;
      const f=JSON.stringify([c.estado,c.cat_actual,c.fase,d.votaron.length,d.res,d.unidos,d.caidos,D.categorias.map(k=>[k.id,k.nombre,k.finalistas.length]),d.gente.length]);
      if(f===firmaCtl){encender();return}firmaCtl=f;const y=window.scrollY;cajaCtl.textContent='';
      const carta=(w,s)=>h('div',{class:'card dp '+w},s);
      semaforo=h('div',{class:'mun-listo',role:'status'});
      const principal=(t,fn)=>{const b=eb(t,'check',fn,'btn-gold');b.style.cssText='width:100%;justify-content:center;font-size:1.05rem;padding:15px;margin-top:12px';return b};
      if(c.estado==='envivo'&&d.cat){
        const faltan=votan(d).filter(p=>!d.votaron.includes(p.id)).map(p=>p.nombre);
        cajaCtl.append(carta('w12',sec(d.cat.nombre,'Premio '+d.indice+' de '+d.total,etapas(c.fase),
          h('div',{class:'fc-tags'},h('span',{class:'tag confirmada'},FASES[c.fase])),
          semaforo,principal(paso(d),avanzar),
          d.caidos.length?h('small',{style:'color:#b3261e'},'⚠ Desconectados: '+d.gente.filter(p=>d.caidos.includes(p.id)).map(p=>p.nombre).join(', ')):null,
          h('div',{class:'fc-acts'},c.fase==='cerrada'?eb('Reabrir votación','refresh',()=>hacer('reabrir')):null,
            eb('Repetir esta','repeat',()=>{if(confirm('¿Borrar los votos de esta categoría y repetirla?'))hacer('repetir',{cat:d.cat.id})}),
            eb('Pausar','hourglass',()=>{if(confirm('¿Pausar la gala? Los votos se conservan.'))hacer('estado',{estado:'preparando'})})))));
        cajaCtl.append(carta('w6',sec('Cómo van los votos','Solo tú lo ves. '+d.votaron.length+' de '+votan(d).length+' ya votaron.',grafica(d),faltan.length&&c.fase==='votando'?h('small',{class:'muted'},'Faltan: '+faltan.join(', ')):null)));
      }else{
        const lista=(t,l)=>carta('w6',sec(t+' ('+l.length+')',null,h('div',{class:'mun-gr'},l.map(p=>h('div',{class:'mun-p','aria-pressed':String(t==='Ya entraron')},av(p),h('span',{},p.nombre+(d.caidos.includes(p.id)?' (desconectado)':'')),h('i',{},'✓'))))));
        cajaCtl.append(carta('w12',sec(ESTADOS[c.estado].replace(/^\S+ /,''),d.unidos.length+' de '+d.gente.length+' en la sala de espera.',etapas('sala'),semaforo,principal('Empezar la gala',()=>hacer('vivo_ir')),
          h('div',{class:'fc-acts'},eb('Vaciar sala','refresh',()=>{if(confirm('¿Vaciar la sala? Cada quien vuelve a entrar.'))hacer('vaciar_sala')})))),
          lista('Ya entraron',d.gente.filter(p=>d.unidos.includes(p.id))),lista('Faltan',d.gente.filter(p=>!d.unidos.includes(p.id))));
      }
      cajaCtl.append(carta('w12',sec('Orden de los premios','Toca uno para saltar a él.',h('div',{class:'plist',style:'margin-top:8px'},D.categorias.map((k,i)=>
        h('div',{class:'prow',onclick:()=>{if(confirm('¿Ir a «'+k.nombre+'»?'))hacer('vivo_ir',{cat:k.id})}},h('span',{style:'flex:1;min-width:0'},(i+1)+'. '+k.nombre),
          h('span',{class:'tag '+(k.id===c.cat_actual?'completada':D.votaron[k.id]?'confirmada':'')},k.id===c.cat_actual?'Ahora':D.votaron[k.id]?'Votado':k.finalistas.length+' nom.')))))));
      encender();window.scrollTo(0,y);
  }
  function control(){seg='ctl';q='';pintar();cajaCtl.scrollIntoView({behavior:'smooth',block:'start'})}
  /* ---------- vista previa: ensayo de todo el recorrido, sin guardar nada ---------- */
  function vistaPrevia(){
    const demo=D.personas.length<3;
    const gente=demo?['Ana','Beto','Carla','Diego','Elena','Fer'].map((n,i)=>({id:'d'+i,nombre:n,foto:null})):D.personas;
    let cats=D.categorias.map(k=>({id:k.id,emoji:k.emoji,nombre:k.nombre,noms:k.finalistas.filter(i=>gente.some(p=>p.id===i))})).filter(k=>k.noms.length);
    const inventadas=!cats.length;
    if(inventadas)cats=D.categorias.slice(0,3).map(k=>({id:k.id,emoji:k.emoji,nombre:k.nombre,noms:gente.slice(0,3).map(p=>p.id)}));
    if(!cats.length){ctx.toast('Agrega un premio primero');return}
    let i=0,fase='espera',fin=false,votos={},auto=false,goteo=0,tAuto=0,cerrado=false,enSala=true,unidos=[],yo=null,ronda=0,hechos=[],desde=Date.now();
    const suplente=(gente.find(p=>!cats[0].noms.includes(p.id))||gente[0]).id;
    const esc=nodoEscena(),marco=h('iframe',{src:'munoz-vista.html?vista=1&t='+Date.now(),title:'Así se ve en el teléfono'});
    const sig=h('button',{type:'button',class:'btn btn-gold btn-sm'}),todo=h('button',{type:'button',class:'btn btn-ghost btn-sm'});
    const linea=h('div',{style:'width:100%'}),panelMod=h('div',{class:'card dp',style:'text-align:left'});
    const cuenta=()=>{const n={};Object.values(votos).forEach(x=>n[x]=(n[x]||0)+1);return n};
    const datos=()=>{const k=cats[i],c=D.config;return escenaDe({titulo:c.titulo,estado:enSala?'preparando':fin?'cerrada':'envivo',unidos,estilo:c.estilo,fase,hace:Date.now()-desde,cat:k,indice:i+1,total:cats.length,
      noms:k.noms.map(id=>gente.find(p=>p.id===id)),n:cuenta(),votaron:Object.keys(votos),gente,resumen:fin?hechos:[]})};
    const votoDe=p=>{const op=cats[i].noms;if(!op.includes(p)&&op.length)votos[p]=op[Math.random()<.5?0:Math.floor(Math.random()*op.length)]};
    const pintaV=()=>{
      const d=datos(),k=cats[i],c=D.config;
      esc.ver(d);
      if(marco.contentWindow)marco.contentWindow.postMessage({tipo:'mun',ronda,auto:auto&&!yo?suplente:undefined,D:{config:{titulo:c.titulo,estado:d.estado,estilo:c.estilo,pedir_codigo:false,cierre:null},personas:gente.map(p=>({id:p.id,nombre:p.nombre,foto:p.foto,unido:unidos.includes(p.id)})),categorias:cats,
        resumen:d.resumen,vivo:fin||enSala?undefined:{votaron:fase==='votando'?Object.keys(votos):undefined,cat:{id:k.id,emoji:k.emoji,nombre:k.nombre},fase,hace:Date.now()-desde,nominados:k.noms,indice:i+1,total:cats.length,ya:!!votos[yo],ganadores:d.ganadores.map(p=>p.id),resultados:fase==='ganador'?d.res:undefined,revelado:fase==='tercero'?d.rev:undefined}}},location.origin);
      linea.textContent='';linea.append(etapas(enSala?'sala':fin?'ganador':fase));
      panelMod.textContent='';panelMod.append(h('h3',{},'Lo que ve el moderador'),h('small',{class:'muted'},enSala?unidos.length+' de '+gente.length+' en la sala':d.votaron.length+' de '+votan(d).length+' ya votaron'),enSala?'':grafica(d));
      sig.textContent=enSala?'Empezar la gala':fin?'Empezar de nuevo':paso(d);todo.textContent=auto?'Detener':'Ver todo solo';
    };
    const parar=()=>{clearInterval(goteo);goteo=0};
    const seguirAuto=()=>{clearTimeout(tAuto);if(!auto)return;tAuto=setTimeout(()=>{if(fin){auto=false;pintaV();return}avanza()},enSala?Math.max(6000,gente.length*450+2000):fase==='votando'?Math.max(6000,gente.length*550+2500):fase==='ganador'?8000:fase==='espera'?13000:5000)};
    const llegan=()=>{parar();unidos=yo?[yo]:[];goteo=setInterval(()=>{if(!o.isConnected){parar();return}const f=gente.find(p=>!unidos.includes(p.id)&&p.id!==suplente);if(!f){parar();return}unidos=[...unidos,f.id];pintaV()},900)};
    const avanza=()=>{
      parar();
      if(enSala){enSala=false;unidos=gente.map(p=>p.id)}
      else if(fin){hechos=[];fin=false;i=0;fase='espera';votos={};enSala=true;llegan()}
      else if(fase==='espera'){fase='votando';
        // Los votos van llegando uno por uno, como en la gala.
        goteo=setInterval(()=>{if(!o.isConnected){parar();return}const f=gente.find(p=>!votos[p.id]&&!cats[i].noms.includes(p.id)&&(auto||p.id!==yo));if(!f){parar();return}votoDe(f.id);pintaV()},550)}
      else if(fase==='votando'){gente.forEach(p=>{if(p.id!==yo&&!votos[p.id])votoDe(p.id)});fase='cerrada'}
      else if(fase==='cerrada')fase=datos().rev?'tercero':'ganador';
      else if(fase==='tercero')fase='ganador';
      else{const gan=datos().ganadores.map(p=>p.id);if(gan.length)hechos.push({nombre:cats[i].nombre,ids:gan});votos={};fase='espera';if(i<cats.length-1)i++;else fin=true}
      if(fase==='espera'&&!enSala)desde=Date.now();
      pintaV();seguirAuto();
    };
    sig.onclick=()=>{auto=false;clearTimeout(tAuto);avanza()};
    todo.onclick=()=>{auto=!auto;if(auto){hechos=[];fin=false;i=0;fase='espera';votos={};enSala=true;llegan();pintaV();seguirAuto()}else{clearTimeout(tAuto);pintaV()}};
    const oir=ev=>{if(cerrado||ev.origin!==location.origin||ev.source!==marco.contentWindow||!ev.data)return;const m=ev.data;
      if(m.tipo==='mun-voto')votos[m.votante]=m.nominado;
      else if(m.tipo==='mun-entrar'){yo=m.votante;if(!unidos.includes(yo))unidos=[...unidos,yo]}
      else if(m.tipo==='mun-salir'){unidos=unidos.filter(x=>x!==m.votante);yo=null}
      pintaV()};
    addEventListener('message',oir);
    // Volver al inicio para elegir otra persona y repetir todo.
    const otra=()=>{ronda++;yo=null;auto=false;clearTimeout(tAuto);parar();hechos=[];fin=false;i=0;fase='espera';votos={};enSala=true;llegan();pintaV()};
    const pendientes=Object.keys(borradores).length;
    const o=modal(h('h2',{},'Vista previa'),h('p',{class:'muted'},'Ensayo completo: no guarda nada. En el teléfono elegí quién sos y seguí todo el recorrido.'+(inventadas?' Todavía no hay nominados guardados, así que se muestran de ejemplo.':'')+(pendientes?' Ojo: tienes premios sin guardar y aquí no salen.':'')),
      h('div',{class:'fila',style:'justify-content:center'},sig,todo,h('button',{type:'button',class:'btn btn-ghost btn-sm',onclick:otra},'Empezar como otra persona'),h('button',{type:'button',class:'btn btn-ghost btn-sm',onclick:()=>{cerrado=true;auto=false;parar();clearTimeout(tAuto);o.remove();removeEventListener('message',oir)}},'Cerrar')),
      linea,h('div',{class:'vista'},h('div',{class:'izq'},h('div',{class:'tv'},esc),panelMod),marco));
    o.firstChild.style.width='min(1080px,100%)';llegan();pintaV();
  }

  function pintar(){
    if(!root||!D)return;const c=D.config,y=window.scrollY,activo=document.activeElement&&document.activeElement.classList.contains('fc-q');root.textContent='';
    
    root.append(h('div',{class:'dh'},h('div',{},h('h1',{},'Muñoz Awards'),h('p',{class:'muted'},'Gala familiar: participantes, premios y votación. Aparte de Faro.')),
      eb(seg==='cats'?'Agregar premio':'Agregar','plus',agregar,'btn-gold')));

    const gala=h('div',{class:'card dp w12'},
      h('div',{class:'mun-cab'},h('div',{},h('h3',{},'La gala'),h('small',{class:'muted'},'Un solo enlace para todos, sin login: '+PUBLICO.replace('https://','')+' · '+D.personas.filter(p=>p.unido).length+' de '+D.personas.length+' en la sala')),h('span',{class:'tag '+(c.estado==='envivo'?'confirmada':c.estado==='preparando'?'pendiente':'completada')},ESTADOS[c.estado].replace(/^\S+ /,''))),
      h('div',{class:'mun-bts'},eb('Pantalla principal','image',pantalla,'btn-gold'),eb('Control','sliders',control,'btn-gold'),eb('Vista previa','eye',vistaPrevia),
        eb('Copiar enlace','link',()=>navigator.clipboard.writeText(PUBLICO).then(()=>ctx.toast('Enlace copiado'))),
        h('a',{class:'btn btn-ghost btn-sm',href:PUBLICO,target:'_blank',rel:'noopener'},'Abrir enlace'),eb('Actualizar','refresh',()=>hacer('panel'))));
    root.append(h('div',{class:'dgrid'},gala));

    const sg=h('div',{class:'seg',role:'group','aria-label':'Sección'});
    [['gente','Participantes '+D.personas.length],['cats','Premios '+D.categorias.length],['ctl','Control'],['aju','Ajustes']].forEach(([k,t])=>sg.append(h('button',{type:'button','aria-pressed':String(seg===k),onclick:()=>{seg=k;q='';pintar()}},t)));
    const busca=h('input',{class:'fc-q',type:'search',placeholder:'Buscar…','aria-label':'Buscar',value:q,style:'max-width:300px;flex:1 1 200px'});
    root.append(h('div',{class:'mun-bar'},sg,seg==='aju'||seg==='ctl'?null:busca,h('span',{class:'muted mun-sin',style:'font-size:.85rem'},sinNominados())));
    const g=h('div',{class:'dgrid'});root.append(g);
    const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const vacio=(t,s)=>h('div',{class:'card dp w12'},h('h3',{},t),h('p',{class:'muted'},s));
    const lista=()=>{
      g.textContent='';const t=norm(q);
      if(seg==='ctl'){
        g.append(cajaCtl);cajaCtl.className='dgrid mun-ctl';cajaCtl.style.gridColumn='1/-1';oyentes.add(verControl);verControl();seguir();if(!ticCtl)ticCtl=setInterval(encender,500);
      }else if(seg==='gente'){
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
        const archivo=h('input',{type:'file',accept:'audio/*,.mp3,.m4a,.aac,.wav,.ogg',hidden:true,onchange:async ev=>{
          const f=ev.target.files[0];if(!f)return;const ext=f.name.split('.').pop().toLowerCase();
          const tipo=f.type||({mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',wav:'audio/wav',ogg:'audio/ogg'})[ext];
          const PARTE=45*1024*1024,total=Math.ceil(f.size/PARTE),rutas=[];ev.target.value='';
          if(subida.estado==='subiendo'||subida.estado==='guardando')return;
          let luz=null;try{luz=await navigator.wakeLock.request('screen')}catch(e){}
          window.addEventListener('beforeunload',avisoSalir);marca({estado:'subiendo',pct:0,msg:''});
          try{
            for(let n=0;n<total;n++){
              const s=await api('musica_subir',{ext}),trozo=f.slice(n*PARTE,(n+1)*PARTE,tipo);
              await ponerParte(s.url,tipo,trozo,van=>marca({pct:Math.min(99,Math.floor((n*PARTE+van)/f.size*100))}));
              rutas.push(s.ruta);
            }
            marca({estado:'guardando',pct:100});
            if(!await hacer('musica_guardar',{rutas},'Música lista'))throw new Error('no se pudo guardar. Probá de nuevo.');
            marca({estado:''})}
          catch(e){marca({estado:'error',msg:e.message});ctx.toast('No se subió la música')}
          window.removeEventListener('beforeunload',avisoSalir);if(luz)luz.release().catch(()=>{})}});
        g.append(h('div',{class:'card dp w12'},h('h3',{},'Música de la pantalla'),h('p',{class:'muted'},'Suena en bucle desde la Pantalla principal, sin mostrar el nombre. En los teléfonos no suena.'),
          estadoMusica(),
          h('div',{class:'mun-bts'},archivo,eb(c.musica?'Cambiar música':'Subir música','plus',()=>archivo.click(),'btn-gold'),
            c.musica?eb('Quitar','trash',()=>{if(confirm('¿Quitar la música?'))hacer('musica_guardar',{rutas:[]},'Música quitada')},'btn-red'):null)));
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
