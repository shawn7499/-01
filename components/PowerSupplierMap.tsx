'use client'

import { useEffect, useRef, useState } from 'react'
import type { Map as StreetMap, Marker, LngLatBoundsLike } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { places, type Place } from '@/lib/factory-suppliers'
import { sourcingPlaces } from '@/lib/sourcing-places'
import type { DirectoryLanguage } from '@/lib/power-suppliers'
import PowerSupplierIcon from './PowerSupplierIcon'
import styles from './PowerSupplierDirectory.module.css'

const streetStyle = 'https://tiles.openfreemap.org/styles/liberty'
const standardMap = 'https://bzdt.ch.mnr.gov.cn/browse.html?picId=4o28b0625501ad13015501ad2bfc2187'
const countryBounds: LngLatBoundsLike = [[73, 17], [135, 54]]
const cityZoom = 12

// Approximate city centers in WGS84, not supplier or factory coordinates.
const centers: Partial<Record<Place, [number, number]>> = {
  ...Object.fromEntries(Object.entries(sourcingPlaces).map(([id, place]) => [id, place.center])),
  changji: [87.31, 44.01], xian: [108.94, 34.26], baoding: [115.46, 38.87],
  beijing: [116.41, 39.90], xuchang: [113.85, 34.04], pingdingshan: [113.19, 33.77],
  qingdao: [120.38, 36.07], dalian: [121.61, 38.91], harbin: [126.64, 45.76],
  deyang: [104.40, 31.13], nanjing: [118.80, 32.06], nantong: [120.90, 31.98],
  yangzhou: [119.41, 32.39], suzhou: [120.59, 31.30], yixing: [119.82, 31.34],
  shanghai: [121.47, 31.23], hefei: [117.23, 31.82], wuhan: [114.30, 30.59],
  changsha: [112.94, 28.23], hengyang: [112.57, 26.89], yueqing: [120.97, 28.11],
  nanchang: [115.86, 28.68], chengdu: [104.07, 30.67],
  shaoxing: [120.58, 30.00], jiamusi: [130.32, 46.80], zhongshan: [113.39, 22.52],
  shenzhen: [114.06, 22.54], guangzhou: [113.26, 23.13], yuyao: [121.15, 30.04],
  huizhou: [114.42, 23.11], dongguan: [113.75, 23.02], liuyang: [113.64, 28.16], fogang: [113.53, 23.88],
  foshan: [113.12, 23.02], zhuhai: [113.58, 22.27], wuhu: [118.38, 31.33],
  fuqing: [119.38, 25.72], ningbo: [121.55, 29.87], zibo: [118.05, 36.81],
  haian: [120.47, 32.54], anji: [119.68, 30.64], hangzhou: [120.16, 30.27],
  taizhou: [121.42, 28.66], huangshan: [118.34, 29.72], anshan: [122.99, 41.11],
  jiangyin: [120.28, 31.92],
  ningde: [119.55, 26.67], shantou: [116.68, 23.36], shanghang: [116.42, 25.05],
  zhaoyuan: [120.40, 37.36], jiaxing: [120.76, 30.75], xuzhou: [117.28, 34.21],
  jinjiang: [118.55, 24.78], weifang: [119.16, 36.71], dezhou: [116.36, 37.44],
}

type Props = {
  lang: DirectoryLanguage
  city: Place | 'all'
  counts: ReadonlyMap<Place, number>
  onSelect: (city: Place) => void
}

function showArea(map: StreetMap, city: Props['city']) {
  const center = city === 'all' ? undefined : centers[city]
  if (center) map.jumpTo({ center, zoom: cityZoom })
  else map.fitBounds(countryBounds, { padding: 22, duration: 0 })
}

export function supplierAddressUrl(address: string, city: Place) {
  const params = new URLSearchParams({ keyword: address, view: 'map', src: 'shawnwick.com', callnative: '0' })
  if (city !== 'unlocated') params.set('city', places[city].zh)
  return 'https://uri.amap.com/search?' + params
}

