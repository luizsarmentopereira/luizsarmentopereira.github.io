/* Conteúdo do briefing de identidade visual: etapas, perguntas e as opções visuais (moodboard, cores, paletas, tipografia, arquétipos e tipos de logo). */
window.BRIEF = (() => {
const svg = (body, bg) => `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="200" fill="${bg}"/>${body}</svg>`;
const txt = (x, y, s, fam, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="${fam}" font-size="${size}" fill="${fill}" ${extra}>${s}</text>`;

/* Estilos do moodboard: cada um vira um cartão desenhado em SVG. */
const MOODS = [
 {id:'minimal', n:'Minimalista e limpo', d:'Muito espaço em branco, poucos elementos, linhas finas e tipografia discreta.', pal:['#f5f5f2','#1a1a1a','#b9b9b4','#e4e2dc'], f:'Poppins',
  art:()=>svg(`<line x1="40" y1="150" x2="280" y2="150" stroke="#1a1a1a" stroke-width="1.5"/><circle cx="252" cy="66" r="16" fill="none" stroke="#1a1a1a" stroke-width="1.5"/>${txt(40,138,'menos é mais','Poppins',26,'#1a1a1a','font-weight="600" letter-spacing="-.5"')}`,'#f5f5f2')},
 {id:'nordico', n:'Natural nórdico', d:'Tons de areia, madeira e verde-sálvia, formas suaves e sensação de casa arrumada.', pal:['#efe8dc','#a3b18a','#c8a27a','#4a4a3f'], f:'DM Sans',
  art:()=>svg(`<rect x="196" y="28" width="96" height="144" rx="48" fill="#a3b18a"/><circle cx="150" cy="136" r="34" fill="#c8a27a"/><rect x="36" y="44" width="70" height="8" rx="4" fill="#4a4a3f"/><rect x="36" y="60" width="46" height="8" rx="4" fill="#4a4a3f" opacity=".5"/>${txt(36,170,'hygge','DM Sans',30,'#4a4a3f')}`,'#efe8dc')},
 {id:'tropical', n:'Tropical vibrante', d:'Cores saturadas, folhas, calor e alegria. Verão o ano inteiro.', pal:['#ff6b3d','#1f9d55','#ff4f8b','#ffd23f'], f:'Fredoka',
  art:()=>svg(`<circle cx="250" cy="60" r="38" fill="#ffd23f"/><ellipse cx="70" cy="160" rx="80" ry="34" fill="#1f9d55" transform="rotate(-28 70 160)"/><ellipse cx="128" cy="182" rx="70" ry="24" fill="#16804a" transform="rotate(-62 128 182)"/><ellipse cx="290" cy="170" rx="60" ry="22" fill="#ff4f8b" transform="rotate(30 290 170)"/>${txt(36,82,'Sol & mar','Fredoka',40,'#fff','font-weight="600"')}`,'#ff6b3d')},
 {id:'retro70', n:'Retrô anos 70', d:'Arcos e listras em laranja, mostarda e marrom, nostalgia calorosa.', pal:['#f4e1c1','#e76f24','#e9a23b','#6b3e26'], f:'Righteous',
  art:()=>svg(`<g fill="none" stroke-width="16"><path d="M200 200a80 80 0 0 1 160 0" stroke="#6b3e26"/><path d="M216 200a64 64 0 0 1 128 0" stroke="#e76f24"/><path d="M232 200a48 48 0 0 1 96 0" stroke="#e9a23b"/></g>${txt(32,96,'Groovy','Righteous',50,'#6b3e26')}<rect x="32" y="116" width="150" height="10" fill="#e76f24"/><rect x="32" y="132" width="150" height="10" fill="#e9a23b"/>`,'#f4e1c1')},
 {id:'luxo', n:'Luxo editorial', d:'Preto profundo, dourado e serifas elegantes. Exclusivo e silencioso.', pal:['#111111','#c9a54c','#f3ece0','#2a2a2a'], f:'Playfair Display',
  art:()=>svg(`<rect x="22" y="22" width="276" height="156" fill="none" stroke="#c9a54c" stroke-width="1.2"/><rect x="30" y="30" width="260" height="140" fill="none" stroke="#c9a54c" stroke-width=".6"/>${txt(160,112,'Maison','Playfair Display',46,'#f3ece0','text-anchor="middle" font-weight="700"')}${txt(160,140,'P A R I S','DM Sans',11,'#c9a54c','text-anchor="middle"')}`,'#111111')},
 {id:'organico', n:'Orgânico e feito à mão', d:'Papel kraft, terracota, formas irregulares e letra manuscrita.', pal:['#d9c3a0','#b5653c','#5c4a32','#efe3cc'], f:'Caveat',
  art:()=>svg(`<path d="M218 40c40-10 74 20 70 60s-36 70-80 62-56-38-50-70 24-46 60-52z" fill="#b5653c"/><path d="M40 150c20-8 50-4 70 6" stroke="#5c4a32" stroke-width="3" fill="none" stroke-linecap="round"/>${txt(36,110,'feito à mão','Caveat',46,'#5c4a32','font-weight="600"')}`,'#d9c3a0')},
 {id:'tech', n:'Tecnológico futurista', d:'Fundo escuro, neon, grades e precisão. Inovação e velocidade.', pal:['#0b1020','#22d3ee','#8b5cf6','#e2e8f0'], f:'Space Mono',
  art:()=>svg(`<g stroke="#22d3ee" stroke-opacity=".18">${Array.from({length:9},(_,i)=>`<line x1="${i*40}" y1="0" x2="${i*40}" y2="200"/>`).join('')}${Array.from({length:6},(_,i)=>`<line x1="0" y1="${i*40}" x2="320" y2="${i*40}"/>`).join('')}</g><polyline points="30,150 90,120 140,132 200,70 290,52" fill="none" stroke="#8b5cf6" stroke-width="3"/><circle cx="200" cy="70" r="5" fill="#22d3ee"/>${txt(30,60,'&gt; v2.0_','Space Mono',30,'#e2e8f0','font-weight="700"')}`,'#0b1020')},
 {id:'brutal', n:'Brutalista', d:'Blocos crus, contraste máximo, tipografia pesada e nenhuma firula.', pal:['#e9e9e9','#000000','#ff2e00','#ffffff'], f:'Archivo Black',
  art:()=>svg(`<rect x="0" y="120" width="320" height="80" fill="#000"/><rect x="214" y="22" width="80" height="80" fill="#ff2e00"/>${txt(24,100,'CRU.','Archivo Black',64,'#000')}${txt(24,168,'SEM FILTRO','Archivo Black',22,'#e9e9e9')}`,'#e9e9e9')},
 {id:'memphis', n:'Pop / Memphis', d:'Rabiscos, triângulos e bolinhas coloridas. Divertido e cheio de energia.', pal:['#fff6e5','#ff5fa2','#3a86ff','#ffbe0b'], f:'Archivo Black',
  art:()=>svg(`<path d="M24 50q16-24 32 0t32 0 32 0" stroke="#3a86ff" stroke-width="6" fill="none" stroke-linecap="round"/><polygon points="250,24 296,96 204,96" fill="#ffbe0b"/><circle cx="270" cy="150" r="26" fill="#ff5fa2"/>${Array.from({length:12},(_,i)=>`<circle cx="${30+(i%6)*14}" cy="${150+Math.floor(i/6)*14}" r="3.5" fill="#111"/>`).join('')}${txt(110,128,'POP!','Archivo Black',44,'#111')}`,'#fff6e5')},
 {id:'vintage', n:'Clássico vintage', d:'Selos, verde-garrafa, dourado e serifas de gravura. Tradição e herança.', pal:['#f1e6cf','#23423a','#b08d45','#7a2e2a'], f:'Cinzel',
  art:()=>svg(`<circle cx="160" cy="100" r="74" fill="#23423a"/><circle cx="160" cy="100" r="64" fill="none" stroke="#b08d45" stroke-width="1.5" stroke-dasharray="3 4"/>${txt(160,96,'CASA','Cinzel',30,'#f1e6cf','text-anchor="middle" font-weight="600"')}${txt(160,122,'DESDE 1987','Cinzel',11,'#b08d45','text-anchor="middle"')}`,'#f1e6cf')},
 {id:'raizes', n:'Raízes brasileiras', d:'Azulejo, cordel, xilogravura e cores de feira. Orgulho regional.', pal:['#f7f1e3','#1d4e89','#d1495b','#edae49'], f:'Libre Baskerville',
  art:()=>svg(`<defs><pattern id="az" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#f7f1e3"/><path d="M20 4l6 10 10 6-10 6-6 10-6-10-10-6 10-6z" fill="#1d4e89"/><circle cx="20" cy="20" r="4" fill="#f7f1e3"/><circle cx="0" cy="0" r="7" fill="#1d4e89"/><circle cx="40" cy="0" r="7" fill="#1d4e89"/><circle cx="0" cy="40" r="7" fill="#1d4e89"/><circle cx="40" cy="40" r="7" fill="#1d4e89"/></pattern></defs><rect x="160" width="160" height="200" fill="url(#az)"/><rect x="24" y="118" width="112" height="8" fill="#d1495b"/><rect x="24" y="132" width="80" height="8" fill="#edae49"/>${txt(24,96,'Raízes','Libre Baskerville',34,'#1d4e89','font-weight="700"')}`,'#f7f1e3')},
 {id:'corporativo', n:'Corporativo confiável', d:'Azuis, cinzas, grid organizado e dados. Segurança e competência.', pal:['#f4f6f9','#12355b','#2f80ed','#9aa5b1'], f:'Poppins',
  art:()=>svg(`<rect x="196" y="110" width="20" height="60" fill="#9aa5b1"/><rect x="226" y="80" width="20" height="90" fill="#2f80ed"/><rect x="256" y="46" width="20" height="124" fill="#12355b"/>${txt(28,92,'Confiança','Poppins',30,'#12355b','font-weight="600"')}<rect x="28" y="110" width="120" height="6" rx="3" fill="#2f80ed"/><rect x="28" y="124" width="86" height="6" rx="3" fill="#9aa5b1"/>`,'#f4f6f9')},
 {id:'ludico', n:'Infantil e lúdico', d:'Formas redondas, cores de brinquedo e muita leveza.', pal:['#fff4d6','#ff7b7b','#4cc9f0','#80ed99'], f:'Fredoka',
  art:()=>svg(`<path d="M40 170a120 120 0 0 1 240 0" fill="none" stroke="#ff7b7b" stroke-width="16"/><path d="M60 170a100 100 0 0 1 200 0" fill="none" stroke="#ffd166" stroke-width="16"/><path d="M80 170a80 80 0 0 1 160 0" fill="none" stroke="#80ed99" stroke-width="16"/><path d="M100 170a60 60 0 0 1 120 0" fill="none" stroke="#4cc9f0" stroke-width="16"/>${txt(160,160,'Brincar!','Fredoka',30,'#3d3d6b','text-anchor="middle" font-weight="600"')}`,'#fff4d6')},
 {id:'zen', n:'Calma e bem-estar', d:'Lilás, areia, círculos suaves e respiro. Equilíbrio e cuidado.', pal:['#efe9f4','#b8a1d9','#e8d8c4','#5d5470'], f:'Great Vibes',
  art:()=>svg(`<circle cx="230" cy="92" r="62" fill="#b8a1d9" opacity=".55"/><circle cx="196" cy="118" r="46" fill="#e8d8c4" opacity=".9"/>${txt(36,118,'respire','Great Vibes',54,'#5d5470')}`,'#efe9f4')},
 {id:'industrial', n:'Industrial urbano', d:'Concreto, preto e amarelo de sinalização. Robusto e prático.', pal:['#8a8d91','#1c1c1c','#f5c400','#d9d9d9'], f:'Bebas Neue',
  art:()=>svg(`<defs><pattern id="hz" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="28" fill="#f5c400"/><rect x="14" width="14" height="28" fill="#1c1c1c"/></pattern></defs><rect y="150" width="320" height="50" fill="url(#hz)"/>${txt(28,120,'OFICINA 22','Bebas Neue',70,'#1c1c1c')}`,'#8a8d91')},
 {id:'deco', n:'Art déco', d:'Geometria em leque, simetria, dourado e azul-noite. Glamour clássico.', pal:['#14213d','#d4af37','#f2e9d8','#0b132b'], f:'Cinzel',
  art:()=>svg(`<g fill="none" stroke="#d4af37" stroke-width="1.6">${Array.from({length:7},(_,i)=>`<line x1="160" y1="190" x2="${40+i*40}" y2="60"/>`).join('')}<path d="M60 190a100 100 0 0 1 200 0"/><path d="M90 190a70 70 0 0 1 140 0"/></g>${txt(160,46,'GRAND HOTEL','Cinzel',24,'#f2e9d8','text-anchor="middle" font-weight="600"')}`,'#14213d')},
 {id:'esportivo', n:'Esportivo e energético', d:'Diagonais, itálico, vermelho e preto. Movimento e superação.', pal:['#ffffff','#e10600','#111111','#c7c7c7'], f:'Bebas Neue',
  art:()=>svg(`<polygon points="180,0 320,0 320,200 100,200" fill="#111"/><polygon points="150,0 172,0 92,200 70,200" fill="#e10600"/>${txt(24,110,'MOVE','Bebas Neue',80,'#111','transform="skewX(-12)"')}${txt(214,170,'+ RÁPIDO','Bebas Neue',26,'#fff')}`,'#ffffff')},
 {id:'delicado', n:'Delicado e romântico', d:'Rosa-pó, flores, curvas e letra cursiva. Afeto e cuidado.', pal:['#f8e1e2','#d98c95','#8e5b63','#fff8f6'], f:'Great Vibes',
  art:()=>svg(`${[[248,62],[278,96],[236,110]].map(([x,y])=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<ellipse rx="9" ry="16" cy="-14" fill="#d98c95" transform="rotate(${a})"/>`).join('')}<circle r="6" fill="#fff8f6"/></g>`).join('')}${txt(30,124,'com carinho','Great Vibes',48,'#8e5b63')}`,'#f8e1e2')}
];

