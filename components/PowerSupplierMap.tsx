'use client'

import { useEffect, useRef, useState } from 'react'
import type { Map as StreetMap, Marker, LngLatBoundsLike } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { places, type Place } from '@/lib/factory-suppliers'
import { sourcingPlaces } from '@/lib/sourcing-places'
import type { DirectoryLanguage } from '@/lib/power-suppliers'
import { destinationArc, type MapPoint, type SupplierMapSelection } from '@/lib/supplier-map-evidence'
import PowerSupplierIcon from './PowerSupplierIcon'
import styles from './PowerSupplierDirectory.module.css'

const streetStyle = 'https://tiles.openfreemap.org/styles/dark'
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
  selection: SupplierMapSelection | null
  pins: (SupplierMapSelection & { site: NonNullable<SupplierMapSelection['site']> })[]
  onLocate: (selection: SupplierMapSelection) => void
  onInquire: (supplier: SupplierMapSelection['name']) => void
  onClear: () => void
}

type Point = [number, number]
const boundsFor = (points: Point[]): LngLatBoundsLike => {
  const lng = points.map(point => point[0])
  const lat = points.map(point => point[1])
  return [[Math.min(...lng), Math.min(...lat)], [Math.max(...lng), Math.max(...lat)]]
}

function showArea(map: StreetMap, city: Props['city'], counts: Props['counts'], pins: Props['pins']) {
  const center = city === 'all' ? undefined : centers[city]
  const locationsWithPins = pins.map(pin => pin.site.position)
  if (pins.length === 1 && (city !== 'all' || (counts.size === 1 && counts.get(pins[0].place) === 1))) {
    return map.jumpTo({ center: locationsWithPins[0], zoom: city === 'all' ? 15 : cityZoom })
  }
  if (city !== 'all' && pins.length > 1) {
    return map.fitBounds(boundsFor(locationsWithPins), { padding: 52, maxZoom: cityZoom, duration: 0 })
  }
  if (center) return map.jumpTo({ center, zoom: cityZoom })
  const locations = Array.from(counts.keys(), id => centers[id]).filter((point): point is Point => !!point)
  if (city === 'all' && locations.length === 1) return map.jumpTo({ center: locations[0], zoom: 8 })
  const fitMatches = city === 'all' && locations.length > 1 && locations.length <= 20
  const padding = fitMatches ? { top: 78, right: 86, bottom: 55, left: 52 } : 24
  map.fitBounds(fitMatches ? boundsFor(locations) : countryBounds, { padding, maxZoom: 9, duration: 0 })
}

function tintStreets(map: StreetMap, lang: DirectoryLanguage) {
  for (const layer of map.getStyle().layers) {
    const id = layer.id
    if (layer.type === 'background') map.setPaintProperty(id, 'background-color', '#162837')
    if (layer.type === 'fill') {
      const fill = id === 'water' ? '#091620' : id === 'building' ? '#334955' : id.startsWith('landuse_park') || id === 'landcover_wood' ? '#193637' : '#1c303e'
      map.setPaintProperty(id, 'fill-color', fill)
    }
    if (layer.type === 'line') {
      if (id.startsWith('boundary')) map.setPaintProperty(id, 'line-color', id === 'boundary_state' ? '#385264' : '#587786')
      if (id.startsWith('highway')) {
        map.setPaintProperty(id, 'line-color', id.includes('motorway') ? '#426074' : '#304453')
        map.setPaintProperty(id, 'line-opacity', ['interpolate', ['linear'], ['zoom'], 5, .12, 8, .36, 12, 1])
      }
      if (id === 'waterway') map.setPaintProperty(id, 'line-color', '#0b1d29')
    }
    if (layer.type === 'symbol' && layer.layout?.['text-field']) {
      map.setPaintProperty(id, 'text-color', id.startsWith('place_country') ? '#91aab5' : '#8299a5')
      map.setPaintProperty(id, 'text-halo-color', '#10212e')
      if (id.startsWith('place_')) {
        map.setLayoutProperty(id, 'text-field', ['coalesce', ['get', lang === 'zh' ? 'name:zh' : 'name:en'], ['get', 'name']])
      }
    }
  }
}

// Group by screen distance so country-level markers separate as the map zooms in.
function groupCities(map: StreetMap, counts: Props['counts']) {
  const groups: { anchor: Place; position: Point; x: number; y: number; points: Point[]; total: number }[] = []
  for (const [id, count] of Array.from(counts).sort((a, b) => b[1] - a[1])) {
    const position = centers[id]
    if (!position) continue
    const { x, y } = map.project(position)
    const nearby = groups.find(group => Math.hypot(group.x - x, group.y - y) < 51)
    if (nearby) {
      nearby.points.push(position)
      nearby.total += count
    } else groups.push({ anchor: id, position, x, y, points: [position], total: count })
  }
  return groups
}

