/**
 * Portuguese (Brazil) clipboard normalization for Path of Exile 2 (and PoE 1).
 *
 * When the game client runs in pt-BR, Ctrl+C / Ctrl+Alt+C outputs localized
 * structural labels ("Classe do Item:", "Raridade:", "Nível do Item:", etc.),
 * localized item classes ("Armaduras", "Arcos", "Pedras de Caminho", ...),
 * localized advanced-mod headers ("{ Modificador Prefixo ... }"), and localized
 * mod suffixes ("(implícito)", "(runa)", ...).
 *
 * This module normalizes ONLY those structural tokens so the existing clipboard
 * parser (`parseItemText`) extracts every field cleanly while leaving item
 * names, base types, and affix/mod text intact in pt-BR so they match directly
 * against `https://br.pathofexile.com/api/trade2/data/stats` and trade search.
 */

/** PT-BR "Classe do Item:" -> canonical English itemClass used by Scalpel. */
export const PTBR_ITEM_CLASS_MAP: Record<string, string> = {
  // Accessories
  Anéis: 'Rings',
  Amuletos: 'Amulets',
  Cintos: 'Belts',
  Berloques: 'Trinkets',
  // Armour
  Elmos: 'Helmets',
  Capacetes: 'Helmets',
  Armaduras: 'Body Armours',
  'Armaduras Corporais': 'Body Armours',
  Peitorais: 'Body Armours',
  Luvas: 'Gloves',
  Botas: 'Boots',
  Escudos: 'Shields',
  'Escudos de Torre': 'Tower Shields',
  'Escudos de Brasão': 'Crest Shields',
  'Escudos Redondos': 'Targes',
  Broquéis: 'Bucklers',
  Aljavas: 'Quivers',
  Focos: 'Foci',
  // Weapons
  Arcos: 'Bows',
  Bestas: 'Crossbows',
  Garras: 'Claws',
  Adagas: 'Daggers',
  'Adagas Rúnicas': 'Rune Daggers',
  'Machados de Uma Mão': 'One Hand Axes',
  'Maças de Uma Mão': 'One Hand Maces',
  'Espadas de Uma Mão': 'One Hand Swords',
  'Espadas Perfurantes de Uma Mão': 'Thrusting One Hand Swords',
  'Machados de Duas Mãos': 'Two Hand Axes',
  'Maças de Duas Mãos': 'Two Hand Maces',
  'Espadas de Duas Mãos': 'Two Hand Swords',
  Cetros: 'Sceptres',
  Cajados: 'Staves',
  'Cajados de Guerra': 'Warstaves',
  Bastões: 'Quarterstaves',
  'Bastões de Guerra': 'Quarterstaves',
  Varinhas: 'Wands',
  Lanças: 'Spears',
  Armadilhas: 'Traps',
  Talismãs: 'Talismans',
  'Varas de Pesca': 'Fishing Rods',
  // Jewels & Flasks & Charms
  Joias: 'Jewels',
  'Joias Abissais': 'Abyss Jewels',
  Frascos: 'Flasks',
  'Frascos de Vida': 'Life Flasks',
  'Frascos de Mana': 'Mana Flasks',
  'Frascos Híbridos': 'Hybrid Flasks',
  'Frascos de Utilidade': 'Utility Flasks',
  AmuletosdeProteção: 'Charms',
  'Amuletos de Proteção': 'Charms',
  Encantos: 'Charms',
  Patuás: 'Charms',
  Tinturas: 'Tinctures',
  // Gems
  Gemas: 'Gems',
  'Gemas de Habilidade': 'Skill Gems',
  'Gemas de Habilidade Ativas': 'Active Skill Gems',
  'Gemas de Suporte': 'Support Gems',
  'Gemas de Habilidade de Suporte': 'Support Skill Gems',
  // Endgame / Maps / Waystones / Tablets / Relics
  'Pedras de Caminho': 'Waystones',
  Mapas: 'Maps',
  Tábuas: 'Tablet',
  Tabuletas: 'Tablet',
  'Tabuletas Precursoras': 'Tablet',
  Relíquias: 'Relics',
  'Diários de Expedição': 'Expedition Logbooks',
  'Contratos de Roubo': 'Heist Contracts',
  'Plantas de Roubo': 'Heist Blueprints',
  Contratos: 'Contracts',
  Plantas: 'Blueprints',
  // Currency & Cards
  'Moedas Empilháveis': 'Stackable Currency',
  Moedas: 'Stackable Currency',
  Moeda: 'Stackable Currency',
  'Cartas de Adivinhação': 'Divination Cards',
  'Fragmentos de Mapa': 'Map Fragments',
  Incubadores: 'Incubators',
  Presságios: 'Omen',
  Runas: 'Rune',
  'Núcleos de Alma': 'Soul Core',
  Catalisadores: 'Catalyst',
  Essências: 'Essence',
  'Emoções Destiladas': 'Distilled Emotion',
}

