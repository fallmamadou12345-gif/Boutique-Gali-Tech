export const CATALOGUE_BASE = [
  // ── CHAIR DÉMARRAGE ──
  {id:'1', nom:'Démarrage Chair Standard', phase:'demarrage_chair', categorie:'chair',
   desc:'Aliment complet starter pour poussins chair 0-10 jours. Haute protéine pour démarrage optimal.',
   pb:23, em:3050, ca:1.0, p:0.65, lysine:1.40, methionine:0.55, humidite:12,
   ration_min:12, ration_max:35, age_debut:0, age_fin:10,
   prix:19500, fournisseur:'SEPA Sénégal', forme:'Miettes', couleur:'#2d8a10', badge:'bg-ok'},

  {id:'2', nom:'Prestarter Haute Énergie', phase:'demarrage_chair', categorie:'chair',
   desc:'Pré-starter enrichi en vitamines et probiotiques. Idéal premiers 5 jours. Digestibilité maximale.',
   pb:24, em:3100, ca:0.95, p:0.60, lysine:1.50, methionine:0.58, humidite:11,
   ration_min:10, ration_max:20, age_debut:0, age_fin:5,
   prix:22000, fournisseur:'Avicola Pro', forme:'Granulés fins', couleur:'#1e5c0a', badge:'bg-ok'},

  {id:'3', nom:'Démarrage Chair Économique', phase:'demarrage_chair', categorie:'chair',
   desc:'Formule équilibrée pour démarrage chair avec anticoccidien inclus. Rapport qualité-prix optimal.',
   pb:22, em:3000, ca:1.0, p:0.65, lysine:1.35, methionine:0.52, humidite:12,
   ration_min:15, ration_max:40, age_debut:0, age_fin:14,
   prix:17500, fournisseur:'Fermex Dakar', forme:'Miettes', couleur:'#4db81a', badge:'bg-ok'},

  // ── CHAIR CROISSANCE ──
  {id:'4', nom:'Croissance Chair Standard', phase:'croissance_chair', categorie:'chair',
   desc:'Aliment croissance équilibré pour poulets chair 11-28 jours. Formule optimisée pour le gain de poids.',
   pb:20, em:3150, ca:0.90, p:0.60, lysine:1.20, methionine:0.48, humidite:12,
   ration_min:50, ration_max:110, age_debut:11, age_fin:28,
   prix:18000, fournisseur:'SEPA Sénégal', forme:'Granulés', couleur:'#c47a0a', badge:'bg-warn'},

  {id:'5', nom:'Croissance Haute Performance', phase:'croissance_chair', categorie:'chair',
   desc:'Aliment croissance riche en énergie pour gain de masse musculaire rapide. Sans antibiotiques.',
   pb:21, em:3200, ca:0.90, p:0.62, lysine:1.28, methionine:0.50, humidite:11,
   ration_min:55, ration_max:120, age_debut:11, age_fin:28,
   prix:20500, fournisseur:'Avicola Pro', forme:'Granulés 3mm', couleur:'#b07010', badge:'bg-warn'},

  // ── CHAIR FINITION ──
  {id:'6', nom:'Finition Chair Standard', phase:'finition_chair', categorie:'chair',
   desc:'Aliment finition sans anticoccidien pour poulets chair 29+ jours avant vente. Retrait 7j avant abattage.',
   pb:18, em:3200, ca:0.85, p:0.55, lysine:1.05, methionine:0.40, humidite:13,
   ration_min:100, ration_max:175, age_debut:29, age_fin:56,
   prix:17000, fournisseur:'SEPA Sénégal', forme:'Granulés 4mm', couleur:'#b52a1c', badge:'bg-bad'},

  {id:'7', nom:'Finition Premium (Sans antibio)', phase:'finition_chair', categorie:'chair',
   desc:'Finition naturelle, sans anticoccidien ni antibiotique. Idéal pour marchés haut de gamme.',
   pb:18.5, em:3250, ca:0.85, p:0.55, lysine:1.08, methionine:0.42, humidite:12,
   ration_min:105, ration_max:180, age_debut:29, age_fin:56,
   prix:19000, fournisseur:'NaturAvic', forme:'Granulés 4mm', couleur:'#a32d2d', badge:'bg-bad'},

  // ── PONDEUSE 1ER ÂGE (0-6 SEM) ──
  {id:'8', nom:'Poussin Pondeuse 1er Âge', phase:'demarrage_pond', categorie:'pondeuse',
   desc:'Starter pour futures pondeuses. Développement osseux et organes reproducteurs. Âge 0-6 semaines.',
   pb:20, em:2950, ca:1.0, p:0.65, lysine:1.10, methionine:0.45, humidite:12,
   ration_min:10, ration_max:40, age_debut:0, age_fin:42,
   prix:19000, fournisseur:'SEPA Sénégal', forme:'Miettes', couleur:'#6b3fa0', badge:'bg-purple'},

  // ── PONDEUSE 2E ÂGE (6-18 SEM) ──
  {id:'9', nom:'Poulette 2e Âge (6-18 sem)', phase:'croissance_pond', categorie:'pondeuse',
   desc:'Aliment poulettes en croissance. Contrôle du poids vif pour uniformité du troupeau.',
   pb:16, em:2800, ca:1.0, p:0.55, lysine:0.85, methionine:0.35, humidite:12,
   ration_min:40, ration_max:80, age_debut:43, age_fin:126,
   prix:16500, fournisseur:'SEPA Sénégal', forme:'Granulés', couleur:'#5a30a0', badge:'bg-purple'},

  // ── PONDEUSE PRÉ-PONTE ──
  {id:'10', nom:'Pré-Ponte (16-20 sem)', phase:'pre_ponte', categorie:'pondeuse',
   desc:'Transition vers la ponte. Enrichi en calcium pour constitution des réserves osseuses. Prépare les ovaires.',
   pb:17, em:2850, ca:2.5, p:0.60, lysine:0.90, methionine:0.38, humidite:12,
   ration_min:80, ration_max:100, age_debut:112, age_fin:140,
   prix:17500, fournisseur:'SEPA Sénégal', forme:'Granulés', couleur:'#a0306b', badge:'bg-pink'},

  // ── PONDEUSE PIC DE PONTE ──
  {id:'11', nom:'Pondeuse Pic de Ponte (Pond 1)', phase:'pic_ponte', categorie:'pondeuse',
   desc:'Aliment pic de ponte pour taux > 85%. Très riche en calcium, acides aminés et vitamines. Phase 20-40 sem.',
   pb:17.5, em:2850, ca:3.8, p:0.55, lysine:0.92, methionine:0.40, humidite:12,
   ration_min:105, ration_max:120, age_debut:140, age_fin:280,
   prix:18500, fournisseur:'SEPA Sénégal', forme:'Granulés', couleur:'#d97706', badge:'bg-warn'},

  {id:'12', nom:'Pondeuse Haute Performance', phase:'pic_ponte', categorie:'pondeuse',
   desc:'Formule premium pour taux de ponte exceptionnel. Enrichi oméga-3 et antioxydants naturels.',
   pb:18, em:2900, ca:3.9, p:0.56, lysine:0.95, methionine:0.42, humidite:11,
   ration_min:108, ration_max:118, age_debut:140, age_fin:280,
   prix:21000, fournisseur:'Avicola Pro', forme:'Granulés', couleur:'#c45c0a', badge:'bg-orange'},

  // ── PONDEUSE 2E PONTE (POST-PIC) ──
  {id:'13', nom:'Pondeuse 2e Ponte (Pond 2)', phase:'2e_ponte', categorie:'pondeuse',
   desc:'Post-pic de ponte pour poules > 40 semaines. Maintien production, qualité coquille et état des organes.',
   pb:16.5, em:2800, ca:4.0, p:0.52, lysine:0.85, methionine:0.37, humidite:13,
   ration_min:112, ration_max:122, age_debut:280, age_fin:500,
   prix:17000, fournisseur:'SEPA Sénégal', forme:'Granulés', couleur:'#854d0e', badge:'bg-warn'},

  // ── PONDEUSE MUE ──
  {id:'14', nom:'Aliment Mue Forcée', phase:'2e_ponte', categorie:'pondeuse',
   desc:'Aliment spécial pendant et après la mue. Restaure condition corporelle et relance la ponte.',
   pb:14, em:2700, ca:1.5, p:0.50, lysine:0.75, methionine:0.32, humidite:13,
   ration_min:80, ration_max:110, age_debut:350, age_fin:420,
   prix:15500, fournisseur:'Fermex Dakar', forme:'Granulés', couleur:'#6c5c4e', badge:'bg-gray'},

  // ── DINDE DÉMARRAGE ──
  {id:'15', nom:'Dindon Démarrage (0-4 sem)', phase:'demarrage_dinde', categorie:'dinde',
   desc:'Starter très riche en protéines pour dindonneaux. Première phase critique : 0-4 semaines.',
   pb:28, em:2900, ca:1.3, p:0.75, lysine:1.70, methionine:0.65, humidite:11,
   ration_min:20, ration_max:80, age_debut:0, age_fin:28,
   prix:23000, fournisseur:'AvicPro Import', forme:'Miettes', couleur:'#0d7a6e', badge:'bg-teal'},

  {id:'16', nom:'Dindon Croissance (4-12 sem)', phase:'croissance_dinde', categorie:'dinde',
   desc:'Aliment croissance pour dindes 4-12 semaines. Développement musculaire et osseux optimal.',
   pb:24, em:3050, ca:1.1, p:0.70, lysine:1.45, methionine:0.55, humidite:12,
   ration_min:150, ration_max:310, age_debut:29, age_fin:84,
   prix:21000, fournisseur:'AvicPro Import', forme:'Granulés', couleur:'#0a6560', badge:'bg-teal'},

  {id:'17', nom:'Dindon Finition (12+ sem)', phase:'finition_dinde', categorie:'dinde',
   desc:'Aliment finition dinde avant vente. Sans anticoccidien. Retrait 14 jours avant abattage.',
   pb:18, em:3150, ca:0.90, p:0.60, lysine:1.10, methionine:0.42, humidite:13,
   ration_min:350, ration_max:480, age_debut:85, age_fin:180,
   prix:19500, fournisseur:'AvicPro Import', forme:'Granulés 5mm', couleur:'#084e4a', badge:'bg-teal'},

  // ── LOCAL / PINTADE ──
  {id:'18', nom:'Poulet Local Démarrage', phase:'local', categorie:'local',
   desc:'Adapté aux poulets locaux, Bleu de Hollande, Rainbow, Pintades. Phase 0-4 semaines.',
   pb:20, em:2850, ca:1.0, p:0.60, lysine:1.10, methionine:0.42, humidite:13,
   ration_min:10, ration_max:40, age_debut:0, age_fin:28,
   prix:16500, fournisseur:'Fermex Dakar', forme:'Miettes', couleur:'#155fa0', badge:'bg-blue'},

  {id:'19', nom:'Pintade / Rainbow Croissance', phase:'local', categorie:'local',
   desc:'Formule adaptée aux volailles locales rustiques. Phase croissance jusqu\'à 12 semaines.',
   pb:18, em:2900, ca:0.95, p:0.58, lysine:1.00, methionine:0.38, humidite:13,
   ration_min:40, ration_max:130, age_debut:29, age_fin:84,
   prix:15500, fournisseur:'Fermex Dakar', forme:'Granulés', couleur:'#0d4e8a', badge:'bg-blue'},

  // ── CANARD ──
  {id:'20', nom:'Canard Démarrage', phase:'canard', categorie:'canard',
   desc:'Aliment complet canetons 0-4 semaines. Faible en niacine (adapté aux canards). Pas de pellets durs.',
   pb:22, em:2900, ca:0.85, p:0.60, lysine:1.10, methionine:0.45, humidite:12,
   ration_min:30, ration_max:100, age_debut:0, age_fin:28,
   prix:18000, fournisseur:'AvicPro Import', forme:'Miettes humides', couleur:'#378add', badge:'bg-blue'},

  {id:'21', nom:'Canard Croissance / Finition', phase:'canard', categorie:'canard',
   desc:'Aliment canards 4 semaines à abattage. Formule enrichie pour bon rendement carcasse.',
   pb:18, em:3000, ca:0.80, p:0.55, lysine:0.95, methionine:0.38, humidite:13,
   ration_min:150, ration_max:300, age_debut:29, age_fin:70,
   prix:16500, fournisseur:'Fermex Dakar', forme:'Granulés', couleur:'#1a60c0', badge:'bg-blue'},
];