/* Cores soltas: o cliente marca as que ama e as que quer evitar. */
const CORES = [
 ['#d62828','Vermelho intenso','energia, paixão, urgência'],['#f77f00','Laranja','entusiasmo, criatividade, calor'],['#fcbf49','Amarelo','otimismo, alegria, atenção'],
 ['#c4693d','Terracota','acolhimento, terra, brasilidade'],['#7f5539','Marrom','artesanal, rústico, confiável'],['#e9dcc6','Areia / bege','neutro, acolhedor, natural'],
 ['#2d6a4f','Verde floresta','natureza, crescimento, saúde'],['#95d5b2','Verde menta','frescor, leveza, bem-estar'],['#6b705c','Verde oliva','sóbrio, orgânico, maduro'],
 ['#2a9d8f','Turquesa','equilíbrio, clareza, cuidado'],['#8ecae6','Azul céu','calma, leveza, abertura'],['#1d4ed8','Azul royal','confiança, tecnologia, segurança'],
 ['#14213d','Azul marinho','seriedade, autoridade, tradição'],['#6a4c93','Roxo','criatividade, mistério, espiritualidade'],['#c8b6ff','Lilás','delicadeza, sonho, calma'],
 ['#ff006e','Rosa choque','ousadia, irreverência, juventude'],['#ffc8dd','Rosa claro','doçura, afeto, delicadeza'],['#6d213c','Vinho','sofisticação, intensidade, maturidade'],
 ['#c9a54c','Dourado','luxo, conquista, prestígio'],['#8d99ae','Cinza','neutro, técnico, equilíbrio'],['#111111','Preto','elegância, força, exclusividade'],
 ['#ffffff','Branco','pureza, simplicidade, espaço'],['#e9ff70','Verde-limão','novidade, energia, irreverência'],['#5c677d','Azul-ardósia','discreto, moderno, sóbrio']
];

