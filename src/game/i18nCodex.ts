import { LanguageCode } from './settings';
import { IslandId } from './types';

export interface BossCodexEntry {
  signature: string;
  lore: string;
  hint: string;
}

export interface BossCodexUiStrings {
  bossCodex: string;
  bossCodexSubtitle: string;
  defeatedLabel: string;
  undefeatedBoss: string;
  defeatBossToUnlock: string;
  signatureAbility: string;
  titanLore: string;
  battleCry: string;
  partingWords: string;
  islandOrigin: string;
  stageBadge: string;
}

export const CODEX_UI_STRINGS: Record<LanguageCode, BossCodexUiStrings> = {
  en: {
    bossCodex: 'Boss Codex',
    bossCodexSubtitle: 'Defeat each island Titan at Level 15 to reveal its form and ancient lore',
    defeatedLabel: 'Defeated',
    undefeatedBoss: 'Unknown Titan',
    defeatBossToUnlock: 'Defeat this Titan at Level 15 to unlock its form & lore',
    signatureAbility: 'Signature Ability',
    titanLore: 'Ancient Lore',
    battleCry: 'Battle Cry',
    partingWords: 'Final Words',
    islandOrigin: 'Domain',
    stageBadge: 'Lv 15 Boss',
  },
  es: {
    bossCodex: 'Códice de Jefes',
    bossCodexSubtitle: 'Derrota al Titán de cada isla en el Nivel 15 para revelar su forma y leyenda',
    defeatedLabel: 'Derrotados',
    undefeatedBoss: 'Titán Desconocido',
    defeatBossToUnlock: 'Derrota a este Titán en el Nivel 15 para desbloquear su forma e historia',
    signatureAbility: 'Habilidad Insignia',
    titanLore: 'Leyenda Antigua',
    battleCry: 'Grito de Guerra',
    partingWords: 'Últimas Palabras',
    islandOrigin: 'Dominio',
    stageBadge: 'Jefe Nv 15',
  },
  ms: {
    bossCodex: 'Kodeks Boss',
    bossCodexSubtitle: 'Tewaskan setiap Titan pulau di Tahap 15 untuk membuka rupa dan kisahnya',
    defeatedLabel: 'Ditewaskan',
    undefeatedBoss: 'Titan Misteri',
    defeatBossToUnlock: 'Tewaskan Titan ini di Tahap 15 untuk membuka rupa & kisahnya',
    signatureAbility: 'Kebolehan Khas',
    titanLore: 'Hikayat Purba',
    battleCry: 'Seruan Perang',
    partingWords: 'Kata Terakhir',
    islandOrigin: 'Wilayah',
    stageBadge: 'Boss Thp 15',
  },
  id: {
    bossCodex: 'Kodeks Bos',
    bossCodexSubtitle: 'Kalahkan Titan di tiap pulau pada Level 15 untuk membuka wujud dan kisahnya',
    defeatedLabel: 'Dikalahkan',
    undefeatedBoss: 'Titan Misterius',
    defeatBossToUnlock: 'Kalahkan Titan ini di Level 15 untuk membuka wujud & kisahnya',
    signatureAbility: 'Kemampuan Khas',
    titanLore: 'Kisah Kuno',
    battleCry: 'Seruan Perang',
    partingWords: 'Kata Terakhir',
    islandOrigin: 'Wilayah',
    stageBadge: 'Bos Lv 15',
  },
  tl: {
    bossCodex: 'Kodigo ng Boss',
    bossCodexSubtitle: 'Talunin ang bawat Titan sa Antas 15 upang makita ang anyo at alamat nito',
    defeatedLabel: 'Natalo',
    undefeatedBoss: 'Hindi Kilalang Titan',
    defeatBossToUnlock: 'Talunin ang Titan na ito sa Antas 15 upang mabuksan ang anyo at alamat',
    signatureAbility: 'Natatanging Atake',
    titanLore: 'Sinaunang Alamat',
    battleCry: 'Sigaw ng Laban',
    partingWords: 'Huling Salita',
    islandOrigin: 'Teritoryo',
    stageBadge: 'Boss Antas 15',
  },
  zh: {
    bossCodex: '首领图鉴',
    bossCodexSubtitle: '击败各岛屿第15关的泰坦首领以解锁其真容与古老传说',
    defeatedLabel: '已击败',
    undefeatedBoss: '未知泰坦',
    defeatBossToUnlock: '在第15关击败此泰坦即可解锁其真容与传说',
    signatureAbility: '招牌技能',
    titanLore: '远古传说',
    battleCry: '战吼',
    partingWords: '败退遗言',
    islandOrigin: '领地',
    stageBadge: '15关首领',
  },
  pt: {
    bossCodex: 'Códice dos Chefes',
    bossCodexSubtitle: 'Derrote o Titã de cada ilha no Nível 15 para revelar sua forma e história',
    defeatedLabel: 'Derrotados',
    undefeatedBoss: 'Titã Desconhecido',
    defeatBossToUnlock: 'Derrote este Titã no Nível 15 para desbloquear sua forma e história',
    signatureAbility: 'Habilidade Principal',
    titanLore: 'Lenda Antiga',
    battleCry: 'Grito de Guerra',
    partingWords: 'Palavras Finais',
    islandOrigin: 'Domínio',
    stageBadge: 'Chefe Nv 15',
  },
  ru: {
    bossCodex: 'Кодекс Боссов',
    bossCodexSubtitle: 'Победите Титана каждого острова на 15 уровне, чтобы открыть его облик и историю',
    defeatedLabel: 'Побеждено',
    undefeatedBoss: 'Неизвестный Титан',
    defeatBossToUnlock: 'Победите этого Титана на 15 уровне, чтобы открыть облик и легенду',
    signatureAbility: 'Особая способность',
    titanLore: 'Древнее предание',
    battleCry: 'Боевой клич',
    partingWords: 'Последние слова',
    islandOrigin: 'Владения',
    stageBadge: 'Босс Ур. 15',
  },
  de: {
    bossCodex: 'Boss-Kodex',
    bossCodexSubtitle: 'Besiege den Titan jeder Insel auf Level 15, um Gestalt und Legende zu enthüllen',
    defeatedLabel: 'Besiegt',
    undefeatedBoss: 'Unbekannter Titan',
    defeatBossToUnlock: 'Besiege diesen Titan auf Level 15, um Gestalt & Legende freizuschalten',
    signatureAbility: 'Signaturfähigkeit',
    titanLore: 'Uralte Überlieferung',
    battleCry: 'Schlachtruf',
    partingWords: 'Letzte Worte',
    islandOrigin: 'Reich',
    stageBadge: 'Boss Lv 15',
  },
  fr: {
    bossCodex: 'Codex des Boss',
    bossCodexSubtitle: 'Vainquez le Titan de chaque île au Niveau 15 pour révéler sa forme et son histoire',
    defeatedLabel: 'Vaincus',
    undefeatedBoss: 'Titan Inconnu',
    defeatBossToUnlock: 'Vainquez ce Titan au Niveau 15 pour débloquer sa forme et son histoire',
    signatureAbility: 'Attaque Signature',
    titanLore: 'Récit Ancien',
    battleCry: 'Cri de Guerre',
    partingWords: 'Derniers Mots',
    islandOrigin: 'Domaine',
    stageBadge: 'Boss Nv 15',
  },
  it: {
    bossCodex: 'Codex dei Boss',
    bossCodexSubtitle: 'Sconfiggi il Titano di ogni isola al Livello 15 per svelarne forma e leggenda',
    defeatedLabel: 'Sconfitti',
    undefeatedBoss: 'Titano Sconosciuto',
    defeatBossToUnlock: 'Sconfiggi questo Titano al Livello 15 per sbloccarne forma e leggenda',
    signatureAbility: 'Abilità Distintiva',
    titanLore: 'Storia Antica',
    battleCry: 'Grido di Battaglia',
    partingWords: 'Ultime Parole',
    islandOrigin: 'Dominio',
    stageBadge: 'Boss Lv 15',
  },
  th: {
    bossCodex: 'สารานุกรมบอส',
    bossCodexSubtitle: 'เอาชนะไททันประจำแต่ละเกาะที่ด่าน 15 เพื่อปลดล็อกรูปร่างและตำนานโบราณ',
    defeatedLabel: 'ปราบแล้ว',
    undefeatedBoss: 'ไททันนิรนาม',
    defeatBossToUnlock: 'เอาชนะไททันตัวนี้ที่ด่าน 15 เพื่อปลดล็อกรูปร่างและตำนาน',
    signatureAbility: 'ท่าไม้ตายประจำตัว',
    titanLore: 'ตำนานโบราณ',
    battleCry: 'คำประกาศศึก',
    partingWords: 'คำพูดสุดท้าย',
    islandOrigin: 'ดินแดน',
    stageBadge: 'บอสด่าน 15',
  },
  ar: {
    bossCodex: 'موسوعة الزعماء',
    bossCodexSubtitle: 'اهزم عملاق كل جزيرة في المستوى 15 لكشف هيئته وأسطورته القديمة',
    defeatedLabel: 'مهزومون',
    undefeatedBoss: 'عملاق مجهول',
    defeatBossToUnlock: 'اهزم هذا العملاق في المستوى 15 لفتح هيئته وقصته',
    signatureAbility: 'القدرة المميزة',
    titanLore: 'الأسطورة القديمة',
    battleCry: 'صرخة القتال',
    partingWords: 'الكلمات الأخيرة',
    islandOrigin: 'المجال',
    stageBadge: 'زعيم م15',
  },
  tr: {
    bossCodex: 'Boss Kodeksi',
    bossCodexSubtitle: 'Her adanın Titanını Seviye 15’te yenerek suretini ve kadim hikâyesini aç',
    defeatedLabel: 'Yenilen',
    undefeatedBoss: 'Bilinmeyen Titan',
    defeatBossToUnlock: 'Suretini ve hikâyesini açmak için bu Titanı Seviye 15’te yen',
    signatureAbility: 'İmza Yeteneği',
    titanLore: 'Kadim Efsane',
    battleCry: 'Savaş Narası',
    partingWords: 'Son Sözler',
    islandOrigin: 'Diyar',
    stageBadge: 'Sv 15 Boss',
  },
  vi: {
    bossCodex: 'Từ Điển Boss',
    bossCodexSubtitle: 'Đánh bại Titan của từng hòn đảo ở Màn 15 để mở khóa hình dạng và truyền thuyết',
    defeatedLabel: 'Đã Bại',
    undefeatedBoss: 'Titan Bí Ẩn',
    defeatBossToUnlock: 'Đánh bại Titan này ở Màn 15 để mở khóa hình dạng & truyền thuyết',
    signatureAbility: 'Tuyệt Chiêu Đặc Trưng',
    titanLore: 'Truyền Thuyết Cổ Xưa',
    battleCry: 'Tiếng Hét Xung Trận',
    partingWords: 'Lời Cuối',
    islandOrigin: 'Lãnh Địa',
    stageBadge: 'Boss Màn 15',
  },
};

type NewCodexIslandId =
  | 'shipwreck'
  | 'checkmate'
  | 'wonderpark'
  | 'fossil'
  | 'reelworld'
  | 'melody'
  | 'crown'
  | 'builders'
  | 'starwatch'
  | 'paperfold'
  | 'skyport'
  | 'circus'
  | 'mall'
  | 'armada'
  | 'museum';

const NEW_CODEX_EN: Record<NewCodexIslandId, BossCodexEntry> = {
  shipwreck: {
    signature: 'Ghost Broadside · Anchor Swing [SPACE] + Cannonball [E]',
    lore: 'Raised from splintered galleons and rusted rigging, Dread Captain Hull shrouds incoming shapes in spectral sea-mist until they drift close, while hurling swinging anchors and iron cannonballs.',
    hint: 'Captain of Shipwreck Graveyard',
  },
  checkmate: {
    signature: 'Royal Checkmate · Knight-Hop Blocks & Rook Charge [SPACE]',
    lore: 'Carved from ivory and obsidian marble, Grandmaster Rook marches blocks across the lane in crisp knight-hops before sending towering granite Rooks charging straight down the board.',
    hint: 'Rook of Checkmate Kingdom',
  },
  wonderpark: {
    signature: 'Coaster Rush · Loop-de-Loop Blocks & Firecrackers [E]',
    lore: 'Powered by neon Ferris wheels and abandoned coaster rails, Carny Colossus sends blocks spiraling through mid-air coaster loops while tossing spinning carnival firecrackers.',
    hint: 'Colossus of Wonderpark',
  },
  fossil: {
    signature: 'Jurassic Tremor · Amber Masks, Skull [SPACE] & Bones [E]',
    lore: 'Encased in golden prehistoric resin, Rex Ossuary seals shapes inside cracked amber shells until the last moment while unleashing charging dinosaur skulls and boomerang ribs.',
    hint: 'Tyrant of Fossil Frontier',
  },
  reelworld: {
    signature: 'Director Cut · Stutter-Frame Blocks & Film Strips [SPACE]',
    lore: 'Built from giant vintage cinema projectors and celluloid spools, Director Reel freezes incoming blocks in choppy 24fps film-frame stutters while rolling oversized film reels along the track.',
    hint: 'Director of Reelworld',
  },
  melody: {
    signature: 'Harmonic Crescendo · Tempo Bounces, Soundwave [SPACE] & Forks [E]',
    lore: 'Golden harp wings and brass organ pipes resonate as Maestro Forte conducts bouncing treble-beat blocks, sweeping cyan soundwave rings, and humming brass tuning forks.',
    hint: 'Conductor of Melody Isles',
  },
  crown: {
    signature: 'Imperial Phalanx · Flipping Blocks, Crest [SPACE] & Halberds [E]',
    lore: 'Sworn protector of the floating capital, Emperor Aurelius commands acrobatic blocks that perform a 360-degree flip mid-flight alongside royal crests and gleaming halberds.',
    hint: 'Emperor of Crown District',
  },
  builders: {
    signature: 'Wrecking Demolition · Crane-Drop Blocks, I-Beam [SPACE] & Wrecking Ball [E]',
    lore: "Assembled from sky-crane booms and riveted steel girders, Foreman Crane hoists blocks down from the rafters while swinging heavy iron I-beams and chained wrecking balls.",
    hint: "Foreman of Builder's Reach",
  },
  starwatch: {
    signature: 'Comet Meteor Shower · Orbital Curve Blocks & Comets [E]',
    lore: 'Orbited by brass armillary rings, Astral Orrery bends incoming shapes along sweeping planetary orbits before pelting your monolith with glowing star comets.',
    hint: 'Astronomer of Starwatch',
  },
  paperfold: {
    signature: 'Origami Storm · Paper Gliders, Fan Gust [SPACE] & Shuriken [E]',
    lore: 'Folded from crisp parchment by ancient sky-artisans, Origami Shogun banks gliding blocks on paper wings while unleashing pleated paper-fan waves and spinning shuriken.',
    hint: 'Shogun of Paperfold Realm',
  },
  skyport: {
    signature: 'Jetstream Sonic Boom · Afterburners, Sonic Wave [SPACE] & Missiles [E]',
    lore: 'Twin turbofans roar behind Jetstream Admiral as blocks ignite supersonic afterburners mid-lane alongside roaring sonic booms and lock-on sky missiles.',
    hint: 'Admiral of Skyport',
  },
  circus: {
    signature: 'Big-Top Acrobatics · Juggle Arcs, Fire Hoops [SPACE] & Pins [E]',
    lore: 'Beneath glowing carnival tents, Ringmaster Tophat juggles blocks in high parabolic arcs before launching blazing fire hoops to leap and spinning juggling pins to deflect.',
    hint: 'Ringmaster of Grand Circus',
  },
  mall: {
    signature: 'Neon Flash Sale · Escalator Zigzag, Lasers [SPACE] & Drones [E]',
    lore: 'Holographic displays flicker across the atrium as Neon Bargain-Bot weaves blocks across zigzag escalators, sweeping barcode lasers, and hovering delivery drones.',
    hint: 'Automaton of Mall of Wonders',
  },
  armada: {
    signature: 'Sky Armada Broadside · Flak Hesitation, Blast [SPACE] & Torpedoes [E]',
    lore: 'Forged from armored airship hulls and brass cannons, Sky Dreadnought commands staggered flak advances punctuated by concussive sky blasts and flying torpedoes.',
    hint: 'Flagship of Cloud Armada',
  },
  museum: {
    signature: 'Grand Exhibition · Time-Freeze Spotlight, Marble Seal [SPACE] & Obelisks [E]',
    lore: 'Crowned with golden laurel arches inside The Grand Museum, Curator Eternal halts incoming shapes inside a golden spotlight before unveiling floating marble seals and levitating obelisks.',
    hint: 'Curator of The Grand Museum',
  },
};