export function supplierAddressUrl(address: string, city: Place) {
  const params = new URLSearchParams({ keyword: address, view: 'map', src: 'shawnwick.com', callnative: '0' })
  if (city !== 'unlocated') params.set('city', places[city].zh)
  return 'https://uri.amap.com/search?' + params
}

export default function PowerSupplierMap({ lang, city, counts, onSelect, selection, pins, onLocate, onInquire, onClear }: Props) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [attempt, setAttempt] = useState(0)
  const host = useRef<HTMLDivElement>(null)
  const map = useRef<StreetMap | null>(null)
  const select = useRef(onSelect)
  const locate = useRef(onLocate)
  const zh = lang === 'zh'
  const tr = (cn: string, en: string) => zh ? cn : en
  const resetLabel = tr('复位视图', 'Reset view')

  useEffect(() => { select.current = onSelect }, [onSelect])
  useEffect(() => { locate.current = onLocate }, [onLocate])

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
        minZoom: 0,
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
      instance.once('style.load', () => { if (instance && !stopped) tintStreets(instance, lang) })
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
    if (status !== 'ready' || !map.current) return
    const instance = map.current
    if (selection) return
    const fitResults = () => showArea(instance, city, counts, pins)
    fitResults()
    instance.on('resize', fitResults)
    return () => { instance.off('resize', fitResults) }
  }, [city, status, counts, selection, pins])

  useEffect(() => {
    if (status !== 'ready' || !map.current || !selection) return
    const instance = map.current
    const origin = selection.site?.position ?? centers[selection.place]
    if (!origin) return
    const destination = selection.destination
    const markers: Marker[] = []
    const track = destination ? destinationArc(origin, destination.labelPoint) : []
    const fitSelection = () => {
      if (!destination) instance.jumpTo({ center: origin, zoom: 17 })
      else instance.fitBounds(boundsFor(track), { padding: 48, maxZoom: 5, duration: 0 })
    }
    let stopped = false
    if (destination) {
      const data: GeoJSON.Feature<GeoJSON.LineString> = {
        type: 'Feature',
        geometry: { type: 'LineString', coordinates: track },
        properties: {},
      }
      instance.addSource('supplier-export', { type: 'geojson', data })
      instance.addLayer({
        id: 'supplier-export', type: 'line', source: 'supplier-export',
        paint: { 'line-color': '#76efde', 'line-width': 2.5, 'line-dasharray': [2.2, 1.45] },
      })
    }
    const pin = (title: string, position: MapPoint, target: boolean, MarkerCtor: typeof Marker) => {
      const node = document.createElement('span')
      node.className = styles.selectedPin
      node.dataset.target = String(target)
      node.textContent = title
      markers.push(new MarkerCtor({ element: node, anchor: 'bottom' }).setLngLat(position).addTo(instance))
    }
    void import('maplibre-gl').then(({ Marker }) => {
      if (stopped) return
      pin(selection.site ? (zh ? '企业点位' : 'Company site') : places[selection.place][lang], origin, false, Marker)
      if (destination) pin(destination.country[lang], track[track.length - 1], true, Marker)
    })
    fitSelection()
    instance.on('resize', fitSelection)
    return () => {
      stopped = true
      if (!instance.getCanvasContainer().isConnected || map.current !== instance) return
      instance.off('resize', fitSelection)
      markers.forEach(marker => marker.remove())
      if (instance.getLayer('supplier-export')) instance.removeLayer('supplier-export')
      if (instance.getSource('supplier-export')) instance.removeSource('supplier-export')
    }
  }, [lang, selection, status, zh])

  useEffect(() => {
    if (status !== 'ready' || !map.current || city === 'unlocated' || selection) return
    const instance = map.current
    let stopped = false
    const markers: Marker[] = []
    let draw: (() => void) | undefined
    void import('maplibre-gl').then(({ Marker }) => {
      if (stopped) return
      draw = () => {
        markers.splice(0).forEach(marker => marker.remove())
        if (city !== 'all' || instance.getZoom() >= cityZoom) {
          const visible = pins.filter(pin => instance.getBounds().contains(pin.site.position))
          if (visible.length) {
            for (const pin of visible) {
              const button = document.createElement('button')
              button.type = 'button'
              button.className = styles.streetPin
              button.title = pin.name[lang] + ' · ' + pin.site.address[lang]
              button.setAttribute('aria-label', button.title)
              button.addEventListener('click', () => locate.current(pin))
              markers.push(new Marker({ element: button, anchor: 'center' }).setLngLat(pin.site.position).addTo(instance))
            }
            return
          }
        }
        for (const { anchor: id, total: count, points, position } of groupCities(instance, counts)) {
          const group = points.length > 1
          const label = group
            ? (zh ? `${points.length} 个城市 · ${count} 家厂商，点击放大` : `${count} manufacturers in ${points.length} cities. Zoom in`)
            : (zh ? `${places[id].zh}，${count} 家厂商` : `${places[id].en}, ${count} manufacturers`)
          const button = document.createElement('button')
          button.type = 'button'
          button.className = styles.cityMarker
          button.dataset.size = count >= 100 ? 'large' : count >= 10 ? 'medium' : 'small'
          button.textContent = String(count)
          button.title = label
          button.setAttribute('aria-label', label)
          if (group) button.dataset.cluster = 'true'
          else {
            button.setAttribute('aria-pressed', String(city === id))
            if (counts.size <= 9 || city === id) button.dataset.city = places[id][lang]
          }
          button.addEventListener('click', () => {
            if (group) instance.fitBounds(boundsFor(points), { padding: 70, maxZoom: 12, duration: 550 })
            else select.current(id)
          })
          markers.push(new Marker({ element: button }).setLngLat(position).addTo(instance))
        }
      }
      draw()
      instance.on('moveend', draw)
    })
    return () => {
      stopped = true
      if (draw) instance.off('moveend', draw)
      markers.forEach(marker => marker.remove())
    }
  }, [counts, city, status, zh, selection, lang, pins])

  return (
    <>
      <div className={styles.mapToolbar}>
        <button type="button" aria-label={resetLabel} title={resetLabel} disabled={!selection && status !== 'ready'} onClick={() => { if (selection) onClear(); else if (map.current) showArea(map.current, city, counts, pins) }}>
          <PowerSupplierIcon name="reset" /><span className={styles.mapResetText}>{resetLabel}</span>
        </button>
      </div>
      {selection && <div className={styles.selectedInfo} role="status">
        <div>
          <strong>{selection.name[lang]}{selection.destination && ' → ' + selection.destination.country[lang]}</strong>
          <span>{selection.destination
            ? [selection.destination.product[lang], selection.destination.period[lang], selection.destination.volume[lang],
              selection.site ? tr('企业点位出发', 'From company site') : tr('从所在城市示意', 'Starts at city center')].join(' · ')
            : selection.site && selection.site.address[lang] + ' · ' + selection.site.description[lang]}</span>
          {!selection.destination && selection.site && <span className={styles.locationLinks}>
            <a href={selection.site.source} target="_blank" rel="noreferrer">{tr('查看点位来源', 'Location source')} ↗</a>
            <a href={supplierAddressUrl(selection.site.address.zh, selection.place)} target="_blank" rel="noreferrer">{tr('在高德查此地址', 'Open address in Amap')} ↗</a>
          </span>}
        </div>
        <button type="button" aria-haspopup="dialog" onClick={() => onInquire(selection.name)}>
          {tr('委托 Shawn 代联 · 付费', 'Hire Shawn to contact this supplier')}
        </button>
        <button type="button" onClick={onClear}>{tr('返回厂商分布', 'Back to suppliers')}</button>
      </div>}
      <div className={styles.mapCanvas}>
        <div ref={host} className={styles.mapLayer} aria-label={tr('可交互街道地图', 'Interactive street map')} />
        {status === 'ready' && !selection && (city === 'unlocated' || !Array.from(counts.keys()).some(id => centers[id])) &&
          <p className={styles.mapNotice}>{counts.size ? tr('城市尚未核实，请在下方查看目录。', 'Location unconfirmed. See the directory below.') : tr('没有匹配的厂商', 'No matching suppliers')}</p>}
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
        <span className={styles.mapKey}>{selection?.destination
          ? tr('连线指向目的国，仅用于示意，不表示航线或该企业从此处发货。', 'The line shows the destination country, not a shipping route or departure address.')
          : tr('数字为城市厂商总数。放大后，青色点标记有公开坐标的企业；点击查看街道、园区或厂址。', 'Numbered markers show city totals. Zoom in to see cyan pins for suppliers with published coordinates. Select a pin to view its address.')}</span>
        <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noreferrer">{tr('反馈街道地图数据', 'Report a street map issue')} ↗</a>
      </div>
    </>
  )
}