export const PHASE_INFO: Record<string, any> = {
  demarrage_chair:{nom:'Démarrage Chair',ico:'🐣',age:'0–10 j',color:'#2d8a10',bg:'#edf8e4',txt:'#1e5c0a'},
  croissance_chair:{nom:'Croissance Chair',ico:'🐔',age:'11–28 j',color:'#c47a0a',bg:'#fef6e0',txt:'#7a4800'},
  finition_chair:{nom:'Finition Chair',ico:'🏷️',age:'29–56 j',color:'#b52a1c',bg:'#fdecea',txt:'#7a1010'},
  demarrage_pond:{nom:'Pondeuse 1er âge',ico:'🐥',age:'0–6 sem',color:'#6b3fa0',bg:'#f2eafd',txt:'#4a2a7a'},
  croissance_pond:{nom:'Pondeuse 2e âge',ico:'🐓',age:'6–18 sem',color:'#5a30a0',bg:'#ede4fd',txt:'#3a1a80'},
  pre_ponte:{nom:'Pré-Ponte',ico:'🌸',age:'16–20 sem',color:'#a0306b',bg:'#fde8f3',txt:'#6a1545'},
  pic_ponte:{nom:'Pic de Ponte',ico:'🥚',age:'20–40 sem',color:'#d97706',bg:'#fef3c7',txt:'#7a4400'},
  '2e_ponte':{nom:'2e Ponte',ico:'🔄',age:'40+ sem',color:'#854d0e',bg:'#fef0da',txt:'#5a3000'},
  demarrage_dinde:{nom:'Dinde Démarrage',ico:'🦃',age:'0–4 sem',color:'#0d7a6e',bg:'#e0f5f3',txt:'#065045'},
  croissance_dinde:{nom:'Dinde Croissance',ico:'🦃',age:'4–12 sem',color:'#0a6560',bg:'#d8f2ef',txt:'#043830'},
  finition_dinde:{nom:'Dinde Finition',ico:'🦃',age:'12+ sem',color:'#084e4a',bg:'#ccecea',txt:'#022820'},
  local:{nom:'Local / Pintade',ico:'🐓',age:'Toutes phases',color:'#155fa0',bg:'#e4f0fb',txt:'#0a3a6a'},
  canard:{nom:'Canard',ico:'🦆',age:'0–70 j',color:'#378add',bg:'#e8f4fd',txt:'#0d4a8a'},
  autre:{nom:'Autre',ico:'🐤',age:'—',color:'#5a6355',bg:'#e5e9e0',txt:'#2a3525'},
};