/* Paletas prontas para escolher as favoritas. */
const PALETAS = [
 ['Brisa costeira',['#0b3954','#087e8b','#bfd7ea','#fdfcdc','#ff5a5f']],
 ['Terra e barro',['#582f0e','#7f4f24','#b6ad90','#c2c5aa','#a68a64']],
 ['Neon noturno',['#0d0221','#261447','#ff3864','#2de2e6','#f6019d']],
 ['Jardim tropical',['#004b23','#38b000','#ffbe0b','#fb5607','#ff006e']],
 ['Café e papel',['#3c2a21','#6f4e37','#d5b895','#f5ebe0','#1a120b']],
 ['Luxo noir',['#0a0a0a','#1f1f1f','#c9a54c','#e6d3a3','#f5f1e8']],
 ['Pastel doce',['#ffd6e0','#ffefcf','#c1fba4','#a0e7e5','#b4a7f5']],
 ['Floresta profunda',['#081c15','#1b4332','#40916c','#95d5b2','#d8f3dc']],
 ['Pop primário',['#ffffff','#111111','#e63946','#1d3557','#ffb703']],
 ['Pôr do sol retrô',['#264653','#2a9d8f','#e9c46a','#f4a261','#e76f51']],
 ['Nórdico neutro',['#f4f1ea','#d9d2c5','#a3b18a','#588157','#3a5a40']],
 ['Azulejo e cal',['#ffffff','#e8eef7','#1d4e89','#0b2545','#d1495b']]
];

