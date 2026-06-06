/**
 * AiBatchGenerateBar 纯工具函数
 * 从主组件中提取，减少单文件体积
 */

import type { IPersistedMedia } from '../../draftBoxConfigStore'
import type { ImageModelInfo, VideoModelInfo, VideoModelPricing } from '@/api/types/draftGeneration'
import {
  filterVideoPricingByResolution,
  getImageModelsCommonResolutions,
} from './constants'

export const PROMPT_MAX_LENGTH = 2000

export function buildPersistedMediaSignature(
  medias: Array<Pick<IPersistedMedia, 'id' | 'url' | 'type' | 'name' | 'duration'>>,
) {
  return JSON.stringify(
    medias.map(media => [
      media.id,
      media.url,
      media.type,
      media.name ?? '',
      media.duration ?? null,
    ]),
  )
}

export function normalizeSelectedValues(selectedValues: string[], availableValues: string[], fallbackValue?: string) {
  const normalized = selectedValues.filter((value, index, array) =>
    availableValues.includes(value) && array.indexOf(value) === index)
  if (normalized.length > 0)
    return normalized
  if (fallbackValue && availableValues.includes(fallbackValue))
    return [fallbackValue]
  return availableValues[0] ? [availableValues[0]] : []
}

export function getOptionCompareKey(value?: string) {
  return (value ?? '').trim().replace(/\s+/g, '').toLowerCase()
}

export function includesOption(values: string[], value?: string) {
  const compareKey = getOptionCompareKey(value)
  return compareKey.length > 0 && values.some(item => getOptionCompareKey(item) === compareKey)
}

export function getVideoDurationLimits(
  models: VideoModelInfo[],
  resolution: string,
  isVideoEditMode: boolean,
) {
  const pricingGroups = models
    .map(model => filterVideoPricingByResolution(model.pricing, resolution, isVideoEditMode))
    .filter(group => group.length > 0)

  if (pricingGroups.length === 0)
    return { min: 4, max: 15 }

  const min = Math.max(...pricingGroups.map(group => Math.min(...group.map(item => item.duration))))
  const max = Math.min(...pricingGroups.map(group => Math.max(...group.map(item => item.duration))))
  return min <= max ? { min, max } : { min: 4, max: 15 }
}

export function getNearestVideoPricing(pricing: VideoModelPricing[], duration: number) {
  const exactMatch = pricing.find(item => item.duration === duration)
  if (exactMatch)
    return exactMatch
  return [...pricing].sort((a, b) => Math.abs(a.duration - duration) - Math.abs(b.duration - duration))[0]
}

export function getVideoModelsCredits(
  models: VideoModelInfo[],
  resolution: string,
  isVideoEditMode: boolean,
  duration: number,
  quantity: number,
) {
  const total = models.reduce((sum, model) => {
    const pricing = filterVideoPricingByResolution(model.pricing, resolution, isVideoEditMode)
    return sum + (getNearestVideoPricing(pricing, duration)?.price ?? 0)
  }, 0)
  return Math.ceil(total * quantity * 100) / 100
}

export function buildAggregateImagePricing(models: ImageModelInfo[]) {
  const commonResolutions = getImageModelsCommonResolutions(models)
  return commonResolutions.map(resolution => ({
    resolution,
    pricePerImage: Math.ceil(models.reduce((sum, model) => {
      return sum + (model.pricing.find(item => item.resolution === resolution)?.pricePerImage ?? 0)
    }, 0) * 100) / 100,
  }))
}

/** youmind.com URL 语言路径映射：英语等无前缀，日语/韩语使用不同代码 */
export const PROMPTS_EXPLORE_LNG_MAP: Record<string, string> = {
  'zh-CN': 'zh-CN',
  'ja': 'ja-JP',
  'ko': 'ko-KR',
}

export const DEFAULT_PROMPTS_EXPLORE_SLUG = 'grok-imagine-prompts'
export const SEEDANCE_PROMPTS_EXPLORE_SLUG = 'seedance-2-0-prompts'

export function getPromptsExploreSlugByModel(modelName?: string) {
  if (modelName && /seedance/i.test(modelName))
    return SEEDANCE_PROMPTS_EXPLORE_SLUG
  return DEFAULT_PROMPTS_EXPLORE_SLUG
}

export interface BrandImage {
  id: string
  url: string
}

export interface BrandInfoLite {
  id: string
  name?: string
  status?: string
  contact?: {
    address?: string
  }
  imageList?: BrandImage[]
}

export function getOpenSourceBrandInfo(): BrandInfoLite | null {
  return null
}

/** 模块级常量，避免 selector 每次返回新引用导致无限重渲染 */
export const EMPTY_IMAGE_LIST: BrandImage[] = []