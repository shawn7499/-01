import type { Map as StreetMap } from 'maplibre-gl'
import type { NavLang } from '@/lib/navigation'

export const streetStyle = 'https://tiles.openfreemap.org/styles/dark'

export function tintStreets(map: StreetMap, lang: NavLang) {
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

export function streetSearch(address: string, country: string) {
  const query = encodeURIComponent(address)
  return country === 'CN'
    ? 'https://uri.amap.com/search?keyword=' + query + '&src=shawnwick.com&callnative=0'
    : 'https://www.openstreetmap.org/search?query=' + query
}
