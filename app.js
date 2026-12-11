/* Comportamento da página: modo clientes/recrutadores, idiomas, tema, projetos, trajetória e animações. */
{
const setM=m=>{document.body.dataset.m=m;document.querySelectorAll('.mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m))};
const fromHash=()=>{if(location.hash==='#curriculo')setM('curriculo');else if(location.hash==='#clientes'||!document.body.dataset.m)setM('clientes')};
fromHash();addEventListener('hashchange',fromHash);
document.querySelectorAll('.mode button').forEach(b=>b.addEventListener('click',()=>{setM(b.dataset.m);try{history.replaceState(null,'','#'+b.dataset.m)}catch(e){location.hash=b.dataset.m}}));
const LS=['pt','en','es','de'],DICT=window.I18N||{},HL={pt:'pt-BR',en:'en',es:'es',de:'de'};
let lang='pt';
try{const q=new URLSearchParams(location.search).get('lang');lang=LS.includes(q)?q:(LS.includes(localStorage.getItem('ls-lang'))?localStorage.getItem('ls-lang'):'pt')}catch(e){}
const t=s=>lang==='pt'||!DICT[s]?s:DICT[s][LS.indexOf(lang)-1];
const ORIG=new WeakMap(),ORIGA=new WeakMap(),inDyn=el=>el.closest('[data-dyn]');
const applyStatic=()=>{
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const pe=n.parentElement;return pe&&!pe.closest('script,style')&&!inDyn(pe)&&n.nodeValue.trim()?1:2}});
 let n;while(n=w.nextNode()){if(!ORIG.has(n))ORIG.set(n,n.nodeValue);const o=ORIG.get(n),k=o.trim();n.nodeValue=o.replace(k,t(k.replace(/\s+/g,' ')))}
 document.querySelectorAll('[alt],[aria-label],[title]').forEach(el=>{if(inDyn(el)&&!el.matches('[data-dyn]'))return;let m=ORIGA.get(el);if(!m){m={};['alt','aria-label','title'].forEach(a=>{if(el.hasAttribute(a))m[a]=el.getAttribute(a)});ORIGA.set(el,m)}for(const a in m)el.setAttribute(a,t(m[a]))});
 document.querySelectorAll('a[href^="https://wa.me/"]').forEach(a=>{const u=new URL(a.href);if(u.searchParams.has('text')){u.searchParams.set('text',t('Olá, Luiz! Vi seu portfólio e quero conversar sobre um projeto.'));a.href=u.toString()}});
 const CV={pt:'curriculo-luiz-sarmento.pdf',en:'cv-luiz-sarmento-en.pdf',es:'cv-luiz-sarmento-es.pdf',de:'lebenslauf-luiz-sarmento-de.pdf'};
 document.querySelectorAll('a[data-cv]').forEach(a=>a.setAttribute('href',CV[lang]));
 document.title=t('luiz sarmento · sites e sistemas web');document.documentElement.lang=HL[lang];
};
const T0=2013,T1=2030,pos=(y,m)=>((y+(m-1)/12)-T0)/(T1-T0)*100;
const lanes=[
 ['Formação',[['Relações Internacionais','ASCES UNITA',2013,1,2017,12,'b-peo'],['Ciência da Computação','Estácio',2025,8,2026,12,'b-dat'],['','',2026,12,2029,12,'b-fut']]],
 ['Trabalho',[['Intercâmbio','CI',2017,1,2018,4,'b-peo'],['Professor','Wizard',2018,4,2020,3,'b-peo'],['Empreendedor','Facheiro',2020,3,2025,9,'b-peo'],['COREN-PE','',2025,12,2026,12,'b-now']]]
];
const projs=[[2026,7],[2026,7.6],[2026,10],[2026,11.6],[2026,12]];
const drawTL=()=>{
let h=lanes.map(([n,bs])=>`<div class="lane"><span>${t(n)}</span><div class="track">${bs.map(b=>{const l=pos(b[2],b[3]),w=pos(b[4],b[5])-l;return `<div class="bar ${b[6]}" style="left:${l}%;width:${w}%" title="${t(b[0])} ${b[1]}">${w>7?t(b[0]):''}${w>7&&b[1]?`<i>${b[1]}</i>`:''}</div>`}).join('')}</div></div>`).join('');
h+=`<div class="lane"><span>${t('Projetos')}</span><div class="track">${projs.map((p,i)=>`<span class="dot" style="left:${pos(p[0],p[1])-i*.35}%"></span>`).join('')}</div></div>`;
const ys=[];for(let y=2013;y<=2029;y+=2)ys.push(y);
h+=`<div class="axis"><span></span><div class="ticks">${ys.map(y=>`<span style="left:${pos(y,1)}%">${y}</span>`).join('')}</div></div>`;
const tl=document.getElementById('tl');tl.innerHTML=h;
const tr=tl.querySelector('.track');
const nowL=pos(2026,12);
const nw=document.createElement('div');nw.className='now';nw.innerHTML=`<em>${t('hoje')}</em>`;
nw.style.left=`calc(96px + (100% - 96px) * ${nowL/100})`;tl.appendChild(nw);
};

