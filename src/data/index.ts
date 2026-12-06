import activitiesJson from './activities.json'
import archetypesJson from './archetypes.json'
import eventsJson from './events.json'
import foodsJson from './foods.json'
import itemsJson from './items.json'
import luckyDropsJson from './lucky_drops.json'
import weathersJson from './weathers.json'
import type { Activity, Archetype, Food, GameEvent, Item, LuckyDrop, Weather } from './types'

export const activities = activitiesJson as Activity[]
export const foods = foodsJson as Food[]
export const luckyDrops = luckyDropsJson as LuckyDrop[]
export const items = itemsJson as Item[]
export const weathers = weathersJson as Weather[]
export const events = eventsJson as GameEvent[]
export const archetypes = archetypesJson as Archetype[]

export * from './types'
