import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix for default markers in React
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

const MapView = ({ lat, lng, title, zoom = 15 }) => {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)

  useEffect(() => {
    if (!lat || !lng) return

    // Initialize map
    if (mapRef.current && !mapInstanceRef.current) {
      const map = L.map(mapRef.current).setView([lat, lng], zoom)
      mapInstanceRef.current = map

      // Add OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map)

      // Add marker
      const marker = L.marker([lat, lng]).addTo(map)
      
      if (title) {
        marker.bindPopup(`<div class="text-center"><strong>${title}</strong></div>`).openPopup()
      }

      // Fit map to marker with some padding
      map.fitBounds(marker.getLatLng().toBounds(100))
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [lat, lng, title, zoom])

  if (!lat || !lng) {
    return (
      <div className="h-64 bg-slate-700 rounded-lg flex items-center justify-center">
        <span className="text-slate-400">Location not available</span>
      </div>
    )
  }

  return (
    <div 
      ref={mapRef} 
      className="w-full h-full rounded-lg"
      style={{ minHeight: '200px' }}
    />
  )
}

export default MapView







