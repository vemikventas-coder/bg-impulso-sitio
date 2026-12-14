/* Nogal Bienes Raíces: datos y piezas compartidas de las demos. TODO es de muestra. */
document.documentElement.classList.add('js');
const F={e1:'1707190205120-228c6656086c',e2:'1707189855423-83548a34cd59',e3:'1707189856923-46dd41ea2bdc',e4:'1777305153838-4207eec294f6',e5:'1635108201018-94bbbfac4a79',e6:'1707190205530-ca42118cb43f',e7:'1707190205232-021701d343a9',e8:'1707190205003-a0e210376dcf',e9:'1580587771525-78b9dba3b914',e10:'1748063578185-3d68121b11ff',e11:'1706808849780-7a04fbac83ef',e12:'1757524492552-d47a66a2b63e',e13:'1706808849777-96e0d7be3bb7',e14:'1628744448840-55bdb2497bd4',e15:'1513584684374-8bab748fbf90',e16:'1756706718604-ef4af3970e33',e17:'1771366260867-7e07094579d7',e18:'1600596542815-ffad4c1539a9',e19:'1783125127199-860da9744dcc',e20:'1613977257363-707ba9348227',e21:'1627141234469-24711efb373c',e22:'1783125127341-81112b795c23',
  i23:'1598928506311-c55ded91a20c',i24:'1618221195710-dd6b41faaea6',i25:'1613545325278-f24b0cae1224',i26:'1628744876497-eb30460be9f6',i27:'1758448511322-8bfc73daf606',i28:'1560448204-e02f11c3d0e2',
  k29:'1722605090433-41d1183a792d',k30:'1628745277862-bc0b2d68c50c',k31:'1668026694348-b73c5eb5e299',k32:'1649083048428-3d8ed23a3ce0',k33:'1759147960461-b74a7e9a75d4',
  a34:'1624204386084-dd8c05e32226',a35:'1512845296467-183ccf124347',a36:'1747555094127-9a922d56a64c',a37:'1571236673892-13d222da2019',a38:'1676680071181-0a0b45968d23',
  v39:'1524813686514-a57563d77965',v40:'1513880989635-6eb491ce7f5b',v41:'1776149420560-3e0ab05a0eac',v42:'1776971059590-c5a4880b8244',v43:'1776971059447-686323a4ea73',v44:'1772326281137-b617cbf77c5f',
  g45:'1770199105692-9e52ff137cad',g46:'1780733064206-4f200e41daa8',g47:'1647580427155-0483906cb9de',g48:'1621313212189-0e4447e1e25b',g49:'1780733066188-6586795a6da7',
  d50:'1758448755969-8791367cf5c5',d51:'1699869653495-fe26f4c70b3e',d52:'1648634158203-199accfd7afc',d53:'1642541070065-3912f347e7c6',d54:'1613685703237-6628de38ddb7'};