export const RATION_TABLE: Record<string, any> = {
  chair_demarrage:{alimPhase:'demarrage_chair',rations:[12,18,25,32,40,48,56,65,75,85,95,105,115,125,130]},
  chair_croissance:{alimPhase:'croissance_chair',rations:[0,0,0,0,0,0,0,0,0,0,0,60,75,92,108,120,130,142,150,158,165,170,175,180]},
  chair_finition:{alimPhase:'finition_chair',rations:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,120,135,148,158,165,170,175,178,180]},
  pond_demarrage:{alimPhase:'demarrage_pond',rations:[10,14,18,22,28,34,40,46,52,58,64,70,76,80,82]},
  pond_croissance:{alimPhase:'croissance_pond',rations:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,80,82,84,86,88,90,90,91,91,92,92,92,92,93,93,93,93,93,93,93,94,94,94,94,95,95,95,95,95,96,96,96,96,96,96,96,97,97,97,97,97,97,97,97,97,97,97,97,97,97,97,97,97,97,97,97,98,98,98,98,98,98,98,98,98,98,98,98,108,108,110,110,110,110,110,110,110,110,110,110,110,110,110]},
  pond_pic:{alimPhase:'pic_ponte',rations:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,110,112,113,114,115,115,116,116,117,117,117,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118]},
  pond_2:{alimPhase:'2e_ponte',rations:[118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118,118]},
  dinde_demarrage:{alimPhase:'demarrage_dinde',rations:[20,28,38,50,65,80,95,110,125,140,155,165,175,185,195]},
  dinde_croissance:{alimPhase:'croissance_dinde',rations:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,200,220,240,260,280,300,315,328,340,350,360,368,375,380,385]},
  dinde_finition:{alimPhase:'finition_dinde',rations:[385,390,395,400,405,410,415,418,420,422,424,426,428,430,432,434,436,438,440,442,445,448,450,452,454,456,458,460,462,464]},
  local_demarrage:{alimPhase:'local',rations:[10,14,18,22,28,34,40,48,55,62,68,74,80,85,88]},
  local_croissance:{alimPhase:'local',rations:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,90,95,100,105,110,115,118,120,122,124,126,128,130,132,134]},
  canard:{alimPhase:'canard',rations:[30,40,55,70,90,110,130,150,170,185,200,215,225,235,245,255,260,265,270,275,278,280,282,284,285,286,287,288,289,290]},
};