/** Case-insensitive lookup table built from PTBR_ITEM_CLASS_MAP. */
const PTBR_ITEM_CLASS_LOWER = new Map<string, string>(
  Object.entries(PTBR_ITEM_CLASS_MAP).map(([pt, en]) => [pt.toLowerCase(), en]),
)

/** PT-BR "Raridade:" -> canonical English ItemRarity. */
const PTBR_RARITY_MAP: Record<string, string> = {
  normal: 'Normal',
  mágico: 'Magic',
  mágica: 'Magic',
  raro: 'Rare',
  rara: 'Rare',
  único: 'Unique',
  única: 'Unique',
  gema: 'Gem',
  moeda: 'Currency',
  'carta de adivinhação': 'Divination Card',
}

/** Line-prefix translations (longest prefixes first so specific ones win). */
const PTBR_LINE_PREFIXES: ReadonlyArray<[string, string]> = [
  ['Chance de Queda de Pedra de Caminho:', 'Waystone Drop Chance:'],
  ['Tamanho do Grupo de Monstros:', 'Monster Pack Size:'],
  ['Chance de Acerto Crítico:', 'Critical Hit Chance:'],
  ['Chance de Golpe Crítico:', 'Critical Strike Chance:'],
  ['Chance de Crítico:', 'Critical Hit Chance:'],
  ['Ressurreições Disponíveis:', 'Revives Available:'],
  ['Revives Disponíveis:', 'Revives Available:'],
  ['Efetividade dos Monstros:', 'Monster Effectiveness:'],
  ['Raridade dos Monstros:', 'Monster Rarity:'],
  ['Experiência Armazenada:', 'Stored Experience:'],
  ['Nível da Pedra de Caminho:', 'Map Tier:'],
  ['Tier da Pedra de Caminho:', 'Map Tier:'],
  ['Tamanho dos Grupos:', 'Pack Size:'],
  ['Quantidade de Itens:', 'Item Quantity:'],
  ['Raridade de Itens:', 'Item Rarity:'],
  ['Monstros Mágicos:', 'Magic Monsters:'],
  ['Monstros Raros:', 'Rare Monsters:'],
  ['Ouro Encontrado:', 'Gold Found:'],
  ['Ataques por Segundo:', 'Attacks per Second:'],
  ['Chance de Bloqueio:', 'Chance to Block:'],
  ['Escudo de Energia:', 'Energy Shield:'],
  ['Taxa de Evasão:', 'Evasion Rating:'],
  ['Evasão:', 'Evasion Rating:'],
  ['Armadura:', 'Armour:'],
  ['Proteção Rúnica:', 'Runic Ward:'],
  ['Proteção:', 'Ward:'],
  ['Dano Elemental:', 'Elemental Damage:'],
  ['Dano Físico:', 'Physical Damage:'],
  ['Dano de Fogo:', 'Fire Damage:'],
  ['Dano de Gelo:', 'Cold Damage:'],
  ['Dano de Raio:', 'Lightning Damage:'],
  ['Dano de Caos:', 'Chaos Damage:'],
  ['Alcance da Arma:', 'Weapon Range:'],
  ['Tamanho da Pilha:', 'Stack Size:'],
  ['Nível dos Monstros:', 'Monster Level:'],
  ['Nível do Monstro:', 'Monster Level:'],
  ['Nível da Área:', 'Area Level:'],
  ['Nível do Item:', 'Item Level:'],
  ['Nível do Mapa:', 'Map Tier:'],
  ['Tier do Mapa:', 'Map Tier:'],
  ['Almas por Uso:', 'Souls Per Use:'],
  ['Recompensa:', 'Reward:'],
  ['Requisitos:', 'Requirements:'],
  ['Encaixes:', 'Sockets:'],
  ['Qualidade:', 'Quality:'],
  ['Nível:', 'Level:'],
  ['Força:', 'Str:'],
  ['Destreza:', 'Dex:'],
  ['Inteligência:', 'Int:'],
  ['For:', 'Str:'],
  ['Des:', 'Dex:'],
  ['Nota:', 'Note:'],
  ['Custo e Reserva', 'Cost & Reservation'],
]