/* Estilos de tipografia, com uma fonte de amostra para cada um. */
const TIPOS = [
 ['serif-classica','Serifada clássica','Libre Baskerville','Tradição','tradição, credibilidade, saber'],
 ['serif-editorial','Serifada editorial','Playfair Display','Elegância','sofisticação, moda, luxo'],
 ['geometrica','Sem serifa geométrica','Poppins','Moderno','modernidade, clareza, tecnologia'],
 ['humanista','Sem serifa humanista','DM Sans','Simples','proximidade, leveza, naturalidade'],
 ['condensada','Condensada de impacto','Bebas Neue','IMPACTO','força, esporte, urgência'],
 ['pesada','Grotesca pesada','Archivo Black','Direto','atitude, ousadia, contemporâneo'],
 ['arredondada','Arredondada amigável','Fredoka','Amigável','simpatia, público infantil, leveza'],
 ['manuscrita','Manuscrita casual','Caveat','Feito à mão','autenticidade, artesanal, pessoal'],
 ['script','Script elegante','Great Vibes','Encanto','romance, delicadeza, celebração'],
 ['slab','Serifa quadrada (slab)','Roboto Slab','Robusto','solidez, vintage, editorial'],
 ['mono','Monoespaçada','Space Mono','code_01','tecnologia, precisão, nerd'],
 ['display-retro','Display retrô','Righteous','Retrô','nostalgia, diversão, anos 70'],
 ['gravura','Capitulares de gravura','Cinzel','HERANÇA','clássico, institucional, monumental'],
 ['tech-retro','Tech retrô','Chakra Petch','Arcade','games, retrô digital, cultura pop']
];

