const ADMIN_PASS = 'admin1932';
const ADMIN_WHATSAPP = '56994413797';
const DATA_KEY = 'clubRMV15';
const SERIES = ["SERIE PEQUES", "SERIE SEGUNDA INFANTIL", "SERIE PRIMERA INFANTIL", "SERIE JUVENILES", "SERIE ORO", "SERIE SUPER SENIOR", "SERIE SENIOR", "SERIE SEGUNDA ADULTOS", "SERIE PRIMERA ADULTOS", "SERIE PLATINOS", "SERIE HONOR"];
const BUILTIN_SPONSORS = [{"name": "San Patricio Minimarket & Botillería", "url": "sponsor_01.png"}, {"name": "GPS Ruta", "url": "sponsor_02.png"}, {"name": "Restaurante El Caribe", "url": "sponsor_03.png"}, {"name": "Constructora Venegas Pradenas", "url": "sponsor_04.png"}, {"name": "Constructora Beltrán", "url": "sponsor_05.png"}, {"name": "Ferretería Parralito", "url": "sponsor_06.png"}, {"name": "Arriendo de Maquinarias Menores V&V SPA", "url": "sponsor_07.png"}, {"name": "Distribuidora La Maquila", "url": "sponsor_08.png"}, {"name": "Restaurant La Caserita", "url": "sponsor_09.png"}, {"name": "El Maestro de la Parrilla Juan Criollo", "url": "sponsor_10.png"}, {"name": "Peñafrut", "url": "sponsor_11.png"}, {"name": "Futbar Pitu", "url": "sponsor_12.png"}, {"name": "La Espiga de Oro", "url": "sponsor_13.png"}, {"name": "Complejo El Castaño", "url": "sponsor_14.png"}, {"name": "Cascadas de Ñuble", "url": "sponsor_15.png"}, {"name": "Mayor", "url": "sponsor_16.png"}, {"name": "Don Luchito Cecinas", "url": "sponsor_17.png"}];

function emptyStandings(){
  const obj={};
  SERIES.forEach(s=>obj[s]=[
    {team:'Ricardo Méndez',pj:0,pg:0,pe:0,pp:0,dg:'0',pts:0},
    {team:'Equipo Rival 1',pj:0,pg:0,pe:0,pp:0,dg:'0',pts:0},
    {team:'Equipo Rival 2',pj:0,pg:0,pe:0,pp:0,dg:'0',pts:0}
  ]);
  obj['SERIE HONOR']=[
    {team:'Ricardo Méndez',pj:10,pg:7,pe:2,pp:1,dg:'+15',pts:23},
    {team:'Atlético Juventud',pj:10,pg:6,pe:2,pp:2,dg:'+9',pts:20},
    {team:'Deportivo Unión',pj:10,pg:5,pe:3,pp:2,dg:'+6',pts:18}
  ];
  return obj;
}

const DEFAULTS={
  clubName:'Club Deportivo Ricardo Méndez',
  mainTitle:'Ricardo Méndez',
  subtitle:'Más que un club, una familia.',
  description:'Web pública profesional con administración privada para noticias, socios, fixture, puntajes, fotos, videos, auspiciadores e historia institucional.',
  history:'El Club Deportivo Ricardo Méndez nace como una institución deportiva y social formada por vecinos, jugadores y familias que buscaban crear un espacio de unión, competencia y orgullo local. Desde sus inicios, el club ha representado pasión, esfuerzo y compromiso en cada serie, manteniendo viva su identidad a través del fútbol, el básquetbol, el ping pong y el trabajo comunitario.',
  president:'Información pendiente de confirmar',
  anniversary:'12/08/2026',
  metrics:{series:'11', socios:'246', sponsors:String(BUILTIN_SPONSORS.length), anniversary:'12/08'},
  whatsapp:ADMIN_WHATSAPP,
  nextMatch:{rival:'Club Rival',logo:'',serie:'SERIE HONOR',date:'Sábado 25 Mayo',hour:'15:00 hrs',place:'Cancha por confirmar'},
  news:[
    {title:'Inicio de temporada',text:'El club prepara sus series para una nueva competencia.',date:'Publicado por administración'},
    {title:'Entrenamientos oficiales',text:'Las categorías trabajan con disciplina y compromiso.',date:'Publicado por administración'},
    {title:'Campaña de socios',text:'Súmate a la familia del Club Deportivo Ricardo Méndez.',date:'Publicado por administración'}
  ],
  media:[],
  fixture:[{date:'25/05/2026',serie:'SERIE HONOR',game:'Ricardo Méndez vs Atlético Juventud',place:'Local',hour:'15:00'}],
  standings:emptyStandings(),
  sponsors:BUILTIN_SPONSORS,
  requests:[]
};