/** Exact whole-line translations (standalone flag lines). */
const PTBR_EXACT_LINES: Record<string, string> = {
  corrompido: 'Corrupted',
  corrompida: 'Corrupted',
  'duplamente corrompido': 'Twice Corrupted',
  'duplamente corrompida': 'Twice Corrupted',
  'não identificado': 'Unidentified',
  'não identificada': 'Unidentified',
  espelhado: 'Mirrored',
  espelhada: 'Mirrored',
  santificado: 'Sanctified',
  santificada: 'Sanctified',
  sintetizado: 'Synthesised',
  sintetizada: 'Synthesised',
  'item fraturado': 'Fractured Item',
  'prefixo velado': 'Veiled Prefix',
  'sufixo velado': 'Veiled Suffix',
  transfigurada: 'Transfigured',
  transfigurado: 'Transfigured',
  'uma mão': 'One Handed',
  'duas mãos': 'Two Handed',
}

/** Detect whether raw clipboard text came from a pt-BR Path of Exile client. */
export function isPtBrClipboardText(text: string): boolean {
  return /(?:^|\n)\s*Classe do Item:/i.test(text) || /(?:^|\n)\s*Raridade:/i.test(text)
}

/** Normalize a pt-BR advanced-mod header line into the canonical English shape
 *  expected by `parseAdvancedMods` and `scanMagicAffixNames`. */
