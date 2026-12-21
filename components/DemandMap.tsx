'use client'

import { useEffect, useRef, useState } from 'react'
import type { Map as MapLibre, Marker } from 'maplibre-gl'
import type { NavLang } from '@/lib/navigation'
import { streetStyle, tintStreets } from '@/lib/trade/streets'
import PowerSupplierIcon from './PowerSupplierIcon'
import 'maplibre-gl/dist/maplibre-gl.css'
import styles from './Trade.module.css'

export type RegionPoint = { key: string; label: string; position: [number, number]; count: number; country: string; street?: boolean }

export default function DemandMap({ points, selected, country, lang, select, target, title, jumpTo }: {
  points: RegionPoint[]
  selected: string
  country: string
  lang: NavLang
  select: (key: string) => void
  target?: RegionPoint
  title: string
  jumpTo?: { id: string; label: string }
}) {
  const host = useRef<HTMLDivElement>(null)
  const instance = useRef<MapLibre>()
  const marker = useRef<typeof Marker>()
  const onSelect = useRef(select)
  const [state, setState] = useState<'loading' | 'ready' | 'fallback'>('loading')
  const [reset, setReset] = useState(0)
  const zh = lang === 'zh'

  useEffect(() => { onSelect.current = select }, [select])
  useEffect(() => {
    let closed = false
    let map: MapLibre | undefined
    const deadline = window.setTimeout(() => { if (!closed) setState('fallback') }, 12000)
    void import('maplibre-gl').then(gl => {
      if (closed || !host.current) return
      marker.current = gl.Marker
      map = new gl.Map({
        container: host.current,
        style: streetStyle,
        center: [4, 33], zoom: 1.05, minZoom: .65, maxZoom: 18,
        scrollZoom: true, dragRotate: false, pitchWithRotate: false,
      })
      map.addControl(new gl.NavigationControl({ showCompass: false }), 'top-right')
      map.once('load', () => {
        if (closed) return
        clearTimeout(deadline)
        instance.current = map
        setState('ready')
      })
    }).catch(() => { if (!closed) setState('fallback') })
    return () => {
      closed = true
      clearTimeout(deadline)
      map?.remove()
      instance.current = undefined
    }
  }, [])

  useEffect(() => {
    if (state === 'ready' && instance.current) tintStreets(instance.current, lang)
  }, [state, lang])

  useEffect(() => {
    const map = instance.current
    const MarkerClass = marker.current
    if (state !== 'ready' || !map || !MarkerClass) return
    const items = points.map(point => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = styles.pin
      button.dataset.country = point.country
      button.dataset.street = String(Boolean(point.street))
      button.setAttribute('aria-pressed', String(point.key === selected))
      button.setAttribute('aria-label', `${point.label} · ${point.count}`)
      button.title = button.getAttribute('aria-label') || ''
      button.textContent = point.street && point.count === 1 ? '•' : String(point.count)
      button.onclick = () => onSelect.current(point.key)
      return new MarkerClass({ element: button }).setLngLat(point.position).addTo(map)
    })
    return () => items.forEach(item => item.remove())
  }, [points, selected, state])

  useEffect(() => {
    if (state !== 'ready' || !instance.current) return
    const view = country === 'CN' ? { center: [113.7, 34.2] as [number, number], zoom: 5.3 }
      : country === 'US' ? { center: [-98.4, 39] as [number, number], zoom: 2.9 }
      : { center: [3, 33] as [number, number], zoom: innerWidth < 650 ? .7 : 1.05 }
    instance.current.jumpTo(view)
  }, [country, state, reset])

  useEffect(() => {
    if (state === 'ready' && target?.street) instance.current?.jumpTo({ center: target.position, zoom: 16.3 })
  }, [target, state])

  return <>
    <div className={styles.mapHead}>
      <h2><PowerSupplierIcon name="focus" />{title}</h2>
      {jumpTo && <a href={'#' + jumpTo.id}>{jumpTo.label} <PowerSupplierIcon name="down" /></a>}
      <button type="button" onClick={() => setReset(n => n + 1)} disabled={state !== 'ready'}>
        <PowerSupplierIcon name="reset" />{zh ? '复位视图' : 'Reset view'}
      </button>
    </div>
    <div className={styles.mapStage}>
    <div ref={host} className={styles.mapHost} aria-label={title} />
    {state === 'loading' && <p className={styles.mapNotice} role="status">{zh ? '正在加载地图…' : 'Loading map…'}</p>}
    {state === 'fallback' && <div className={styles.mapNotice} role="status">
      <p>{zh ? '底图暂不可用，可以按地区查看列表。' : 'Basemap unavailable. Browse notices by region instead.'}</p>
      <div className={styles.regionLinks}>
        {points.map(point => <button type="button" key={point.key} aria-pressed={selected === point.key}
          onClick={() => select(point.key)}>{point.label} · {point.count}</button>)}
      </div>
    </div>}
    </div>
  </>
}
