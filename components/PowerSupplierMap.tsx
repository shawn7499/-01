'use client'

import { useEffect, useRef, useState } from 'react'
import type { Map as StreetMap, Marker, LngLatBoundsLike } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { places, type Place } from '@/lib/factory-suppliers'
import type { DirectoryLanguage } from '@/lib/power-suppliers'
import PowerSupplierIcon from './PowerSupplierIcon'
import styles from './PowerSupplierDirectory.module.css'

const streetStyle = 'https://tiles.openfreemap.org/styles/liberty'
const imageryMap = '2ea9c9cf54cb494187b03a5057d1a830'
const standardMap = 'https://bzdt.ch.mnr.gov.cn/browse.html?picId=4o28b0625501ad13015501ad2bfc2187'
const countryBounds: LngLatBoundsLike = [[73, 17], [135, 54]]
const cityZoom = 12

// Approximate city centers in WGS84, not supplier or factory coordinates.
const centers: Record<Place, [number, number]> = {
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
}

type Camera = { center: [number, number]; zoom: number }
type Mode = 'street' | 'satellite'
type Props = {
  lang: DirectoryLanguage
  city: Place | 'all'
  counts: ReadonlyMap<Place, number>
  onSelect: (city: Place) => void
}

function cityCamera(city: Place | 'all'): Camera {
  return city === 'all' ? { center: [104, 36], zoom: 4 } : { center: centers[city], zoom: cityZoom }
}

export function supplierAddressUrl(address: string, city: Place) {
  const params = new URLSearchParams({ keyword: address, city: places[city].zh, view: 'map', src: 'shawnwick.com', callnative: '0' })
  return 'https://uri.amap.com/search?' + params
}

function satelliteUrl(camera: Camera, lang: DirectoryLanguage) {
  const params = new URLSearchParams({
    webmap: imageryMap,
    center: camera.center.map(coord => coord.toFixed(5)).join(','),
    level: String(Math.max(3, Math.min(19, Math.round(camera.zoom)))),
    zoom: 'true',
    scale: 'true',
    disable_scroll: 'false',
    locale: lang === 'zh' ? 'zh-cn' : 'en',
  })
  return 'https://www.arcgis.com/apps/Embed/index.html?' + params
}