export const NORMES_RATION: Record<string, any> = {
  // Chair
  ross308:[12,18,25,32,40,48,56,65,75,85,95,105,115,125,130,140,148,155,160,165,168,170,172,174,175,176,178,180,182,185],
  cobb500:[12,18,25,32,40,48,56,65,75,85,95,105,115,125,130,140,148,155,160,165,168,170,172,174,175,176,178,180,182,185],
  hubbard:[12,18,25,32,40,48,56,65,75,85,95,105,115,125,130,140,148,155,160,165,168,170,172,174,175,176,178,180,182,185],
  
  // Pondeuses
  isa_brown:[10,14,18,22,28,34,40,46,52,58,64,70,76,80,82,84,86,88,90,91,92,93,94,95,96,97,98,98,98,110],
  lohmann:[10,14,18,22,28,34,40,46,52,58,64,70,76,80,82,84,86,88,90,91,92,93,94,95,96,97,98,98,98,110],
  leghorn:[10,14,18,22,28,34,40,46,52,58,64,70,76,80,82,84,86,88,90,91,92,93,94,95,96,97,98,98,98,110],
  hy_line:[10,14,18,22,28,34,40,46,52,58,64,70,76,80,82,84,86,88,90,91,92,93,94,95,96,97,98,98,98,110],
  dekalb:[10,14,18,22,28,34,40,46,52,58,64,70,76,80,82,84,86,88,90,91,92,93,94,95,96,97,98,98,98,110],

  // Rustiques & Locales
  bleu_hollande:[10,14,18,22,28,34,40,48,55,62,68,74,80,85,88,92,95,100,105,108,110,112,114,116,118,120,122,124,126,128],
  cou_nu:[10,14,18,22,28,34,40,48,55,62,68,74,80,85,88,92,95,100,105,108,110,112,114,116,118,120,122,124,126,128],
  poulet_local:[10,14,18,22,28,34,40,48,55,62,68,74,80,85,88,92,95,100,105,108,110,112,114,116,118,120,122,124,126,128],
  rainbow:[10,14,18,22,28,34,40,48,55,62,68,74,80,85,88,92,95,100,105,110,115,118,120,122,124,126,128,130,132,134],

  // Cailles
  caille_japonaise:[5,7,10,13,16,19,22,25,27,29,30,31,32,32,33,33,33,34,34,34,35,35,35,35,35,35,35,35,35,35],
  caille_texas:[5,7,10,13,16,19,22,25,27,29,30,31,32,32,33,33,33,34,34,34,35,35,35,35,35,35,35,35,35,35],
  caille_isabelle:[5,7,10,13,16,19,22,25,27,29,30,31,32,32,33,33,33,34,34,34,35,35,35,35,35,35,35,35,35,35],
  caille_jumbo:[5,7,10,13,16,19,22,25,27,29,30,31,32,32,33,33,33,34,34,34,35,35,35,35,35,35,35,35,35,35],

  // Autres
  sussex:[10,14,18,22,28,34,40,48,55,62,68,74,80,85,88,92,95,100,105,108,110,112,114,116,118,120,122,124,126,128],
  rhode_island:[10,14,18,22,28,34,40,48,55,62,68,74,80,85,88,92,95,100,105,108,110,112,114,116,118,120,122,124,126,128],
  dinde:[20,28,38,50,65,80,95,110,125,140,155,165,175,185,195,200,220,240,260,280,300,315,328,340,350,360,368,375,380,385],
  pintade:[10,14,18,22,28,34,40,48,55,62,68,74,80,85,88,92,95,100,105,108,110,112,114,116,118,120,122,124,126,128],
  canard:[30,40,55,70,90,110,130,150,170,185,200,215,225,235,245,255,260,265,270,275,278,280,282,284,285,286,287,288,289,290],
  autre:[15,20,30,42,55,68,82,96,108,118,126,132,138,142,145,148,150,152,154,156,158,160,162,163,164,165,166,167,168,169],
};

