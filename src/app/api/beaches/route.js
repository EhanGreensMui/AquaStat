// ============================================================================
// API ROUTE: /api/beaches
// File: src/app/api/beaches/route.js
// ============================================================================

import { NextResponse } from 'next/server'
import { getAllBeaches, searchBeaches } from '@/app/lib/mongodb'

export async function GET(request) {
  try {
    console.log('API: GET /api/beaches')
    
    const { searchParams } = new URL(request.url)
    const searchQuery = searchParams.get('search')
    
    let beaches
    
    if (searchQuery) {
      beaches = await searchBeaches(searchQuery)
    } else {
      beaches = await getAllBeaches()
    }
    
    console.log(`API: Found ${beaches.length} beaches`)
    
    // Log first beach to verify structure
    if (beaches.length > 0) {
      console.log('Sample beach:', beaches[0])
    }
    
    // Transform MongoDB data to frontend format
    const transformedBeaches = beaches.map(beach => ({
      // MongoDB _id to id
      id: beach._id.toString(),
      
      // Map your exact MongoDB field names
      site: beach.site || 'Unknown',
      lat: beach.latitude,  // Your field is 'latitude'
      lng: beach.longitude, // Your field is 'longitude'
      status: mapStatus(beach.currentStatus), // Map Green/Amber/Red to healthy/caution/unsafe
      region: beach.region || 'False Bay',
      code: beach.code,
      
      // Other fields
      enterococciCount: beach.enterococciCfuPer100mL || 0,
      percentageCompliance: beach.compliancePercent5Year || 0,
      mostRecentSample: beach.mostRecentSampleDateTime,
      summer2025Category: beach.summerCategory,
      '365dayCategory': beach.category365Day,
      '5yearCategory': beach.category5Year,
      dateOfLastFailure: beach.dateOfLastFailure,
      siteOrder: beach.siteOrder,
    }))
    
    return NextResponse.json(transformedBeaches)
    
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch beaches', message: error.message },
      { status: 500 }
    )
  }
}

// Helper function to map status colors to status names
function mapStatus(currentStatus) {
  if (!currentStatus) return 'unknown'
  
  const status = currentStatus.toLowerCase()
  
  if (status === 'green') return 'healthy'
  if (status === 'amber' || status === 'yellow') return 'caution'
  if (status === 'red') return 'unsafe'
  
  return 'unknown'
}