export default function PowerSupplierMap({ lang, city, counts, onSelect }: Props) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [attempt, setAttempt] = useState(0)
  const host = useRef<HTMLDivElement>(null)
  const map = useRef<StreetMap | null>(null)
  const select = useRef(onSelect)
  const zh = lang === 'zh'
  const tr = (cn: string, en: string) => zh ? cn : en
  const resetLabel = tr('复位视图', 'Reset view')

  useEffect(() => { select.current = onSelect }, [onSelect])

  useEffect(() => {
    if (!host.current) return
    setStatus('loading')
    const container = host.current
    let stopped = false
    let instance: StreetMap | null = null
    const timeout = window.setTimeout(() => setStatus('failed'), 15000)

    void import('maplibre-gl').then(({ Map, NavigationControl }) => {
      if (stopped) return
      instance = new Map({
        container,
        style: streetStyle,
        bounds: countryBounds,
        fitBoundsOptions: { padding: 22 },
        minZoom: 1.5,
        maxZoom: 19,
        dragRotate: false,
        pitchWithRotate: false,
        localIdeographFontFamily: '"Noto Sans CJK SC", "Microsoft YaHei", sans-serif',
        locale: lang === 'zh' ? {
          'NavigationControl.ZoomIn': '放大',
          'NavigationControl.ZoomOut': '缩小',
        } : undefined,
      })
      map.current = instance
      instance.touchZoomRotate.disableRotation()
      instance.addControl(new NavigationControl({ showCompass: false }), 'top-right')
      instance.once('load', () => {
        window.clearTimeout(timeout)
        if (!stopped) setStatus('ready')
      })
    }).catch(() => {
      window.clearTimeout(timeout)
      if (!stopped) setStatus('failed')
    })

    return () => {
      stopped = true
      window.clearTimeout(timeout)
      instance?.remove()
      map.current = null
    }
  }, [attempt, lang])

  useEffect(() => {
    if (status === 'ready' && map.current) showArea(map.current, city)
  }, [city, status])

  useEffect(() => {
    if (status !== 'ready' || !map.current || city === 'unlocated') return
    const instance = map.current
    let stopped = false
    const markers: Marker[] = []
    void import('maplibre-gl').then(({ Marker }) => {
      if (stopped) return
      counts.forEach((count, id) => {
        const center = centers[id]
        if (!center) return
        const label = zh ? `${places[id].zh}，${count} 家厂商` : `${places[id].en}, ${count} manufacturers`
        const button = document.createElement('button')
        button.type = 'button'
        button.className = styles.cityMarker
        button.textContent = String(count)
        button.title = label
        button.setAttribute('aria-label', label)
        button.setAttribute('aria-pressed', String(city === id))
        button.addEventListener('click', () => select.current(id))
        markers.push(new Marker({ element: button }).setLngLat(center).addTo(instance))
      })
    })
    return () => {
      stopped = true
      markers.forEach(marker => marker.remove())
    }
  }, [counts, city, status, zh])

  return (
    <>
      <div className={styles.mapToolbar}>
        <button type="button" aria-label={resetLabel} title={resetLabel} disabled={status !== 'ready'} onClick={() => { if (map.current) showArea(map.current, city) }}>
          <PowerSupplierIcon name="reset" /><span className={styles.mapResetText}>{resetLabel}</span>
        </button>
      </div>
      <div className={styles.mapCanvas}>
        <div ref={host} className={styles.mapLayer} aria-label={tr('可交互街道地图', 'Interactive street map')} />
        {status === 'loading' && <p className={styles.mapNotice} role="status">{tr('正在加载街道地图…', 'Loading street map…')}</p>}
        {status === 'failed' && (
          <div className={styles.mapFallback}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/china-standard-map.jpg" width={220} height={220} alt={tr('中国标准地图', 'Standard map of China')} />
            <p>{tr('街道底图暂未加载，请重试。', 'Street tiles are unavailable. Please try again.')}</p>
            <button type="button" onClick={() => { setStatus('loading'); setAttempt(n => n + 1) }}>{tr('重试地图', 'Retry map')}</button>
            <a href={standardMap} target="_blank" rel="noreferrer">GS(2023)2767</a>
          </div>
        )}
      </div>
      <div className={styles.mapCaption}>
        <span className={styles.mapKey}>{tr('标记按城市汇总，含厂址待核的记录；城市待核的厂商只在目录中显示。', 'Markers group records by city and may include unconfirmed plant addresses. Records with unconfirmed cities are listed only in the directory.')}</span>
        <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noreferrer">{tr('反馈街道地图数据', 'Report a street map issue')} ↗</a>
      </div>
    </>
  )
}