export const NORMES_POIDS: Record<string, number[]> = {
  // Poids en grammes par semaine (Semaine 1 à 8)
  // Chair
  ross308: [185, 460, 920, 1530, 2250, 2950, 3600, 4100],
  cobb500: [180, 450, 900, 1500, 2200, 2900, 3500, 4000],
  hubbard: [170, 420, 850, 1400, 2050, 2700, 3300, 3800],
  
  // Pondeuses
  isa_brown: [70, 120, 190, 260, 340, 430, 530, 640],
  lohmann: [70, 120, 190, 260, 340, 430, 530, 640],
  leghorn: [65, 110, 175, 240, 310, 390, 480, 580],
  hy_line: [70, 120, 190, 260, 340, 430, 530, 640],
  dekalb: [70, 120, 190, 260, 340, 430, 530, 640],

  // Rustiques & Locales
  bleu_hollande: [90, 180, 320, 500, 750, 1000, 1300, 1600],
  cou_nu: [80, 150, 280, 450, 650, 900, 1200, 1500],
  poulet_local: [60, 100, 150, 220, 300, 400, 520, 650],
  rainbow: [100, 200, 350, 550, 800, 1100, 1400, 1700],

  // Cailles
  caille_japonaise: [20, 40, 70, 110, 150, 180, 200, 220],
  caille_texas: [25, 50, 90, 140, 190, 240, 280, 320],
  caille_isabelle: [22, 45, 80, 125, 170, 210, 240, 270],
  caille_jumbo: [30, 60, 110, 170, 230, 290, 340, 380],

  // Autres
  sussex: [95, 190, 330, 520, 780, 1050, 1350, 1650],
  rhode_island: [90, 185, 325, 510, 760, 1020, 1320, 1620],
  dinde: [150, 350, 700, 1200, 1800, 2500, 3300, 4200],
  pintade: [50, 90, 140, 200, 280, 380, 500, 650],
  canard: [150, 400, 800, 1300, 1900, 2500, 3000, 3500],
  autre: [100, 250, 500, 800, 1200, 1600, 2000, 2500],
};

export const ESPECES_EMOJI: Record<string, string> = {
  ross308:'🐔', cobb500:'🐔', hubbard:'🐔',
  isa_brown:'🥚', lohmann:'🥚', leghorn:'🥚', hy_line:'🥚', dekalb:'🥚',
  bleu_hollande:'🔵', cou_nu:'🐓', poulet_local:'🐓', rainbow:'🌈',
  caille_japonaise:'🥚', caille_texas:'🥚', caille_isabelle:'🥚', caille_jumbo:'🥚',
  sussex:'🐔', rhode_island:'🐔', dinde:'🦃', pintade:'🐦', canard:'🦆', autre:'🐤'
};

export function fmt(n: number){return Math.round(n).toLocaleString('fr-FR');}