export const BOSS_CODEX_DATA: Record<LanguageCode, Record<IslandId, BossCodexEntry>> = {
  en: {
    meadow: {
      signature: 'Root Quake · Jumpable Vine Shockwave',
      lore: 'Crowned with ancient stag-wood antlers and living moss, this sentinel slumbered beneath Meadow Isle for centuries. Its roots bind the first Stonegate until a worthy keeper leaps its earthen tremor.',
      hint: 'Sentinel of Meadow Isle',
    },
    autumn: {
      signature: 'Earthshaker Slam · High-Speed Ground Ring',
      lore: 'Forged from sunset sandstone and braided with ram horns, the Amber Colossus patrols the falling leaves of Autumn Valley. One slam of its magma gauntlets splits the ridge in two.',
      hint: 'Colossus of Autumn Valley',
    },
    sakura: {
      signature: 'Blooming Bud Mirage · Shape-Shifting Petals',
      lore: 'Draped in sacred shimenawa rope and white fox charms, the Blossom Warden turns falling sakura petals into riddles. Only those who wait for each bud to bloom can read its true form.',
      hint: 'Guardian of Sakura Shrine',
    },
    frost: {
      signature: 'Glacial Hail · Unavoidable Freezing Icicle',
      lore: 'A living glacier crowned by five jagged crystal spires. Every icicle hurled from Frostpeak encases the Stonegate in solid frost that only relentless defiance can shatter.',
      hint: 'Monarch of Frostpeak',
    },
    volcanic: {
      signature: 'Magma Eruption · Twin 2-Heart Fireballs',
      lore: 'Born inside the smoking vents of Volcanic Caldera, the Overlord vents furnace flames from twin obsidian chimneys. Its molten jaws test whether your Circle alignment holds under blazing pressure.',
      hint: 'Overlord of Volcanic Caldera',
    },
    azure: {
      signature: '5-Shark Volley · Timed [E] Parry Deflection',
      lore: 'Ruler of the sunken vortex, this coiled sea-dragon sweeps manta wings across the seabed. When its glowing angler lure flares, packs of abyssal sharks burst from its jaws.',
      hint: 'Sovereign of Azure Lagoon',
    },
    mycelium: {
      signature: 'Spore Mirage · Reversed Controls & Hidden Shapes',
      lore: 'Beneath an illuminated toadstool crown, the Spore King fills the cavern with luminous mist. Its spores conceal incoming runes and twist left into right until the haze clears.',
      hint: 'Sovereign of Mycelium Woods',
    },
    sunstone: {
      signature: 'Serpent Tail Whip · Coiled Lash Shockwave',
      lore: 'Rising from a gilded desert nest beneath a pharaonic solar disc, the Desert Serpent strikes with a rattling segmented tail. Coiling around the dunes, it dares challengers to leap its sudden whip.',
      hint: 'Viper of Sunstone Dunes',
    },
    cloudhaven: {
      signature: 'Lightning Tempest · Charged 2-Heart Blocks',
      lore: 'Six golden wings keep the Storm Seraph aloft above roaring thunderheads. Calling down jagged bolts from the sky, it overcharges rune stones to strike twice as hard.',
      hint: 'Seraph of Cloudhaven Skies',
    },
    prism: {
      signature: 'Hydra Crystal · Splits into 3 Rapid Shapes',
      lore: 'Three crystalline dragon heads share one refracting core inside Prism Caverns. Shatter its primal orb before impact and watch one threat fracture into a trio of prismatic strikes.',
      hint: 'Three-Headed Dragon of Prism Caverns',
    },
    olympus: {
      signature: 'Olympic Spear Volley · [E] Parry Reflection',
      lore: 'Clad in fluted Doric marble and carrying an Aegis crest, this sky-temple champion hurls gilded spears like falling stars. Only a sharp parry returns its spears in defeat.',
      hint: 'Champion of Olympus Ruins',
    },
    crimson: {
      signature: 'Crimson Iaido Slash · Twin Crescent Blade Waves',
      lore: 'Wearing lacquered sode plates and dual crossed katanas, the Crimson Shogun strikes with silent precision. Twin moonlit crescent waves sweep low across the maple dojo floor.',
      hint: 'Shogun of Crimson Dojo',
    },
    tidal: {
      signature: 'Maelstrom Anchor · Forced Stone Shift + Tidal Surge',
      lore: 'Crowned by a rotating lighthouse beacon with a ship helm fused to its spine, the Tidal Colossus commands the stormy reef. It twists your Stonegate mid-battle before unleashing a crashing wave.',
      hint: 'Keeper of Tidal Lighthouse',
    },
    clockwork: {
      signature: 'Chrono Saw-Gears · Pendulum Blocks & Parry Blades',
      lore: 'Driven by spinning brass cogs and a glowing clockwork monocle, this iron automaton measures combat to the millisecond. Serrated gears whirl down the lane awaiting an [E] deflection.',
      hint: 'Automaton of Clockwork Citadel',
    },
    twilight: {
      signature: 'Twilight Morph · Blocks Shift Shape Close-Up',
      lore: 'The winged sovereign of Twilight Hollow wears an obsidian crown ringed by eight arcane runes. Its twilight veil warps approaching blocks into new shapes just before they reach your Stonegate.',
      hint: 'Shapeshifter Sovereign of Twilight Hollow',
    },
    ...NEW_CODEX_EN,
  },
  es: {
    meadow: {
      signature: 'Sismo de Raíces · Onda de Lianas Saltable',
      lore: 'Coronado con astas de madera antigua y musgo vivo, este centinela durmió siglos bajo la Isla Pradera. Sus raíces custodian la primera Puerta Pétrea.',
      hint: 'Centinela de Isla Pradera',
    },
    autumn: {
      signature: 'Golpe Sísmico · Onda Expansiva Veloz',
      lore: 'Forjado en arenisca crepuscular con cuernos de carnero, el Coloso Ámbar patrulla entre hojas caídas. Un golpe de sus puños magmáticos parte el valle.',
      hint: 'Coloso del Valle Otoñal',
    },
    sakura: {
      signature: 'Brote Ilusorio · Pétalos que Cambian de Forma',
      lore: 'Envuelto en cuerdas sagradas y amuletos de zorro, el Guardián Floral transforma los pétalos en enigmas que solo se revelan al florecer.',
      hint: 'Guardián del Santuario Sakura',
    },
    frost: {
      signature: 'Granizo Glacial · Carámbano Congelante Inevitable',
      lore: 'Un glaciar viviente con corona de cinco agujas de hielo. Sus carámbanos congelan la piedra hasta que los rompas con pura tenacidad.',
      hint: 'Monarca de Cumbre Helada',
    },
    volcanic: {
      signature: 'Erupción de Magma · Doble Bola de Fuego (2 Corazones)',
      lore: 'Nacido en las chimeneas de la Caldera Volcánica, expele fuego desde sus fauces de obsidiana para poner a prueba tu alineación de Círculo.',
      hint: 'Señor de Caldera Volcánica',
    },
    azure: {
      signature: 'Ráfaga de 5 Tiburones · Desvío Cronometrado con [E]',
      lore: 'Rey del remolino abisal, este dragón marino agita alas de mantarraya y lanza cardúmenes de tiburones desde sus fauces iluminadas.',
      hint: 'Soberano de Laguna Azul',
    },
    mycelium: {
      signature: 'Espejismo de Esporas · Controles Invertidos y Ocultación',
      lore: 'Bajo una copa fúngica luminosa, el Rey Espora envuelve la arena en niebla viva, ocultando runas e invirtiendo tus giros.',
      hint: 'Soberano del Bosque Micelio',
    },
    sunstone: {
      signature: 'Latigazo de Serpiente · Onda de Cola Articulada',
      lore: 'Alzada sobre un nido dorado bajo un disco solar faraónico, la Serpiente del Desierto azota las dunas con su cola de cascabel.',
      hint: 'Víbora de Dunas Solares',
    },
    cloudhaven: {
      signature: 'Tempestad Eléctrica · Bloques Cargados de 2 Corazones',
      lore: 'Seis alas doradas sostienen al Serafín sobre nubes de tormenta. Sus rayos sobrecargan las runas para duplicar el impacto.',
      hint: 'Serafín de Cielonube',
    },
    prism: {
      signature: 'Cristal Hidra · Se Divide en 3 Formas Rápidas',
      lore: 'Tres cabezas de dragón cristalino comparten un núcleo refractante. Su orbe se divide en tres golpes prismáticos al acercarse.',
      hint: 'Hidra de Cavernas Prisma',
    },
    olympus: {
      signature: 'Lluvia de Lanzas · Reflejo con [E]',
      lore: 'Vestido con mármol dórico y escudo Égida, este campeón celeste arroja lanzas doradas que solo un bloqueo preciso puede devolver.',
      hint: 'Campeón de Ruinas del Olimpo',
    },
    crimson: {
      signature: 'Tajo Carmesí · Doble Onda de Katana',
      lore: 'Con armadura lacada y katanas cruzadas, el Shogun Carmesí lanza tajos lunares a ras del suelo de madera.',
      hint: 'Shogun del Dojo Carmesí',
    },
    tidal: {
      signature: 'Ancla Maremoto · Giro Forzado y Ola Marina',
      lore: 'Con un faro giratorio por corona y timón a la espalda, gira tu monolito en pleno combate antes de lanzar la marea.',
      hint: 'Guardián del Faro Mareal',
    },
    clockwork: {
      signature: 'Engranajes Sierra · Bloques Oscilantes y Desvío [E]',
      lore: 'Impulsado por latón y vapor, este autómata mide la batalla al milisegundo y dispara sierras dentadas por el carril.',
      hint: 'Autómata de Ciudadela Mecánica',
    },
    twilight: {
      signature: 'Morfosis Crepuscular · Cambia de Forma Cerca',
      lore: 'El soberano alado del Valle Crepuscular porta una corona de obsidiana con ocho runas. Su velo transforma los bloques entrantes en otra forma justo antes del impacto.',
      hint: 'Soberano Cambiaformas del Crepúsculo',
    },
    shipwreck: {
      signature: 'Andanada Fantasma · Ancla [ESPACIO] y Bala de Cañón [E]',
      lore: 'Alzado entre galeones astillados y jarcias oxidadas, el Capitán Casco envuelve las formas en bruma espectral hasta acercarse mientras lanza anclas oscilantes y balas de hierro.',
      hint: 'Capitán del Cementerio Naval',
    },
    checkmate: {
      signature: 'Jaque Mate Real · Saltos de Caballo y Carga de Torre [ESPACIO]',
      lore: 'Tallado en marfil y obsidiana, la Torre Gran Maestro avanza los bloques con saltos de caballo antes de lanzar enormes torres de granito por el tablero.',
      hint: 'Torre del Reino del Jaque',
    },
    wonderpark: {
      signature: 'Furia de Montaña Rusa · Giros en Bucle y Petardos [E]',
      lore: 'Impulsado por norias de neón y vías abandonadas, el Coloso Ferial hace girar los bloques en bucles aéreos mientras arroja petardos giratorios.',
      hint: 'Coloso de Wonderpark',
    },
    fossil: {
      signature: 'Temblor Jurásico · Máscaras de Ámbar, Cráneo [ESPACIO] y Huesos [E]',
      lore: 'Sellado en resina prehistórica dorada, Rex Osario oculta las formas bajo cáscaras de ámbar hasta el último instante mientras embiste con cráneos y costillas bumerán.',
      hint: 'Tirano de Frontera Fósil',
    },
    reelworld: {
      signature: 'Corte del Director · Cuadros Pausados y Rollos de Cine [ESPACIO]',
      lore: 'Construido con proyectores antiguos y bobinas de celuloide, el Director Carrete congela los bloques en saltos de 24 fps mientras hace rodar enormes cintas por la pista.',
      hint: 'Director de Reelworld',
    },
    melody: {
      signature: 'Crescendo Armónico · Rebotes Rítmicos, Onda [ESPACIO] y Diapasones [E]',
      lore: 'Alas de arpa dorada y tubos de órgano resuenan cuando el Maestro Forte dirige bloques saltarines, ondas sonoras cian y diapasones vibrantes.',
      hint: 'Director de Islas Melodía',
    },
    crown: {
      signature: 'Falange Imperial · Bloques Volteados, Blasón [ESPACIO] y Alabardas [E]',
      lore: 'Protector jurado de la capital flotante, el Emperador Aurelio comanda bloques acrobáticos que giran 360 grados en pleno vuelo junto a blasones reales y alabardas.',
      hint: 'Emperador del Distrito Corona',
    },
    builders: {
      signature: 'Demolición Total · Bloques con Grúa, Viga [ESPACIO] y Bola [E]',
      lore: 'Ensamblado con plumas de grúa y vigas remachadas, el Capataz Grúa descuelga bloques desde lo alto mientras balancea pesadas vigas de acero y bolas de demolición.',
      hint: 'Capataz de Alcance del Constructor',
    },
    starwatch: {
      signature: 'Lluvia de Cometas · Órbitas Curvas y Cometas Estelares [E]',
      lore: 'Rodeado por anillos armilares de bronce, el Planetario Astral curva los bloques por órbitas planetarias antes de lanzar cometas luminosos contra tu monolito.',
      hint: 'Astrónomo de Starwatch',
    },
    paperfold: {
      signature: 'Tormenta de Origami · Planeadores, Abanico [ESPACIO] y Shuriken [E]',
      lore: 'Plegado en pergamino por antiguos artesanos celestes, el Shogun Origami desliza bloques sobre alas de papel mientras desata ráfagas de abanico y shurikens giratorios.',
      hint: 'Shogun del Reino de Papel',
    },
    skyport: {
      signature: 'Explosión Sónica · Posquemadores, Onda Sónica [ESPACIO] y Misiles [E]',
      lore: 'Turbinas gemelas rugen tras el Almirante Jetstream cuando los bloques encienden posquemadores supersónicos junto a ondas de choque y misiles guiados.',
      hint: 'Almirante de Skyport',
    },
    circus: {
      signature: 'Acrobacia de Carpa · Malabares, Aros de Fuego [ESPACIO] y Bolos [E]',
      lore: 'Bajo carpas iluminadas, el Maestro Chistera hace malabares en arcos altos antes de lanzar aros de fuego para saltar y bolos giratorios para desviar.',
      hint: 'Maestro del Gran Circo',
    },
    mall: {
      signature: 'Oferta Relámpago Neón · Escaleras Zigzag, Láser [ESPACIO] y Drones [E]',
      lore: 'Pantallas holográficas parpadean en el atrio mientras Neón Oferta-Bot guía bloques en zigzag por escaleras mecánicas entre láseres y drones repartidores.',
      hint: 'Autómata del Centro Maravillas',
    },
    armada: {
      signature: 'Andanada de Armada Celeste · Fuego Antiaéreo, Onda [ESPACIO] y Torpedos [E]',
      lore: 'Forjado con cascos acorazados y cañones de bronce, el Acorazado Celeste dirige avances vacilantes entre fuego antiaéreo, ondas expansivas y torpedos voladores.',
      hint: 'Buque Insignia de Armada Nube',
    },
    museum: {
      signature: 'Gran Exhibición · Foco Temporal, Sello de Mármol [ESPACIO] y Obeliscos [E]',
      lore: 'Coronado con laureles dorados dentro del Gran Museo, el Curador Eterno detiene las formas bajo un foco dorado antes de revelar sellos de mármol y obeliscos levitantes.',
      hint: 'Curador del Gran Museo',
    },
  },
  ms: {
    meadow: {
      signature: 'Gempa Akar · Gelombang Akar Boleh Dilompat',
      lore: 'Bermahkotakan tanduk kayu purba dan lumut hidup, penjaga ini beradu di bawah Pulau Padang selama berabad lamanya.',
      hint: 'Penjaga Pulau Padang',
    },
    autumn: {
      signature: 'Hentaman Gegar · Gelombang Kejutan Pantas',
      lore: 'Ditempa daripada batu senja dengan tanduk biri-biri jantan, Gergasi Ambar mengawal lembah dedaun gugur.',
      hint: 'Gergasi Lembah Luruh',
    },
    sakura: {
      signature: 'Kudup Ilusi · Kelopak Berubah Bentuk',
      lore: 'Berbalut tali suci shimenawa dan tangkal musang, Penjaga Sakura menukar kelopak bunga menjadi teka-teki.',
      hint: 'Penjaga Kuil Sakura',
    },
    frost: {
      signature: 'Hujan Ais · Ais Beku Tidak Dapat Dielak',
      lore: 'Glasier hidup bermahkotakan lima puncak kristal ais. Serpihan aisnya membekukan batu sehingga anda memecahkannya.',
      hint: 'Raja Puncak Salji',
    },
    volcanic: {
      signature: 'Letusan Magma · Bebola Api Berkembar 2 Nyawa',
      lore: 'Lahir di kawah gunung berapi dengan serombong obsidian, ia menguji ketepatan penjajaran Bulatan anda di bawah bahang api.',
      hint: 'Penguasa Kawah Berapi',
    },
    azure: {
      signature: 'Serangan 5 Jerung · Tangkis Tepat dengan [E]',
      lore: 'Raja pusaran laut dalam ini mengembangkan sayap pari gergasi dan memuntahkan kawanan jerung dari rahangnya.',
      hint: 'Penguasa Lagun Biru',
    },
    mycelium: {
      signature: 'Ilusi Spora · Kawalan Terbalik & Bentuk Tersembunyi',
      lore: 'Di bawah payung cendawan bercahaya, Raja Spora menyembunyikan bentuk batu dan membalikkan arah kawalan.',
      hint: 'Raja Hutan Miselium',
    },
    sunstone: {
      signature: 'Libasan Ekor Ular · Gelombang Ekor Bersendi',
      lore: 'Bangkit dari sarang pasir berhias cakera suria firaun, Ular Gurun melibas ekornya di seluruh bukit pasir.',
      hint: 'Ular Gurun Batu Suria',
    },
    cloudhaven: {
      signature: 'Ribut Kilat · Blok Elektrik 2 Nyawa',
      lore: 'Enam sayap emas mengangkat Serafim Badai di atas awan guruh, mengecas batu dengan kilat berganda.',
      hint: 'Serafim Langit Awan',
    },
    prism: {
      signature: 'Kristal Hidra · Terpecah kepada 3 Bentuk Pantas',
      lore: 'Tiga kepala naga kristal berkongsi satu teras prisma. Bebola kuasanya berpecah menjadi tiga serangan berturut-turut.',
      hint: 'Naga 3 Kepala Gua Prisma',
    },
    olympus: {
      signature: 'Hujan Lembing · Pantulan Tangkis [E]',
      lore: 'Berperisai Aegis dan bermahkota marmar, juara kuil langit ini melontar lembing emas yang hanya boleh dipantulkan tepat.',
      hint: 'Juara Runtuhan Olympus',
    },
    crimson: {
      signature: 'Tetakan Merah · Gelombang Pedang Kembar',
      lore: 'Berbaju zirah samurai dan sepasang katana bersilang, Shogun Merah melancarkan tebasan bulan sabit di lantai dojo.',
      hint: 'Shogun Dojo Merah',
    },
    tidal: {
      signature: 'Sauh Pusaran · Pusingan Batu Paksa + Ombak Besar',
      lore: 'Bermahkotakan menara rumah api dan kemudi kapal di belakangnya, ia memusingkan batu anda sebelum ombak melanda.',
      hint: 'Penjaga Rumah Api Pasang',
    },
    clockwork: {
      signature: 'Gear Gergaji · Blok Berayun & Tangkisan [E]',
      lore: 'Digerakkan gear tembaga dan monokel masa, automaton ini melancarkan gergaji berputar ke arah batu anda.',
      hint: 'Automaton Kubu Jam',
    },
    twilight: {
      signature: 'Pertukaran Senja · Blok Bertukar Bentuk Dekat Batu',
      lore: 'Penguasa bersayap Lembah Senja bermahkota obsidian lapan runa ini memancarkan tirai magis yang menukar bentuk blok tepat sebelum tiba di gerbang batu.',
      hint: 'Penguasa Penukar Bentuk Lembah Senja',
    },
    shipwreck: {
      signature: 'Tembakan Hantu · Hayunan Sauh [SPACE] + Peluru Meriam [E]',
      lore: 'Dibangkitkan daripada galiung yang berkecai, Kapten Dread Hull menyelubungi bentuk dengan kabus laut berhantu sebelum melontar sauh berayun dan peluru meriam besi.',
      hint: 'Kapten Kuburan Kapal Karam',
    },
    checkmate: {
      signature: 'Skakmat Diraja · Lompatan Kuda & Serbuan Benteng [SPACE]',
      lore: 'Diukir daripada gading dan obsidian, Grandmaster Benteng menggerakkan blok dalam lompatan kuda sebelum menghantar benteng granit gergasi meluru di papan catur.',
      hint: 'Benteng Kerajaan Skakmat',
    },
    wonderpark: {
      signature: 'Serbuan Roller Coaster · Blok Gelung & Mercun [E]',
      lore: 'Dikuasakan oleh roda Ferris neon, Carny Colossus memutar blok melalui gelung coaster di udara sambil membaling mercun karnival yang berputar.',
      hint: 'Kolosus Wonderpark',
    },
    fossil: {
      signature: 'Gegaran Jurasik · Topeng Ambar, Tengkorak [SPACE] & Tulang [E]',
      lore: 'Terperangkap dalam damar prasejarah keemasan, Rex Ossuary menyembunyikan bentuk di dalam cangkerang ambar sebelum melepaskan tengkorak dinosaur dan tulang bumerang.',
      hint: 'Tiran Sempadan Fosil',
    },
    reelworld: {
      signature: 'Potongan Pengarah · Bingkai Tersekat & Gulungan Filem [SPACE]',
      lore: 'Dibina daripada projektor filem vintaj gergasi, Pengarah Reel membekukan blok dalam bingkai 24fps yang tersekat-sekat sambil menggolekkan gulungan filem besar.',
      hint: 'Pengarah Reelworld',
    },
    melody: {
      signature: 'Kresendo Harmoni · Lantunan Tempo, Gelombang Bunyi [SPACE] & Garpu [E]',
      lore: 'Sayap kecapi emas bergema apabila Maestro Forte memimpin blok melantun mengikut rentak, gelombang bunyi sian, dan garpu tala tembaga.',
      hint: 'Konduktor Pulau Melodi',
    },
    crown: {
      signature: 'Falanks Empayar · Blok Berpusing, Jata [SPACE] & Tombak [E]',
      lore: 'Pelindung ibu kota terapung, Maharaja Aurelius memerintah blok akrobatik yang berpusing 360 darjah di udara bersama jata diraja dan tombak berkilau.',
      hint: 'Maharaja Daerah Mahkota',
    },
    builders: {
      signature: 'Perobohan Tapak · Blok Kren, Rasuk Besi [SPACE] & Bola Peroboh [E]',
      lore: 'Terbina daripada kren langit dan keluli berivet, Mandor Kren menurunkan blok dari atas sambil menghayun rasuk besi dan bola peroboh berantai.',
      hint: 'Mandor Jangkauan Pembina',
    },
    starwatch: {
      signature: 'Hujan Meteor Komet · Blok Orbit Melengkung & Komet [E]',
      lore: 'Dikelilingi cincin armilari loyang, Astral Orrery melengkungkan blok mengikut orbit planet sebelum menghujani batu anda dengan komet bintang bercahaya.',
      hint: 'Ahli Astronomi Starwatch',
    },
    paperfold: {
      signature: 'Ribut Origami · Peluncur Kertas, Kipas [SPACE] & Shuriken [E]',
      lore: 'Dilipat daripada kertas purba, Shogun Origami meluncurkan blok di atas sayap kertas sambil melepaskan gelombang kipas lipat dan shuriken berputar.',
      hint: 'Shogun Alam Lipatan Kertas',
    },
    skyport: {
      signature: 'Ledakan Sonik Jet · Pembakar Lanjut, Gelombang Sonik [SPACE] & Peluru Berpandu [E]',
      lore: 'Enjin turbo berkembar menderu di belakang Laksamana Jetstream apabila blok menyalakan pembakar supersonik bersama gelombang sonik dan peluru berpandu langit.',
      hint: 'Laksamana Pelabuhan Langit',
    },
    circus: {
      signature: 'Akrobatik Khemah Besar · Lambungan Sarkas, Gelung Api [SPACE] & Pin [E]',
      lore: 'Di bawah khemah bercahaya, Ketua Gelanggang Tophat melambung blok tinggi sebelum melancarkan gelung api untuk dilompat dan pin pusingan untuk ditepis.',
      hint: 'Ketua Gelanggang Sarkas Agung',
    },
    mall: {
      signature: 'Jualan Kilat Neon · Eskalator Zigzag, Laser [SPACE] & Dron [E]',
      lore: 'Paparan holografik berkelip apabila Neon Bargain-Bot menganyam blok merentasi eskalator zigzag, laser kod bar, dan dron penghantaran.',
      hint: 'Automaton Pusat Beli-belah Ajaib',
    },
    armada: {
      signature: 'Tembakan Armada Langit · Hentian Flak, Letupan [SPACE] & Torpedo [E]',
      lore: 'Ditempa daripada kapal udara berperisai, Sky Dreadnought memimpin serangan flak berperingkat bersama letupan langit dan torpedo terbang.',
      hint: 'Kapal Induk Armada Awan',
    },
    museum: {
      signature: 'Pameran Agung · Sorotan Beku Masa, Mohor Marmar [SPACE] & Obelisk [E]',
      lore: 'Dimahkotai gerbang laurel emas di Muzium Agung, Kurator Abadi menghentikan bentuk di bawah sorotan emas sebelum memunculkan mohor marmar dan obelisk terapung.',
      hint: 'Kurator Muzium Agung',
    },
  },
  id: {
    meadow: {
      signature: 'Gempa Akar · Gelombang Akar yang Bisa Dilompati',
      lore: 'Bermahkota tanduk kayu purba dan lumut hidup, penjaga ini tertidur berabad-abad di bawah Pulau Padang.',
      hint: 'Penjaga Pulau Padang',
    },
    autumn: {
      signature: 'Hantaman Guncang · Gelombang Kejut Cepat',
      lore: 'Ditempa dari batu senja dan tanduk domba jantan, Raksasa Kuning menjaga lembah daun berguguran.',
      hint: 'Raksasa Lembah Gugur',
    },
    sakura: {
      signature: 'Kuncup Ilusi · Kelopak Berubah Wujud',
      lore: 'Berbalut tali suci shimenawa dan topeng rubah, Penjaga Sakura menyulap kelopak menjadi teka-teki mekar.',
      hint: 'Penjaga Kuil Sakura',
    },
    frost: {
      signature: 'Hujan Es · Es Pembeku Tak Terhindarkan',
      lore: 'Gletser hidup bermahkota lima menara kristal es. Serpihan esnya membekukan batu hingga kau pecahkan.',
      hint: 'Raja Puncak Es',
    },
    volcanic: {
      signature: 'Letusan Magma · Bola Api Kembar 2 Nyawa',
      lore: 'Lahir di kawah gunung berapi dengan cerobong obsidian, ia menguji ketepatan Lingkaran di tengah panas bara.',
      hint: 'Penguasa Kawah Berapi',
    },
    azure: {
      signature: 'Serangan 5 Hiu · Tangkisan Tepat [E]',
      lore: 'Penguasa pusaran samudra ini mengepakkan sirip pari dan memuntahkan kawanan hiu dari rahangnya.',
      hint: 'Penguasa Laguna Biru',
    },
    mycelium: {
      signature: 'Fatamorgana Spora · Kontrol Terbalik & Bentuk Tersembunyi',
      lore: 'Di bawah tudung jamur bercahaya, Raja Spora menyelimuti arena dengan kabut yang membalik arah putaran.',
      hint: 'Penguasa Hutan Miselium',
    },
    sunstone: {
      signature: 'Cambuk Ekor Ular · Gelombang Ekor Bersegmen',
      lore: 'Bangkit dari sarang pasir bermahkota cakram surya, Ular Gurun menyabetkan ekor deriknya di bukit pasir.',
      hint: 'Ular Gurun Batu Surya',
    },
    cloudhaven: {
      signature: 'Badai Petir · Blok Listrik 2 Nyawa',
      lore: 'Enam sayap emas menahan Serafim Badai di atas awan guntur, mengalirkan petir ke setiap rune.',
      hint: 'Serafim Langit Awan',
    },
    prism: {
      signature: 'Kristal Hidra · Terbelah Menjadi 3 Bentuk Cepat',
      lore: 'Tiga kepala naga kristal berbagi satu inti prisma. Bola kristalnya terpecah menjadi tiga serangan beruntun.',
      hint: 'Naga 3 Kepala Gua Prisma',
    },
    olympus: {
      signature: 'Hujan Tombak · Pantulan Tangkis [E]',
      lore: 'Berpelindung Aegis dan helm Korintus, juara kuil langit ini melemparkan tombak emas yang bisa dipantulkan.',
      hint: 'Juara Reruntuhan Olympus',
    },
    crimson: {
      signature: 'Tebasan Merah · Gelombang Pedang Kembar',
      lore: 'Mengenakan zirah kabuto dan katana bersilang, Shogun Merah melancarkan tebasan sabit di lantai dojo.',
      hint: 'Shogun Dojo Merah',
    },
    tidal: {
      signature: 'Jangkar Pusaran · Putaran Batu Paksa + Ombak',
      lore: 'Bermahkota mercusuar menyala dan kemudi kapal di punggungnya, ia memutar batumu sebelum ombak datang.',
      hint: 'Penjaga Mercusuar Pasang',
    },
    clockwork: {
      signature: 'Roda Gergaji · Blok Berosilasi & Tangkisan [E]',
      lore: 'Digerakkan roda gigi kuningan dan monokel waktu, automaton ini meluncurkan gergaji bergerigi tajam.',
      hint: 'Automaton Benteng Jam',
    },
    twilight: {
      signature: 'Perubahan Senja · Blok Berubah Wujud Dekat Batu',
      lore: 'Penguasa bersayap Lembah Senja bermahkota obsidian delapan rune ini memancarkan tabir senja yang mengubah wujud blok tepat sebelum benturan.',
      hint: 'Penguasa Pengubah Wujud Lembah Senja',
    },
    shipwreck: {
      signature: 'Tembakan Hantu · Ayunan Jangkar [SPACE] + Bola Meriam [E]',
      lore: 'Bangkit dari kapal galiung yang hancur, Kapten Dread Hull menyelimuti bentuk dengan kabut laut spektral hingga mendekat sambil melempar jangkar dan bola meriam besi.',
      hint: 'Kapten Kuburan Kapal',
    },
    checkmate: {
      signature: 'Skakmat Kerajaan · Lompat Kuda & Terjangan Benteng [SPACE]',
      lore: 'Dipahat dari gading dan obsidian, Grandmaster Benteng menggerakkan blok dengan lompatan kuda sebelum meluncurkan benteng granit raksasa di papan catur.',
      hint: 'Benteng Kerajaan Skakmat',
    },
    wonderpark: {
      signature: 'Roller Coaster Liar · Blok Loop-de-Loop & Petasan [E]',
      lore: 'Digerakkan bianglala neon dan rel terbengkalai, Carny Colossus memutar blok lewat lintasan coaster di udara sambil melempar petasan karnaval.',
      hint: 'Kolosus Wonderpark',
    },
    fossil: {
      signature: 'Getaran Jurasik · Topeng Ambar, Tengkorak [SPACE] & Tulang [E]',
      lore: 'Terbungkus getah purba keemasan, Rex Ossuary menyegel bentuk dalam cangkang ambar hingga detik terakhir sambil meluncurkan tengkorak dinosaurus dan tulang bumerang.',
      hint: 'Tiran Perbatasan Fosil',
    },
    reelworld: {
      signature: 'Potongan Sutradara · Frame Tersendat & Gulungan Film [SPACE]',
      lore: 'Dibangun dari proyektor bioskop raksasa, Sutradara Reel membekukan blok dalam frame 24fps yang tersendat sambil menggelindingkan gulungan film besar.',
      hint: 'Sutradara Reelworld',
    },
    melody: {
      signature: 'Kresendo Harmonis · Pantulan Tempo, Gelombang Suara [SPACE] & Garpu [E]',
      lore: 'Sayap harpa emas dan pipa organ bergetar saat Maestro Forte memandu blok memantul mengikuti tempo, gelombang suara sian, dan garpu tala kuningan.',
      hint: 'Konduktor Pulau Melodi',
    },
    crown: {
      signature: 'Falanks Kekaisaran · Blok Berputar, Lambang [SPACE] & Halberd [E]',
      lore: 'Pelindung ibu kota terapung, Kaisar Aurelius memerintahkan blok akrobatik berputar 360 derajat di udara bersama lambang kerajaan dan halberd berkilau.',
      hint: 'Kaisar Distrik Mahkota',
    },
    builders: {
      signature: 'Pembongkaran Proyek · Blok Derek, Balok Besi [SPACE] & Bola [E]',
      lore: 'Dirakit dari derek langit dan baja berivet, Mandor Derek menurunkan blok dari atas sambil mengayunkan balok besi dan bola penghancur berantai.',
      hint: 'Mandor Jangkauan Pembangun',
    },
    starwatch: {
      signature: 'Hujan Meteor Komet · Blok Orbit Melengkung & Komet [E]',
      lore: 'Dikelilingi cincin armilar kuningan, Astral Orrery membelokkan bentuk di sepanjang orbit planet sebelum menghujani batu dengan komet bintang menyala.',
      hint: 'Astronom Starwatch',
    },
    paperfold: {
      signature: 'Badai Origami · Pesawat Kertas, Kipas [SPACE] & Shuriken [E]',
      lore: 'Dilipat dari perkamen oleh pengrajin langit purba, Shogun Origami meluncurkan blok bersayap kertas sambil melepaskan gelombang kipas lipat dan shuriken.',
      hint: 'Shogun Alam Lipatan Kertas',
    },
    skyport: {
      signature: 'Ledakan Sonik Jet · Afterburner, Gelombang Sonik [SPACE] & Rudal [E]',
      lore: 'Turbin kembar meraung di balik Laksamana Jetstream saat blok menyalakan afterburner supersonik bersama ledakan sonik dan rudal pencari target.',
      hint: 'Laksamana Pelabuhan Langit',
    },
    circus: {
      signature: 'Akrobatik Sirkus · Lemparan Juggling, Lingkaran Api [SPACE] & Pin [E]',
      lore: 'Di bawah tenda karnaval bercahaya, Pemimpin Sirkus Tophat melempar blok melengkung tinggi sebelum meluncurkan lingkaran api dan pin berputar.',
      hint: 'Pemimpin Sirkus Agung',
    },
    mall: {
      signature: 'Promo Kilat Neon · Eskalator Zigzag, Laser [SPACE] & Drone [E]',
      lore: 'Layar holografik berkedip saat Neon Bargain-Bot membelokkan blok lewat eskalator zigzag, sapuan laser barcode, dan drone pengantar.',
      hint: 'Automaton Mal Keajaiban',
    },
    armada: {
      signature: 'Tembakan Armada Langit · Jeda Flak, Ledakan [SPACE] & Torpedo [E]',
      lore: 'Ditempa dari lambung kapal udara lapis baja, Sky Dreadnought memimpin serangan flak tersendat bersama gelombang ledakan dan torpedo terbang.',
      hint: 'Kapal Utama Armada Awan',
    },
    museum: {
      signature: 'Pameran Agung · Sorotan Beku Waktu, Segel Marmer [SPACE] & Obelisk [E]',
      lore: 'Bermahkota lengkung salam emas di Museum Agung, Kurator Abadi menghentikan bentuk di bawah sorotan emas sebelum memunculkan segel marmer dan obelisk melayang.',
      hint: 'Kurator Museum Agung',
    },
  },
  tl: {
    meadow: {
      signature: 'Lindol ng Ugat · Alon ng Baging na Tinatalunan',
      lore: 'May koronang sungay ng sinaunang kahoy at lumot, natulog ang bantay na ito sa ilalim ng Isla ng Parang.',
      hint: 'Bantay ng Isla ng Parang',
    },
    autumn: {
      signature: 'Hampas ng Yanig · Mabilis na Alon sa Lupa',
      lore: 'Hinulma mula sa batong kulay-kahel na may sungay ng tupa, binabantayan ng Higanteng Ambar ang lambak ng taglagas.',
      hint: 'Higante ng Lambak Taglagas',
    },
    sakura: {
      signature: 'Namumukadkad na Ilusyon · Nagpapalit-anyong Talulot',
      lore: 'Nababalutan ng sagradong lubid at maskara ng soro, ginagawang palaisipan ng Tagapag-ingat ang bawat talulot.',
      hint: 'Bantay ng Dambana ng Sakura',
    },
    frost: {
      signature: 'Ulan ng Yelo · Hindi Maiiwasang Nagyeyelong Pako',
      lore: 'Isang buhay na glasyer na may limang tulis na yelo. Bawat sibat nito ay bumabalot ng yelo sa iyong bato.',
      hint: 'Hari ng Tuktok ng Yelo',
    },
    volcanic: {
      signature: 'Pagsabog ng Magma · Kambal na Bolang Apoy',
      lore: 'Isinilang sa nagbabagang bunganga ng bulkan, sinusubok nito ang iyong pag-asinta sa Bilog sa gitna ng apoy.',
      hint: 'Panginoon ng Bunganga ng Bulkan',
    },
    azure: {
      signature: '5-Pating na Paglusob · Tamang Pag-salag gamit ang [E]',
      lore: 'Hari ng malalim na ipuipo sa dagat, nagpapakawala ng limang mabibilis na pating mula sa kanyang panga.',
      hint: 'Hari ng Asul na Lawa',
    },
    mycelium: {
      signature: 'Ilusyon ng Espora · Baligtad na Kontrol at Nakatagong Hugis',
      lore: 'Sa ilalim ng kumikinang na kabute, pinupuno ng Hari ng Espora ang paligid ng hamog na nagbabaligtad ng kaliwa at kanan.',
      hint: 'Hari ng Kakahuyan ng Kabute',
    },
    sunstone: {
      signature: 'Hampas ng Buntot ng Ahas · Alon ng Buntot',
      lore: 'Bumangon mula sa gintong pugad ng buhangin, hinahampas ng Ahas ng Disyerto ang lupa gamit ang buntot nito.',
      hint: 'Ahas ng Burol ng Araw',
    },
    cloudhaven: {
      signature: 'Bagyo ng Kidlat · Kargadong Bloke (2 Puso)',
      lore: 'Anim na gintong pakpak ang nagpapanatili sa Serafin sa itaas ng mga ulap habang nagpapabagsak ng matatalim na kidlat.',
      hint: 'Serafin ng Kalangitan',
    },
    prism: {
      signature: 'Kristal ng Hidra · Nahahati sa 3 Mabilis na Hugis',
      lore: 'Tatlong ulong dragon na kristal ang nagsasama sa iisang ubod. Ang bolang kristal nito ay nahahati sa tatlong sunod-sunod na atake.',
      hint: 'Dragon ng Kweba ng Prisma',
    },
    olympus: {
      signature: 'Ulan ng Sibat · Pagbabalik gamit ang [E]',
      lore: 'May kalasag na Aegis at helmeng Corinto, naghahagis ng ginintuang sibat na tanging maagap na pagsalag lang ang makapagpapabalik.',
      hint: 'Kampeon ng Guho ng Olympus',
    },
    crimson: {
      signature: 'Pulang Tagpas · Kambal na Alon ng Katana',
      lore: 'Nakasuot ng baluting samurai at may dalawang katanang nakakrus, mabilis na humahampas ang Pulang Shogun sa dojo.',
      hint: 'Shogun ng Pulang Dojo',
    },
    tidal: {
      signature: 'Angkla ng Ipuipo · Sapilitang Pag-ikot + Dambuhalang Alon',
      lore: 'May parolang korona at timon ng barko sa likod, iniikot nito ang bato bago magpakawala ng malaking alon.',
      hint: 'Bantay ng Parola ng Alon',
    },
    clockwork: {
      signature: 'Gulong na Lagari · Gumagalaw na Bloke at Pagsalag [E]',
      lore: 'Pinapaandar ng tanso at singaw, nagpapadala ang makinang ito ng matatalas na lagari sa gitna ng laban.',
      hint: 'Makinang Bantay ng Kuta',
    },
    twilight: {
      signature: 'Pagbabagong Takipsilim · Nagpapalit-Anyo sa Malapitan',
      lore: 'Ang may-pakpak na pinuno ng Takipsilim ay nagpapadala ng mahiwagang lambong na biglang nagpapalit sa hugis ng mga bloke bago tumama sa bato.',
      hint: 'Hari ng Pagpapalit-Anyo ng Takipsilim',
    },
    shipwreck: {
      signature: 'Sabay-sabay na Kanyon · Ugoy ng Angkla [SPACE] + Bola ng Kanyon [E]',
      lore: 'Bumangon mula sa mga sirang barko, tinatakpan ni Kapitan Dread Hull ng multong hamog ang mga hugis hanggang lumapit habang nagpapalipad ng angkla at bala ng kanyon.',
      hint: 'Kapitan ng Libingan ng Barko',
    },
    checkmate: {
      signature: 'Hari ng Checkmate · Talon ng Kabayo at Sugod ng Tore [SPACE]',
      lore: 'Nililok mula sa garing at obsidian, pinapatalon ni Grandmaster Tore ang mga bloke parang kabayo bago pasugurin ang dambuhalang toreng granito.',
      hint: 'Tore ng Kahariang Checkmate',
    },
    wonderpark: {
      signature: 'Karera ng Roller Coaster · Paikot na Bloke at Paputok [E]',
      lore: 'Pinapagana ng neon Ferris wheel, pinapaikot ni Carny Colossus ang mga bloke sa himpapawid habang naghahagis ng umiikot na paputok ng perya.',
      hint: 'Koloso ng Wonderpark',
    },
    fossil: {
      signature: 'Yanig ng Jurasiko · Maskarang Amber, Bungo [SPACE] at Buto [E]',
      lore: 'Nakabalot sa gintong dagta ng sinauna, itinatago ni Rex Ossuary ang mga hugis sa loob ng amber bago magpakawala ng bungo ng dinosauro at butong boomerang.',
      hint: 'Tirano ng Hangganang Fossil',
    },
    reelworld: {
      signature: 'Putol ng Direktor · Putol-putol na Frame at Roll ng Pelikula [SPACE]',
      lore: 'Gawa sa higanteng projector ng sine, pinapatigil ni Direktor Reel ang mga bloke sa 24fps na stutter habang pinapagulong ang dambuhalang pelikula.',
      hint: 'Direktor ng Reelworld',
    },
    melody: {
      signature: 'Harmonikong Crescendo · Talbog ng Tempo, Alon ng Tunog [SPACE] at Tinidor [E]',
      lore: 'Tumutunog ang gintong pakpak ng alpa habang pinapatakbo ni Maestro Forte ang tumatalbog na bloke, asul na alon ng tunog, at tumutunog na tuning fork.',
      hint: 'Konduktor ng Isla ng Melodiya',
    },
    crown: {
      signature: 'Imperyal na Falanks · Umiikot na Bloke, Sagisag [SPACE] at Halberd [E]',
      lore: 'Tagapagtanggol ng lumulutang na kabisera, pinapaikot ni Emperador Aurelio ang mga bloke nang 360 digri kasama ang sagisag ng hari at kumikinang na halberd.',
      hint: 'Emperador ng Distrito ng Korona',
    },
    builders: {
      signature: 'Gibaan sa Konstruksyon · Hulog ng Kreyn, Bakal [SPACE] at Bolang Pangwasak [E]',
      lore: 'Binubuo ng mga kreyn at bakal, ibinababa ni Kapatas Kreyn ang mga bloke mula sa itaas habang iniuugoy ang mabibigat na bakal at bolang pangwasak.',
      hint: 'Kapatas ng Abot ng Tagabuo',
    },
    starwatch: {
      signature: 'Ulan ng Kometa · Kurbadang Orbit at mga Kometa [E]',
      lore: 'Pinaliligiran ng tansong singsing, pinapakurba ni Astral Orrery ang mga hugis sa orbit ng planeta bago paulanan ng kumikinang na kometa ang iyong bato.',
      hint: 'Astronomo ng Starwatch',
    },
    paperfold: {
      signature: 'Bagyo ng Origami · Eroplanong Papel, Pamaypay [SPACE] at Shuriken [E]',
      lore: 'Tinupi mula sa matibay na papel, pinapalipad ni Origami Shogun ang mga bloke kasabay ng malakas na alon ng pamaypay at umiikot na shuriken.',
      hint: 'Shogun ng Kaharian ng Papel',
    },
    skyport: {
      signature: 'Sonikong Putok · Afterburner, Sonikong Alon [SPACE] at Misayl [E]',
      lore: 'Umuugong ang kambal na makina sa likod ni Almirante Jetstream habang nagliliyab ang mga bloke kasabay ng sonikong alon at mga misayl.',
      hint: 'Almirante ng Skyport',
    },
    circus: {
      signature: 'Akrobatika ng Sirkus · Paikot na Hagis, Apoy na Bilog [SPACE] at Pin [E]',
      lore: 'Sa ilalim ng makulay na tolda, pinapaikot ni Ringmaster Tophat ang mga bloke sa ere bago magpakawala ng nagliliyab na bilog at umiikot na pin.',
      hint: 'Punong Sirkero ng Dakilang Sirkus',
    },
    mall: {
      signature: 'Neon Flash Sale · Escalator na Zigzag, Laser [SPACE] at Drone [E]',
      lore: 'Kumikislap ang mga hologram habang pinapadaan ni Neon Bargain-Bot ang mga bloke sa zigzag na escalator, laser, at lumilipad na drone.',
      hint: 'Automaton ng Mall ng Himala',
    },
    armada: {
      signature: 'Bomba ng Hukbong Himpapawid · Patigil-tigil na Flak, Sabog [SPACE] at Torpedo [E]',
      lore: 'Panday mula sa barkong panghimpapawid, pinapangunahan ni Sky Dreadnought ang patigil-tigil na flak kasama ang malakas na sabog at lumilipad na torpedo.',
      hint: 'Punong Barko ng Armada ng Ulap',
    },
    museum: {
      signature: 'Dakilang Eksibisyon · Tigil-Oras na Ilaw, Marmol na Selyo [SPACE] at Obelisko [E]',
      lore: 'May gintong korona sa Dakilang Museo, pinapatigil ni Walang-Hanggang Kurador ang mga hugis sa gintong ilaw bago ilabas ang selyong marmol at obelisko.',
      hint: 'Kurador ng Dakilang Museo',
    },
  },
  zh: {
    meadow: {
      signature: '根须震颤 · 可跳跃的藤蔓冲击波',
      lore: '头戴古老鹿角、身披活体青苔的守护者已在草原岛沉睡数百年，它的根系封锁着第一座石门。',
      hint: '草原岛守护者',
    },
    autumn: {
      signature: '撼地重击 · 高速地面震荡波',
      lore: '由落日砂岩铸成并盘绕羊角的琥珀巨像巡视着秋叶谷，熔岩重拳一击便足以震裂山谷。',
      hint: '秋叶谷巨像',
    },
    sakura: {
      signature: '花蕾幻境 · 绽放时显露真形',
      lore: '缠绕注连绳与狐面护符的樱花守护者将花瓣化作谜题，唯有静待花苞绽放方能辨清真容。',
      hint: '樱花神社守护者',
    },
    frost: {
      signature: '极寒冰雹 · 无法闪避的冰封冰柱',
      lore: '头顶五座冰晶尖塔的活体冰川，每次投出的冰柱都会将石门彻底冻结，唯有连击破冰才能脱身。',
      hint: '冰峰之主',
    },
    volcanic: {
      signature: '熔岩喷发 · 双重两心火球',
      lore: '诞生于火山口喷气孔的黑曜熔岩霸主，用双肩烟囱喷吐烈焰，考验你在炽热压迫下稳住圆形阵面。',
      hint: '火山口霸主',
    },
    azure: {
      signature: '五鲨齐袭 · 把握时机按 [E] 弹反',
      lore: '深海漩涡之王展开蝠鲼双翼巡游海底，当头顶诱捕灯亮起，成群深海鲨鱼将从巨口扑出。',
      hint: '蔚蓝礁湖利维坦',
    },
    mycelium: {
      signature: '孢子幻象 · 方向反转与隐藏符文',
      lore: '顶着发光毒蕈伞盖的孢子之王令密林弥漫灵雾，既隐藏符文真形又会颠倒你的左右操控。',
      hint: '菌丝林之王',
    },
    sunstone: {
      signature: '沙蛇甩尾 · 节段尾鞭冲击波',
      lore: '在太阳圆盘下盘踞于金色沙巢的沙漠巨蛇，会先盘卷蓄力，再以响尾猛抽沙丘掀起震波。',
      hint: '太阳石沙丘巨蛇',
    },
    cloudhaven: {
      signature: '雷霆风暴 · 附带双倍伤害的电击方块',
      lore: '六片金色羽翼托起云霄炽天使立于雷云之上，召唤天雷为符文充能，令失误承受双倍重创。',
      hint: '云海天境炽天使',
    },
    prism: {
      signature: '九头晶球 · 分裂为三枚高速连击符文',
      lore: '三颗水晶龙首共享同一折射核心，棱镜法球在逼近石门时会瞬间分裂为三重连续攻击。',
      hint: '棱镜洞窟三首龙',
    },
    olympus: {
      signature: '奥林匹斯飞矛 · 按 [E] 格挡反击',
      lore: '身披多立克大理石柱与神盾的圣殿战将掷出如流星般的金色长矛，唯有精准格挡方能将其弹回。',
      hint: '奥林匹斯神殿战将',
    },
    crimson: {
      signature: '绯红居合斩 · 双重弯月剑气波',
      lore: '身着漆器武士甲与双十字太刀的绯红将军以无声居合斩劈出贴地剑气，逼迫挑战者腾空跃过。',
      hint: '绯红道场大将军',
    },
    tidal: {
      signature: '漩涡铁锚 · 强制旋转石门与巨浪席卷',
      lore: '头顶旋转灯塔、背负舵轮的潮汐巨像掌控风暴暗礁，先强行扭转你的石门方位，再掀起滔天巨浪。',
      hint: '潮汐灯塔守望者',
    },
    clockwork: {
      signature: '时计锯轮 · 摆动符文与 [E] 锯齿弹反',
      lore: '由黄铜齿轮与时计单片镜驱动的发条傀儡以毫秒校准攻势，高速锯轮沿着通道呼啸而来。',
      hint: '发条堡垒机械傀儡',
    },
    twilight: {
      signature: '暮光幻变 · 临近石碑时突然切换形状',
      lore: '身披暗紫双翼、头戴八符文黑曜王冠的暮光主宰能施展幻形帷幕，在方块接近石门的最后瞬间将它扭曲成另一副形状。',
      hint: '暮光幽谷幻形主宰',
    },
    shipwreck: {
      signature: '幽灵齐射 · 锚链重击 [SPACE] + 铁炮弹 [E]',
      lore: '由破碎巨舰与生锈索具唤起，恐惧船长赫尔用幽冥海雾掩盖来袭方块，直到逼近石碑，并同时掷出摆荡巨锚与铁质炮弹。',
      hint: '沉船墓地的亡灵船长',
    },
    checkmate: {
      signature: '皇家将杀 · 骑士跳步方块 & 战车冲锋 [SPACE]',
      lore: '由象牙与黑曜石雕成，宗师战车以凌厉的骑士跳步推进方块，随后驱使高耸的花岗岩战车沿棋盘直冲而来。',
      hint: '棋局王国的宗师战车',
    },
    wonderpark: {
      signature: '过山车狂潮 · 空中大回环方块 & 爆竹 [E]',
      lore: '由霓虹摩天轮与废弃过山车轨道驱动，嘉年华巨像让方块在半空回环轨道中翻滚前进，同时抛出旋转的爆竹。',
      hint: '奇幻乐园的嘉年华巨像',
    },
    fossil: {
      signature: '侏罗纪震颤 · 琥珀伪装、恐龙头骨 [SPACE] & 飞骨 [E]',
      lore: '封存于金色远古树脂之中，霸王骸骨将方块隐藏在裂纹琥珀壳内直至最后一刻，同时放出突袭的恐龙头骨与回旋肋骨。',
      hint: '化石边境的远古暴君',
    },
    reelworld: {
      signature: '导演剪辑 · 24帧卡顿方块 & 电影胶卷 [SPACE]',
      lore: '由巨大的复古电影放映机与赛璐珞胶片盘组成，胶卷导演让来袭方块在卡顿的 24 帧画面中停顿推进，同时滚出巨型电影胶卷。',
      hint: '胶卷世界的狂热导演',
    },
    melody: {
      signature: '和声渐强 · 节拍弹跳、音波环 [SPACE] & 音叉 [E]',
      lore: '金色竖琴羽翼与黄铜管风琴共鸣，强音大师指挥方块随高音节拍弹跳前进，并释放青色音波环与嗡鸣的黄铜音叉。',
      hint: '旋律群岛的辉煌指挥',
    },
    crown: {
      signature: '帝国方阵 · 空中翻转方块、皇室徽章 [SPACE] & 战戟 [E]',
      lore: '浮空王都的忠诚守护者，奥勒留皇帝号令杂技般的方块在半空完成 360 度翻转，并伴随皇室徽章与寒光战戟齐发。',
      hint: '皇冠区的至高皇帝',
    },
    builders: {
      signature: '爆破拆除 · 起重机吊放、工字钢梁 [SPACE] & 铁球 [E]',
      lore: '由高空起重机臂与铆接钢梁拼合而成，吊车工头从高处垂吊放下形状方块，同时挥动沉重工字钢梁与链式拆楼铁球。',
      hint: '建造者之境的铁腕工头',
    },
    starwatch: {
      signature: '彗星流星雨 · 行星轨道曲线方块 & 炽热彗星 [E]',
      lore: '黄铜浑天仪光环环绕其身，星界仪使来袭方块沿宏阔的行星轨道弧线滑行，并向你的石碑倾泻炽亮的星辰彗星。',
      hint: '观星台的星辰天文学家',
    },
    paperfold: {
      signature: '折纸风暴 · 纸滑翔翼、折扇气浪 [SPACE] & 手里剑 [E]',
      lore: '由远古天匠以挺括羊皮纸折成，折纸将军驾驭纸翼方块滑翔突进，同时掀起褶皱纸扇气浪与高速旋转的手里剑。',
      hint: '折纸之境的纸艺将军',
    },
    skyport: {
      signature: '喷流音爆 · 超音速加力、音爆波 [SPACE] & 导弹 [E]',
      lore: '双涡轮风扇在喷流上将身后轰鸣，方块在跑道中段点燃超音速加力燃烧室，并伴随震耳音爆波与锁定空对地导弹。',
      hint: '空港的王牌海军上将',
    },
    circus: {
      signature: '大帐篷杂技 · 抛物线杂耍、火焰圈 [SPACE] & 飞瓶 [E]',
      lore: '在璀璨的嘉年华大帐篷下，高礼帽团长将方块抛成高高杂耍弧线，再投出熊熊燃烧的火焰圈与旋转的杂耍飞瓶。',
      hint: '大马戏团的传奇团长',
    },
    mall: {
      signature: '霓虹闪购 · 扶梯之字折返、条码激光 [SPACE] & 无人机 [E]',
      lore: '全息广告牌在中庭闪烁，霓虹特卖机器人引导方块沿自动扶梯之字穿行，同时扫射条码激光并派出悬停配送无人机。',
      hint: '奇迹商场的导购机械体',
    },
    armada: {
      signature: '空中舰队齐射 · 防空顿挫推进、冲击波 [SPACE] & 鱼雷 [E]',
      lore: '由装甲飞艇船壳与黄铜巨炮锻造而成，天穹无畏舰指挥若即若离的防空炮火推进，并打出震荡空爆与凌空鱼雷。',
      hint: '云端舰队的无畏旗舰',
    },
    museum: {
      signature: '宏伟特展 · 聚光定格时间、大理石印章 [SPACE] & 方尖碑 [E]',
      lore: '头戴金色月桂拱门坐镇大博物馆，永恒策展人在金色聚光灯下定格来袭方块，随后降下浮空大理石印章与悬浮方尖碑。',
      hint: '大博物馆的永恒策展人',
    },
  },
  pt: {
    meadow: {
      signature: 'Tremor de Raízes · Onda de Vinhas Saltável',
      lore: 'Coroado com galhadas antigas e musgo vivo, este sentinela dormiu sob a Ilha do Prado por séculos.',
      hint: 'Sentinela da Ilha do Prado',
    },
    autumn: {
      signature: 'Impacto Sísmico · Onda de Choque Veloz',
      lore: 'Forjado em arenito dourado com chifres de carneiro, o Colosso Âmbar guarda o vale das folhas caídas.',
      hint: 'Colosso do Vale Outonal',
    },
    sakura: {
      signature: 'Brotos Ilusórios · Pétalas que Mudam de Forma',
      lore: 'Envolto em cordas sagradas e amuletos de raposa, o Guardião transforma pétalas de cerejeira em enigmas.',
      hint: 'Guardião do Santuário Sakura',
    },
    frost: {
      signature: 'Granizo Glacial · Estalactite Congelante Inevitável',
      lore: 'Uma geleira viva coroada por cinco torres de gelo. Seus pingentes congelam o monólito até serem quebrados.',
      hint: 'Monarca do Pico Gelado',
    },
    volcanic: {
      signature: 'Erupção de Magma · Bolas de Fogo Duplas (2 Corações)',
      lore: 'Nascido nas fendas da Caldeira Vulcânica, expele chamas pelas chaminés de obsidiana para testar seu Círculo.',
      hint: 'Senhor da Caldeira Vulcânica',
    },
    azure: {
      signature: 'Rajada de 5 Tubarões · Desvio Preciso com [E]',
      lore: 'Rei do vórtice abissal, esta serpente marinha dispara cardumes de tubarões de suas mandíbulas iluminadas.',
      hint: 'Soberano da Lagoa Azul',
    },
    mycelium: {
      signature: 'Miragem de Esporos · Controles Invertidos e Ocultos',
      lore: 'Sob um chapéu de cogumelo brilhante, o Rei dos Esporos envolve o bosque em névoa que inverte seus controles.',
      hint: 'Soberano da Floresta Micélio',
    },
    sunstone: {
      signature: 'Chicote de Cauda · Onda da Serpente do Deserto',
      lore: 'Erguendo-se de um ninho dourado sob o disco solar, a Serpente do Deserto chicoteia as dunas com seu guizo.',
      hint: 'Víbora das Dunas Solares',
    },
    cloudhaven: {
      signature: 'Tempestade Elétrica · Blocos Carregados de 2 Corações',
      lore: 'Seis asas douradas sustentam o Serafim acima das nuvens de trovão, carregando runas com raios.',
      hint: 'Serafim dos Céus de Nuvens',
    },
    prism: {
      signature: 'Cristal da Hidra · Divide-se em 3 Formas Rápidas',
      lore: 'Três cabeças de dragão cristalino compartilham um núcleo prismático cujo orbe se divide em três ataques.',
      hint: 'Dragão das Cavernas Prisma',
    },
    olympus: {
      signature: 'Chuva de Lanças · Reflexão com [E]',
      lore: 'Portando o escudo Égide e colunas dóricas, o campeão celeste arremessa lanças douradas repelidas apenas com [E].',
      hint: 'Campeão das Ruínas do Olimpo',
    },
    crimson: {
      signature: 'Corte Carmesim · Ondas Duplas de Katana',
      lore: 'Com armadura laqueada e duas katanas cruzadas, o Shogun Carmesim desliza lâminas lunares pelo dojo.',
      hint: 'Shogun do Dojo Carmesim',
    },
    tidal: {
      signature: 'Âncora do Vórtice · Giro Forçado + Onda Gigante',
      lore: 'Coroado por um farol giratório e leme de navio, gira sua pedra em combate antes de lançar a maré.',
      hint: 'Guardião do Farol das Marés',
    },
    clockwork: {
      signature: 'Engrenagens-Serra · Blocos Oscilantes e Desvio [E]',
      lore: 'Movido a latão e vapor, o autômato cronometra cada segundo e dispara engrenagens serrilhadas pela trilha.',
      hint: 'Autômato da Cidadela Mecânica',
    },
    twilight: {
      signature: 'Metamorfose Crepuscular · Blocos Mudam Perto da Pedra',
      lore: 'O soberano alado do Crepúsculo envolve a trilha com um véu arcano que transforma blocos próximos em outra forma instantes antes do impacto.',
      hint: 'Soberano Metamorfo do Crepúsculo',
    },
    shipwreck: {
      signature: 'Andanada Fantasma · Âncora [ESPAÇO] + Bala de Canhão [E]',
      lore: 'Erguido de galeões despedaçados, o Capitão Casco envolve as formas em névoa espectral até perto da pedra enquanto lança âncoras oscilantes e balas de canhão.',
      hint: 'Capitão do Cemitério Naval',
    },
    checkmate: {
      signature: 'Xeque-Mate Real · Salto de Cavalo e Investida de Torre [ESPAÇO]',
      lore: 'Esculpido em marfim e obsidiana, a Torre Grão-Mestre move os blocos em saltos de cavalo antes de enviar torres de granito gigantes pelo tabuleiro.',
      hint: 'Torre do Reino do Xeque-Mate',
    },
    wonderpark: {
      signature: 'Fúria da Montanha-Russa · Blocos em Looping e Rojões [E]',
      lore: 'Movido por rodas-gigantes de neon, o Colosso do Parque gira os blocos em loopings aéreos enquanto arremessa rojões giratórios.',
      hint: 'Colosso de Wonderpark',
    },
    fossil: {
      signature: 'Tremor Jurássico · Máscaras de Âmbar, Crânio [ESPAÇO] e Ossos [E]',
      lore: 'Preso em resina dourada pré-histórica, Rex Ossário oculta formas em cascas de âmbar até o último instante enquanto lança crânios e costelas bumerangue.',
      hint: 'Tirano da Fronteira Fóssil',
    },
    reelworld: {
      signature: 'Corte do Diretor · Quadros Travados e Rolos de Filme [ESPAÇO]',
      lore: 'Construído com projetores antigos gigantes, o Diretor Bobina congela os blocos em saltos de 24fps enquanto rola enormes rolos de filme pela pista.',
      hint: 'Diretor de Reelworld',
    },
    melody: {
      signature: 'Crescendo Harmônico · Quique Rítmico, Onda Sonora [ESPAÇO] e Diapasões [E]',
      lore: 'Asas de harpa dourada ressoam enquanto o Maestro Forte conduz blocos saltitantes, ondas sonoras ciano e diapasões vibrantes.',
      hint: 'Maestro das Ilhas Melodia',
    },
    crown: {
      signature: 'Falange Imperial · Blocos Giratórios, Brasão [ESPAÇO] e Alabardas [E]',
      lore: 'Guardião da capital flutuante, o Imperador Aurélio comanda blocos acrobáticos que dão um giro de 360 graus no ar junto de brasões reais e alabardas.',
      hint: 'Imperador do Distrito da Coroa',
    },
    builders: {
      signature: 'Demolição Total · Blocos de Guindaste, Viga [ESPAÇO] e Bola [E]',
      lore: 'Montado com lanças de guindaste e aço rebitado, o Mestre Guindaste desce blocos do alto enquanto balança vigas de ferro e bolas de demolição.',
      hint: 'Mestre de Obras do Alcance',
    },
    starwatch: {
      signature: 'Chuva de Cometas · Órbitas Curvas e Cometas [E]',
      lore: 'Cercado por anéis armilares de bronze, o Planetário Astral curva os blocos em órbitas planetárias antes de lançar cometas brilhantes contra seu monólito.',
      hint: 'Astrônomo de Starwatch',
    },
    paperfold: {
      signature: 'Tempestade de Origami · Planadores, Leque [ESPAÇO] e Shuriken [E]',
      lore: 'Dobrado em pergaminho firme por artesãos celestes, o Shogun Origami faz blocos planarem em asas de papel junto a ondas de leque e shurikens.',
      hint: 'Shogun do Reino de Papel',
    },
    skyport: {
      signature: 'Estrondo Sônico · Pós-Combustão, Onda Sônica [ESPAÇO] e Mísseis [E]',
      lore: 'Turbinas gêmeas rugem atrás do Almirante Jetstream enquanto blocos ligam pós-combustores supersônicos junto a estrondos sônicos e mísseis guiados.',
      hint: 'Almirante de Skyport',
    },
    circus: {
      signature: 'Acrobacias de Picadeiro · Malabarismo, Aros de Fogo [ESPAÇO] e Pinos [E]',
      lore: 'Sob tendas luminosas, o Mestre Cartola faz malabarismo em arcos altos antes de lançar aros em chamas e pinos giratórios.',
      hint: 'Mestre do Grande Circo',
    },
    mall: {
      signature: 'Liquidação Relâmpago · Escada Zigue-Zague, Lasers [ESPAÇO] e Drones [E]',
      lore: 'Telas holográficas piscam pelo átrio enquanto o Robô Oferta-Neon guia blocos por escadas em zigue-zague, lasers e drones de entrega.',
      hint: 'Autômato do Shopping Maravilhas',
    },
    armada: {
      signature: 'Andanada da Armada · Hesitação Antiaérea, Onda [ESPAÇO] e Torpedos [E]',
      lore: 'Forjado com cascos blindados e canhões de bronze, o Encouraçado Celeste comanda avanços hesitantes entre rajadas aéreas e torpedos voadores.',
      hint: 'Capitânia da Armada das Nuvens',
    },
    museum: {
      signature: 'Grande Exposição · Holofote Temporal, Selo de Mármore [ESPAÇO] e Obeliscos [E]',
      lore: 'Coroado com louros dourados no Grande Museu, o Curador Eterno congela as formas sob um holofote dourado antes de revelar selos de mármore e obeliscos.',
      hint: 'Curador do Grande Museu',
    },
  },
  ru: {
    meadow: {
      signature: 'Корневой толчок · Волна лозы (прыжок)',
      lore: 'Увенчанный древними оленьими рогами и живым мхом, этот страж веками дремал под Луговым островом.',
      hint: 'Страж Лугового острова',
    },
    autumn: {
      signature: 'Сейсмический удар · Скоростная ударная волна',
      lore: 'Выкованный из багряного песчаника с рогами барана, Янтарный колосс стережёт долину осенней листвы.',
      hint: 'Колосс Осенней долины',
    },
    sakura: {
      signature: 'Марево бутонов · Меняющиеся лепестки',
      lore: 'Опоясанный священной верёвкой симэнава и маской кицунэ, Хранитель превращает лепестки сакуры в загадки.',
      hint: 'Хранитель Святилища Сакуры',
    },
    frost: {
      signature: 'Ледяной град · Неотвратимая заморозка',
      lore: 'Живой ледник под короной из пяти ледяных пиков. Его сосульки сковывают камень льдом до полного раскола.',
      hint: 'Владыка Ледяного пика',
    },
    volcanic: {
      signature: 'Извержение магмы · Двойной огненный шар (2 сердца)',
      lore: 'Рождённый в жерле вулкана с дымоходами из обсидиана, он проверяет точность твоего Круга среди лавы.',
      hint: 'Повелитель Кальдеры',
    },
    azure: {
      signature: 'Залп из 5 акул · Отражение по [E]',
      lore: 'Повелитель бездны с крыльями ската выпускает стаи хищных акул, когда вспыхивает его глубинная приманка.',
      hint: 'Владыка Лазурной лагуны',
    },
    mycelium: {
      signature: 'Споровый мираж · Инверсия управления и скрытые руны',
      lore: 'Под светящейся шляпкой гриба Король спор окутывает лес туманом, скрывающим руны и меняющим стороны местами.',
      hint: 'Король Грибного леса',
    },
    sunstone: {
      signature: 'Удар хвостом · Волна пустынной змеи',
      lore: 'Поднявшись из золотого гнезда под солнечным диском фараона, Пустынный змей хлещет барханы гремучим хвостом.',
      hint: 'Змей Солнечных дюн',
    },
    cloudhaven: {
      signature: 'Грозовая буря · Электрические блоки (2 сердца)',
      lore: 'Шесть золотых крыльев держат Серафима среди грозовых туч, заряжая руны сокрушительными молниями.',
      hint: 'Серафим Небесных облаков',
    },
    prism: {
      signature: 'Кристалл Гидры · Распад на 3 быстрые формы',
      lore: 'Три головы хрустального дракона питают единое ядро. Сфера Гидры раскалывается на три стремительные атаки.',
      hint: 'Трёхглавый дракон Призмы',
    },
    olympus: {
      signature: 'Град копий · Отражение клавишей [E]',
      lore: 'Облачённый в колонны и щит Эгида, небесный воин мечет золотые копья, которые можно отразить лишь вовремя нажав [E].',
      hint: 'Чемпион Руин Олимпа',
    },
    crimson: {
      signature: 'Алый иайдо · Двойной взмах катаны',
      lore: 'В лакированных доспехах с двумя скрещёнными катанами Алый сёгун пускает по полу лунные волны клинка.',
      hint: 'Сёгун Алого додзё',
    },
    tidal: {
      signature: 'Якорь водоворота · Сдвиг камня и приливная волна',
      lore: 'Увенчанный маяком и корабельным штурвалом, Титан сбивает поворот монолита перед тем, как обрушить вал воды.',
      hint: 'Страж Приливного маяка',
    },
    clockwork: {
      signature: 'Шестерни-пилы · Маятниковые блоки и парирование [E]',
      lore: 'Движимый латунными шестернями и моноклем, часовой автомат посылает в бой острые вращающиеся пилы.',
      hint: 'Автомат Часовой цитадели',
    },
    twilight: {
      signature: 'Сумеречный Морф · Блоки меняют форму вблизи камня',
      lore: 'Крылатый владыка Сумерек в короне из восьми рун окутывает полосу завесой, которая меняет форму блоков за мгновение до столкновения с камнем.',
      hint: 'Владыка Морфа Сумерек',
    },
    shipwreck: {
      signature: 'Призрачный залп · Удар якорем [SPACE] + Ядро [E]',
      lore: 'Восставший из обломков галеонов Грозный Капитан Халл скрывает фигуры в призрачном тумане до самого камня, швыряя качающиеся якоря и железные ядра.',
      hint: 'Капитан Кладбища кораблей',
    },
    checkmate: {
      signature: 'Королевский мат · Ход конём и рывок ладьи [SPACE]',
      lore: 'Вырезанная из слоновой кости и обсидиана Гроссмейстер Ладья ведёт блоки ходом коня, а затем пускает по доске гигантские гранитные ладьи.',
      hint: 'Ладья Королевства мата',
    },
    wonderpark: {
      signature: 'Американские горки · Блоки в мёртвой петле и петарды [E]',
      lore: 'Заряженный неоновыми аттракционами Карнавальный Колосс закручивает блоки в воздушных петлях и бросает вращающиеся петарды.',
      hint: 'Колосс Парка чудес',
    },
    fossil: {
      signature: 'Юрский толчок · Янтарные маски, череп [SPACE] и кости [E]',
      lore: 'Закованный в золотую смолу Рекс Оссуарий прячет фигуры в треснувшем янтаре до последнего мгновения, выпуская черепа динозавров и рёбра-бумеранги.',
      hint: 'Тиран Фронтира окаменелостей',
    },
    reelworld: {
      signature: 'Режиссёрская версия · Рывки 24fps и катушки плёнки [SPACE]',
      lore: 'Собранный из гигантских кинопроекторов Режиссёр Плёнки стопорит блоки прерывистыми кадрами 24fps и катит огромные бобины киноплёнки.',
      hint: 'Режиссёр Киномира',
    },
    melody: {
      signature: 'Гармоническое крещендо · Отскоки в такт, волна [SPACE] и камертоны [E]',
      lore: 'Золотые крылья арфы звучат, когда Маэстро Форте ведёт прыгающие в такт блоки, голубые звуковые волны и гудящие бронзовые камертоны.',
      hint: 'Дирижёр Островов мелодий',
    },
    crown: {
      signature: 'Имперская фаланга · Кувырки блоков, герб [SPACE] и алебарды [E]',
      lore: 'Хранитель парящей столицы Император Аврелий посылает акробатические блоки с переворотом на 360 градусов вместе с гербами и алебардами.',
      hint: 'Император Коронного округа',
    },
    builders: {
      signature: 'Снос стройки · Спуск краном, балка [SPACE] и шар-баба [E]',
      lore: 'Собранный из стрел башенных кранов Прораб Кран спускает блоки сверху, раскачивая тяжёлые стальные двутавры и цепные ядра для сноса.',
      hint: 'Прораб Рубежа строителей',
    },
    starwatch: {
      signature: 'Метеорный дождь · Орбитальные дуги и кометы [E]',
      lore: 'Окружённый бронзовыми армиллярными кольцами Астральный Оракул пускает фигуры по орбитам планет, осыпая монолит яркими кометами.',
      hint: 'Астроном Звёздного дозора',
    },
    paperfold: {
      signature: 'Буря оригами · Бумажные планеры, веер [SPACE] и сюрикены [E]',
      lore: 'Сложенный из прочного пергамента Оригами Сёгун отправляет блоки на бумажных крыльях вместе с волнами вееров и вращающимися сюрикенами.',
      hint: 'Сёгун Царства оригами',
    },
    skyport: {
      signature: 'Звуковой удар · Форсаж блоков, ударная волна [SPACE] и ракеты [E]',
      lore: 'Парные турбины ревут за спиной Адмирала Струи, когда блоки включают сверхзвуковой форсаж вместе с ударными волнами и ракетами.',
      hint: 'Адмирал Небесного порта',
    },
    circus: {
      signature: 'Акробатика шапито · Жонглирование, огненные кольца [SPACE] и булавы [E]',
      lore: 'Под сиянием шатра Инспектор Цилиндр жонглирует блоками по высоким дугам, затем мечет огненные обручи и вращающиеся булавы.',
      hint: 'Директор Великого цирка',
    },
    mall: {
      signature: 'Неоновая распродажа · Эскалаторы зигзагом, лазеры [SPACE] и дроны [E]',
      lore: 'Голограммы мерцают в атриуме, пока Неоновый Скидко-Бот ведёт блоки зигзагом по эскалаторам мимо лазеров и дронов доставки.',
      hint: 'Автоматон Молла чудес',
    },
    armada: {
      signature: 'Залп Небесной армады · Рваный зенитный ход, взрыв [SPACE] и торпеды [E]',
      lore: 'Выкованный из бронированных дирижаблей Небесный Дредноут ведёт рваный строй сквозь зенитный огонь с ударными взрывами и торпедами.',
      hint: 'Флагман Облачной армады',
    },
    museum: {
      signature: 'Великая выставка · Стоп-время в софите, печать [SPACE] и обелиски [E]',
      lore: 'Увенчанный золотыми лаврами Вечный Куратор останавливает фигуры в золотом луче, затем призывает мраморные печати и парящие обелиски.',
      hint: 'Куратор Великого музея',
    },
  },
  de: {
    meadow: {
      signature: 'Wurzelbeben · Überspringbare Rankenwelle',
      lore: 'Gekrönt von altem Hirschgeweih und lebendem Moos ruhte dieser Wächter jahrhundertelang unter der Wieseninsel.',
      hint: 'Wächter der Wieseninsel',
    },
    autumn: {
      signature: 'Erdbeben-Schlag · Schnelle Schockwelle',
      lore: 'Aus Abendsonnensandstein geschmiedet und mit Widderhörnern geschmückt, bewacht der Bernsteinkoloss das Herbsttal.',
      hint: 'Koloss des Herbsttals',
    },
    sakura: {
      signature: 'Blüten-Trugbild · Gestaltwandelnde Knospen',
      lore: 'Geschmückt mit heiligen Seilen und Fuchs-Talismanen verwandelt der Hüter fallende Blüten in leuchtende Rätsel.',
      hint: 'Hüter des Sakura-Schreins',
    },
    frost: {
      signature: 'Gletscherhagel · Unvermeidbarer Frostzapfen',
      lore: 'Ein lebender Gletscher mit fünf Eiskronen-Zinnen. Seine Eiszapfen frieren das Steintor ein, bis du dich freischlägst.',
      hint: 'Herrscher des Frostgipfels',
    },
    volcanic: {
      signature: 'Magma-Ausbruch · Doppelte 2-Herz-Feuerbälle',
      lore: 'Geboren in den Schloten der Vulkancaldera, speit er Glut aus Obsidiankaminen und prüft deinen Kreis unter Hitze.',
      hint: 'Gebieter der Vulkancaldera',
    },
    azure: {
      signature: '5-Hai-Salve · Timing-Abwehr mit [E]',
      lore: 'Dieser Seeschlangenkönig schlägt mit Mantaflügeln durch den Strudel und jagt Haischwärme aus seinen Tiefseekiefern.',
      hint: 'Herrscher der Azurlagune',
    },
    mycelium: {
      signature: 'Sporen-Fata-Morgana · Umgekehrte Steuerung',
      lore: 'Unter einer leuchtenden Pilzkappe hüllt der Sporenkönig die Lichtung in Nebel, der Runen verbirgt und Seiten vertauscht.',
      hint: 'König des Myzelwalds',
    },
    sunstone: {
      signature: 'Schlangenschweif-Peitsche · Dünen-Schockwelle',
      lore: 'Aus einem goldenen Nest unter der Sonnenscheibe erhebt sich die Wüstenschlange und peitscht den Sand mit ihrem Schwanz.',
      hint: 'Schlange der Sonnensteindünen',
    },
    cloudhaven: {
      signature: 'Blitzsturm · Geladene 2-Herz-Blöcke',
      lore: 'Sechs goldene Schwingen tragen den Seraph über Gewitterwolken und laden Runensteine mit doppelter Blitzkraft auf.',
      hint: 'Seraph von Wolkenhafen',
    },
    prism: {
      signature: 'Hydra-Kristall · Spaltet sich in 3 Formen',
      lore: 'Drei kristalline Drachenköpfe teilen einen Prismenkern, dessen Kugel sich vor dem Aufprall dreifach teilt.',
      hint: 'Drache der Prismenhöhlen',
    },
    olympus: {
      signature: 'Olympischer Speerhagel · Abwehr mit [E]',
      lore: 'Mit dorischen Säulen und Aegis-Schild schleudert dieser Tempelkrieger goldene Speere, die nur ein Konter zurückwirft.',
      hint: 'Streiter der Olymp-Ruinen',
    },
    crimson: {
      signature: 'Karmesin-Iaido · Doppelte Katanawellen',
      lore: 'In Lackrüstung mit gekreuzten Katanas schickt der Karmesin-Shogun scharfe Mondlichtklingen über den Dojoboden.',
      hint: 'Shogun des Karmesin-Dojos',
    },
    tidal: {
      signature: 'Mahlstrom-Anker · Erzwungene Drehung & Flutwelle',
      lore: 'Gekrönt von einem Leuchtturm und Steuerrad verdreht der Koloss deinen Monolithen, bevor die Sturmflut heranrollt.',
      hint: 'Wächter des Gezeiten-Leuchtturms',
    },
    clockwork: {
      signature: 'Chrono-Sägeräder · Pendelblöcke & [E]-Konter',
      lore: 'Angetrieben von Messingzahnrädern und Dampf feuert dieser Automat gezackte Sägeblätter im Takt der Sekunden.',
      hint: 'Automat der Uhrwerk-Zitadelle',
    },
    twilight: {
      signature: 'Zwielicht-Morph · Blöcke wechseln kurz vor dem Stein',
      lore: 'Der geflügelte Herrscher von Zwielichtgrund trägt eine Obsidiankrone aus acht Runen und verwandelt ankommende Blöcke unmittelbar vor dem Aufprall.',
      hint: 'Gestaltwandler von Zwielichtgrund',
    },
    shipwreck: {
      signature: 'Geister-Breitseite · Ankerschwung [SPACE] + Kanonenkugel [E]',
      lore: 'Erhoben aus zersplitterten Galeonen hüllt Schreckenskapitän Hull Formen in Spektralnebel, bis sie nahe sind, und schleudert Anker samt Eisenkugeln.',
      hint: 'Kapitän des Schiffsfriedhofs',
    },
    checkmate: {
      signature: 'Königliches Schachmatt · Rösselsprung & Turmsturm [SPACE]',
      lore: 'Aus Elfenbein und Obsidian gemeißelt bewegt Großmeister Turm Blöcke in Rösselsprüngen, bevor riesige Granittürme über das Brett rasen.',
      hint: 'Turm von Schachmatt-Reich',
    },
    wonderpark: {
      signature: 'Achterbahn-Rausch · Looping-Blöcke & Knallkörper [E]',
      lore: 'Angetrieben von Neon-Riesenrädern schleudert der Jahrmarkt-Koloss Blöcke durch Luftloopings und wirft wirbelnde Knallkörper.',
      hint: 'Koloss von Wonderpark',
    },
    fossil: {
      signature: 'Jura-Beben · Bernsteinmasken, Schädel [SPACE] & Knochen [E]',
      lore: 'In goldenem Urzeitharz versiegelt verbirgt Rex Beinhaus Formen in Bernsteinschalen, während Dinosaurierschädel und Bumerang-Rippen angreifen.',
      hint: 'Tyrann der Fossilgrenze',
    },
    reelworld: {
      signature: 'Director Cut · Stotternde 24fps-Blöcke & Filmrollen [SPACE]',
      lore: 'Aus riesigen Kinoprojektoren erbaut lässt Regisseur Rolle Blöcke im 24fps-Takt stocken und rollt gigantische Filmspulen die Bahn hinab.',
      hint: 'Regisseur von Reelworld',
    },
    melody: {
      signature: 'Harmonisches Crescendo · Taktsprünge, Schallwelle [SPACE] & Gabeln [E]',
      lore: 'Goldene Harfenflügel erklingen, wenn Maestro Forte hüpfende Taktblöcke, cyanfarbene Schallwellen und summende Stimmgabeln dirigiert.',
      hint: 'Dirigent der Melodie-Inseln',
    },
    crown: {
      signature: 'Imperiale Phalanx · Salto-Blöcke, Wappen [SPACE] & Hellebarden [E]',
      lore: 'Schutzherr der schwebenden Hauptstadt: Kaiser Aurelius befehligt Blöcke mit 360-Grad-Salto samt Königswappen und blitzenden Hellebarden.',
      hint: 'Kaiser des Kronenviertels',
    },
    builders: {
      signature: 'Großabriss · Kran-Blöcke, Stahlträger [SPACE] & Abrissbirne [E]',
      lore: 'Aus Kranauslegern und genietetem Stahl gefertigt senkt Vorarmer Kran Blöcke von oben herab und schwingt schwere Träger samt Abrissbirnen.',
      hint: 'Vorarbeiter von Erbauerweite',
    },
    starwatch: {
      signature: 'Kometenschauer · Umlaufbahn-Kurven & Kometen [E]',
      lore: 'Von Messingringen umkreist lenkt das Astrale Orrery Formen auf weiten Planetenbahnen, bevor leuchtende Kometen herabstürzen.',
      hint: 'Astronom von Starwatch',
    },
    paperfold: {
      signature: 'Origami-Sturm · Papiergleiter, Fächerstoß [SPACE] & Shuriken [E]',
      lore: 'Aus festem Pergament gefaltet lässt der Origami-Shogun Blöcke auf Papierflügeln gleiten und entfesselt Fächerwellen sowie Shuriken.',
      hint: 'Shogun des Papierfalt-Reichs',
    },
    skyport: {
      signature: 'Überschallknall · Nachbrenner, Schallwelle [SPACE] & Raketen [E]',
      lore: 'Doppelturbinen dröhnen hinter Jetstream-Admiral, wenn Blöcke Nachbrenner zünden und Schallwellen samt Zielraketen einschlagen.',
      hint: 'Admiral von Skyport',
    },
    circus: {
      signature: 'Manege-Akrobatik · Jonglierbögen, Feuerreifen [SPACE] & Keulen [E]',
      lore: 'Unter leuchtenden Zirkuszelten jongliert Zirkusdirektor Zylinder Blöcke in hohen Bögen und wirft brennende Reifen samt Keulen.',
      hint: 'Direktor des Großen Zirkus',
    },
    mall: {
      signature: 'Neon-Blitzverkauf · Zickzack-Rolltreppe, Laser [SPACE] & Drohnen [E]',
      lore: 'Hologramme flimmern durch das Atrium, während Neon-Schnäppchenbot Blöcke im Zickzack an Lasern und Lieferdrohnen vorbeilenkt.',
      hint: 'Automat der Wunder-Mall',
    },
    armada: {
      signature: 'Himmelsarmada-Salve · Flak-Stocken, Druckwelle [SPACE] & Torpedos [E]',
      lore: 'Aus gepanzerten Luftschiffen geschmiedet führt der Himmels-Dreadnought stockende Flak-Wellen samt Druckwellen und Flugtorpedos an.',
      hint: 'Flaggschiff der Wolkenarmada',
    },
    museum: {
      signature: 'Große Ausstellung · Zeitstopp-Scheinwerfer, Marmorsiegel [SPACE] & Obelisken [E]',
      lore: 'Mit goldenem Lorbeer gekrönt hält der Ewige Kurator Formen im goldenen Licht an und enthüllt schwebende Marmorsiegel sowie Obelisken.',
      hint: 'Kurator des Großen Museums',
    },
  },
  fr: {
    meadow: {
      signature: 'Séisme de Racines · Onde de Lianes Sautable',
      lore: 'Couronné de bois de cerf et de mousse vivante, cette sentinelle dormait sous l’Île des Prés depuis des siècles.',
      hint: 'Sentinelle de l’Île des Prés',
    },
    autumn: {
      signature: 'Frappe Sismique · Onde de Choc Rapide',
      lore: 'Forgé dans le grès crépusculaire avec des cornes de bélier, le Colosse d’Ambre veille sur la vallée d’automne.',
      hint: 'Colosse de la Vallée d’Automne',
    },
    sakura: {
      signature: 'Mirage de Bourgeons · Pétales Métamorphes',
      lore: 'Paré de cordes sacrées et de talismans de renard, le Gardien change chaque pétale en énigme jusqu’à l’éclosion.',
      hint: 'Gardien du Sanctuaire Sakura',
    },
    frost: {
      signature: 'Grêle Glaciale · Glaçon Givrant Inévitable',
      lore: 'Un glacier vivant coiffé de cinq flèches de cristal. Ses glaçons figent la pierre jusqu’à ce que vous brisiez la glace.',
      hint: 'Monarque du Pic de Givre',
    },
    volcanic: {
      signature: 'Éruption de Magma · Doubles Boules de Feu (2 Cœurs)',
      lore: 'Né dans les cheminées d’obsidienne de la Caldeira, il crache des flammes qui mettent votre Cercle à l’épreuve.',
      hint: 'Seigneur de la Caldeira',
    },
    azure: {
      signature: 'Salve de 5 Requins · Parade Précise avec [E]',
      lore: 'Roi du maelström abyssal, ce dragon marin déploie ses ailes de raie manta et libère des meutes de requins.',
      hint: 'Souverain du Lagon Azur',
    },
    mycelium: {
      signature: 'Mirage de Spores · Contrôles Inversés et Runes Cachées',
      lore: 'Sous un chapeau de champignon lumineux, le Roi des Spores brouille les sens et inverse la gauche et la droite.',
      hint: 'Roi des Bois de Mycélium',
    },
    sunstone: {
      signature: 'Fouet du Serpent · Onde de Queue Articulée',
      lore: 'Dressé sur un nid doré sous un disque solaire, le Serpent du Désert cingle les dunes de sa queue à sonnette.',
      hint: 'Vipère des Dunes Solaires',
    },
    cloudhaven: {
      signature: 'Tempête d’Éclairs · Blocs Électriques (2 Cœurs)',
      lore: 'Six ailes dorées maintiennent le Séraphin au-dessus des orages, chargeant les runes d’éclairs foudroyants.',
      hint: 'Séraphin des Cieux Nuageux',
    },
    prism: {
      signature: 'Cristal d’Hydre · Divisé en 3 Formes Rapides',
      lore: 'Trois têtes de dragon cristallin partagent un cœur prismatique dont l’orbe éclate en trois frappes successives.',
      hint: 'Dragon des Cavernes Prisme',
    },
    olympus: {
      signature: 'Pluie de Lances · Renvoi avec [E]',
      lore: 'Vêtu de marbre dorique et armé de l’Égide, ce champion lance des javelots d’or qu’une parade précise renvoie.',
      hint: 'Champion des Ruines de l’Olympe',
    },
    crimson: {
      signature: 'Taillade Pourpre · Doubles Vagues de Katana',
      lore: 'En armure laquée et katanas croisés, le Shogun Pourpre lance des lames lunaires au ras du dojo.',
      hint: 'Shogun du Dojo Pourpre',
    },
    tidal: {
      signature: 'Ancre du Maelström · Rotation Forcée + Raz-de-Marée',
      lore: 'Coiffé d’un phare tournant et d’un gouvernail, il fait pivoter votre pierre avant de déchaîner la houle.',
      hint: 'Gardien du Phare des Marées',
    },
    clockwork: {
      signature: 'Engrenages-Scies · Blocs Oscillant et Parade [E]',
      lore: 'Mû par des rouages de laiton et un monocle horloger, cet automate projette des scies dentées à la milliseconde.',
      hint: 'Automate de la Citadelle Horloge',
    },
    twilight: {
      signature: 'Métamorphose · Les blocs changent près de la pierre',
      lore: 'Le souverain ailé du Val Crépusculaire porte une couronne à huit runes et métamorphose les blocs approchants juste avant l’impact.',
      hint: 'Souverain Métamorphe du Crépuscule',
    },
    shipwreck: {
      signature: 'Bordée Fantôme · Ancre [ESPACE] + Boulet de Canon [E]',
      lore: "Élevé des galions brisés, le Capitaine Coque voile les formes d'une brume spectrale jusqu'au dernier moment tout en lançant ancres et boulets.",
      hint: 'Capitaine du Cimetière Marin',
    },
    checkmate: {
      signature: 'Échec et Mat Royal · Sauts de Cavalier & Charge de Tour [ESPACE]',
      lore: "Sculptée dans l'ivoire et l'obsidienne, la Tour Grand-Maître fait bondir les blocs en L avant de lancer d'immenses tours de granit sur l'échiquier.",
      hint: "Tour du Royaume d'Échecs",
    },
    wonderpark: {
      signature: 'Ruée Grand Huit · Blocs en Looping & Pétards [E]',
      lore: 'Alimenté par des grandes roues néon, le Colosse Forain fait tournoyer les blocs dans des loopings aériens tout en lançant des pétards.',
      hint: 'Colosse de Wonderpark',
    },
    fossil: {
      signature: 'Secousse Jurassique · Masques d’Ambre, Crâne [ESPACE] & Os [E]',
      lore: "Scellé dans une résine dorée, Rex Ossuaire cache les formes sous l'ambre jusqu'au bout tout en lançant des crânes et des côtes boomerang.",
      hint: 'Tyran de Frontière Fossile',
    },
    reelworld: {
      signature: 'Coupes du Réalisateur · Images Saccadées & Bobines [ESPACE]',
      lore: 'Bâti de projecteurs géants, le Réalisateur Bobine fige les blocs en saccades à 24 ips tout en faisant rouler d’énormes bobines de film.',
      hint: 'Réalisateur de Reelworld',
    },
    melody: {
      signature: 'Crescendo Harmonique · Rebonds Rythmés, Onde [ESPACE] & Diapasons [E]',
      lore: "Des ailes de harpe dorées résonnent tandis que Maestro Forte dirige des blocs rebondissants, des ondes sonores cyan et des diapasons.",
      hint: 'Chef des Îles Mélodie',
    },
    crown: {
      signature: 'Phalange Impériale · Blocs Acrobatiques, Blason [ESPACE] & Hallebardes [E]',
      lore: 'Protecteur de la capitale flottante, l’Empereur Aurélien envoie des blocs effectuant un salto à 360 degrés avec blasons royaux et hallebardes.',
      hint: 'Empereur du Quartier Royal',
    },
    builders: {
      signature: 'Démolition Totale · Blocs Grue, Poutre [ESPACE] & Boulet [E]',
      lore: 'Assemblé de grues géantes et d’acier riveté, le Contremaître Grue descend les blocs d’en haut tout en balançant poutres et boulets de démolition.',
      hint: 'Contremaître du Chantier Céleste',
    },
    starwatch: {
      signature: 'Pluie de Comètes · Orbites Courbes & Comètes [E]',
      lore: 'Entouré d’anneaux armillaires en laiton, l’Orrery Astral courbe les formes sur des orbites planétaires avant de projeter des comètes lumineuses.',
      hint: 'Astronome de Starwatch',
    },
    paperfold: {
      signature: 'Tempête d’Origami · Planeurs en Papier, Éventail [ESPACE] & Shuriken [E]',
      lore: 'Plié dans du parchemin rigide, le Shogun Origami fait planer les blocs sur des ailes de papier avec vagues d’éventail et shurikens.',
      hint: 'Shogun du Royaume Origami',
    },
    skyport: {
      signature: 'Bang Supersonique · Postcombustion, Onde Sonique [SPACE] & Missiles [E]',
      lore: 'Deux turbines rugissent derrière l’Amiral Jetstream alors que les blocs allument leur postcombustion avec ondes soniques et missiles guidés.',
      hint: 'Amiral de Skyport',
    },
    circus: {
      signature: 'Acrobaties de Chapiteau · Jonglage, Cerceaux de Feu [ESPACE] & Quilles [E]',
      lore: 'Sous les chapiteaux lumineux, Monsieur Loyal Haut-de-Forme jongle en grands arcs avant de lancer cerceaux enflammés et quilles tournoyantes.',
      hint: 'Maître du Grand Cirque',
    },
    mall: {
      signature: 'Vente Flash Néon · Escalator Zigzag, Lasers [ESPACE] & Drones [E]',
      lore: 'Des hologrammes scintillent dans l’atrium tandis que Néon Promo-Bot guide les blocs en zigzag entre lasers et drones livreurs.',
      hint: 'Automate du Centre Merveilles',
    },
    armada: {
      signature: 'Bordée de l’Armada · Hésitation DCA, Souffle [ESPACE] & Torpilles [E]',
      lore: 'Forgé de coques blindées, le Cuirassé Céleste mène des vagues saccadées ponctuées d’explosions aériennes et de torpilles volantes.',
      hint: 'Navire Amiral des Nuages',
    },
    museum: {
      signature: 'Grande Exposition · Projecteur Figé, Sceau de Marbre [ESPACE] & Obélisques [E]',
      lore: 'Couronné de lauriers dorés au Grand Musée, le Conservateur Éternel fige les formes sous un projecteur d’or puis révèle sceaux et obélisques.',
      hint: 'Conservateur du Grand Musée',
    },
  },
  it: {
    meadow: {
      signature: 'Sisma di Radici · Onda di Liane Saltabile',
      lore: 'Incoronato da corna di legno antico e muschio vivo, questo guardiano ha dormito sotto l’Isola dei Prati per secoli.',
      hint: 'Guardiano dell’Isola dei Prati',
    },
    autumn: {
      signature: 'Impatto Sismico · Onda d’Urto Veloce',
      lore: 'Forgiato nell’arenaria del tramonto con corna d’ariete, il Colosso d’Ambra pattuglia la valle d’autunno.',
      hint: 'Colosso della Valle d’Autunno',
    },
    sakura: {
      signature: 'Bocciolo Illusorio · Petali Mutevoli',
      lore: 'Avvolto in corde sacre shimenawa e amuleti volpe, il Custode trasforma i petali di ciliegio in enigmi.',
      hint: 'Custode del Santuario Sakura',
    },
    frost: {
      signature: 'Grandine Glaciale · Ghiacciolo Congelante',
      lore: 'Un ghiacciaio vivente con cinque guglie di ghiaccio. I suoi ghiaccioli congelano la pietra finché non li spezzi.',
      hint: 'Monarca di Picco Gelido',
    },
    volcanic: {
      signature: 'Eruzione di Magma · Doppie Palle di Fuoco (2 Cuori)',
      lore: 'Nato nei camini di ossidiana della Caldera, sputa fiamme per mettere alla prova il tuo allineamento Cerchio.',
      hint: 'Signore della Caldera Vulcanica',
    },
    azure: {
      signature: 'Raffica di 5 Squali · Deviazione Precisa con [E]',
      lore: 'Re del vortice abissale, questo drago marino dispiega ali di manta e lancia branchi di squali dalle sue fauci.',
      hint: 'Sovrano della Laguna Azzurra',
    },
    mycelium: {
      signature: 'Miraggio di Spore · Controlli Invertiti e Rune Nascoste',
      lore: 'Sotto un cappello di fungo luminoso, il Re delle Spore avvolge la radura in nebbia che inverte destra e sinistra.',
      hint: 'Sovrano del Bosco Micelio',
    },
    sunstone: {
      signature: 'Frustata di Coda · Onda del Serpente del Deserto',
      lore: 'Alzandosi da un nido dorato sotto un disco solare, il Serpente del Deserto sferza le dune con la coda a sonagli.',
      hint: 'Vipera delle Dune Solari',
    },
    cloudhaven: {
      signature: 'Tempesta di Fulmini · Blocchi Elettrici da 2 Cuori',
      lore: 'Sei ali dorate reggono il Serafino sopra i temporali, caricando le rune con scariche elettriche.',
      hint: 'Serafino dei Cieli Nuvolosi',
    },
    prism: {
      signature: 'Cristallo Idra · Si Divide in 3 Forme Rapide',
      lore: 'Tre teste di drago cristallino condividono un nucleo rifrangente il cui globo si scinde in tre colpi.',
      hint: 'Drago delle Caverne Prisma',
    },
    olympus: {
      signature: 'Pioggia di Lance · Riflesso con [E]',
      lore: 'Con scudo Egida e colonne doriche, il campione celeste scaglia lance dorate respingibili solo con [E].',
      hint: 'Campione delle Rovine dell’Olimpo',
    },
    crimson: {
      signature: 'Fendente Cremisi · Doppie Onde di Katana',
      lore: 'In armatura laccata con katane incrociate, lo Shogun Cremisi lancia fendenti lunari rasoterra.',
      hint: 'Shogun del Dojo Cremisi',
    },
    tidal: {
      signature: 'Ancora del Vortice · Rotazione Forzata + Onda',
      lore: 'Incoronato da un faro rotante e timone navale, ruota la tua pietra prima di scatenare l’onda anomala.',
      hint: 'Guardiano del Faro delle Maree',
    },
    clockwork: {
      signature: 'Ingranaggi-Sega · Blocchi Oscillanti e Parata [E]',
      lore: 'Mosso da ingranaggi d’ottone e un monocolo orologiero, l’automa scaglia lame rotanti a tempo di cronometro.',
      hint: 'Automa della Cittadella Meccanica',
    },
    twilight: {
      signature: 'Morfosi Crepuscolare · I blocchi cambiano da vicino',
      lore: 'Il sovrano alato del Crepuscolo porta una corona d’ossidiana a otto rune e trasforma i blocchi in arrivo un istante prima dell’impatto.',
      hint: 'Sovrano Mutaforma del Crepuscolo',
    },
    shipwreck: {
      signature: 'Bordata Fantasma · Ancora [SPAZIO] + Palla di Cannone [E]',
      lore: 'Sorto da galeoni spezzati, il Capitano Scafo avvolge le forme nella nebbia spettrale fino all’ultimo scagliando ancore oscillanti e palle di cannone.',
      hint: 'Capitano del Cimitero Navale',
    },
    checkmate: {
      signature: 'Scacco Matto Reale · Salti di Cavallo & Carica di Torre [SPAZIO]',
      lore: 'Scolpita in avorio e ossidiana, la Torre Gran Maestro muove i blocchi a salto di cavallo prima di lanciare enormi torri di granito sulla scacchiera.',
      hint: 'Torre del Regno degli Scacchi',
    },
    wonderpark: {
      signature: 'Furia Ottovolante · Blocchi in Looping & Petardi [E]',
      lore: 'Alimentato da ruote panoramiche al neon, il Colosso del Luna Park fa compiere giri della morte ai blocchi lanciando petardi rotanti.',
      hint: 'Colosso di Wonderpark',
    },
    fossil: {
      signature: 'Scossa Giurassica · Maschere d’Ambra, Teschio [SPAZIO] & Ossa [E]',
      lore: 'Avvolto in resina dorata preistorica, Rex Ossario cela le forme nell’ambra fino all’impatto scagliando teschi di dinosauro e ossa boomerang.',
      hint: 'Tiranno della Frontiera Fossile',
    },
    reelworld: {
      signature: 'Taglio del Regista · Fotogrammi a Scatti & Bobine [SPAZIO]',
      lore: 'Costruito con proiettori giganti d’epoca, il Regista Bobina blocca le forme in scatti a 24fps facendo rotolare enormi pellicole lungo la pista.',
      hint: 'Regista di Reelworld',
    },
    melody: {
      signature: 'Crescendo Armonico · Rimbalzi a Tempo, Onda [SPAZIO] & Diapason [E]',
      lore: 'Ali d’arpa dorate risuonano mentre il Maestro Forte dirige blocchi rimbalzanti a ritmo, onde sonore ciano e diapason vibranti.',
      hint: 'Direttore delle Isole Melodia',
    },
    crown: {
      signature: 'Falange Imperiale · Blocchi Capovolti, Stemma [SPAZIO] & Alabarde [E]',
      lore: 'Custode della capitale volante, l’Imperatore Aurelio comanda blocchi acrobatici che compiono un giro di 360 gradi in volo con stemmi e alabarde.',
      hint: 'Imperatore del Distretto Corona',
    },
    builders: {
      signature: 'Demolizione Totale · Blocchi Gru, Trave [SPAZIO] & Palla [E]',
      lore: 'Assemblato da gru celesti e acciaio rivettato, il Capocantiere Gru cala i blocchi dall’alto oscillando pesanti travi e palle da demolizione.',
      hint: 'Capocantiere di Confine Costruttori',
    },
    starwatch: {
      signature: 'Pioggia di Comete · Orbite Curve & Comete [E]',
      lore: 'Circondato da anelli armillari in ottone, l’Astrale Orrery curva le forme lungo orbite planetarie prima di scagliare comete luminose.',
      hint: 'Astronomo di Starwatch',
    },
    paperfold: {
      signature: 'Tempesta Origami · Alianti di Carta, Ventaglio [SPAZIO] & Shuriken [E]',
      lore: 'Piegato in pergamena da antichi maestri, lo Shogun Origami fa planare i blocchi su ali di carta tra onde di ventaglio e shuriken rotanti.',
      hint: 'Shogun del Regno di Carta',
    },
    skyport: {
      signature: 'Boom Sonico · Postbruciatori, Onda Sonica [SPAZIO] & Missili [E]',
      lore: 'Due turbine ruggiscono dietro l’Ammiraglio Jetstream mentre i blocchi accendono postbruciatori supersonici tra onde d’urto e missili.',
      hint: 'Ammiraglio di Skyport',
    },
    circus: {
      signature: 'Acrobazie da Circo · Archi Giocoliere, Cerchi di Fuoco [SPAZIO] & Birilli [E]',
      lore: 'Sotto tendoni luminosi, il Direttore Cilindro giocola i blocchi in alti archi prima di lanciare cerchi infuocati e birilli rotanti.',
      hint: 'Direttore del Grande Circo',
    },
    mall: {
      signature: 'Saldi Lampo Neon · Scale Zigzag, Laser [SPAZIO] & Droni [E]',
      lore: 'Ologrammi lampeggiano nell’atrio mentre Neon Affari-Bot guida i blocchi a zigzag sulle scale mobili tra laser e droni di consegna.',
      hint: 'Automa del Centro Meraviglie',
    },
    armada: {
      signature: 'Bordata dell’Armata · Esitazione Contraerea, Esplosione [SPAZIO] & Siluri [E]',
      lore: 'Forgiato da scafi corazzati, la Corazzata Celeste guida avanzate esitanti sotto il fuoco contraereo con onde d’urto e siluri volanti.',
      hint: 'Ammiraglia dell’Armata delle Nuvole',
    },
    museum: {
      signature: 'Grande Mostra · Riflettore Temporale, Sigillo di Marmo [SPAZIO] & Obelischi [E]',
      lore: 'Incoronato d’alloro dorato al Grande Museo, il Curatore Eterno ferma le forme sotto un riflettore d’oro svelando sigilli e obelischi.',
      hint: 'Curatore del Grande Museo',
    },
  },
  th: {
    meadow: {
      signature: 'แผ่นดินไหวรากไม้ · คลื่นเถาวัลย์กระโดดหลบได้',
      lore: 'สวมมงกุฎเขากวางไม้โบราณและมอสส์มีชีวิต ผู้พิทักษ์ตนนี้หลับใหลใต้เกาะทุ่งหญ้ามานานนับศตวรรษ',
      hint: 'ผู้พิทักษ์เกาะทุ่งหญ้า',
    },
    autumn: {
      signature: 'ทุบสะเทือนปฐพี · คลื่นกระแทกความเร็วสูง',
      lore: 'หล่อหลอมจากหินทรายยามอัสดงพร้อมเขาแกะ ยักษ์อำพันคอยเฝ้าหุบเขาใบไม้ร่วงด้วยหมัดแมกมาอันหนักหน่วง',
      hint: 'ยักษ์แห่งหุบเขาใบไม้ร่วง',
    },
    sakura: {
      signature: 'ภาพลวงตาดอกตูม · กลีบดอกเปลี่ยนรูป',
      lore: 'ประดับเชือกศักดิ์สิทธิ์ชิเมะนาวะและหน้ากากจิ้งจอก ผู้พิทักษ์ซากุระแปรเปลี่ยนกลีบดอกเป็นปริศนาจนกว่าจะผลิบาน',
      hint: 'ผู้พิทักษ์ศาลเจ้าซากุระ',
    },
    frost: {
      signature: 'ลูกเห็บเยือกแข็ง · แท่งน้ำแข็งแช่แข็งศิลา',
      lore: 'ธารน้ำแข็งมีชีวิตสวมมงกุฎยอดผลึก 5 ยอด ทุกแท่งน้ำแข็งจะแช่แข็งศิลาของคุณจนกว่าจะกดละลายสำเร็จ',
      hint: 'ราชันย์แห่งยอดเขาน้ำแข็ง',
    },
    volcanic: {
      signature: 'แมกมาปะทุ · ลูกไฟคู่ (พลาดเสีย 2 หัวใจ)',
      lore: 'ถือกำเนิดจากปล่องภูเขาไฟพร้อมปล่องออบซิเดียน พ่นลูกไฟทดสอบความแม่นยำของวงกลมท่ามกลางลาวา',
      hint: 'จ้าวแห่งปล่องภูเขาไฟ',
    },
    azure: {
      signature: 'ฉลาม 5 ตัว · กด [E] ปัดป้องตามจังหวะ',
      lore: 'ราชันย์แห่งน้ำวนใต้ทะเลลึกตนนี้กางครีบกระเบนยักษ์และปล่อยฝูงฉลามพุ่งออกจากขากรรไกรเรืองแสง',
      hint: 'เจ้าสมุทรทะเลสาบคราม',
    },
    mycelium: {
      signature: 'ภาพลวงตาสปอร์ · ควบคุมกลับด้าน & รูปทรงล่องหน',
      lore: 'ใต้หมวกเห็ดเรืองแสง ราชาสปอร์ปล่อยหมอกปกคลุมป่าเพื่อซ่อนรูปทรงและสลับซ้ายขวาของคุณ',
      hint: 'ราชาแห่งป่าเห็ดเรืองแสง',
    },
    sunstone: {
      signature: 'ฟาดหางอสรพิษ · คลื่นกระแทกหางหิ่งห้อย',
      lore: 'ชูคอจากรังทรายสีทองใต้วงสุริยัน อสรพิษทะเลทรายฟาดหางกระดิ่งกวาดผ่านเนินทรายอันร้อนระอุ',
      hint: 'อสรพิษแห่งเนินทรายสุริยา',
    },
    cloudhaven: {
      signature: 'พายุสายฟ้า · บล็อกไฟฟ้าพลัง 2 หัวใจ',
      lore: 'ปีกทองคำหกปีกพยุงเซราฟิมเหนือเมฆฝนฟ้าคะนอง ปลุกประจุสายฟ้าลงบนรูนหินเพื่อเพิ่มความรุนแรงเป็นสองเท่า',
      hint: 'เซราฟิมแห่งเวหาเมฆา',
    },
    prism: {
      signature: 'ผลึกไฮดรา · แตกเป็น 3 รูปทรงต่อเนื่อง',
      lore: 'มังกรคริสตัลสามหัวแบ่งปันแกนหักเหแสงเดียวกัน ลูกแก้วพลังจะแตกตัวเป็นสามรูปทรงทันทีที่เข้าใกล้',
      hint: 'มังกรสามหัวถ้ำปริซึม',
    },
    olympus: {
      signature: 'ฝนหอกโอลิมปัส · กด [E] สะท้อนกลับ',
      lore: 'สวมเสาหินดอริกและโล่เอจิส นักรบแห่งวิหารฟ้าร่อนหอกทองคำที่ต้องอาศัยการปัดป้องแม่นยำจึงจะต้านอยู่',
      hint: 'นักรบแห่งซากโอลิมปัส',
    },
    crimson: {
      signature: 'คมดาบอิไอสีชาด · คลื่นดาบคู่พระจันทร์เสี้ยว',
      lore: 'ในชุดเกราะซามูไรและคาตานะไขว้ โชกุนสีชาดฟาดคลื่นดาบคู่เรี่ยพื้นโรงฝึกอย่างเงียบเชียบ',
      hint: 'โชกุนแห่งโรงฝึกสีชาด',
    },
    tidal: {
      signature: 'สมอน้ำวน · บังคับหมุนศิลา + คลื่นยักษ์',
      lore: 'สวมประภาคารหมุนบนศีรษะและพวงมาลัยเรือที่แผ่นหลัง คอยบิดทิศทางศิลาก่อนซัดคลื่นยักษ์เข้าใส่',
      hint: 'ผู้เฝ้าประภาคารคลื่นยักษ์',
    },
    clockwork: {
      signature: 'ฟันเฟืองใบเลื่อย · บล็อกแกว่งไกว & ปัดป้อง [E]',
      lore: 'ขับเคลื่อนด้วยเฟืองทองเหลืองและแว่นตาเดียวนาฬิกา หุ่นจักรกลวัดทุกเสี้ยววินาทีก่อนปล่อยใบเลื่อยพุ่งชน',
      hint: 'หุ่นจักรกลป้อมนาฬิกา',
    },
    twilight: {
      signature: 'มนตร์สนธยา · บล็อกเปลี่ยนรูปทรงใกล้ศิลา',
      lore: 'จ้าวแห่งหุบเขาสนธยาผู้สวมมงกุฎแปดรูนร่ายม่านอาคมเปลี่ยนรูปทรงของบล็อกให้กลายเป็นอีกรูปทรงทันทีก่อนพุ่งชนศิลา',
      hint: 'จ้าวแปลงร่างแห่งหุบเขาสนธยา',
    },
    shipwreck: {
      signature: 'ระดมยิงเรือผี · สมอเหวี่ยง [SPACE] + ลูกปืนใหญ่ [E]',
      lore: 'ปลุกขึ้นจากซากเรืออับปาง กัปตันฮัลล์ซ่อนรูปทรงไว้ในหมอกวิญญาณจนเข้าใกล้ พร้อมเหวี่ยงสมอเรือและยิงลูกปืนใหญ่เหล็กเข้าใส่',
      hint: 'กัปตันแห่งสุสานเรืออับปาง',
    },
    checkmate: {
      signature: 'รุกฆาตหลวง · บล็อกม้ากระโดด & เรือพุ่งชน [SPACE]',
      lore: 'แกะสลักจากงาช้างและหินออบซิเดียน ปรมาจารย์เรือสั่งบล็อกกระโดดข้ามเลนแบบหมากม้า ก่อนส่งเรือหินแกรนิตยักษ์พุ่งทะยานเต็มกระดาน',
      hint: 'ขุนพลเรือแห่งอาณาจักรหมากรุก',
    },
    wonderpark: {
      signature: 'รถไฟเหาะคลั่ง · บล็อกตีลังกา & ประทัด [E]',
      lore: 'ขับเคลื่อนด้วยชิงช้าสวรรค์นีออน คาร์นีโคลอสซัสหมุนบล็อกตีลังกาบนรางกลางอากาศ พร้อมขว้างประทัดงานวัดหมุนติ้วเข้าใส่',
      hint: 'ยักษ์ใหญ่แห่งวันเดอร์พาร์ค',
    },
    fossil: {
      signature: 'สั่นสะเทือนจูราสสิก · หน้ากากอำพัน กะโหลก [SPACE] & กระดูก [E]',
      lore: 'ผนึกในยางไม้ทองคำโบราณ เร็กซ์ออสซัวรีซ่อนรูปทรงในเปลือกอำพันจนวินาทีสุดท้าย พร้อมปล่อยกะโหลกไดโนเสาร์และซี่โครงบูมเมอแรง',
      hint: 'ทรราชแห่งพรมแดนฟอสซิล',
    },
    reelworld: {
      signature: 'ฉบับผู้กำกับ · บล็อกเฟรมกระตุก & ม้วนฟิล์ม [SPACE]',
      lore: 'สร้างจากเครื่องฉายหนังยักษ์โบราณ ผู้กำกับรีลหยุดบล็อกเป็นจังหวะ 24fps กระตุกไปมา พร้อมกลิ้งม้วนฟิล์มขนาดมหึมาตามราง',
      hint: 'ผู้กำกับแห่งรีลเวิลด์',
    },
    melody: {
      signature: 'เสียงประสานก้อง · บล็อกเด้งจังหวะ คลื่นเสียง [SPACE] & ส้อมเสียง [E]',
      lore: 'ปีกพิณทองคำก้องกังวานเมื่อมาเอสโตรฟอร์เตคุมบล็อกเด้งตามจังหวะ ปล่อยคลื่นเสียงสีฟ้า และส้อมเสียงทองเหลืองสั่นสะเทือน',
      hint: 'วาทยกรแห่งหมู่เกาะท่วงทำนอง',
    },
    crown: {
      signature: 'ทัพหลวงจักรวรรดิ · บล็อกตีลังกา ตราราชวงศ์ [SPACE] & ง้าว [E]',
      lore: 'ผู้พิทักษ์เมืองหลวงลอยฟ้า จักรพรรดิออเรลิอุสสั่งบล็อกพลิกตัว 360 องศากลางอากาศ พร้อมตราพระราชลัญจกรและง้าวประกายเงิน',
      hint: 'จักรพรรดิแห่งเขตมงกุฎ',
    },
    builders: {
      signature: 'รื้อถอนสนั่น · บล็อกปั้นจั่น คานเหล็ก [SPACE] & ลูกตุ้มเหล็ก [E]',
      lore: 'ประกอบจากแขนเครนยักษ์และเหล็กหมุดย้ำ หัวหน้าช่างเครนหย่อนบล็อกจากเบื้องบน พร้อมเหวี่ยงคานเหล็กและลูกตุ้มทำลายล้าง',
      hint: 'หัวหน้าช่างแห่งแดนก่อสร้าง',
    },
    starwatch: {
      signature: 'ฝนดาวตก · บล็อกโคจรโค้ง & ดาวหาง [E]',
      lore: 'ล้อมด้วยวงแหวนดาราศาสตร์ทองเหลือง ออสทรัลออร์เรรีดัดรูปทรงโคจรตามวงดาว ก่อนระดมยิงดาวหางส่องแสงใส่ศิลา',
      hint: 'นักดาราศาสตร์แห่งหอดูดาว',
    },
    paperfold: {
      signature: 'พายุโอริงามิ · เครื่องร่อนกระดาษ พัด [SPACE] & ดาวกระจาย [E]',
      lore: 'พับจากกระดาษโบราณโดยช่างฝีมือฟ้า โชกุนโอริงามิส่งบล็อกร่อนบนปีกกระดาษ พร้อมคลื่นพัดจีบและดาวกระจายหมุนคว้าง',
      hint: 'โชกุนแห่งอาณาจักรพับกระดาษ',
    },
    skyport: {
      signature: 'โซนิกบูมไอพ่น · สันดาปท้าย คลื่นเสียง [SPACE] & ขีปนาวุธ [E]',
      lore: 'เครื่องยนต์เทอร์โบคู่คำรามหลังพลเรือเอกเจ็ตสตรีม ขณะบล็อกจุดสันดาปเหนือเสียง พร้อมคลื่นกระแทกและขีปนาวุธล็อกเป้า',
      hint: 'พลเรือเอกแห่งท่าอากาศยานลอยฟ้า',
    },
    circus: {
      signature: 'กายกรรมเต็นท์ใหญ่ · โยนสลับโค้ง ห่วงไฟ [SPACE] & พิน [E]',
      lore: 'ใต้เต็นท์งานรื่นเริง หัวหน้าคณะท็อปแฮตโยนบล็อกเป็นแนวโค้งสูง ก่อนปล่อยห่วงไฟให้กระโดดและพินหมุนให้ปัดป้อง',
      hint: 'หัวหน้าคณะละครสัตว์ใหญ่',
    },
    mall: {
      signature: 'แฟลชเซลนีออน · บันไดเลื่อนซิกแซก เลเซอร์ [SPACE] & โดรน [E]',
      lore: 'จอโฮโลแกรมกะพริบทั่วมอลล์ ขณะหุ่นยนต์ลดราคานีออนนำบล็อกซิกแซกผ่านบันไดเลื่อน เลเซอร์บาร์โค้ด และโดรนส่งของ',
      hint: 'หุ่นยนต์แห่งศูนย์การค้ามหัศจรรย์',
    },
    armada: {
      signature: 'ทัพเรือฟ้าถล่ม · จังหวะปืนต่อสู้อากาศ แรงระเบิด [SPACE] & ตอร์ปิโด [E]',
      lore: 'หลอมจากเกราะเรือเหาะและปืนใหญ่ทองเหลือง สกายเดรดนอตนำขบวนยิงสกัดเป็นจังหวะ พร้อมคลื่นระเบิดและตอร์ปิโดเหินเวหา',
      hint: 'เรือธงแห่งกองเรือเมฆา',
    },
    museum: {
      signature: 'นิทรรศการใหญ่ · สปอตไลต์หยุดเวลา ตราหินอ่อน [SPACE] & เสาโอเบลิสก์ [E]',
      lore: 'สวมมงกุฎช่อมะกอกทองในมหาพิพิธภัณฑ์ ภัณฑารักษ์นิรันดร์หยุดรูปทรงใต้แสงสีทอง ก่อนเผยตราหินอ่อนและเสาโอเบลิสก์ลอยฟ้า',
      hint: 'ภัณฑารักษ์แห่งมหาพิพิธภัณฑ์',
    },
  },
  ar: {
    meadow: {
      signature: 'زلزال الجذور · موجة كروم قابلة للقفز',
      lore: 'متوج بقرون أيل قديمة وطحالب حية، رقد هذا الحارس تحت جزيرة المروج لقرون طويلة لحماية أول بوابة حجرية.',
      hint: 'حارس جزيرة المروج',
    },
    autumn: {
      signature: 'الضربة الأرضية · موجة صدمة سريعة',
      lore: 'مصنوع من حجر الغسق بقرون كبش ملتفة، يحرس عملاق العنبر وادي الخريف بقبضاته النارية.',
      hint: 'عملاق وادي الخريف',
    },
    sakura: {
      signature: 'سراب البراعم · بتلات متغيرة الشكل',
      lore: 'مزدان بحبال شيميناوا المقدسة وتمائم الثعلب، يحوّل حارس الساكورا البتلات إلى ألغاز حتى تتفتح.',
      hint: 'حارس معبد الساكورا',
    },
    frost: {
      signature: 'البَرَد الجليدي · جليد تجميد حتمي',
      lore: 'نهر جليدي حي متوج بخمس أبراج بلورية، تجمد رماحه الحجر حتى تحطمها بإصرارك.',
      hint: 'ملك القمة المتجمدة',
    },
    volcanic: {
      signature: 'ثوران الصهارة · كرتا نار بضرر قلبين',
      lore: 'ولد في فوهة البركان بمداخن من السبج، ينفث اللهب ليختبر ثبات الدائرة تحت الحمم.',
      hint: 'سيد الفوهة البركانية',
    },
    azure: {
      signature: 'هجوم 5 قروش · صد موقوت بزر [E]',
      lore: 'ملك الدوامة العميقة يبسط أجنحة الشفنين ويطلق أسراب القروش من فكيه المضيئين.',
      hint: 'سيد البحيرة اللازوردية',
    },
    mycelium: {
      signature: 'سراب الأبواغ · عكس التحكم وإخفاء الرموز',
      lore: 'تحت قبعة فطر متوهجة، ينشر ملك الأبواغ ضباباً يخفي الأشكال ويعكس اليمين واليسار.',
      hint: 'ملك غابة الفطريات',
    },
    sunstone: {
      signature: 'سوط الذيل · موجة ثعبان الصحراء',
      lore: 'ينتصب من عشه الذهبي تحت قرص الشمس الفرعوني ليضرب الكثبان بذيله المجلجل.',
      hint: 'أفعى كثبان الشمس',
    },
    cloudhaven: {
      signature: 'عاصفة البرق · كتل كهربائية بضرر قلبين',
      lore: 'ستة أجنحة ذهبية تحمل سيرافيم العاصفة فوق السحب الرعدية لشحن الرموز بالصواعق.',
      hint: 'سيرافيم سماء الغيوم',
    },
    prism: {
      signature: 'بلورة الهيدرا · تنقسم إلى 3 أشكال سريعة',
      lore: 'تتشارك ثلاثة رؤوس تنين بلورية قلباً واحداً تنقسم كرته إلى ثلاث ضربات متلاحقة.',
      hint: 'تنين كهوف المنشور',
    },
    olympus: {
      signature: 'وابل الرماح · صد وانعكاس بزر [E]',
      lore: 'مدجج بأعمدة دورية ودرع الإيجيس، يرمي بطل المعبد رماحاً ذهبية لا تردها إلا ضغطة [E] متقنة.',
      hint: 'بطل أطلال الأولمب',
    },
    crimson: {
      signature: 'الضربة القرمزية · موجتا سيف مزدوجتان',
      lore: 'بدرع الساموراي وسيفي كاتانا متقاطعين، يطلق الشوغون القرمزي موجات قمرية قاطعة.',
      hint: 'شوغون الدوجو القرمزي',
    },
    tidal: {
      signature: 'مرساة المد · دوران إجباري للحجر وموجة عاتية',
      lore: 'متوج بمنارة دوارة ودفة سفينة على ظهره، يدير حجرك فجأة قبل أن يطلق موجة المد.',
      hint: 'حارس منارة المد',
    },
    clockwork: {
      signature: 'تروس منشارية · كتل متأرجحة وصد [E]',
      lore: 'تدفعه تروس نحاسية وعدسة زمنية، يطلق هذا الآلي مناشير مسننة بدقة متناهية.',
      hint: 'آلي قلعة الساعة',
    },
    twilight: {
      signature: 'تحول الشفق · الكتل تبدل شكلها عن قرب',
      lore: 'السيد المجنح لوادي الغسق يرتدي تاج السبج بثمانية رموز ويطلق حجاباً سحرياً يغير شكل الكتل المقتربة قبيل الاصطدام بالحجر.',
      hint: 'سيد التحول لوادي الغسق',
    },
    shipwreck: {
      signature: 'قصف شبحى · أرجحة المرساة [SPACE] + قذيفة المدفع [E]',
      lore: 'من حطام السفن الخشبية، يحجب القبطان هال الأشكال بضباب بحري طيفي حتى تقترب بينما يرمي المراسي والقذائف الحديدية.',
      hint: 'قبطان مقبرة السفن',
    },
    checkmate: {
      signature: 'كش ملك ملكي · قفزات الحصان وهجوم القلعة [SPACE]',
      lore: 'منحوتاً من العاج والأوبسيديان، يحرك الأستاذ الكبير القلعة الكتل بقفزات الحصان قبل أن يطلق قلاع الغرانيت العملاقة.',
      hint: 'قلعة مملكة الشطرنج',
    },
    wonderpark: {
      signature: 'اندفاع الأفعوانية · كتل الحلقات والمفرقعات [E]',
      lore: 'بقدرة عجلات النيون العملاقة، يدور عملاق الملاهي الكتل في حلقات جوية بينما يقذف المفرقعات الدوارة.',
      hint: 'عملاق مدينة العجائب',
    },
    fossil: {
      signature: 'هزة جوراسية · أقنعة الكهرمان، الجمجمة [SPACE] والعظام [E]',
      lore: 'مختوماً بالراتنج الذهبي القديم، يخفي ريكس العظام الأشكال داخل قشور الكهرمان حتى اللحظة الأخيرة مطلقاً جماجم وأضلاعاً طائرة.',
      hint: 'طاغية حدود الأحافير',
    },
    reelworld: {
      signature: 'مقص المخرج · إطارات متقطعة وبكرات الفيلم [SPACE]',
      lore: 'مبنياً من أجهزة عرض سينمائية قديمة، يجمد المخرج ريل الكتل في تقطعات 24 إطاراً بينما يدحرج بكرات الأفلام العملاقة.',
      hint: 'مخرج عالم السينما',
    },
    melody: {
      signature: 'تصاعد متناغم · ارتدادات إيقاعية، موجة صوتية [SPACE] وشوكات [E]',
      lore: 'ترن أجنحة القيثارة الذهبية بينما يقود المايسترو فورتي الكتل القافزة وموجات الصوت السماوية وشوكات الرنين النحاسية.',
      hint: 'مايسترو جزر الألحان',
    },
    crown: {
      signature: 'الكتيبة الإمبراطورية · كتل متقلبة، الشعار [SPACE] والمطارد [E]',
      lore: 'حامي العاصمة الطائرة، يأمر الإمبراطور أوريليوس الكتل بالدوران 360 درجة في الهواء مع الشعارات الملكية والرماح اللامعة.',
      hint: 'إمبراطور حي التاج',
    },
    builders: {
      signature: 'هدم إنشائي · كتل الرافعة، العارضة [SPACE] وكرة الهدم [E]',
      lore: 'مركباً من أذرع الرافعات والفولاذ، ينزل رئيس العمال الرافعة الكتل من الأعلى مؤرجحاً العوارض الحديدية وكرات الهدم.',
      hint: 'رئيس عمال مدى البناة',
    },
    starwatch: {
      signature: 'زخة المذنبات · مسارات مدارية ومذنبات [E]',
      lore: 'محاطاً بحلقات نحاسية، يحني المرصد النجمي الأشكال عبر مدارات الكواكب قبل إمطار مسلتك بالمذنبات المتوهجة.',
      hint: 'فلكي مرصد النجوم',
    },
    paperfold: {
      signature: 'عاصفة الأوريغامي · طائرات ورقية، المروحة [SPACE] والشوريكن [E]',
      lore: 'مطوياً من الرق المتين، يطلق شوغون الأوريغامي الكتل على أجنحة ورقية مع موجات المروحة المطوية والشوريكن الدوارة.',
      hint: 'شوغون مملكة الورق',
    },
    skyport: {
      signature: 'انفجار صوتي نفاث · حارق لاحق، موجة صوتية [SPACE] وصواريخ [E]',
      lore: 'تزأر المحركات التوربينية خلف أميرال التيار النفاث بينما تشعل الكتل الحارق اللاحق مع موجات صوتية وصواريخ موجهة.',
      hint: 'أميرال ميناء السماء',
    },
    circus: {
      signature: 'بهلوانيات السيرك · رميات بهلوانية، حلقات النار [SPACE] والدبابيس [E]',
      lore: 'تحت خيام السيرك المضيئة، يرمي قائد الحلبة الكتل في أقواس عالية قبل إطلاق حلقات النار والدبابيس الدوارة.',
      hint: 'قائد السيرك الكبير',
    },
    mall: {
      signature: 'تخفيض النيون السريع · سلالم متعرجة، ليزر [SPACE] وطائرات مسيرة [E]',
      lore: 'تومض الشاشات الهولوغرافية بينما يوجه روبوت العروض الكتل عبر سلالم متعرجة بين أشعة الليزر وطائرات التوصيل.',
      hint: 'آلي مول العجائب',
    },
    armada: {
      signature: 'وابل أسطول السماء · تردد مضاد للطائرات، انفجار [SPACE] وطوربيدات [E]',
      lore: 'مصنوعاً من السفن الجوية المدرعة، يقود المدمرة السماوية موجات متقطعة تتخللها انفجارات جوية وطوربيدات طائرة.',
      hint: 'سفينة القيادة لأسطول السحاب',
    },
    museum: {
      signature: 'المعرض الكبير · كشاف تجميد الزمن، الختم الرخامي [SPACE] والمسلات [E]',
      lore: 'متوجاً بأكاليل ذهبية في المتحف الكبير، يوقف القيم الأبدي الأشكال تحت ضوء ذهبي قبل كشف الأختام الرخامية والمسلات.',
      hint: 'قيم المتحف الكبير',
    },
  },
  tr: {
    meadow: {
      signature: 'Kök Depremi · Zıplanabilir Sarmaşık Dalgası',
      lore: 'Kadim geyik boynuzları ve canlı yosunla taçlanan bu nöbetçi, ilk Taş Kapı’yı korumak için yüzyıllarca uyudu.',
      hint: 'Çayır Adası Nöbetçisi',
    },
    autumn: {
      signature: 'Yer Sarsıntısı · Hızlı Şok Dalgası',
      lore: 'Gün batımı kumtaşından dövülmüş ve koç boynuzlarıyla bezeli Kehribar Dev, sonbahar vadisini kollar.',
      hint: 'Sonbahar Vadisi Devi',
    },
    sakura: {
      signature: 'Çiçek Tomurcuğu · Şekil Değiştiren Taç Yapraklar',
      lore: 'Kutsal halatlar ve tilki tılsımları taşıyan Muhafız, kiraz çiçeklerini açılana dek çözülemeyen bilmecelere dönüştürür.',
      hint: 'Sakura Tapınağı Muhafızı',
    },
    frost: {
      signature: 'Buzul Dolusu · Kaçınılmaz Dondurucu Buz',
      lore: 'Beş buz kulesiyle taçlanmış canlı bir buzul. Fırlattığı buz sarkıtları taşı dondurur.',
      hint: 'Buz Zirvesi Hükümdarı',
    },
    volcanic: {
      signature: 'Magma Patlaması · Çift 2 Kalplik Ateş Topu',
      lore: 'Volkanik kalderanın bacalarından doğan bu hükümdar, alevler arasında Çember hizanı sınar.',
      hint: 'Volkanik Kaldera Lordu',
    },
    azure: {
      signature: '5 Köpekbalığı Saldırısı · [E] ile Zamanlı Saptırma',
      lore: 'Derin girdabın kralı, manta kanatlarını açıp ışıklı çenesinden köpekbalığı sürüleri fırlatır.',
      hint: 'Gök Lagün Hükümdarı',
    },
    mycelium: {
      signature: 'Spor Serabı · Ters Kontroller ve Gizli Şekiller',
      lore: 'Parlayan mantar şapkası altında Spor Kralı, rünleri gizleyen ve yönleri tersine çeviren bir sis yayar.',
      hint: 'Misel Ormanı Kralı',
    },
    sunstone: {
      signature: 'Yılan Kuyruğu · Çöl Kuyruk Dalgası',
      lore: 'Güneş diskinin altındaki altın yuvasından doğrulup çıngıraklı kuyruğuyla kumulları sarsar.',
      hint: 'Güneştaşı Kumulu Yılanı',
    },
    cloudhaven: {
      signature: 'Yıldırım Fırtınası · 2 Kalplik Elektrikli Bloklar',
      lore: 'Altı altın kanadıyla fırtına bulutlarının üstünde süzülür ve taşları yıldırımla yükler.',
      hint: 'Bulutlimanı Serafimi',
    },
    prism: {
      signature: 'Hidra Kristali · 3 Hızlı Şekle Bölünür',
      lore: 'Üç kristal ejderha başı tek bir prizma çekirdeğini paylaşır; küresi çarpışmadan önce üçe bölünür.',
      hint: 'Prizma Mağarası Ejderhası',
    },
    olympus: {
      signature: 'Olimpos Mızrakları · [E] ile Geri Püskürtme',
      lore: 'Dor sütunları ve Aegis kalkanıyla bu gök şampiyonu, yalnızca kusursuz [E] vuruşuyla geri dönen mızraklar atar.',
      hint: 'Olimpos Harabeleri Şampiyonu',
    },
    crimson: {
      signature: 'Kızıl Iaido · Çift Hilal Kılıç Dalgası',
      lore: 'Lake zırhlı ve çapraz katanalı Kızıl Şogun, dojo zemininden alçaktan esen keskin hilal dalgaları yollar.',
      hint: 'Kızıl Dojo Şogunu',
    },
    tidal: {
      signature: 'Girdap Çıpası · Zorunlu Taş Dönüşü + Dev Dalga',
      lore: 'Başındaki döner fener ve sırtındaki dümenle taşını çevirip ardından dev gelgit dalgasını gönderir.',
      hint: 'Gelgit Feneri Muhafızı',
    },
    clockwork: {
      signature: 'Zaman Dişlileri · Salınımlı Bloklar & [E] Saptırma',
      lore: 'Pirinç çarklar ve saat monoklüyle çalışan bu otomat, keskin testere dişlilerini saniyesi saniyesine fırlatır.',
      hint: 'Saat Kalesi Otomatı',
    },
    twilight: {
      signature: 'Alacakaranlık Dönüşümü · Bloklar Yakında Şekil Değiştirir',
      lore: 'Sekiz rünlü obsidyen tacıyla Alacakaranlık Muhafızı, yaklaşan blokları taş kapıya çarpmadan hemen önce başka bir şekle dönüştürür.',
      hint: 'Alacakaranlık Şekil Değiştireni',
    },
    shipwreck: {
      signature: 'Hayalet Yaylım Ateşi · Çapa Savurma [SPACE] + Top Güllesi [E]',
      lore: 'Parçalanmış kalyonlardan yükselen Kaptan Hull, şekilleri yaklaşana dek hayalet deniz sisinde gizlerken çapa ve demir gülleler fırlatır.',
      hint: 'Gemi Mezarlığı Kaptanı',
    },
    checkmate: {
      signature: 'Kraliyet Şah Matı · At Sıçrayışı & Kale Hücumu [SPACE]',
      lore: 'Fildişi ve obsidyenden oyulmuş Büyükusta Kale, dev granit kaleleri tahtadan sürmeden önce blokları at sıçrayışlarıyla ilerletir.',
      hint: 'Şah Mat Krallığının Kalesi',
    },
    wonderpark: {
      signature: 'Lunapark Hücumu · Döngü Blokları & Çatapat [E]',
      lore: 'Neon dönme dolaplardan güç alan Karnaval Devi, havada dönen çatapatlar fırlatırken blokları hız treni döngülerinden geçirir.',
      hint: 'Harika Parkın Devi',
    },
    fossil: {
      signature: 'Jura Sarsıntısı · Kehribar Maske, Kafatası [SPACE] & Kemikler [E]',
      lore: 'Altın tarih öncesi reçineyle kaplı Rex Kemiklik, dinozor kafatasları ve bumerang kaburgalar savururken şekilleri kehribarda gizler.',
      hint: 'Fosil Sınırının Tiranı',
    },
    reelworld: {
      signature: 'Yönetmen Kurgusu · 24fps Takılan Bloklar & Film Şeridi [SPACE]',
      lore: 'Dev sinema projektörlerinden inşa edilen Yönetmen Makara, blokları 24fps kare atlamalarıyla dondurup devasa film makaraları yuvarlar.',
      hint: 'Makara Dünyasının Yönetmeni',
    },
    melody: {
      signature: 'Armonik Kreşendo · Tempo Zıplamaları, Ses Dalgası [SPACE] & Çatal [E]',
      lore: 'Maestro Forte ritmik zıplayan blokları, camgöbeği ses dalgalarını ve pirinç diyapazonları yönetirken altın arp kanatları çınlar.',
      hint: 'Melodi Adalarının Şefi',
    },
    crown: {
      signature: 'İmparatorluk Falanksı · Takla Atan Bloklar, Arma [SPACE] & Teber [E]',
      lore: 'Uçan başkentin koruyucusu İmparator Aurelius, kraliyet armaları ve parlayan teberlerle havada 360 derece dönen bloklara komuta eder.',
      hint: 'Taç Bölgesinin İmparatoru',
    },
    builders: {
      signature: 'Şantiye Yıkımı · Vinç Blokları, Çelik Kiriş [SPACE] & Yıkım Güllesi [E]',
      lore: 'Gök vinçlerinden kurulan Ustabaşı Vinç, ağır çelik kirişler ve zincirli yıkım gülleleri savururken blokları yukarıdan indirir.',
      hint: 'İnşaat Diyarının Ustabaşısı',
    },
    starwatch: {
      signature: 'Kuyruklu Yıldız Yağmuru · Yörünge Eğrileri & Kuyruklu Yıldızlar [E]',
      lore: 'Pirinç halkalarla çevrili Astral Orrery, taşını parlayan yıldız kuyruklu yıldızlarıyla dövmeden önce şekilleri gezegen yörüngelerinde büker.',
      hint: 'Yıldız Gözlemevi Gökbilimcisi',
    },
    paperfold: {
      signature: 'Origami Fırtınası · Kağıt Planörler, Yelpaze [SPACE] & Shuriken [E]',
      lore: 'Kadim ustalarca parşömenden katlanan Origami Şogun, yelpaze dalgaları ve dönen shurikenlerle kağıt kanatlı bloklar uçurur.',
      hint: 'Kağıt Katlama Diyarının Şogunu',
    },
    skyport: {
      signature: 'Jet Ses Patlaması · Art Yakıcı, Ses Dalgası [SPACE] & Füzeler [E]',
      lore: 'Çift turbofan Amiral Jetstream arkasında kükrerken bloklar süpersonik art yakıcıları ateşler, ses dalgaları ve füzeler eşlik eder.',
      hint: 'Gök Limanının Amirali',
    },
    circus: {
      signature: 'Büyük Çadır Akrobasisi · Hokkabaz Yayları, Ateş Çemberi [SPACE] & Lobut [E]',
      lore: 'Işıklı çadırların altında Sirk Şefi Silindir şapka, alevli çemberler ve dönen lobutlar fırlatmadan önce bloklarla yüksekten hokkabazlık yapar.',
      hint: 'Büyük Sirkin Şefi',
    },
    mall: {
      signature: 'Neon Şok İndirim · Zikzak Yürüyen Merdiven, Lazer [SPACE] & Dron [E]',
      lore: 'Neon İndirim-Bot blokları zikzak yürüyen merdivenlerden, barkod lazerlerinden ve teslimat dronlarından geçirirken hologramlar parlar.',
      hint: 'Harikalar Alışveriş Merkezi Robotu',
    },
    armada: {
      signature: 'Gök Armadası Yaylımı · Uçaksavar Duraksaması, Patlama [SPACE] & Torpido [E]',
      lore: 'Zırhlı zeplin gövdelerinden dövülen Gök Dretnotu, sarsıcı gök patlamaları ve uçan torpidolar eşliğinde duraksayan saldırılar yönetir.',
      hint: 'Bulut Armadasının Amiral Gemisi',
    },
    museum: {
      signature: 'Büyük Sergi · Zaman Donduran Spot, Mermer Mühür [SPACE] & Dikilitaş [E]',
      lore: 'Büyük Müzede altın defne taçlı Ebedi Küratör, mermer mühürler ve süzülen dikilitaşlar çıkarmadan önce şekilleri altın ışıkta dondurur.',
      hint: 'Büyük Müzenin Küratörü',
    },
  },
  vi: {
    meadow: {
      signature: 'Địa Chấn Rễ Cây · Sóng Dây Leo Nhảy Né',
      lore: 'Đội vương miện sừng hươu cổ thụ và rêu xanh sống, vệ thần này đã say ngủ dưới Đảo Đồng Cỏ suốt nhiều thế kỷ.',
      hint: 'Vệ Thần Đảo Đồng Cỏ',
    },
    autumn: {
      signature: 'Chấn Động Đất · Sóng Xung Kích Tốc Độ Cao',
      lore: 'Rèn từ đá sa thạch hoàng hôn với cặp sừng cừu, Người Khổng Lồ Hổ Phách tuần tra thung lũng lá vàng.',
      hint: 'Khổng Lồ Thung Lũng Thu',
    },
    sakura: {
      signature: 'Ảo Ảnh Nụ Hoa · Cánh Hoa Biến Hình',
      lore: 'Quấn dây thiêng shimenawa và bùa hồ ly, Hộ Vệ Hoa Đào biến từng cánh hoa rơi thành câu đố trước khi nở.',
      hint: 'Hộ Vệ Đền Hoa Đào',
    },
    frost: {
      signature: 'Mưa Băng Giá · Mũi Băng Đóng Băng Tất Yếu',
      lore: 'Sông băng sống với vương miện năm đỉnh băng nhọn. Mũi băng của nó đóng băng đá cho tới khi bạn đập vỡ.',
      hint: 'Chúa Tể Đỉnh Băng Giá',
    },
    volcanic: {
      signature: 'Phun Trào Dung Nham · Cầu Lửa Đôi 2 Tim',
      lore: 'Sinh ra từ miệng núi lửa với ống khói hắc diện thạch, hắn thử thách độ chuẩn Tròn của bạn giữa biển lửa.',
      hint: 'Chúa Tể Miệng Núi Lửa',
    },
    azure: {
      signature: 'Loạt 5 Cá Mập · Nhấn [E] Đúng Lúc Để Phản Đòn',
      lore: 'Vua của xoáy nước biển sâu vỗ đôi cánh cá đuối và phóng ra bầy cá mập từ hàm răng phát sáng.',
      hint: 'Bá Chủ Phá Lam Ngọc',
    },
    mycelium: {
      signature: 'Ảo Ảnh Bào Tử · Đảo Ngược Điều Khiển & Ẩn Hình',
      lore: 'Dưới tán nấm phát sáng, Vua Bào Tử phủ sương mù che khuất hình dạng và đảo ngược trái phải của bạn.',
      hint: 'Vua Rừng Nấm Phát Sáng',
    },
    sunstone: {
      signature: 'Quất Đuôi Rắn · Sóng Đuôi Rắn Sa Mạc',
      lore: 'Vươn lên từ tổ cát vàng dưới đĩa mặt trời pharaoh, Rắn Sa Mạc quất chiếc đuôi chuông khắp cồn cát.',
      hint: 'Rắn Độc Cồn Đá Mặt Trời',
    },
    cloudhaven: {
      signature: 'Bão Sấm Sét · Khối Điện Sát Thương 2 Tim',
      lore: 'Sáu đôi cánh vàng nâng Thiên Sứ Bão trên những đám mây sấm sét, nạp điện cho từng khối rune.',
      hint: 'Thiên Sứ Bầu Trời Mây',
    },
    prism: {
      signature: 'Pha Lê Hydra · Tách Thành 3 Hình Liên Tiếp',
      lore: 'Ba đầu rồng pha lê chung một lõi khúc xạ; quả cầu năng lượng sẽ vỡ ra thành ba đòn liên hoàn.',
      hint: 'Rồng 3 Đầu Hang Lăng Kính',
    },
    olympus: {
      signature: 'Loạt Lao Olympus · Phản Đòn Bằng [E]',
      lore: 'Mang cột đá Doric và khiên Aegis, chiến binh thần điện phóng ra những ngọn lao vàng chỉ có [E] mới đánh bật được.',
      hint: 'Chiến Binh Tàn Tích Olympus',
    },
    crimson: {
      signature: 'Song Trảm Đỏ Thẫm · Sóng Kiếm Lưỡi Liềm Kép',
      lore: 'Khoác giáp samurai sơn mài cùng hai thanh katana bắt chéo, Tướng Quân Đỏ Thẫm tung sóng kiếm quét sát sàn võ đường.',
      hint: 'Tướng Quân Võ Đường Đỏ',
    },
    tidal: {
      signature: 'Sóng Mỏ Neo · Ép Xoay Đá + Đại Hồng Thủy',
      lore: 'Đội ngọn hải đăng xoay và bánh lái tàu trên lưng, hắn xoay trụ đá của bạn ngay trước khi gọi sóng thần.',
      hint: 'Người Gác Hải Đăng Thủy Triều',
    },
    clockwork: {
      signature: 'Bánh Răng Cưa · Khối Lắc & Phản Đòn [E]',
      lore: 'Vận hành bằng bánh răng đồng thau và kính một mắt, cỗ máy đo đạc từng mili-giây để phóng lưỡi cưa.',
      hint: 'Cỗ Máy Thành Trì Đồng Hồ',
    },
    twilight: {
      signature: 'Biến Dạng Hoàng Hôn · Khối Đổi Hình Ngay Sát Đá',
      lore: 'Chúa tể có cánh của Thung Lũng Hoàng Hôn đội vương miện tám cổ tự, tung màn ảo ảnh biến đổi hình dạng khối ngay trước lúc chạm vào đá.',
      hint: 'Bá Chủ Biến Hình Hoàng Hôn',
    },
    shipwreck: {
      signature: 'Loạt Đại Bác Ma · Quăng Mỏ Neo [SPACE] + Đạn Pháo [E]',
      lore: 'Trỗi dậy từ những chiến thuyền vỡ nát, Thuyền Trưởng Hull phủ sương mù u linh lên các khối đến tận sát đá trong lúc ném mỏ neo và đạn pháo sắt.',
      hint: 'Thuyền Trưởng Nghĩa Địa Tàu Đắm',
    },
    checkmate: {
      signature: 'Chiếu Tướng Hoàng Gia · Bước Nhảy Mã & Xe Lao Tới [SPACE]',
      lore: 'Tạc từ ngà voi và hắc diện thạch, Đại Kiện Tướng Xe đẩy khối theo bước nhảy mã trước khi cho những tòa thành đá hoa cương lao thẳng tới.',
      hint: 'Chiến Xa Vương Quốc Cờ Vua',
    },
    wonderpark: {
      signature: 'Cơn Lốc Tàu Lượn · Khối Vòng Xoáy & Pháo Hoa [E]',
      lore: 'Vận hành bằng vòng quay neon, Người Khổng Lồ Hội Chợ xoay các khối qua đường ray lộn nhào trên không trong lúc ném pháo xoay.',
      hint: 'Khổng Lồ Công Viên Kỳ Diệu',
    },
    fossil: {
      signature: 'Địa Chấn Kỷ Jura · Mặt Nạ Hổ Phách, Sọ [SPACE] & Xương [E]',
      lore: 'Bao bọc trong nhựa cây cổ đại vàng óng, Rex Hài Cốt giấu hình khối trong vỏ hổ phách đến phút cuối rồi tung hộp sọ khủng long và xương boomerang.',
      hint: 'Bạo Chúa Biên Giới Hóa Thạch',
    },
    reelworld: {
      signature: 'Bản Cắt Đạo Diễn · Khung Hình Giật 24fps & Cuộn Phim [SPACE]',
      lore: 'Ghép từ máy chiếu phim cổ khổng lồ, Đạo Diễn Cuộn Phim khiến các khối giật cục theo nhịp 24fps trong lúc lăn cuộn phim khổng lồ trên đường ray.',
      hint: 'Đạo Diễn Thế Giới Điện Ảnh',
    },
    melody: {
      signature: 'Cao Trào Hòa Âm · Khối Nảy Nhịp, Sóng Âm [SPACE] & Âm Thoa [E]',
      lore: 'Đôi cánh đàn hạc vàng ngân vang khi Nhạc Trưởng Forte điều khiển các khối nảy theo nhịp, sóng âm thanh lam và âm thoa đồng rung động.',
      hint: 'Nhạc Trưởng Quần Đảo Giai Điệu',
    },
    crown: {
      signature: 'Đội Hình Đế Chế · Khối Nhào Lộn, Huy Hiệu [SPACE] & Kích [E]',
      lore: 'Người bảo vệ thủ đô bay, Hoàng Đế Aurelius chỉ huy các khối nhào lộn 360 độ giữa không trung cùng huy hiệu hoàng gia và kích sáng loáng.',
      hint: 'Hoàng Đế Quận Vương Miện',
    },
    builders: {
      signature: 'Phá Dỡ Công Trường · Khối Cần Cẩu, Dầm Thép [SPACE] & Cầu Sắt [E]',
      lore: 'Lắp ghép từ cần cẩu trời và thép tán đinh, Đốc Công Cần Cẩu hạ khối từ trên cao xuống đồng thời vung dầm thép và quả cầu phá dỡ.',
      hint: 'Đốc Công Vùng Kiến Tạo',
    },
    starwatch: {
      signature: 'Mưa Sao Băng · Quỹ Đạo Cong & Sao Chổi [E]',
      lore: 'Bao quanh bởi vòng tinh bàn bằng đồng, Thiên Thể Astral uốn các khối theo quỹ đạo hành tinh trước khi trút mưa sao chổi rực sáng.',
      hint: 'Nhà Thiên Văn Đài Quan Sát',
    },
    paperfold: {
      signature: 'Bão Origami · Tàu Lượn Giấy, Quạt Gấp [SPACE] & Phi Tiêu [E]',
      lore: 'Được gấp từ giấy da cổ xưa, Tướng Quân Origami cho khối lướt trên đôi cánh giấy cùng sóng quạt xếp và phi tiêu shuriken xoay tít.',
      hint: 'Tướng Quân Vương Quốc Gấp Giấy',
    },
    skyport: {
      signature: 'Tiếng Nổ Siêu Thanh · Đốt Tăng Lực, Sóng Âm [SPACE] & Tên Lửa [E]',
      lore: 'Động cơ phản lực kép gầm vang sau Đô Đốc Jetstream khi các khối bật tăng lực siêu thanh cùng sóng xung kích và tên lửa dẫn đường.',
      hint: 'Đô Đốc Cảng Bầu Trời',
    },
    circus: {
      signature: 'Xiếc Lều Lớn · Tung Hứng Vòng Cung, Vòng Lửa [SPACE] & Chùy [E]',
      lore: 'Dưới mái lều rực rỡ, Ông Bầu Mũ Phớt tung hứng các khối theo vòng cung cao trước khi phóng vòng lửa và chùy xoay.',
      hint: 'Ông Bầu Rạp Xiếc Lớn',
    },
    mall: {
      signature: 'Khuyến Mãi Neon · Thang Cuốn Zíc Zắc, Laser [SPACE] & Drone [E]',
      lore: 'Màn hình ba chiều nhấp nháy khắp sảnh khi Robot Săn Sale điều khối đi zíc zắc qua thang cuốn, tia laser mã vạch và drone giao hàng.',
      hint: 'Người Máy Trung Tâm Kỳ Diệu',
    },
    armada: {
      signature: 'Loạt Pháo Hạm Đội Trời · Ngắt Quãng Cao Xạ, Nổ Sóng [SPACE] & Ngư Lôi [E]',
      lore: 'Rèn từ thân tàu bay bọc thép, Thiết Giáp Hạm Trời dẫn đầu nhịp tiến ngắt quãng giữa làn đạn cao xạ, sóng nổ và ngư lôi bay.',
      hint: 'Soái Hạm Hạm Đội Mây',
    },
    museum: {
      signature: 'Đại Triển Lãm · Đèn Rọi Ngưng Thời Gian, Ấn Đá [SPACE] & Đài Kỷ Niệm [E]',
      lore: 'Đội vòng nguyệt quế vàng trong Đại Bảo Tàng, Giám Tuyển Vĩnh Hằng đóng băng hình khối dưới ánh đèn vàng rồi gọi ấn đá cẩm thạch và cột đá bay.',
      hint: 'Giám Tuyển Đại Bảo Tàng',
    },
  },
};

export function getBossCodexUi(lang: LanguageCode): BossCodexUiStrings {
  return CODEX_UI_STRINGS[lang] ?? CODEX_UI_STRINGS.en;
}

export function getBossCodexEntry(
  lang: LanguageCode,
  islandId: IslandId,
): BossCodexEntry {
  return BOSS_CODEX_DATA[lang]?.[islandId] ?? BOSS_CODEX_DATA.en[islandId];
}
