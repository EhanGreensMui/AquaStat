'use client'

// map

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useEffect } from 'react'
import 'leaflet/dist/leaflet.css'

// Fix for default marker icons in Next.js
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Custom marker icons based on status
const createCustomIcon = (status) => {
  const colors = {
    healthy: '#10b981',
    caution: '#f59e0b',
    unsafe: '#ef4444',
  }
  
  const color = colors[status] || colors.healthy
  
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 3px 8px rgba(0,0,0,0.3);
      ">
        <div style="
          width: 10px;
          height: 10px;
          background: white;
          border-radius: 50%;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) rotate(45deg);
        "></div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  })
}

// Component to update map view when selected beach changes
function MapController({ selectedBeach }) {
  const map = useMap()
  
  useEffect(() => {
    if (selectedBeach) {
      map.flyTo([selectedBeach.lat, selectedBeach.lng], 14, {
        duration: 1.5
      })
    }
  }, [selectedBeach, map])
  
  return null
}

export default function Map({ beaches, selectedBeach, onMarkerClick }) {
  // Cape Town center coordinates
  const center = [-33.9249, 18.4241]
  
  return (
    <div className="w-full h-full rounded-xl overflow-hidden shadow-2xl">
      <MapContainer
        center={center}
        zoom={11}
        scrollWheelZoom={true}
        className="w-full h-full"
        style={{ minHeight: '500px' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapController selectedBeach={selectedBeach} />
        
        {beaches.map((beach) => (
          <Marker
            key={beach.id}
            position={[beach.lat, beach.lng]}
            icon={createCustomIcon(beach.status)}
            eventHandlers={{
              click: () => onMarkerClick(beach),
            }}
          >
            <Popup>
              <div className="p-2 min-w-[250px]">
                <h3 className="font-bold text-lg mb-2 text-gray-800">
                  {beach.site}
                </h3>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Status:</span>
                    <span className={`status-badge status-${beach.status}`}>
                      {beach.status}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Enterococci:</span>
                    <span className="font-semibold text-gray-800">
                      {beach.enterococciCount} CFU/100mL
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Compliance:</span>
                    <span className="font-semibold text-gray-800">
                      {beach.percentageCompliance}%
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Last Sample:</span>
                    <span className="text-sm text-gray-700">
                      {new Date(beach.mostRecentSample).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Region:</span>
                    <span className="text-sm font-medium text-gray-700">
                      {beach.region}
                    </span>
                  </div>
                </div>
                
                <button
                  onClick={() => onMarkerClick(beach)}
                  className="mt-3 w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:from-blue-600 hover:to-blue-700 transition-all"
                >
                  View Details
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}