export default function PowerSupplierMap({ lang, city, counts, onSelect }: Props) {
  const [mode, setMode] = useState<Mode>('street')
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [attempt, setAttempt] = useState(0)
  const [satelliteStart, setSatelliteStart] = useState<{ city: Props['city']; camera: Camera } | null>(null)
  const [satelliteReset, setSatelliteReset] = useState(0)
  const host = useRef<HTMLDivElement>(null)
  const map = useRef<StreetMap | null>(null)
  const streetView = useRef<{ instance: StreetMap; city: Props['city'] } | null>(null)
  const select = useRef(onSelect)
  const zh = lang === 'zh'
  const tr = (cn: string, en: string) => zh ? cn : en
  const camera = satelliteStart?.city === city ? satelliteStart.camera : cityCamera(city)
  const imageryUrl = satelliteUrl(camera, lang)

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
      streetView.current = null
    }
  }, [attempt, lang])

  useEffect(() => {
    if (mode !== 'street' || status !== 'ready' || !map.current) return
    const instance = map.current
    const frame = requestAnimationFrame(() => {
      instance.resize()
      if (streetView.current?.instance === instance && streetView.current.city === city) return
      streetView.current = { instance, city }
      if (city === 'all') instance.fitBounds(countryBounds, { padding: 22, duration: 0 })
      else instance.jumpTo(cityCamera(city))
    })
    return () => cancelAnimationFrame(frame)
  }, [city, mode, status])

  useEffect(() => {
    if (status !== 'ready' || !map.current) return
    const instance = map.current
    let stopped = false
    const markers: Marker[] = []
    void import('maplibre-gl').then(({ Marker }) => {
      if (stopped) return
      counts.forEach((count, id) => {
        const label = zh ? `${places[id].zh}，${count} 家厂商` : `${places[id].en}, ${count} manufacturers`
        const button = document.createElement('button')
        button.type = 'button'
        button.className = styles.cityMarker
        button.textContent = String(count)
        button.title = label
        button.setAttribute('aria-label', label)
        button.setAttribute('aria-pressed', String(city === id))
        button.addEventListener('click', () => select.current(id))
        markers.push(new Marker({ element: button }).setLngLat(centers[id]).addTo(instance))
      })
    })
    return () => {
      stopped = true
      markers.forEach(marker => marker.remove())
    }
  }, [counts, city, status, zh])

  function switchMode(next: Mode) {
    if (next === mode) return
    if (next === 'satellite') {
      const instance = status === 'ready' ? map.current : null
      setSatelliteStart({ city, camera: instance
        ? { center: instance.getCenter().toArray(), zoom: instance.getZoom() }
        : cityCamera(city) })
    }
    setMode(next)
  }

  function resetView() {
    if (mode === 'satellite') {
      setSatelliteStart(null)
      setSatelliteReset(n => n + 1)
    } else if (city !== 'all') map.current?.jumpTo(cityCamera(city))
    else map.current?.fitBounds(countryBounds, { padding: 22, duration: 0 })
  }

  return (
    <>
      <div className={styles.mapToolbar}>
        <div className={styles.layerPicker} role="group" aria-label={tr('地图图层', 'Map layers')}>
          <button type="button" aria-pressed={mode === 'street'} onClick={() => switchMode('street')}><PowerSupplierIcon name="layers" />{tr('街道', 'Street')}</button>
          <button type="button" aria-pressed={mode === 'satellite'} onClick={() => switchMode('satellite')}><PowerSupplierIcon name="satellite" />{tr('卫星', 'Satellite')}</button>
        </div>
        <button type="button" className={styles.mapReset} disabled={mode === 'street' && status !== 'ready'} onClick={resetView}><PowerSupplierIcon name="reset" />{tr('复位视图', 'Reset view')}</button>
      </div>
      <div className={styles.mapCanvas}>
        <div ref={host} className={styles.mapLayer} hidden={mode !== 'street'} aria-label={tr('可交互街道地图', 'Interactive street map')} />
        {mode === 'street' && status === 'loading' && <p className={styles.mapNotice} role="status">{tr('正在加载街道地图…', 'Loading street map…')}</p>}
        {mode === 'street' && status === 'failed' && (
          <div className={styles.mapFallback}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/china-standard-map.jpg" width={220} height={220} alt={tr('中国标准地图', 'Standard map of China')} />
            <p>{tr('街道底图暂未加载，可重试或切换卫星。', 'Street tiles are unavailable. Try again or switch to satellite.')}</p>
            <button type="button" onClick={() => { setStatus('loading'); setAttempt(n => n + 1) }}>{tr('重试地图', 'Retry map')}</button>
            <a href={standardMap} target="_blank" rel="noreferrer">GS(2023)2767</a>
          </div>
        )}
        {mode === 'satellite' && <iframe key={satelliteReset} className={styles.mapLayer} title={tr('可交互卫星地图', 'Interactive satellite map')} src={imageryUrl} referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />}
      </div>
      <div className={styles.mapCaption}>
        <span className={styles.mapKey}>{tr('数字为该城市的匹配厂商数；门牌见厂商卡片。', 'Markers show matches by city. See supplier cards for exact addresses.')}</span>
        {mode === 'satellite'
          ? <a href={imageryUrl} target="_blank" rel="noreferrer">{tr('单独打开卫星地图', 'Open satellite map separately')} ↗</a>
          : <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noreferrer">{tr('反馈街道地图数据', 'Report a street map issue')} ↗</a>}
      </div>
    </>
  )
}