const U=(k,w=1200,h=800)=>`https://images.unsplash.com/photo-${F[k]}?w=${w}&h=${h}&fit=crop&q=70&auto=format`;
const P=[
 {id:'N-101',tipo:'Casa',t:'Casa en Zona Esmeralda',z:'Atizapán de Zaragoza',op:'Venta',p:12900000,r:4,b:4.5,m:420,te:600,ll:[19.553,-99.29],f:['e9','i24','k30','d50'],tag:'Nueva',ag:0,x:'Tres niveles con jardín, terraza techada y cuarto de servicio. Vigilancia las 24 horas y tres lugares de estacionamiento.'},
 {id:'N-102',tipo:'Casa',t:'Residencia en Condado de Sayavedra',z:'Atizapán de Zaragoza',op:'Venta',p:18500000,r:5,b:5,m:610,te:1000,ll:[19.585,-99.3],f:['e10','i23','k29','d51'],ag:0,x:'Doble altura en la sala, estudio, cava y jardín de 500 m² con vista al bosque. Acceso controlado.'},
 {id:'N-103',tipo:'Casa',t:'Casa en Lomas Verdes',z:'Naucalpan',op:'Venta',p:7450000,antes:7900000,r:3,b:3,m:280,te:320,ll:[19.512,-99.265],f:['e15','i28','k32','d54'],tag:'Bajó de precio',ag:0,x:'Calle cerrada, cocina renovada y cuarto de televisión. A cinco minutos de Periférico.'},
 {id:'N-104',tipo:'Departamento',t:'Departamento en Polanco',z:'Miguel Hidalgo, CDMX',op:'Venta',p:14200000,r:3,b:3,m:210,te:0,ll:[19.433,-99.195],f:['a34','i27','k33','d52'],ag:1,x:'Piso 9 con balcón corrido, dos lugares de estacionamiento, bodega y gimnasio en el edificio.'},
 {id:'N-105',tipo:'Departamento',t:'Departamento en Interlomas',z:'Huixquilucan',op:'Renta',p:38000,r:2,b:2,m:140,te:0,ll:[19.397,-99.283],f:['a35','i26','k31','d53'],ag:1,x:'Amueblado, con alberca, área de trabajo compartido y seguridad. Mantenimiento incluido.'},
 {id:'N-106',tipo:'Casa',t:'Casa en Bosques del Lago',z:'Cuautitlán Izcalli',op:'Venta',p:5300000,r:3,b:2.5,m:220,te:250,ll:[19.63,-99.245],f:['e17','i25','k32','d54'],tag:'Nueva',ag:2,x:'Recién remodelada, con jardín trasero y cochera para dos autos. A unos pasos del lago.'},
 {id:'N-107',tipo:'Casa',t:'Casa en Ciudad Satélite',z:'Naucalpan',op:'Venta',p:8900000,r:4,b:3,m:320,te:400,ll:[19.51,-99.235],f:['e14','i28','k29','d51'],ag:2,x:'Circuito tranquilo, sala con chimenea, estudio y jardín al frente y al fondo.'},
 {id:'N-108',tipo:'Departamento',t:'Departamento en Santa Fe',z:'Cuajimalpa, CDMX',op:'Renta',p:45000,r:2,b:2,m:160,te:0,ll:[19.362,-99.262],f:['a38','i27','k33','d50'],ag:1,x:'Vista abierta desde el piso 14, cocina integral equipada y dos lugares de estacionamiento.'},
 {id:'N-109',tipo:'Casa',t:'Casa de descanso en Valle de Bravo',z:'Valle de Bravo',op:'Venta',p:21000000,r:5,b:6,m:540,te:2400,ll:[19.195,-100.133],f:['e16','i23','k30','d52'],tag:'Exclusiva',ag:2,x:'Madera y concreto entre árboles, terraza con fogatero y vista al lago. Casa de visitas independiente.'},
 {id:'N-110',tipo:'Casa',t:'Residencia en Jardines del Pedregal',z:'Álvaro Obregón, CDMX',op:'Venta',p:32500000,r:5,b:6,m:780,te:1500,ll:[19.318,-99.205],f:['e3','i24','k33','d50','e8'],tag:'Exclusiva',ag:1,x:'Una sola planta alrededor de la alberca. Ventanales de piso a techo, cocina abierta y terraza con fogatero.'},
 {id:'N-111',tipo:'Departamento',t:'Loft en Roma Norte',z:'Cuauhtémoc, CDMX',op:'Renta',p:29500,r:1,b:1.5,m:95,te:0,ll:[19.418,-99.162],f:['a37','i26','k31','d53'],ag:1,x:'Doble altura, terraza privada y edificio con azotea común. Se aceptan mascotas.'},
 {id:'N-112',tipo:'Casa',t:'Casa en Lago de Guadalupe',z:'Cuautitlán Izcalli',op:'Venta',p:6750000,antes:7100000,r:4,b:3,m:300,te:450,ll:[19.622,-99.262],f:['e22','i25','k29','d54'],tag:'Bajó de precio',ag:2,x:'Fraccionamiento con caseta, jardín amplio y recámara en planta baja.'}];
