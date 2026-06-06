/**
 * mediaTabStore 类型定义和工具函数
 */

import type { MediaItem } from '@/api/types/media'
import type { PromotionMaterial } from '@/app/[lng]/brand-promotion/brandPromotionStore/types'

export const PAGE_SIZE = 20
export const ALL_PAGE_SIZE = 20

export interface MediaTypeState {
  list: MediaItem[]
  loading: boolean
  total: number
  page: number
  hasMore: boolean
  initialized: boolean
}

export const defaultTypeState: MediaTypeState = {
  list: [],
  loading: false,
  total: 0,
  page: 1,
  hasMore: true,
  initialized: false,
}

/** 全部 Tab 统一数据项 */
export interface AllTabItem {
  source: 'draft' | 'video' | 'img'
  id: string
  createdAt: string
  data: PromotionMaterial | MediaItem
}

export interface VideoDraftCreationTask {
  mediaId: string
  mediaTitle: string
  groupId: string
  videoUrl: string
  platforms: string[]
  startedAt: number
}

export interface AllTabState {
  mergedList: AllTabItem[]
  loading: boolean
  initialized: boolean
  allExhausted: boolean
  draftPage: number
  draftHasMore: boolean
  draftTotal: number
  videoPage: number
  videoHasMore: boolean
  videoTotal: number
  imgPage: number
  imgHasMore: boolean
  imgTotal: number
}

export const defaultAllState: AllTabState = {
  mergedList: [],
  loading: false,
  initialized: false,
  allExhausted: false,
  draftPage: 1,
  draftHasMore: true,
  draftTotal: 0,
  videoPage: 1,
  videoHasMore: true,
  videoTotal: 0,
  imgPage: 1,
  imgHasMore: true,
  imgTotal: 0,
}

/** 将草稿转换为 AllTabItem */
export function materialToAllItem(m: PromotionMaterial): AllTabItem {
  return { source: 'draft', id: m.id, createdAt: m.createdAt || '', data: m }
}

/** 将媒体转换为 AllTabItem */
export function mediaToAllItem(m: MediaItem, source: 'video' | 'img'): AllTabItem {
  return { source, id: m._id, createdAt: m.createdAt || '', data: m }
}

/** 按 createdAt 降序排序 */
export function sortByCreatedAtDesc(items: AllTabItem[]): AllTabItem[] {
  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}