function normalizePtBrAdvancedHeader(line: string): string {
  // Enhancement headers: { Aprimoramento } / { Aprimoramento de Corrupção }
  if (/^\{\s*Aprimoramento\s+de\s+Corrup[çc][ãa]o\b/i.test(line)) {
    return line.replace(/Aprimoramento\s+de\s+Corrup[çc][ãa]o/i, 'Corruption Enhancement')
  }
  if (/^\{\s*Aprimoramento\b/i.test(line)) {
    return line.replace(/Aprimoramento/i, 'Enhancement')
  }

  // Standard mod headers:
  //   { Modificador Prefixo "Nome" (Tier: 1) — Tags }
  //   { Modificador de Prefixo "Nome" (Nível: 1) — Tags }
  //   { Modificador Sufixo "Nome" ... }
  //   { Modificador Implícito ... }
  //   { Modificador Único ... }
  //   { Modificador Fraturado de Prefixo "Nome" ... }
  //   { Modificador Criado de Sufixo "Nome" ... }
  const m = line.match(
    /^\{\s*Modificador(?:\s+(Fraturado|Criado|Fabricado|Profanado|Corrompido|Vaal))?\s+(?:de\s+)?(Prefixo|Sufixo|Impl[íi]cito|[ÚU]nico)(?:\s+(Fraturado|Criado|Fabricado|Profanado))?\s*(.*)$/i,
  )
  if (!m) return line

  const rawQual = (m[1] ?? m[3] ?? '').toLowerCase()
  const qualMap: Record<string, string> = {
    fraturado: 'Fractured ',
    criado: 'Crafted ',
    fabricado: 'Crafted ',
    profanado: 'Desecrated ',
    corrompido: 'Corrupted ',
    vaal: 'Vaal ',
  }
  const qual = qualMap[rawQual] ?? ''

  const rawType = m[2].toLowerCase()
  const typeMap: Record<string, string> = {
    prefixo: 'Prefix',
    sufixo: 'Suffix',
    implícito: 'Implicit',
    implicito: 'Implicit',
    único: 'Unique',
    unico: 'Unique',
  }
  const modType = typeMap[rawType] ?? 'Prefix'

  let rest = m[4]
  // Normalize "(Nível: 1)" or "(Ranque: 1)" -> "(Tier: 1)"
  rest = rest.replace(/\((?:N[íi]vel|Ranque|Grau):\s*(\d+)\)/gi, '(Tier: $1)')
  // Normalize "— 25% Aumentado" -> "— 25% Increased"
  rest = rest.replace(/(\d+)%\s+Aumentad[oa]s?\s*\}/i, '$1% Increased }')

  return `{ ${qual}${modType} Modifier ${rest}`.replace(/\s+\}/, ' }')
}

/** Normalize structural pt-BR labels in PoE clipboard text while preserving
 *  item names, base types, and mod lines in Portuguese for br.pathofexile.com. */
export function normalizePtBrClipboardText(rawText: string): string {
  if (!isPtBrClipboardText(rawText)) return rawText

  const lines = rawText.split(/\r?\n/)
  const out: string[] = []

  for (const originalLine of lines) {
    const trimmed = originalLine.trim()
    if (!trimmed) {
      out.push(originalLine)
      continue
    }

    // 1. Unusable item warning
    if (/^Voc[êe] n[ãa]o pode usar este item/i.test(trimmed)) {
      out.push('You cannot use this item. Its stats will be ignored')
      continue
    }

    // 2. Item Class
    if (/^Classe do Item:/i.test(trimmed)) {
      const rawClass = trimmed.replace(/^Classe do Item:\s*/i, '').trim()
      const mapped = PTBR_ITEM_CLASS_LOWER.get(rawClass.toLowerCase()) ?? rawClass
      out.push(`Item Class: ${mapped}`)
      continue
    }

    // 3. Rarity
    if (/^Raridade:/i.test(trimmed)) {
      const rawRarity = trimmed.replace(/^Raridade:\s*/i, '').trim()
      const mapped = PTBR_RARITY_MAP[rawRarity.toLowerCase()] ?? rawRarity
      out.push(`Rarity: ${mapped}`)
      continue
    }

    // 4. Advanced mod headers
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      out.push(normalizePtBrAdvancedHeader(trimmed))
      continue
    }

    // 5. Exact flag lines ("Corrompido", "Não Identificado", etc.)
    const exactMapped = PTBR_EXACT_LINES[trimmed.toLowerCase()]
    if (exactMapped) {
      out.push(exactMapped)
      continue
    }

    // 6. Unidentified with tier: "Não Identificado (Tier 4)" / "(Nível 4)"
    const unidTier = trimmed.match(/^N[ãa]o Identificad[oa]\s*\((?:Tier|N[íi]vel)\s+(\d+)\)$/i)
    if (unidTier) {
      out.push(`Unidentified (Tier ${unidTier[1]})`)
      continue
    }

    // 7. Quality with category: "Qualidade (Modificadores de Vida): +20%"
    const qualCat = trimmed.match(/^Qualidade\s*\(([^)]+)\):(.*)$/i)
    if (qualCat) {
      out.push(`Quality (${qualCat[1]}):${qualCat[2]}`)
      continue
    }

    // 8. Known structural property prefixes
    let matchedPrefix = false
    for (const [ptPrefix, enPrefix] of PTBR_LINE_PREFIXES) {
      if (trimmed.startsWith(ptPrefix)) {
        out.push(`${enPrefix}${trimmed.slice(ptPrefix.length)}`)
        matchedPrefix = true
        break
      }
    }
    if (matchedPrefix) continue

    // 9. Instructional / UI lines that should be skipped by parseModSections
    if (
      /^Clique com o bot[ãa]o direito/i.test(trimmed) ||
      /^Segure Shift/i.test(trimmed) ||
      /^Coloque em /i.test(trimmed) ||
      /^Pode ser usad[oa]/i.test(trimmed)
    ) {
      out.push(`Right click ${trimmed}`)
      continue
    }

    // 10. Granted skills in PoE2: "Concede Habilidade: Nível 10 ..."
    if (/^Concede Habilidade:\s*N[íi]vel\s+(\d+)\s+/i.test(trimmed)) {
      out.push(trimmed.replace(/^Concede Habilidade:\s*N[íi]vel\s+(\d+)\s+/i, 'Grants Skill: Level $1 '))
      continue
    }

    // 11. Mod lines: normalize only trailing parenthetical tags & unscalable suffix,
    //     keeping the mod text itself in pt-BR for matching against br.pathofexile.com stats.
    let modLine = trimmed
    modLine = modLine
      .replace(/\s*\(impl[íi]cito\)\s*$/i, ' (implicit)')
      .replace(/\s*\(encantad[oa]\)\s*$/i, ' (enchant)')
      .replace(/\s*\(encantamento\)\s*$/i, ' (enchant)')
      .replace(/\s*\(runa(?:\s+adicionada)?\)\s*$/i, ' (rune)')
      .replace(/\s*\((?:criado|fabricado)\)\s*$/i, ' (crafted)')
      .replace(/\s*\(fraturad[oa]\)\s*$/i, ' (fractured)')
      .replace(/\s*\(profanad[oa]\)\s*$/i, ' (desecrated)')
      .replace(/\s*[—–-]+\s*Valor N[ãa]o Escal[áa]vel$/i, ' — Unscalable Value')

    // Normalize "(Nível N)" in uncut gem names / waystone tiers ("Pedra de Caminho (Nível 15)")
    modLine = modLine
      .replace(/\(N[íi]vel\s+(\d+)\)\s*$/i, '(Level $1)')
      .replace(/\(Grau\s+(\d+)\)\s*$/i, '(Tier $1)')

    out.push(modLine)
  }

  return out.join('\n')
}