/* Os 12 arquétipos de marca. */
const ARQ = [
 ['inocente','Inocente','Otimista, simples e honesta. Promete felicidade e pureza.','marcas de produtos naturais, bebês e bem-estar'],
 ['explorador','Explorador','Livre, aventureira e autêntica. Convida a descobrir.','marcas de viagem, aventura e outdoor'],
 ['sabio','Sábio','Busca a verdade e o conhecimento. Ensina e orienta.','universidades, consultorias, ciência e jornalismo'],
 ['heroi','Herói','Coragem, superação e desempenho. Prova o próprio valor.','esporte, performance e conquistas'],
 ['rebelde','Fora da lei','Quebra regras e desafia o comum. Revolução.','marcas de atitude, música e moda alternativa'],
 ['mago','Mago','Transforma e encanta. Faz o impossível acontecer.','entretenimento, tecnologia e beleza'],
 ['comum','Cara comum','Gente como a gente. Pertencimento e simplicidade.','varejo popular, comida caseira e serviços do dia a dia'],
 ['amante','Amante','Paixão, sensualidade e beleza. Cria intimidade.','cosméticos, perfumes, moda e gastronomia'],
 ['bobo','Bobo da corte','Alegre, irreverente e divertido. Vive o momento.','snacks, bebidas, marcas com humor'],
 ['cuidador','Cuidador','Protege, acolhe e serve. Compaixão em primeiro lugar.','saúde, educação, ONGs e cuidados'],
 ['criador','Criador','Imaginação e originalidade. Constrói coisas novas.','design, arte, ferramentas criativas e DIY'],
 ['governante','Governante','Controle, liderança e excelência. Cria ordem.','bancos, luxo, marcas premium e institucionais']
];

/* Tipos de marca (logo), cada um com um desenho simples. */
const LOGOS = [
 ['logotipo','Só o nome (logotipo)','O nome escrito com uma tipografia marcante.','<text x="60" y="58" text-anchor="middle" font-family="Playfair Display" font-weight="700" font-size="26" fill="currentColor">Marca</text>'],
 ['simbolo-nome','Símbolo + nome','Um ícone ao lado ou acima do nome.','<circle cx="26" cy="46" r="14" fill="currentColor"/><text x="48" y="54" font-family="Poppins" font-weight="600" font-size="20" fill="currentColor">Marca</text>'],
 ['monograma','Monograma','As iniciais combinadas num desenho só.','<rect x="38" y="16" width="44" height="44" rx="6" fill="none" stroke="currentColor" stroke-width="3"/><text x="60" y="48" text-anchor="middle" font-family="Cinzel" font-weight="600" font-size="22" fill="currentColor">MS</text>'],
 ['emblema','Emblema / selo','Nome dentro de uma forma, como um brasão ou carimbo.','<circle cx="60" cy="38" r="26" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="38" r="20" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 3"/><text x="60" y="43" text-anchor="middle" font-family="Cinzel" font-weight="600" font-size="12" fill="currentColor">MARCA</text>'],
 ['mascote','Mascote / personagem','Um personagem que representa a marca.','<circle cx="60" cy="38" r="24" fill="currentColor"/><circle cx="52" cy="34" r="4" style="fill:var(--card)"/><circle cx="68" cy="34" r="4" style="fill:var(--card)"/><path d="M50 46q10 8 20 0" style="stroke:var(--card)" stroke-width="3" fill="none" stroke-linecap="round"/>'],
 ['abstrato','Símbolo abstrato','Uma forma geométrica única, sem desenho literal.','<path d="M40 60l20-40 20 40z" fill="currentColor"/><circle cx="60" cy="48" r="9" style="fill:var(--card)"/>'],
 ['letra','Letra-símbolo','Uma única letra estilizada como ícone.','<text x="60" y="62" text-anchor="middle" font-family="Archivo Black" font-size="54" fill="currentColor">M</text>']
];