const P=[
 ['dados','Sistema de Chamados de TI','Gestão de chamados e solicitações de RH para órgão público: fluxo de atendimento, chat por chamado, ranking de atendentes, gráficos por hora e mês e checklist diário sincronizado entre usuários. Minhas contribuições: checklist em tempo real com CRUD e registro de quem concluiu, sidebar centralizada e badges de notificação.',['PHP','MySQL','JavaScript'],'sistema-gerenciamento-TI','','chamados-ti'],
 ['dados','Atlas Operacional de Hemopes','Mapa interativo de Pernambuco por 5 macrorregiões para a campanha Coren-PE + Vida 2027: cadastro de unidades Hemope, responsáveis, datas de ação e áreas vizinhas, com exportação e importação em JSON.',['JavaScript','SVG','HTML/CSS'],'atlas-operacional','https://luizsarmentopereira.github.io/atlas-operacional/','atlas'],
 ['dados','Formação em Neuromodulação','Landing page, matrícula com upload de diploma e painel administrativo com controle de alunos, pagamentos e exportação CSV. Banco e segurança no Supabase com regras RLS.',['Supabase','PostgreSQL','JavaScript'],'neuromodulacao','https://luizsarmentopereira.github.io/neuromodulacao/','neuromodulacao'],
 ['dados','Melhores das Séries 2026','Votação online com pontuação ponderada (3, 2 e 1 pontos), voto único por e-mail, apuração em tempo real e auditoria de votos num painel restrito. Comprovante compartilhável e tema claro e escuro.',['Supabase','JavaScript','HTML/CSS'],'cinema-voto','https://luizsarmentopereira.github.io/cinema-voto/','melhores-series'],
 ['auto','Gerador de assinatura de e-mail','Ferramenta interna do Coren-PE que gera a assinatura de e-mail padronizada a partir de um formulário, com pré-visualização ao vivo pronta para copiar.',['HTML','CSS','JavaScript'],'assinatura-email','https://luizsarmentopereira.github.io/assinatura-email/','assinatura'],
 ['jogos','Batman: Gotham City','Plataforma 2D com rolagem infinita: andar, pular, agachar e socar, com sprites animados e menu navegável pelo teclado.',['Python','Pygame-ce'],'batman','','batman']
];
const gh='https://github.com/luizsarmentopereira/';
const grid=document.getElementById('pjs');
const render=f=>{grid.innerHTML=P.filter(p=>f==='todos'||p[0]===f).map(p=>{const u=p[5]||gh+p[4];return `<article class="pj" id="p-${p[4]}"><a class="cv" href="${u}" aria-label="${t('Abrir')} ${t(p[1])}" target="_blank" rel="noopener"><img src="capas/${p[6]}.jpg" alt="${t('Prévia de')} ${t(p[1])}" loading="lazy" width="960" height="600"><span>${t(p[5]?'Abrir projeto':'Ver no GitHub')}</span></a><h3><a href="${u}" target="_blank" rel="noopener">${t(p[1])}</a></h3><p>${t(p[2])}</p><div class="chips">${p[3].map(t=>`<span>${t}</span>`).join('')}</div><div class="links">${p[5]?`<a href="${p[5]}" target="_blank" rel="noopener">${t('Ver no ar')}</a>`:''}<a href="${gh+p[4]}" target="_blank" rel="noopener">${t('Código')}</a></div></article>`}).join('')};

const drawLangs=()=>{document.getElementById('langs').innerHTML=[['Português',100,'Nativo'],['Inglês',90,'Fluente · EF SET'],['Alemão',55,'Intermediário B1'],['Espanhol',50,'Intermediário']].map((l,i)=>`<div class="lang"><span>${t(l[0])}</span><div class="meter"><i style="width:${l[1]}%;--c:var(--${'oyrg'[i]})"></i></div><em>${t(l[2])}</em></div>`).join('')};