function $(id){return document.getElementById(id);}
function text(id,val){const el=$(id); if(el) el.textContent=val??'';}

function mergeData(data){
  const d={...DEFAULTS,...(data||{})};
  d.metrics={...DEFAULTS.metrics,...(data?.metrics||{})};
  d.nextMatch={...DEFAULTS.nextMatch,...(data?.nextMatch||{})};
  d.standings=data?.standings||emptyStandings();
  if(!Array.isArray(d.sponsors)||!d.sponsors.length)d.sponsors=BUILTIN_SPONSORS;
  if(!Array.isArray(d.news)||!d.news.length)d.news=DEFAULTS.news;
  if(!Array.isArray(d.fixture)||!d.fixture.length)d.fixture=DEFAULTS.fixture;
  if(!Array.isArray(d.media))d.media=[];
  if(!Array.isArray(d.requests))d.requests=[];
  return d;
}
function getData(){
  try{
    const raw=localStorage.getItem(DATA_KEY);
    const d=mergeData(raw?JSON.parse(raw):null);
    localStorage.setItem(DATA_KEY,JSON.stringify(d));
    return d;
  }catch(e){
    console.error(e);
    localStorage.setItem(DATA_KEY,JSON.stringify(DEFAULTS));
    return structuredClone(DEFAULTS);
  }
}
function saveData(d){localStorage.setItem(DATA_KEY,JSON.stringify(mergeData(d)));}
function fileToDataURL(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file);});}

async function imageFileToTransparentDataURL(file){
  const original=await fileToDataURL(file);
  return new Promise(resolve=>{
    const img=new Image();
    img.onload=()=>{
      const maxW=1000,maxH=1000;
      let w=img.width,h=img.height;
      const scale=Math.min(maxW/w,maxH/h,1);
      w=Math.round(w*scale); h=Math.round(h*scale);
      const canvas=document.createElement('canvas'); canvas.width=w; canvas.height=h;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(img,0,0,w,h);
      removeBackgroundByEdges(canvas);
      const trimmed=trimTransparentCanvas(canvas);
      const framed=centerOnTransparentCanvas(trimmed,900,900);
      resolve(framed.toDataURL('image/png'));
    };
    img.onerror=()=>resolve(original);
    img.src=original;
  });
}
function removeBackgroundByEdges(canvas){
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const w=canvas.width,h=canvas.height;
  const img=ctx.getImageData(0,0,w,h),data=img.data,visited=new Uint8Array(w*h),queue=[];
  const idx=(x,y)=>y*w+x;
  const get=(x,y)=>{const i=(y*w+x)*4; return [data[i],data[i+1],data[i+2],data[i+3]];};
  const isBg=(x,y)=>{const [r,g,b,a]=get(x,y); if(a<18)return true; const max=Math.max(r,g,b),min=Math.min(r,g,b); return (r>188&&g>188&&b>188&&(max-min)<82)||(r>225&&g>225&&b>225)||((r+g+b)/3>218&&(max-min)<95);};
  for(let x=0;x<w;x++){queue.push([x,0],[x,h-1]);} for(let y=0;y<h;y++){queue.push([0,y],[w-1,y]);}
  while(queue.length){const [x,y]=queue.pop(); if(x<0||y<0||x>=w||y>=h)continue; const id=idx(x,y); if(visited[id])continue; visited[id]=1; if(!isBg(x,y))continue; data[id*4+3]=0; queue.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);}
  ctx.putImageData(img,0,0);
}
function trimTransparentCanvas(canvas){
  const ctx=canvas.getContext('2d',{willReadFrequently:true}),w=canvas.width,h=canvas.height,data=ctx.getImageData(0,0,w,h).data;
  let top=h,left=w,right=0,bottom=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=data[(y*w+x)*4+3]; if(a>12){if(x<left)left=x;if(x>right)right=x;if(y<top)top=y;if(y>bottom)bottom=y;}}
  if(right<=left||bottom<=top)return canvas;
  const pad=24; left=Math.max(0,left-pad); top=Math.max(0,top-pad); right=Math.min(w,right+pad); bottom=Math.min(h,bottom+pad);
  const out=document.createElement('canvas'); out.width=right-left; out.height=bottom-top;
  out.getContext('2d').drawImage(canvas,left,top,out.width,out.height,0,0,out.width,out.height);
  return out;
}
function centerOnTransparentCanvas(canvas,outW=900,outH=900){
  const out=document.createElement('canvas'); out.width=outW; out.height=outH;
  const scale=Math.min(outW*.86/canvas.width,outH*.86/canvas.height,1.25);
  const w=Math.round(canvas.width*scale),h=Math.round(canvas.height*scale);
  out.getContext('2d').drawImage(canvas,(outW-w)/2,(outH-h)/2,w,h);
  return out;
}


