// ============================================================================
// MAIN PAGE COMPONENT
// File: src/app/page.js
// ============================================================================

'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import SearchBar from './components/SearchBar'
import FilterPanel from './components/FilterPanel'
import BeachList from './components/BeachList'

const Map = dynamic(() => import('./components/Map'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-xl">
      <div className="text-center">
        <div className="spinner mx-auto mb-4"></div>
        <p className="text-gray-600">Loading map...</p>
      </div>
    </div>
  ),
})

export default function Home() {
  const [beaches, setBeaches] = useState([])
  const [filteredBeaches, setFilteredBeaches] = useState([])
  const [selectedBeach, setSelectedBeach] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState({ status: [], region: [] })
  const [showMobileList, setShowMobileList] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  
  useEffect(() => {
    async function loadBeaches() {
      try {
        console.log('Loading beaches from MongoDB...')
        setIsLoading(true)
        
        const response = await fetch('/api/beaches')
        
        if (!response.ok) {
          throw new Error(`Failed to load data: ${response.status}`)
        }
        
        const data = await response.json()
        
        console.log(`Loaded ${data.length} beaches`)
        
        setBeaches(data)
        setFilteredBeaches(data)
        
      } catch (err) {
        console.error('Error loading beaches:', err)
        setError('Could not load beach data. Please refresh the page.')
      } finally {
        setIsLoading(false)
      }
    }
    
    loadBeaches()
  }, [])
  
  useEffect(() => {
    let result = beaches
    
    if (searchQuery) {
      result = result.filter(beach =>
        beach.site.toLowerCase().includes(searchQuery.toLowerCase()) ||
        beach.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        beach.region.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }
    
    if (filters.status.length > 0) {
      result = result.filter(beach => filters.status.includes(beach.status))
    }
    
    if (filters.region.length > 0) {
      result = result.filter(beach => filters.region.includes(beach.region))
    }
    
    setFilteredBeaches(result)
  }, [searchQuery, filters, beaches])
  
  const handleSearch = (query) => {
    setSearchQuery(query)
  }
  
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters)
  }
  
  const handleBeachSelect = (beach) => {
    setSelectedBeach(beach)
    if (window.innerWidth < 1024) {
      setShowMobileList(false)
    }
  }
  
  const handleMarkerClick = (beach) => {
    setSelectedBeach(beach)
  }
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">Loading beach data from MongoDB...</p>
        </div>
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="text-center max-w-md p-8 bg-white rounded-2xl shadow-lg">
          <div className="text-6xl mb-4 text-red-500">!</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Data</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-lg">
                SW
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Seawater Check CT
                </h1>
                <p className="text-sm text-gray-600">
                  Find coastal water conditions quickly
                </p>
              </div>
            </div>
            
            <button
              onClick={() => setShowMobileList(!showMobileList)}
              className="lg:hidden bg-blue-600 text-white px-4 py-2 rounded-lg font-medium"
            >
              {showMobileList ? 'Show Map' : 'Show List'}
            </button>
          </div>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <aside className="lg:col-span-3 space-y-4">
            <FilterPanel
              onFilterChange={handleFilterChange}
              beachCount={filteredBeaches.length}
            />
            
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg hidden lg:block">
              <h3 className="font-bold text-lg mb-2">How Water Testing Works</h3>
              <p className="text-sm text-blue-100 mb-4">
                Water samples are tested for Enterococci bacteria, an indicator of water quality.
              </p>
              
              <a
                href="#"
                className="inline-flex items-center text-sm font-medium hover:underline"
              >
                Learn more &rarr;
              </a>
            </div>
          </aside>
          
          <div className={`lg:col-span-6 ${showMobileList ? 'hidden lg:block' : 'block'}`}>
            <div className="bg-white rounded-2xl p-4 shadow-lg h-[calc(100vh-12rem)]">
              <div className="mb-4">
                <SearchBar onSearch={handleSearch} />
              </div>
              
              <div className="h-[calc(100%-4rem)]">
                <Map
                  beaches={filteredBeaches}
                  selectedBeach={selectedBeach}
                  onMarkerClick={handleMarkerClick}
                />
              </div>
            </div>
          </div>
          
          <aside className={`lg:col-span-3 ${showMobileList ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-2xl p-4 shadow-lg h-[calc(100vh-12rem)] overflow-y-auto">
              <div className="flex items-center justify-between mb-4 sticky top-0 bg-white pb-2 border-b">
                <h2 className="text-lg font-bold text-gray-800">
                  Top Searched Beaches
                </h2>
                <span className="text-sm font-medium text-blue-600">
                  {filteredBeaches.length}
                </span>
              </div>
              
              <BeachList
                beaches={filteredBeaches}
                onBeachSelect={handleBeachSelect}
                selectedBeach={selectedBeach}
              />
            </div>
          </aside>
        </div>
        
        {selectedBeach && (
          <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl p-6 z-40 animate-slideIn max-h-[70vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-2xl font-bold text-gray-800">
                {selectedBeach.site}
              </h2>
              <button
                onClick={() => setSelectedBeach(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            
            <div className={`inline-flex items-center px-4 py-2 rounded-full font-semibold mb-4 ${
              selectedBeach.status === 'healthy' ? 'bg-green-100 text-green-800' :
              selectedBeach.status === 'caution' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              {selectedBeach.status.toUpperCase()}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Enterococci Count</p>
                <p className="text-xl font-bold">{selectedBeach.enterococciCount} CFU/100mL</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Compliance</p>
                <p className="text-xl font-bold">{selectedBeach.percentageCompliance}%</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Region</p>
                <p className="text-xl font-bold">{selectedBeach.region}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Code</p>
                <p className="text-xl font-bold">{selectedBeach.code}</p>
              </div>
            </div>
          </div>
        )}
      </main>
      
      <footer className="bg-gray-900 text-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-bold text-lg mb-2">Seawater Check CT</h3>
              <p className="text-gray-400 text-sm">
                Real-time coastal water quality information for Cape Town beaches.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Quick Links</h4>
              <ul className="space-y-1 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white">Sample Safety Levels</a></li>
                <li><a href="#" className="hover:text-white">How Water Testing Works</a></li>
                <li><a href="#" className="hover:text-white">FAQs</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Contact</h4>
              <p className="text-gray-400 text-sm">
                For questions or concerns about water quality, please contact your local municipality.
              </p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-4 text-center text-sm text-gray-400">
            &copy; 2026 Seawater Check CT. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}