import { afterEach, describe, expect, it } from 'vitest'
import { getPoeWebsite, getTradeUrls, setTradeLocale } from '@shared/endpoints'
import { parseItemText } from './clipboard'
import { isPtBrClipboardText } from './clipboard-ptbr'
import { _setStatEntriesForTests, matchModToStat } from './stat-matcher'

describe('pt-BR clipboard parser and trade integration', () => {
  afterEach(() => {
    setTradeLocale('en')
    _setStatEntriesForTests([])
  })

  it('detects pt-BR clipboard text', () => {
    expect(isPtBrClipboardText('Classe do Item: Arcos\nRaridade: Raro')).toBe(true)
    expect(isPtBrClipboardText('Item Class: Bows\nRarity: Rare')).toBe(false)
  })

  it('parses a PoE2 pt-BR rare weapon with decimal commas, runes, and advanced mods', () => {
    const raw = [
      'Classe do Item: Bestas',
      'Raridade: Raro',
      'Fúria Sombria',
      'Besta de Bombardeio',
      '--------',
      'Qualidade: +20% (augmented)',
      'Dano Físico: 112-230 (augmented)',
      'Dano de Fogo: 25-48 (augmented)',
      'Chance de Acerto Crítico: 6,50%',
      'Ataques por Segundo: 1,65',
      '--------',
      'Requisitos:',
      'Nível: 72',
      'For: 85',
      'Des: 85',
      '--------',
      'Encaixes: S S',
      '--------',
      'Nível do Item: 82',
      '--------',
      '20% de Dano Físico aumentado (runa)',
      '--------',
      '{ Modificador Prefixo "Cruel" (Tier: 2) — Dano, Físico }',
      '145(135-154)% de Dano Físico aumentado',
      '{ Modificador Prefixo "Incinerante" (Tier: 3) — Dano, Elemental, Fogo }',
      'Adiciona 25(20-30) a 48(42-55) de Dano de Fogo',
      '{ Modificador Sufixo "da Precisão" (Tier: 1) — Crítico }',
      '1,50(1,20-1,60)% de Chance de Acerto Crítico',
      '--------',
      'Corrompido',
    ].join('\n')

    const item = parseItemText(raw)
    expect(item).not.toBeNull()
    expect(item?.itemClass).toBe('Crossbows')
    expect(item?.rarity).toBe('Rare')
    expect(item?.name).toBe('Fúria Sombria')
    expect(item?.baseType).toBe('Besta de Bombardeio')
    expect(item?.quality).toBe(20)
    expect(item?.itemLevel).toBe(82)
    expect(item?.requiredLevel).toBe(72)
    expect(item?.reqStr).toBe(85)
    expect(item?.reqDex).toBe(85)
    expect(item?.physDamageMin).toBe(112)
    expect(item?.physDamageMax).toBe(230)
    expect(item?.critChance).toBeCloseTo(6.5)
    expect(item?.attacksPerSecond).toBeCloseTo(1.65)
    expect(item?.corrupted).toBe(true)
    expect(item?.runes).toContain('20% de Dano Físico aumentado')
    expect(item?.advancedMods?.length).toBe(3)
    expect(item?.explicits).toContain('145% de Dano Físico aumentado')
    expect(item?.explicits).toContain('Adiciona 25 a 48 de Dano de Fogo')
  })

  it('parses a PoE2 pt-BR Waystone', () => {
    const raw = [
      'Classe do Item: Pedras de Caminho',
      'Raridade: Raro',
      'Trilha Caótica',
      'Pedra de Caminho (Tier 15)',
      '--------',
      'Nível da Pedra de Caminho: 15',
      'Raridade de Itens: +85%',
      'Tamanho dos Grupos: +24%',
      'Chance de Queda de Pedra de Caminho: +310%',
      'Revives Disponíveis: 1',
      '--------',
      'Nível do Item: 80',
      '--------',
      'Monstros causam 25% de Dano extra como Fogo',
    ].join('\n')

    const item = parseItemText(raw)
    expect(item).not.toBeNull()
    expect(item?.itemClass).toBe('Waystones')
    expect(item?.rarity).toBe('Rare')
    expect(item?.mapTier).toBe(15)
    expect(item?.mapRarity).toBe(85)
    expect(item?.mapPackSize).toBe(24)
    expect(item?.mapDropChance).toBe(310)
    expect(item?.mapRevives).toBe(1)
    expect(item?.itemLevel).toBe(80)
  })

  it('routes trade URLs to br.pathofexile.com when locale is pt-br', () => {
    setTradeLocale('pt-br')
    expect(getPoeWebsite()).toBe('https://br.pathofexile.com')
    const urls = getTradeUrls(2)
    expect(urls.stats).toBe('https://br.pathofexile.com/api/trade2/data/stats')
    expect(urls.search('Standard')).toBe('https://br.pathofexile.com/api/trade2/search/Standard')
    expect(urls.webSearch('Standard', 'abc123')).toBe('https://br.pathofexile.com/trade2/search/poe2/Standard/abc123')
  })

  it('matches pt-BR mod text including min-max ranges and reduced/increased inversions', () => {
    _setStatEntriesForTests([
      { id: 'explicit.stat_1', text: 'Adiciona # a # de Dano de Fogo', type: 'explicit' },
      { id: 'explicit.stat_2', text: '#% de Custo de Mana aumentado', type: 'explicit' },
    ])

    const fire = matchModToStat('Adiciona 20 a 40 de Dano de Fogo', false, 'explicit')
    expect(fire?.statId).toBe('explicit.stat_1')
    expect(fire?.value).toBe(30)

    const mana = matchModToStat('15% de Custo de Mana reduzido', false, 'explicit')
    expect(mana?.statId).toBe('explicit.stat_2')
    expect(mana?.value).toBe(-15)
  })
})