async function sponsorFileToCleanDataURL(file){
  const original = await fileToDataURL(file);
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const maxW = 1200, maxH = 700;
      let w = img.width, h = img.height;
      const scale = Math.min(maxW / w, maxH / h, 1);
      w = Math.round(w * scale);
      h = Math.round(h * scale);

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', {willReadFrequently:true});
      ctx.drawImage(img, 0, 0, w, h);

      removeBackgroundByEdges(canvas);
      const trimmed = trimTransparentCanvas(canvas);
      const framed = centerOnTransparentCanvas(trimmed, 1000, 560);
      resolve(framed.toDataURL('image/png'));
    };
    img.onerror = () => resolve(original);
    img.src = original;
  });
}

function render(){
  const d=getData();
  text('siteClubName',d.clubName); text('mainTitle',d.mainTitle); text('mainSubtitle',d.subtitle); text('mainDescription',d.description);
  text('clubHistory',d.history); text('clubPresident',d.president); text('anniversaryText',d.anniversary);
  text('metricSeries',d.metrics.series); text('metricSocios',d.metrics.socios); text('metricSponsors',d.metrics.sponsors||String(d.sponsors.length)); text('metricAnniversary',d.metrics.anniversary);
  const m=d.nextMatch; text('homeTeamName','Ricardo Méndez'); text('rivalNamePublic',m.rival||'Club Rival'); text('nextMatchPublic',`${m.date||''} · ${m.hour||''}`); text('nextPlacePublic',m.place||'');
  const rivalLogo=$('rivalLogoPublic'); if(rivalLogo){rivalLogo.src=m.logo||''; rivalLogo.style.display=m.logo?'block':'none';}
  const news=$('newsGrid'); if(news)news.innerHTML=d.news.map(n=>`<article><div class="thumb"></div><h3>${n.title}</h3><p>${n.text}</p><small>${n.date}</small></article>`).join('');
  const gallery=$('galleryGrid'); if(gallery)gallery.innerHTML=d.media.map(m=>`<article>${m.type==='Video'?`<video src="${m.url}" controls></video>`:`<img src="${m.url}" alt="${m.title}">`}<div><h3>${m.title}</h3><p>${m.type}</p></div></article>`).join('');
  const fixture=$('fixtureRows'); if(fixture)fixture.innerHTML=d.fixture.map(f=>`<tr><td>${f.date}</td><td>${f.serie}</td><td>${f.game}</td><td>${f.place}</td><td>${f.hour}</td></tr>`).join('');
  renderSponsors(d); renderStandings(); renderSeriesScoreChart(); renderCumulative(); renderRequests();
}
function sponsorCard(s, small=false){return `<article class="${small?'small-sponsor':''}"><div class="sponsor-logo"><img src="${s.url}" alt="${s.name}" onerror="this.closest('article').style.display='none'"></div><h3>${s.name}</h3></article>`;}
function renderSponsors(d){
  const doubled=[...d.sponsors,...d.sponsors];
  const top=$('topSponsorGrid'); if(top)top.innerHTML=doubled.map(s=>sponsorCard(s,true)).join('');
}
function renderStandings(){
  const d=getData(),select=$('standingSerieSelect'),tbody=$('standingRows'); if(!select||!tbody)return;
  const rows=[...(d.standings[select.value]||[])].sort((a,b)=>Number(b.pts)-Number(a.pts));
  tbody.innerHTML=rows.map((r,i)=>`<tr class="${i===0?'leader':''}"><td>${i+1}</td><td>${r.team}</td><td>${r.pj}</td><td>${r.pg}</td><td>${r.pe}</td><td>${r.pp}</td><td>${r.dg}</td><td>${r.pts}</td></tr>`).join('');
}
function renderSeriesScoreChart(){
  const d=getData(),chart=$('seriesScoreChart'); if(!chart)return;
  const rows=SERIES.map(serie=>{const rm=(d.standings[serie]||[]).find(r=>String(r.team).toLowerCase().includes('ricardo')); return {serie,pts:Number(rm?.pts||0)};});
  const total=rows.reduce((a,r)=>a+r.pts,0),max=Math.max(...rows.map(r=>r.pts),1); text('chartTotalPoints',`${total} pts`);
  chart.innerHTML=rows.map(r=>{const pct=Math.max(4,Math.round(r.pts/max*100)); return `<div class="score-row"><div class="score-label">${r.serie}</div><div class="score-track"><div class="score-bar" style="width:${pct}%"></div></div><div class="score-value">${r.pts} pts</div></div>`;}).join('');
}
function renderCumulative(){
  const d=getData(),tbody=$('cumulativeRows'); if(!tbody)return; const acc={};
  Object.values(d.standings).flat().forEach(r=>{if(!acc[r.team])acc[r.team]={team:r.team,pj:0,pg:0,pe:0,pp:0,dg:0,pts:0}; acc[r.team].pj+=Number(r.pj)||0; acc[r.team].pg+=Number(r.pg)||0; acc[r.team].pe+=Number(r.pe)||0; acc[r.team].pp+=Number(r.pp)||0; acc[r.team].dg+=parseInt(String(r.dg).replace('+',''))||0; acc[r.team].pts+=Number(r.pts)||0;});
  const rows=Object.values(acc).sort((a,b)=>b.pts-a.pts);
  tbody.innerHTML=rows.map((r,i)=>`<tr class="${i===0?'leader':''}"><td>${i+1}</td><td>${r.team}</td><td>${r.pj}</td><td>${r.pg}</td><td>${r.pe}</td><td>${r.pp}</td><td>${r.dg>0?'+':''}${r.dg}</td><td>${r.pts}</td></tr>`).join('');
}
function renderRequests(){
  const list=$('requestList'); if(!list)return; const d=getData();
  list.innerHTML=d.requests.length?d.requests.map((r,i)=>`<div class="request"><p><b>Nombre:</b> ${r.name}</p><p><b>RUT:</b> ${r.rut}</p><p><b>Teléfono:</b> ${r.phone}</p><p><b>Tipo:</b> ${r.type}</p><button onclick="approveRequest(${i})">Aprobar</button><button class="danger" onclick="rejectRequest(${i})">Rechazar</button></div>`).join(''):'<p>No hay solicitudes pendientes.</p>';
}
window.approveRequest=i=>{const d=getData(); d.requests.splice(i,1); saveData(d); render(); alert('Solicitud aprobada.');};
window.rejectRequest=i=>{const d=getData(); d.requests.splice(i,1); saveData(d); render();};

