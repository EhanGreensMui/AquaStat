import { NextResponse } from 'next/server'
// import { connectToDatabase } from '@/app/lib/mongodb' // Uncomment if using MongoDB

// For now, using static data
import beachesData from '@/app/data/beaches.json'

export async function GET(request) {
  try {
    // OPTION 1: Return static JSON data
    return NextResponse.json(beachesData)
    
    // OPTION 2: Use MongoDB (uncomment when MongoDB is set up)
    /*
    const { db } = await connectToDatabase()
    const beaches = await db.collection('beaches').find({}).toArray()
    return NextResponse.json(beaches)
    */
    
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch beaches' },
      { status: 500 }
    )
  }
}

// POST endpoint to add new beach data
export async function POST(request) {
  try {
    const body = await request.json()
    
    // Validate required fields
    if (!body.site || !body.lat || !body.lng) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    // OPTION 1: In-memory only (data lost on restart)
    // This would require a global state management solution
    
    // OPTION 2: Use MongoDB (uncomment when MongoDB is set up)
    /*
    const { db } = await connectToDatabase()
    const result = await db.collection('beaches').insertOne(body)
    return NextResponse.json({ success: true, id: result.insertedId })
    */
    
    return NextResponse.json({ 
      message: 'Beach data received',
      data: body 
    })
    
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to add beach' },
      { status: 500 }
    )
  }
}

// PUT endpoint to update beach data
export async function PUT(request) {
  try {
    const body = await request.json()
    const { id, ...updateData } = body
    
    if (!id) {
      return NextResponse.json(
        { error: 'Beach ID is required' },
        { status: 400 }
      )
    }
    
    // OPTION 2: Use MongoDB (uncomment when MongoDB is set up)
    /*
    const { db } = await connectToDatabase()
    const result = await db.collection('beaches').updateOne(
      { id: parseInt(id) },
      { $set: updateData }
    )
    
    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'Beach not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({ success: true })
    */
    
    return NextResponse.json({ 
      message: 'Update endpoint - implement MongoDB',
      id,
      updateData 
    })
    
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update beach' },
      { status: 500 }
    )
  }
}