const AG=[{n:'Mariana Robles',c:'Asesora, zona norte',f:'g45'},{n:'Daniela Ferrer',c:'Asesora, Ciudad de México',f:'g46'},{n:'Rodrigo Salas',c:'Director comercial',f:'g48'}];
const IC={wa:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 0 0-7.700 13.600L3 21l4.600-1.200A9 9 0 1 0 12 3z"/><path d="M9 8.500c-.5 1 .1 2.700 1.600 4.200s3.200 2.100 4.200 1.600"/></svg>',
  co:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.400-7-10a4 4 0 0 1 7-2.600A4 4 0 0 1 19 10c0 5.600-7 10-7 10z"/></svg>'};
const N={cur:'MXN',tc:18.5,fav:new Set(),o:{},
  mx:n=>'$'+Math.round(n).toLocaleString('es-MX'),
  precio(p,v){v=v??p.p;const u=N.cur==='USD';return (u?'US$':'$')+Math.round(u?v/N.tc:v).toLocaleString('es-MX')+(p.op==='Renta'?' al mes':'')},
  corto(p){const u=N.cur==='USD',v=u?p.p/N.tc:p.p;return (u?'US$':'$')+(v>=1e6?(v/1e6).toFixed(1).replace('.0','')+' M':Math.round(v/1e3)+' mil')},
  card(p){return `<article class="card" data-id="${p.id}" tabindex="0"><div class="ph"><img loading="lazy" src="${U(p.f[0],800,600)}" alt="${p.t}">${p.tag?`<span class="tag${p.tag==='Exclusiva'?' r':''}">${p.tag}</span>`:''}${N.o.fav?`<button class="fav${N.fav.has(p.id)?' on':''}" data-fav="${p.id}" aria-label="Guardar ${p.t}">${IC.co}</button>`:''}</div><div class="in"><div class="pr">${N.precio(p)}${p.antes&&N.cur==='MXN'?`<s>${N.mx(p.antes)}</s>`:''}</div><div class="ti">${p.t}</div><div class="zo">${p.z} · ${p.id}</div><div class="fa"><span>${p.r} rec</span><span>${p.b} baños</span><span>${p.m} m²</span></div></div></article>`},
  pinta(el,l){el.innerHTML=l.map(N.card).join('')||'<p class="sub">Ninguna propiedad coincide. Quita un filtro para ver más.</p>'},
  dias(){const n=['dom','lun','mar','mié','jue','vie','sáb'],o=[],d=new Date();while(o.length<4){d.setDate(d.getDate()+1);if(d.getDay())o.push(n[d.getDay()]+' '+d.getDate())}return o},
  ficha(id){const p=P.find(x=>x.id===id),a=AG[p.ag],o=N.o;N.act=p;N.dia=N.hora=null;
    const ven=p.op==='Venta';
    N.fx.querySelector('.box').innerHTML=`<button class="x" data-x aria-label="Cerrar">×</button>
    <div class="gal">${p.f.map((k,i)=>`<img ${i?'loading="lazy"':''} src="${U(k,1100,733)}" alt="${p.t}, foto ${i+1}">`).join('')}</div>
    <div class="cu"><div>
      <div class="kick">${p.tipo} en ${p.op.toLowerCase()} · ${p.id}</div><h2>${p.t}</h2><div class="zo">${p.z}</div>
      <div class="dat"><div><b>${p.r}</b><span>Recámaras</span></div><div><b>${p.b}</b><span>Baños</span></div><div><b>${p.m} m²</b><span>Construcción</span></div><div><b>${p.te?p.te.toLocaleString('es-MX')+' m²':'Depto.'}</b><span>${p.te?'Terreno':'En edificio'}</span></div></div>
      <p>${p.x}</p>
      ${o.asist?`<div class="pan" style="margin-top:20px"><h4>Pregúntale al asistente</h4><div class="chips"><button class="chip" data-q="0">¿Acepta crédito?</button><button class="chip" data-q="1">¿Cuánto es el mantenimiento?</button><button class="chip" data-q="2">¿Qué hay cerca?</button></div><div class="resp" id="resp" hidden></div><p class="nota" style="margin-top:10px">Asistente de muestra. En tu portal responde con la información real de cada propiedad, a cualquier hora.</p></div>`:''}
    </div><div class="lado">
      <div class="pan"><div class="gr">${N.precio(p)}</div>${p.antes?`<div class="fila"><span>Precio anterior</span><b><s>${N.precio(p,p.antes)}</s></b></div>`:''}${ven?`<div class="fila"><span>Precio por m²</span><b>${N.precio(p,p.p/p.m)}</b></div>`:''}</div>
      <div class="pan"><div class="ase"><img src="${U(a.f,160,160)}" alt="${a.n}"><div><b>${a.n}</b><span>${a.c}</span></div></div>
        <button class="btn wa" style="width:100%;margin-top:14px" data-wa="Hola, me interesa ${p.t} (${p.id}), de ${N.precio(p)}. ¿Podemos agendar una visita?">${IC.wa}Pedir informes</button></div>
      ${o.calc&&ven?`<div class="pan"><h4>Calcula tu mensualidad</h4><div class="fila"><span>Enganche <b id="cpe">20 %</b></span><b id="cen"></b></div><input type="range" id="ceng" min="10" max="50" step="5" value="20" aria-label="Enganche"><div class="chips" style="margin:10px 0">${[10,15,20].map(y=>`<button class="chip${y===20?' on':''}" data-pl="${y}">${y} años</button>`).join('')}</div><div class="gr" id="cme"></div><p class="nota">Mensualidad estimada con tasa de muestra de 10.5 % anual. No es una oferta de crédito.</p></div>`:''}
      ${o.agenda?`<div class="pan"><h4>Agenda tu visita</h4><div class="chips">${N.dias().map(d=>`<button class="chip" data-dia="${d}">${d}</button>`).join('')}</div><div class="chips" style="margin:8px 0 12px">${['10:00','12:00','16:00','18:00'].map(h=>`<button class="chip" data-hora="${h}">${h}</button>`).join('')}</div><button class="btn os" style="width:100%" data-ag>Confirmar visita</button></div>`:''}
    </div></div>`;
    N.fx.classList.add('on');N.fx.scrollTop=0;document.body.style.overflow='hidden';N.pl=20;if(o.calc&&ven)N.calc()},
  calc(){const g=document.getElementById('ceng');if(!g)return;const p=N.act,e=+g.value/100,L=p.p*(1-e),r=.105/12,n=N.pl*12,m=L*r/(1-Math.pow(1+r,-n));
    document.getElementById('cpe').textContent=g.value+' %';document.getElementById('cen').textContent=N.precio(p,p.p*e);document.getElementById('cme').textContent=N.precio(p,m)+' al mes'},
  cierra(){N.fx.classList.remove('on');document.body.style.overflow=''},
  wa(m,q){clearTimeout(N.tw);N.ws.querySelector('.ms').textContent=m;N.ws.querySelector('.nt').textContent=q||'Así llega el mensaje al WhatsApp de tu asesor, con la propiedad ya identificada.';N.ws.classList.add('on');N.tw=setTimeout(()=>N.ws.classList.remove('on'),9000)},
  sello(){document.body.insertAdjacentHTML('beforeend','<div class="sello">Sitio de muestra con datos ficticios, hecho por <b>BG Impulso Digital</b></div>')},
  ver(){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.rv').forEach(e=>io.observe(e))},
  init(o={}){N.o=o;
    document.body.insertAdjacentHTML('beforeend','<div class="fx" role="dialog" aria-modal="true" aria-label="Ficha de la propiedad"><div class="box"></div></div><div class="was" role="status"><div class="hd"><span>WhatsApp · mensaje listo</span><button aria-label="Cerrar" data-wx>×</button></div><div class="ms"></div><div class="nt"></div></div>');
    N.fx=document.querySelector('.fx');N.ws=document.querySelector('.was');
    const R=['Sí. Acepta crédito bancario, Infonavit o Fovissste combinados, y pago de contado.',p=>'La cuota de mantenimiento es de '+N.mx(Math.round(p.m*16/100)*100)+' al mes e incluye vigilancia y áreas comunes.',p=>'En '+p.z+': escuelas, supermercado y vialidades principales a menos de diez minutos.'];
    document.addEventListener('click',e=>{const t=e.target;let el;
      if(el=t.closest('[data-fav]')){const id=el.dataset.fav;N.fav.has(id)?N.fav.delete(id):N.fav.add(id);document.querySelectorAll(`[data-fav="${id}"]`).forEach(b=>b.classList.toggle('on',N.fav.has(id)));o.onFav&&o.onFav();return}
      if(t.closest('[data-wx]')){N.ws.classList.remove('on');return}
      if(el=t.closest('[data-wa]')){N.wa(el.dataset.wa);return}
      if(el=t.closest('[data-q]')){const r=R[el.dataset.q],b=document.getElementById('resp');b.hidden=false;b.textContent=typeof r==='function'?r(N.act):r;return}
      if(el=t.closest('[data-pl]')){N.pl=+el.dataset.pl;el.parentNode.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===el));N.calc();return}
      if(el=t.closest('[data-dia],[data-hora]')){const k=el.dataset.dia?'dia':'hora';N[k]=el.dataset[k];el.parentNode.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===el));return}
      if(t.closest('[data-ag]')){N.dia&&N.hora?N.wa(`Hola, quiero visitar ${N.act.t} (${N.act.id}) el ${N.dia} a las ${N.hora}.`,'La visita queda apartada en la agenda del asesor y recibe este aviso.'):N.wa('Elige primero un día y una hora.','Falta un dato para apartar la visita.');return}
      if(t.closest('[data-x]')||t===N.fx){N.cierra();return}
      if(el=t.closest('.card[data-id]'))N.ficha(el.dataset.id)});
    document.addEventListener('input',e=>{if(e.target.id==='ceng')N.calc()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')N.cierra();if(e.key==='Enter'&&e.target.matches&&e.target.matches('.card[data-id]'))N.ficha(e.target.dataset.id)});
    N.ver();N.sello()}};
