// ============================================================================
// MONGODB CONNECTION
// File: src/app/lib/mongodb.js
// ============================================================================

import { MongoClient } from 'mongodb'

const uri = process.env.MONGODB_URI
const options = {}

let client
let clientPromise

if (!process.env.MONGODB_URI) {
  console.warn('WARNING: MONGODB_URI not set in .env.local')
}

if (process.env.NODE_ENV === 'development') {
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, options)
    global._mongoClientPromise = client.connect()
  }
  clientPromise = global._mongoClientPromise
} else {
  client = new MongoClient(uri, options)
  clientPromise = client.connect()
}

export async function connectToDatabase() {
  try {
    const client = await clientPromise
    const db = client.db('waterqual')
    console.log('Connected to database: waterqual')
    return { db, client }
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error)
    throw error
  }
}

export async function getCoastCollection() {
  const { db } = await connectToDatabase()
  return db.collection('coast')
}

export async function getAllBeaches() {
  try {
    console.log('Fetching all beaches from coast collection...')
    
    const collection = await getCoastCollection()
    
    const beaches = await collection
      .find({})
      .sort({ siteOrder: 1 })
      .toArray()
    
    console.log(`Found ${beaches.length} beaches`)
    
    return beaches
    
  } catch (error) {
    console.error('Failed to get all beaches:', error)
    throw error
  }
}

export async function searchBeaches(query) {
  try {
    console.log(`Searching for: ${query}`)
    
    const collection = await getCoastCollection()
    
    const beaches = await collection
      .find({
        $or: [
          { site: { $regex: query, $options: 'i' } },
          { code: { $regex: query, $options: 'i' } },
          { region: { $regex: query, $options: 'i' } }
        ]
      })
      .toArray()
    
    console.log(`Found ${beaches.length} matching beaches`)
    
    return beaches
    
  } catch (error) {
    console.error('Failed to search beaches:', error)
    throw error
  }
}

export default clientPromise