function setup(){
  $('standingSerieSelect')?.addEventListener('change',renderStandings);
  document.querySelectorAll('.serie-pill').forEach(btn=>btn.addEventListener('click',()=>{$('standingSerieSelect').value=btn.dataset.serie; document.querySelector('#posiciones')?.scrollIntoView({behavior:'smooth'}); renderStandings();}));
  $('memberRequestForm')?.addEventListener('submit',e=>{e.preventDefault(); const d=getData(); const solicitud={name:memberName.value,rut:memberRut.value,phone:memberPhone.value,type:memberType.value}; d.requests.push(solicitud); saveData(d); const msg=`Nueva solicitud de socio Club Deportivo Ricardo Méndez:%0A%0ANombre: ${encodeURIComponent(solicitud.name)}%0ARUT: ${encodeURIComponent(solicitud.rut)}%0ATeléfono: ${encodeURIComponent(solicitud.phone)}%0ATipo: ${encodeURIComponent(solicitud.type)}`; window.open(`https://wa.me/${ADMIN_WHATSAPP}?text=${msg}`,'_blank'); e.target.reset(); alert('Solicitud enviada. Se abrirá WhatsApp para notificar al administrador.'); renderRequests();});
  const openModal=()=>$('adminModal')?.classList.add('show'); $('openAdmin')?.addEventListener('click',openModal); $('openAdminTop')?.addEventListener('click',openModal); $('closeAdmin')?.addEventListener('click',()=>$('adminModal').classList.remove('show'));
  $('loginBtn')?.addEventListener('click',()=>{if(adminPassword.value!==ADMIN_PASS)return alert('Clave incorrecta'); loginPanel.classList.add('hidden'); adminPanel.classList.remove('hidden'); const d=getData(); editClubName.value=d.clubName; editMainTitle.value=d.mainTitle; editSubtitle.value=d.subtitle; editDescription.value=d.description; anniversaryInput.value=d.anniversary; whatsappInput.value=d.whatsapp; metricSeriesInput.value=d.metrics.series; metricSociosInput.value=d.metrics.socios; metricSponsorsInput.value=d.metrics.sponsors; metricAnniversaryInput.value=d.metrics.anniversary; historyInput.value=d.history; presidentInput.value=d.president; matchRival.value=d.nextMatch.rival; matchSerie.value=d.nextMatch.serie; matchDate.value=d.nextMatch.date; matchHour.value=d.nextMatch.hour; matchPlace.value=d.nextMatch.place; matchLogoUrl.value=d.nextMatch.logo;});
  document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active')); document.querySelectorAll('.tab-content').forEach(x=>x.classList.add('hidden')); btn.classList.add('active'); $(btn.dataset.tab)?.classList.remove('hidden'); renderRequests();}));
  $('saveGeneral')?.addEventListener('click',()=>{const d=getData(); d.clubName=editClubName.value; d.mainTitle=editMainTitle.value; d.subtitle=editSubtitle.value; d.description=editDescription.value; d.anniversary=anniversaryInput.value; d.whatsapp=whatsappInput.value||ADMIN_WHATSAPP; d.metrics={series:metricSeriesInput.value||'11',socios:metricSociosInput.value||'246',sponsors:metricSponsorsInput.value||String(d.sponsors.length),anniversary:metricAnniversaryInput.value||'12/08'}; saveData(d); render(); alert('Información general actualizada.');});
  $('saveMatch')?.addEventListener('click',async()=>{const d=getData(); let logo=matchLogoUrl.value; if(matchLogoFile.files[0])logo=await imageFileToTransparentDataURL(matchLogoFile.files[0]); d.nextMatch={rival:matchRival.value,logo,serie:matchSerie.value,date:matchDate.value,hour:matchHour.value,place:matchPlace.value}; saveData(d); render(); alert('Próximo partido actualizado.');});
  $('saveHistory')?.addEventListener('click',()=>{const d=getData(); d.history=historyInput.value; d.president=presidentInput.value; saveData(d); render(); alert('Historia actualizada.');});
  $('addNews')?.addEventListener('click',()=>{if(!newsTitle.value||!newsText.value)return alert('Completa los datos.'); const d=getData(); d.news.unshift({title:newsTitle.value,text:newsText.value,date:new Date().toLocaleDateString('es-CL')}); saveData(d); newsTitle.value=''; newsText.value=''; render();});
  $('addMedia')?.addEventListener('click',async()=>{if(!mediaTitle.value)return alert('Agrega título.'); let url=mediaUrl.value,type=mediaType.value; if(mediaFile.files[0]){url=await fileToDataURL(mediaFile.files[0]); type=mediaFile.files[0].type.startsWith('video')?'Video':'Foto';} if(!url)return alert('Adjunta archivo o pega URL.'); const d=getData(); d.media.unshift({title:mediaTitle.value,type,url}); saveData(d); mediaTitle.value=''; mediaUrl.value=''; mediaFile.value=''; render();});
  $('addFixture')?.addEventListener('click',()=>{if(!fxDate.value||!fxSerie.value||!fxGame.value)return alert('Completa fecha, serie y partido.'); const d=getData(); d.fixture.unshift({date:fxDate.value,serie:fxSerie.value,game:fxGame.value,place:fxPlace.value,hour:fxHour.value}); saveData(d); fxDate.value=fxGame.value=fxPlace.value=fxHour.value=''; render();});
  $('addPosition')?.addEventListener('click',()=>{if(!posTeam.value)return alert('Ingresa equipo.'); const d=getData(); if(!d.standings[posSerie.value])d.standings[posSerie.value]=[]; d.standings[posSerie.value].push({team:posTeam.value,pj:posPJ.value||0,pg:posPG.value||0,pe:posPE.value||0,pp:posPP.value||0,dg:posDG.value||'0',pts:posPTS.value||0}); saveData(d); [posTeam,posPJ,posPG,posPE,posPP,posDG,posPTS].forEach(i=>i.value=''); standingSerieSelect.value=posSerie.value; render();});
  $('importCsv')?.addEventListener('click',async()=>{if(!positionsCsv.files[0])return alert('Adjunta una planilla CSV.'); const text=await positionsCsv.files[0].text(); const d=getData(); text.split(/\r?\n/).slice(1).forEach(line=>{if(!line.trim())return; const [serie,equipo,pj,pg,pe,pp,dg,pts]=line.split(',').map(x=>x?.trim()); if(!serie||!equipo)return; if(!d.standings[serie])d.standings[serie]=[]; d.standings[serie].push({team:equipo,pj:pj||0,pg:pg||0,pe:pe||0,pp:pp||0,dg:dg||'0',pts:pts||0});}); saveData(d); render(); alert('Planilla cargada automáticamente.');});
  $('downloadTemplateAdmin')?.addEventListener('click',()=>{const csv='serie,equipo,pj,pg,pe,pp,dg,pts\nSERIE HONOR,Ricardo Méndez,10,7,2,1,+15,23\n'; const blob=new Blob([csv],{type:'text/csv'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='plantilla_puntajes.csv'; a.click();});
  $('addSponsor')?.addEventListener('click',async()=>{if(!sponsorName.value)return alert('Ingresa nombre del auspiciador.'); let url=sponsorUrl.value; if(sponsorFile.files[0])url=await sponsorFileToCleanDataURL(sponsorFile.files[0]); if(!url)return alert('Adjunta imagen o pega URL.'); const d=getData(); d.sponsors.unshift({name:sponsorName.value,url}); d.metrics.sponsors=String(d.sponsors.length); saveData(d); sponsorName.value=''; sponsorUrl.value=''; sponsorFile.value=''; render();});
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show'); observer.unobserve(e.target);}}),{threshold:.12}); document.querySelectorAll('.section,.metrics article').forEach(el=>{el.classList.add('reveal'); observer.observe(el);});
}
document.addEventListener('DOMContentLoaded',()=>{setup(); render();});