const SEGMENTOS = ['Saúde e bem-estar','Beleza e estética','Alimentação e gastronomia','Moda e acessórios','Educação e cursos','Tecnologia e software','Serviços profissionais (advocacia, contabilidade, consultoria)','Arquitetura, design e construção','Varejo e comércio','Turismo e hotelaria','Esporte e fitness','Arte, música e cultura','Eventos e festas','Pets','Imobiliário','Indústria','ONG e causas sociais','Setor público','Religioso','Infantil','Agro e rural','Outro'];
const VALORES = ['Confiança','Inovação','Acolhimento','Tradição','Ousadia','Sustentabilidade','Transparência','Excelência','Diversão','Simplicidade','Exclusividade','Proximidade','Agilidade','Criatividade','Segurança','Liberdade','Respeito','Regionalidade','Inclusão','Cuidado','Precisão','Autenticidade'];
const TOM = ['Formal','Próximo e informal','Técnico','Bem-humorado','Inspirador','Acolhedor','Direto ao ponto','Poético','Provocador','Didático','Sofisticado','Jovem'];
const PONTOS = ['Instagram','TikTok','LinkedIn','Facebook','YouTube','WhatsApp','Site','Loja virtual','Cartão de visita','Papelaria (papel timbrado, envelope)','Embalagem','Etiqueta / tag','Fachada e placa','Sinalização interna','Uniforme','Veículo','Brindes','Apresentações','Materiais impressos (folder, cardápio)','Produto físico','Aplicativo','Eventos e estandes'];
const ENTREGAVEIS = ['Logo principal e variações (horizontal, vertical, ícone)','Paleta de cores','Tipografia','Manual de marca (brandbook)','Grafismos e padrões','Ícones','Papelaria','Modelos para redes sociais','Destaques e capa do Instagram','Assinatura de e-mail','Embalagem','Sinalização / fachada','Uniforme','Apresentação (slides)','Site ou landing page','Mockups de apresentação'];
const PUBLICO_IDADE = ['Crianças','Adolescentes','18 a 24','25 a 34','35 a 44','45 a 59','60+'];

/* Diferencial semântico: 1 = lado esquerdo, 7 = lado direito. */
const ESCALAS = [
 ['classica','Clássica','Moderna'],['seria','Séria','Divertida'],['sobria','Sóbria','Ousada'],
 ['acessivel','Acessível / popular','Exclusiva / premium'],['minimal','Minimalista','Rica em detalhes'],
 ['delicada','Delicada','Robusta'],['jovem','Jovem','Madura'],['racional','Racional','Emocional'],
 ['local','Local / regional','Global'],['artesanal','Artesanal','Tecnológica'],['calma','Calma','Energética'],
 ['silenciosa','Discreta','Chamativa']
];