const cp=document.getElementById('cp');
cp.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('luizsarmentopereira@gmail.com');cp.textContent=t('E-mail copiado')}catch(e){cp.textContent='luizsarmentopereira@gmail.com'}setTimeout(()=>cp.textContent=t('Copiar e-mail'),2500)});
let drawKM=()=>{};
const thm=document.getElementById('thm'),mq=matchMedia('(prefers-color-scheme: dark)');
const curTheme=()=>document.documentElement.dataset.theme||(mq.matches?'dark':'light');
const paintTheme=()=>{const d=curTheme()==='dark';thm.querySelector('.i-sun').hidden=!d;thm.querySelector('.i-moon').hidden=d;const lb=t(d?'Ativar modo claro':'Ativar modo escuro');thm.setAttribute('aria-label',lb);thm.title=lb};
thm.addEventListener('click',()=>{const n=curTheme()==='dark'?'light':'dark';document.documentElement.dataset.theme=n;try{localStorage.setItem('ls-theme',n)}catch(e){}paintTheme()});
mq.addEventListener&&mq.addEventListener('change',paintTheme);
// vídeo do mapa do LumiHub: toca só quando está na tela, respeita "reduzir movimento" e tem botão de pausa
let paintVid=()=>{};
{const mv=document.querySelector('.mv'),vb=document.querySelector('.vbtn');
if(mv&&vb){const rm=matchMedia('(prefers-reduced-motion: reduce)');let choice=null,seen=false;
paintVid=()=>{const on=!mv.paused;vb.querySelector('.i-play').toggleAttribute('hidden',on);vb.querySelector('.i-pause').toggleAttribute('hidden',!on);const lb=t(on?'Pausar animação':'Reproduzir animação');vb.setAttribute('aria-label',lb);vb.title=lb};
const go=()=>{const p=mv.play();if(p&&p.catch)p.catch(()=>{})};
const want=()=>seen&&(choice==='play'||(choice===null&&!rm.matches));
mv.addEventListener('play',paintVid);mv.addEventListener('pause',paintVid);
vb.addEventListener('click',()=>{if(mv.paused){choice='play';go()}else{choice='pause';mv.pause()}});
if('IntersectionObserver' in window){new IntersectionObserver(es=>{seen=es[0].isIntersecting;want()?go():mv.pause()},{threshold:.25}).observe(mv)}
else{seen=true;if(want())go()}}}
const setLang=(l,save)=>{lang=l;paintTheme();paintVid();drawTL();render('todos');drawLangs();cp.textContent=t('Copiar e-mail');drawKM();applyStatic();
 document.querySelectorAll('.lsw button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l));
 if(save){try{localStorage.setItem('ls-lang',l);const u=new URL(location.href);l==='pt'?u.searchParams.delete('lang'):u.searchParams.set('lang',l);history.replaceState(null,'',u)}catch(e){}}};
document.querySelectorAll('.lsw button').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.l,true)));
setLang(lang,false);

{
const SEL='.socio,.shots .win,main h2,.lead,.svc>div,.feat,.pj,.steps li,.chart>.top,.chart>.scroll,.legend,.sk>div,.job,.edu,.lang,footer h2,footer .fg p,footer .btns,.ct a';
const els=[...document.querySelectorAll(SEL)];
els.forEach(e=>e.classList.add('rv'));
if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'))}
else{const io=new IntersectionObserver(es=>{es.filter(e=>e.isIntersecting).forEach((e,i)=>{e.target.style.setProperty('--d',Math.min(i,6)*.09+'s');e.target.classList.add('in');io.unobserve(e.target)})},{rootMargin:'0px 0px -8% 0px',threshold:.1});
els.forEach(e=>io.observe(e))}
}
const s=document.getElementById('km');
const curve=(k,seed)=>{let S=1,t=0,pts=[[0,1]],r=seed;while(t<24){r=r*16807%2147483647;t+=.6+(r/2147483647)*1.4;S*=Math.exp(-k*(t-pts[pts.length-1][0]))*(.97+((r>>8)%30)/1000);pts.push([Math.min(t,24),Math.max(S,.04)])}return pts};
const A=curve(.085,7),B=curve(.045,11);
const draw=()=>{const W=s.clientWidth,H=s.clientHeight,ml=44,mr=W<420?16:110,mt=20,mb=40;const x=t=>ml+t/24*(W-ml-mr),y=v=>mt+(1-v)*(H-mt-mb);
const step=pts=>'M'+pts.map((p,i)=>i?`H${x(p[0]).toFixed(1)}V${y(p[1]).toFixed(1)}`:`${x(0)},${y(1)}`).join('');
let g='';[0,.5,1].forEach(v=>g+=`<line x1="${ml}" x2="${W-mr}" y1="${y(v)}" y2="${y(v)}" stroke="rgb(251 246 236 / .15)"/><text x="${ml-8}" y="${y(v)+4}" text-anchor="end">${v*100}%</text>`);
[0,6,12,18,24].forEach(t=>g+=`<text x="${x(t)}" y="${H-mb+20}" text-anchor="middle">${t}</text>`);
g+=`<text x="${(ml+W-mr)/2}" y="${H-4}" text-anchor="middle">${t('semanas de tratamento')}</text>`;
g+=`<path d="${step(B)}" fill="none" stroke="#3fb8a8" stroke-width="2.5"/><path d="${step(A)}" fill="none" stroke="#f26a1b" stroke-width="3"/>`;
if(W>=420){g+=`<text x="${W-mr+8}" y="${y(A.at(-1)[1])+4}" fill="#ff9a5c">${t('Ferida tipo A')}</text><text x="${W-mr+8}" y="${y(B.at(-1)[1])+4}" fill="#5fd0c0">${t('Ferida tipo B')}</text>`}
g+=`<text x="${W-mr}" y="${mt+14}" text-anchor="end" fill="#fbf6ec" style="font-weight:700">${t('Feridas abertas · dados fictícios')}</text>`;
s.innerHTML=g};
drawKM=draw;
const ro=new ResizeObserver(draw);ro.observe(s);
}
