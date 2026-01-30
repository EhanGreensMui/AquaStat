// MongoDB connection utility
// Only needed if you want to use MongoDB instead of JSON files

import { MongoClient } from 'mongodb'

const uri = process.env.MONGODB_URI
const options = {}

let client
let clientPromise

if (!process.env.MONGODB_URI) {
  console.warn('MONGODB_URI not set - using local JSON data instead')
}

if (process.env.NODE_ENV === 'development') {
  // In development mode, use a global variable to preserve the connection
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, options)
    global._mongoClientPromise = client.connect()
  }
  clientPromise = global._mongoClientPromise
} else {
  // In production mode, create a new client
  client = new MongoClient(uri, options)
  clientPromise = client.connect()
}

export async function connectToDatabase() {
  try {
    const client = await clientPromise
    const db = client.db('seawater-check') // Your database name
    
    return { db, client }
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error)
    throw error
  }
}

// Helper function to get beaches collection
export async function getBeachesCollection() {
  const { db } = await connectToDatabase()
  return db.collection('beaches')
}

// Helper function to insert beach data from CSV
export async function importBeachData(beaches) {
  try {
    const { db } = await connectToDatabase()
    const collection = db.collection('beaches')
    
    // Clear existing data
    await collection.deleteMany({})
    
    // Insert new data
    const result = await collection.insertMany(beaches)
    
    console.log(`Inserted ${result.insertedCount} beaches`)
    return result
  } catch (error) {
    console.error('Failed to import beach data:', error)
    throw error
  }
}

// Helper function to update beach status
export async function updateBeachStatus(beachId, newStatus) {
  try {
    const collection = await getBeachesCollection()
    
    const result = await collection.updateOne(
      { id: beachId },
      { 
        $set: { 
          status: newStatus,
          lastUpdated: new Date()
        } 
      }
    )
    
    return result
  } catch (error) {
    console.error('Failed to update beach status:', error)
    throw error
  }
}

// Helper function to get beaches by region
export async function getBeachesByRegion(region) {
  try {
    const collection = await getBeachesCollection()
    
    const beaches = await collection
      .find({ region })
      .sort({ site: 1 })
      .toArray()
    
    return beaches
  } catch (error) {
    console.error('Failed to get beaches by region:', error)
    throw error
  }
}

// Helper function to search beaches
export async function searchBeaches(query) {
  try {
    const collection = await getBeachesCollection()
    
    const beaches = await collection
      .find({
        $or: [
          { site: { $regex: query, $options: 'i' } },
          { code: { $regex: query, $options: 'i' } },
          { region: { $regex: query, $options: 'i' } }
        ]
      })
      .toArray()
    
    return beaches
  } catch (error) {
    console.error('Failed to search beaches:', error)
    throw error
  }
}

export default clientPromise