/* Etapas do questionário. Tipos de campo: text, email, tel, url, area, select, radio, chips, scale, arq, mood, cores, paletas, tipos, logos, list, keep, check. */
const ETAPAS = [
 {id:'inicio', t:'Vamos começar', i:'Conte quem é você e qual marca vamos criar. Só o nome da marca, o seu nome e um contato são obrigatórios: o resto você pode pular.', f:[
  {k:'marca', t:'text', l:'Nome da marca', ph:'Ex.: Café Brisa', req:1},
  {k:'pessoa', t:'text', l:'Seu nome', ph:'Quem está respondendo', req:1},
  {k:'cargo', t:'text', l:'Sua relação com a marca', ph:'Ex.: fundadora, sócio, gerente de marketing'},
  {k:'whats', t:'tel', l:'WhatsApp', ph:'(81) 90000-0000', h:'Informe WhatsApp ou e-mail para eu poder responder.'},
  {k:'email', t:'email', l:'E-mail', ph:'voce@exemplo.com'},
  {k:'tipo', t:'radio', l:'O que vamos identificar?', o:[['empresa','Empresa ou negócio'],['pessoal','Marca pessoal / profissional'],['produto','Produto ou linha de produtos'],['evento','Evento ou projeto'],['ong','ONG, coletivo ou causa'],['outro','Outro']]},
  {k:'segmento', t:'select', l:'Segmento', o:SEGMENTOS},
  {k:'segmento_outro', t:'text', l:'Se escolheu "Outro", qual é o segmento?', ph:'', show:a=>a.segmento==='Outro'},
  {k:'local', t:'text', l:'Cidade / região de atuação', ph:'Ex.: Recife, PE, e atendimento online para todo o Brasil'},
  {k:'estagio', t:'radio', l:'Em que momento a marca está?', o:[['nova','Nova: ainda não tem identidade'],['rebranding','Rebranding: quer mudar tudo'],['refresh','Atualização: manter a essência e modernizar'],['expansao','Expansão: nova linha, filial ou submarca']]},
  {k:'links', t:'area', l:'Site, Instagram ou outros links atuais', ph:'Um por linha', r:2}
 ]},
 {id:'historia', t:'História e essência', i:'Por trás de toda boa identidade existe uma história. Quanto mais detalhes, mais a marca vai parecer sua.', f:[
  {k:'origem', t:'area', l:'Como a marca nasceu?', ph:'Quem fundou, quando, por quê, algum momento marcante...', r:4},
  {k:'nome_sig', t:'area', l:'O nome tem algum significado ou história?', ph:'Origem do nome, homenagem, trocadilho, idioma...', r:2},
  {k:'oferta', t:'area', l:'O que a marca faz ou vende, em poucas palavras?', ph:'Produtos, serviços, como funciona', r:3},
  {k:'missao', t:'area', l:'Qual problema resolve na vida das pessoas?', ph:'A transformação que você entrega', r:3},
  {k:'valores', t:'chips', l:'Valores principais', max:5, o:VALORES, outro:1, h:'Escolha até 5.'},
  {k:'diferencial', t:'area', l:'O que te diferencia dos concorrentes?', ph:'Por que escolher você e não outro?', r:3},
  {k:'frase', t:'text', l:'Uma frase que resume a marca', ph:'Ex.: "Café de verdade, sem pressa."'},
  {k:'slogan', t:'text', l:'Já existe slogan ou assinatura? Qual?', ph:'Deixe em branco se não tiver'},
  {k:'futuro', t:'area', l:'Onde a marca quer estar daqui a 5 anos?', ph:'Crescimento, novos mercados, reconhecimento...', r:2}
 ]},
 {id:'publico', t:'Público', i:'Para quem a marca fala? A identidade precisa conversar com essas pessoas.', f:[
  {k:'idade', t:'chips', l:'Faixa etária principal', o:PUBLICO_IDADE},
  {k:'genero', t:'radio', l:'Gênero predominante do público', o:[['todos','Todos, sem predominância'],['mulheres','Mais mulheres'],['homens','Mais homens'],['diverso','Público LGBTQIA+ ou diverso como foco']]},
  {k:'renda', t:'radio', l:'Perfil de consumo', o:[['popular','Popular: preço é decisivo'],['medio','Intermediário: custo-benefício'],['alto','Alto: paga por qualidade'],['luxo','Luxo: busca exclusividade'],['b2b','Empresas (B2B)']]},
  {k:'persona', t:'area', l:'Descreva o seu cliente ideal', ph:'Profissão, rotina, gostos, o que valoriza, onde passa o tempo...', r:4},
  {k:'dor', t:'area', l:'O que esse cliente sente antes de te encontrar?', ph:'Medos, frustrações, desejos', r:3},
  {k:'pontos', t:'chips', l:'Onde a marca vai aparecer?', o:PONTOS, outro:1, h:'Marque todos os pontos de contato. Isso define formatos e versões do logo.'},
  {k:'canal_principal', t:'text', l:'Qual é o canal mais importante hoje?', ph:'Ex.: Instagram, a fachada da loja, o site'}
 ]},
 {id:'mercado', t:'Mercado e referências', i:'Ver quem está ao redor ajuda a encontrar espaço para se destacar.', f:[
  {k:'concorrentes', t:'list', l:'Concorrentes', cols:[['nome','Nome'],['link','Link ou @'],['nota','O que acha da marca deles?']], max:5},
  {k:'admira', t:'list', l:'Marcas que você admira (de qualquer área)', cols:[['nome','Marca'],['link','Link ou @'],['nota','O que te atrai nela?']], max:5},
  {k:'pinterest', t:'url', l:'Tem uma pasta de referências (Pinterest, Behance, Drive)?', ph:'https://'},
  {k:'nao_quer', t:'area', l:'O que a marca NUNCA deve parecer?', ph:'Ex.: infantil, genérica, cara demais, parecida com tal concorrente', r:3}
 ]},
 {id:'personalidade', t:'Personalidade', i:'Se a marca fosse uma pessoa, como ela seria? Arraste cada barra para o lado que mais combina. Deixe no meio se for equilíbrio.', f:[
  {k:'escalas', t:'scale', o:ESCALAS},
  {k:'arquetipos', t:'arq', l:'Arquétipos', max:2, h:'Escolha até 2 personagens que mais combinam com a marca.'},
  {k:'tom', t:'chips', l:'Tom de voz', max:3, o:TOM, h:'Como a marca fala? Até 3.'},
  {k:'pessoa_marca', t:'area', l:'Se a marca fosse uma pessoa famosa ou um personagem, quem seria?', ph:'E por quê?', r:2}
 ]},
 {id:'moodboard', t:'Moodboard', i:'Reaja a cada estilo: amei, talvez ou não combina. Não precisa pensar muito, vá pela primeira impressão.', f:[
  {k:'moods', t:'mood'},
  {k:'mood_obs', t:'area', l:'Algo que você imagina e não apareceu aqui?', ph:'Texturas, épocas, lugares, objetos, filmes...', r:2}
 ]},
 {id:'cores', t:'Cores', i:'Cores despertam emoções. Toque uma vez para "amo" e duas vezes para "evitar".', f:[
  {k:'cores', t:'cores'},
  {k:'paletas', t:'paletas', l:'Paletas favoritas', max:3, h:'Escolha até 3 combinações que te agradam.'},
  {k:'temperatura', t:'radio', l:'Temperatura', o:[['quente','Quente (laranjas, vermelhos, terrosos)'],['fria','Fria (azuis, verdes, roxos)'],['neutra','Neutra'],['mista','Tanto faz / mista']]},
  {k:'intensidade', t:'radio', l:'Intensidade', o:[['vibrante','Vibrante e saturada'],['suave','Suave e pastel'],['terrosa','Terrosa e natural'],['sobria','Sóbria, quase monocromática']]},
  {k:'fundo', t:'radio', l:'Clima geral', o:[['claro','Claro e arejado'],['escuro','Escuro e marcante'],['ambos','Os dois, conforme o uso']]},
  {k:'cores_fixas', t:'keep', l:'Alguma cor precisa ficar? (da marca atual, do segmento, da cidade...)', max:4},
  {k:'cores_obs', t:'area', l:'Observações sobre cores', ph:'Ex.: a concorrência toda usa azul; meu público associa verde a saúde', r:2}
 ]},
 {id:'tipografia', t:'Tipografia', i:'As letras também têm personalidade. Toque uma vez para "amo" e duas vezes para "evitar".', f:[
  {k:'tipos', t:'tipos'},
  {k:'tipo_obs', t:'area', l:'Observações sobre as letras', ph:'Ex.: precisa ser legível de longe na fachada', r:2}
 ]},
 {id:'logo', t:'Logo', i:'Que tipo de marca combina mais com o seu negócio?', f:[
  {k:'logos', t:'logos', l:'Tipos de logo que agradam', max:3, h:'Escolha até 3.'},
  {k:'elementos', t:'area', l:'Algum elemento, símbolo ou ideia que gostaria de ver?', ph:'Ex.: um grão de café, a letra B, uma onda, algo que lembre o Recife', r:3},
  {k:'evitar', t:'area', l:'Algum elemento a evitar?', ph:'Clichês do segmento, símbolos com outro significado...', r:2},
  {k:'logo_atual', t:'radio', l:'Sobre o logo atual (se existir)', o:[['nenhum','Não tenho logo'],['manter','Gosto e quero manter a base'],['partes','Quero manter algumas partes'],['descartar','Pode descartar tudo']]},
  {k:'logo_atual_obs', t:'area', l:'O que gosta e o que não gosta no logo atual?', ph:'', r:2, show:a=>a.logo_atual==='manter'||a.logo_atual==='partes'}
 ]},
 {id:'projeto', t:'Projeto', i:'Últimos detalhes para eu montar a proposta.', f:[
  {k:'entregaveis', t:'check', l:'O que você precisa receber?', o:ENTREGAVEIS},
  {k:'prazo', t:'radio', l:'Prazo', o:[['urgente','Urgente: até 2 semanas'],['mes','Em até 1 mês'],['2meses','Em até 2 meses'],['flexivel','Sem pressa']]},
  {k:'data_marco', t:'text', l:'Existe alguma data importante?', ph:'Ex.: inauguração em 15/03, feira em maio'},
  {k:'investimento', t:'radio', l:'Investimento previsto', o:[['ate1','Até R$ 1.000'],['1a3','R$ 1.000 a R$ 3.000'],['3a6','R$ 3.000 a R$ 6.000'],['6mais','Acima de R$ 6.000'],['conversar','Prefiro conversar']]},
  {k:'decisores', t:'text', l:'Quem aprova a marca?', ph:'Ex.: eu e minha sócia'},
  {k:'obs', t:'area', l:'Mais alguma coisa que eu deveria saber?', ph:'Medos, sonhos, detalhes, qualquer coisa', r:4}
 ]},
 {id:'enviar', t:'Revisar e enviar', i:'Confira o resumo e envie para mim. Junto vai um roteiro completo que eu uso para desenvolver a sua identidade.', f:[]}
];

return {MOODS, CORES, PALETAS, TIPOS, ARQ, LOGOS, ESCALAS, ETAPAS, CONTATO:{whats:'5581996627448', email:'luizsarmentopereira@gmail.com'}};
})();
