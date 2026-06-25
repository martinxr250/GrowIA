// localStorage-based plant data management

export interface PlantHistoryEntry {
  timestamp: string
  humidity: number
  light: number
  temperature: number
}

export interface Plant {
  id: string
  name: string
  species: string
  location: string
  zone: string
  image: string // base64 or URL
  humidity: number
  humidityMin: number
  humidityMax: number
  light: number
  lightMin: number
  lightMax: number
  temperature: number
  tempMin: number
  tempMax: number
  humidityStatus: "optimal" | "warning" | "high"
  lightStatus: "optimal" | "warning" | "high"
  temperatureStatus: "optimal" | "warning" | "high"
  lastWatered: string
  autoWatering: boolean
  healthScore: number
  trend: "up" | "down" | "stable"
  careNotes: string
  history: PlantHistoryEntry[]
  wateringHistory: string[] // ISO dates
  createdAt: string
}

export interface Alert {
  id: string
  type: "warning" | "info" | "success"
  plantId: string
  plantName: string
  message: string
  time: string
  priority: "high" | "medium" | "low"
  read: boolean
}

export interface AppSettings {
  notifications: {
    watering: boolean
    temperature: boolean
    dailySummary: boolean
    urgentOnly: boolean
  }
  defaultThresholds: {
    humidityMin: number
    humidityMax: number
    tempMin: number
    tempMax: number
    lightMin: number
    lightMax: number
  }
}

export interface SpeciesInfo {
  name: string
  type: string
  humidityMin: number
  humidityMax: number
  lightMin: number
  lightMax: number
  tempMin: number
  tempMax: number
  water: string
  notes: string
}

const PLANTS_KEY = "growia_plants"
const ALERTS_KEY = "growia_alerts"
const SETTINGS_KEY = "growia_settings"
const SPECIES_KEY = "growia_species"
const LAST_HISTORY_UPDATE_KEY = "growia_last_history_update"
const FIRST_VISIT_KEY = "growia_first_visit"

// Default plants with real images
const defaultPlants: Plant[] = [
  {
    id: "1",
    name: "Monstera Deliciosa",
    species: "Monstera deliciosa",
    location: "Sala de estar",
    zone: "Interior",
    image: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=300&h=300&fit=crop",
    humidity: 68,
    humidityMin: 50,
    humidityMax: 80,
    light: 850,
    lightMin: 400,
    lightMax: 1500,
    temperature: 23,
    tempMin: 18,
    tempMax: 28,
    humidityStatus: "optimal",
    lightStatus: "optimal",
    temperatureStatus: "optimal",
    lastWatered: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    autoWatering: false,
    healthScore: 92,
    trend: "up",
    careNotes: "Prefiere luz indirecta brillante. Regar cuando el sustrato este seco al tacto.",
    history: [], // Will be generated on init
    wateringHistory: [new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()],
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "2",
    name: "Pothos Dorado",
    species: "Epipremnum aureum",
    location: "Oficina",
    zone: "Interior",
    image: "https://images.unsplash.com/photo-1602491453631-e2a5ad90a131?w=300&h=300&fit=crop",
    humidity: 45,
    humidityMin: 40,
    humidityMax: 70,
    light: 420,
    lightMin: 200,
    lightMax: 800,
    temperature: 22,
    tempMin: 15,
    tempMax: 30,
    humidityStatus: "warning",
    lightStatus: "optimal",
    temperatureStatus: "optimal",
    lastWatered: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    autoWatering: false,
    healthScore: 78,
    trend: "down",
    careNotes: "Muy resistente. Tolera poca luz pero crece mejor con luz indirecta.",
    history: [], // Will be generated on init
    wateringHistory: [new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()],
    createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "3",
    name: "Cactus San Pedro",
    species: "Echinopsis pachanoi",
    location: "Balcon",
    zone: "Exterior",
    image: "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=300&h=300&fit=crop",
    humidity: 15,
    humidityMin: 5,
    humidityMax: 30,
    light: 1200,
    lightMin: 800,
    lightMax: 2000,
    temperature: 26,
    tempMin: 10,
    tempMax: 35,
    humidityStatus: "optimal",
    lightStatus: "optimal",
    temperatureStatus: "warning",
    lastWatered: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    autoWatering: false,
    healthScore: 95,
    trend: "up",
    careNotes: "Necesita mucha luz directa. Regar muy poco, solo cuando el sustrato este completamente seco.",
    history: [], // Will be generated on init
    wateringHistory: [new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString()],
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "4",
    name: "Ficus Lyrata",
    species: "Ficus lyrata",
    location: "Dormitorio",
    zone: "Interior",
    image: "https://images.unsplash.com/photo-1545241047-6083a3684587?w=300&h=300&fit=crop",
    humidity: 55,
    humidityMin: 40,
    humidityMax: 65,
    light: 650,
    lightMin: 400,
    lightMax: 1200,
    temperature: 21,
    tempMin: 16,
    tempMax: 26,
    humidityStatus: "optimal",
    lightStatus: "optimal",
    temperatureStatus: "optimal",
    lastWatered: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    autoWatering: false,
    healthScore: 88,
    trend: "up",
    careNotes: "Sensible a cambios de ubicacion. Luz brillante indirecta. No mover frecuentemente.",
    history: [], // Will be generated on init
    wateringHistory: [new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()],
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "5",
    name: "Echeveria Elegans",
    species: "Echeveria elegans",
    location: "Ventana sur",
    zone: "Interior",
    image: "https://images.unsplash.com/photo-1597055181300-e3633a917e67?w=300&h=300&fit=crop",
    humidity: 20,
    humidityMin: 10,
    humidityMax: 35,
    light: 1100,
    lightMin: 600,
    lightMax: 1800,
    temperature: 24,
    tempMin: 12,
    tempMax: 30,
    humidityStatus: "optimal",
    lightStatus: "optimal",
    temperatureStatus: "optimal",
    lastWatered: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    autoWatering: false,
    healthScore: 97,
    trend: "up",
    careNotes: "Suculenta de bajo riego. Mucha luz. Dejar secar completamente entre riegos.",
    history: [], // Will be generated on init
    wateringHistory: [new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()],
    createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "6",
    name: "Calathea Orbifolia",
    species: "Calathea orbifolia",
    location: "Bano",
    zone: "Interior humedo",
    image: "https://images.unsplash.com/photo-1632207691143-643e2a9a9361?w=300&h=300&fit=crop",
    humidity: 72,
    humidityMin: 60,
    humidityMax: 85,
    light: 350,
    lightMin: 150,
    lightMax: 600,
    temperature: 22,
    tempMin: 18,
    tempMax: 27,
    humidityStatus: "optimal",
    lightStatus: "optimal",
    temperatureStatus: "optimal",
    lastWatered: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    autoWatering: false,
    healthScore: 85,
    trend: "up",
    careNotes: "Requiere alta humedad. Luz indirecta baja a media. Usar agua filtrada.",
    history: [], // Will be generated on init
    wateringHistory: [new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()],
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  }
]

// Generate history for default plants with their specific thresholds
function getDefaultPlantsWithHistory(): Plant[] {
  return defaultPlants.map(plant => ({
    ...plant,
    history: generateInitialHistory(
      plant.humidity,
      plant.light,
      plant.temperature,
      plant.humidityMin,
      plant.humidityMax,
      plant.lightMin,
      plant.lightMax,
      plant.tempMin,
      plant.tempMax
    )
  }))
}

const defaultSettings: AppSettings = {
  notifications: {
    watering: true,
    temperature: true,
    dailySummary: false,
    urgentOnly: false
  },
  defaultThresholds: {
    humidityMin: 40,
    humidityMax: 80,
    tempMin: 15,
    tempMax: 30,
    lightMin: 300,
    lightMax: 1500
  }
}

// Default species library (seeded into storage so it can be edited by the user)
const defaultSpecies: SpeciesInfo[] = [
  { name: "Monstera deliciosa", type: "Tropical", humidityMin: 50, humidityMax: 80, lightMin: 400, lightMax: 1500, tempMin: 18, tempMax: 28, water: "Moderado", notes: "Luz indirecta brillante. Regar cuando el sustrato este seco al tacto. Le gusta la humedad ambiental alta." },
  { name: "Echeveria elegans", type: "Suculenta", humidityMin: 10, humidityMax: 35, lightMin: 600, lightMax: 1800, tempMin: 12, tempMax: 30, water: "Muy bajo", notes: "Mucha luz directa. Dejar secar completamente el sustrato entre riegos. Evitar el exceso de agua." },
  { name: "Calathea orbifolia", type: "Tropical", humidityMin: 60, humidityMax: 85, lightMin: 150, lightMax: 600, tempMin: 18, tempMax: 27, water: "Frecuente", notes: "Requiere alta humedad y luz indirecta baja a media. Usar agua filtrada o de lluvia." },
  { name: "Epipremnum aureum", type: "Tropical", humidityMin: 40, humidityMax: 70, lightMin: 200, lightMax: 800, tempMin: 15, tempMax: 30, water: "Moderado", notes: "Muy resistente. Tolera poca luz pero crece mejor con luz indirecta. Ideal para principiantes." },
  { name: "Ficus lyrata", type: "Arbol", humidityMin: 40, humidityMax: 65, lightMin: 400, lightMax: 1200, tempMin: 16, tempMax: 26, water: "Moderado", notes: "Sensible a cambios de ubicacion. Luz brillante indirecta. No mover con frecuencia." },
  { name: "Echinopsis pachanoi", type: "Cactus", humidityMin: 5, humidityMax: 30, lightMin: 800, lightMax: 2000, tempMin: 10, tempMax: 35, water: "Muy bajo", notes: "Necesita mucha luz directa. Regar muy poco, solo cuando el sustrato este completamente seco." },
  { name: "Sansevieria trifasciata", type: "Suculenta", humidityMin: 20, humidityMax: 50, lightMin: 100, lightMax: 1000, tempMin: 15, tempMax: 32, water: "Bajo", notes: "Extremadamente resistente. Tolera sombra y sequia. Regar poco, sobre todo en invierno." },
  { name: "Philodendron hederaceum", type: "Tropical", humidityMin: 40, humidityMax: 70, lightMin: 200, lightMax: 600, tempMin: 16, tempMax: 28, water: "Moderado", notes: "Trepadora de interior facil de cuidar. Luz indirecta media. Mantener el sustrato ligeramente humedo." }
]

// Generate initial history data for the past 7 days with entries every 2 hours
// Includes occasional threshold violations to demonstrate alerts
function generateInitialHistory(
  baseHumidity: number, 
  baseLight: number, 
  baseTemp: number,
  humidityMin: number = 30,
  humidityMax: number = 80,
  lightMin: number = 200,
  lightMax: number = 1500,
  tempMin: number = 15,
  tempMax: number = 30
): PlantHistoryEntry[] {
  const history: PlantHistoryEntry[] = []
  const now = new Date()
  
  // Generate 84 entries (7 days * 12 entries per day at 2-hour intervals)
  for (let i = 83; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 2 * 60 * 60 * 1000)
    const hour = timestamp.getHours()
    const day = timestamp.getDay()
    
    // Simulate realistic sensor variations with occasional threshold violations
    // About 15% chance of going outside thresholds
    const shouldViolateHumidity = Math.random() < 0.15
    const shouldViolateTemp = Math.random() < 0.10
    
    let humidityVariation = (Math.random() - 0.5) * 20
    if (shouldViolateHumidity) {
      // Force outside threshold (either too low or too high)
      humidityVariation = Math.random() < 0.7 
        ? -(baseHumidity - humidityMin + 5 + Math.random() * 10)  // Too low
        : (humidityMax - baseHumidity + 5 + Math.random() * 10)   // Too high
    }
    
    // Light varies with time of day (low at night, high during day)
    let lightVariation = hour >= 6 && hour <= 18 
      ? (Math.random() - 0.3) * 300 
      : -baseLight * 0.8 + (Math.random() * 30)
    
    let tempVariation = (Math.random() - 0.5) * 5
    if (shouldViolateTemp) {
      // Force outside threshold
      tempVariation = Math.random() < 0.5 
        ? -(baseTemp - tempMin + 2 + Math.random() * 3)   // Too cold
        : (tempMax - baseTemp + 2 + Math.random() * 3)    // Too hot
    }
    
    // Add seasonal/daily patterns (humidity drops over days without watering)
    const daysSinceStart = Math.floor(i / 12)
    const humidityDecay = daysSinceStart * 2 // Loses ~2% humidity per day
    
    history.push({
      timestamp: timestamp.toISOString(),
      humidity: Math.max(5, Math.min(95, Math.round(baseHumidity + humidityVariation - humidityDecay / 7))),
      light: Math.max(0, Math.round(baseLight + lightVariation)),
      temperature: Math.max(5, Math.min(40, Math.round((baseTemp + tempVariation) * 10) / 10))
    })
  }
  
  return history
}

// Initialize storage with default data if empty
export function initializeStorage(): void {
  if (typeof window === "undefined") return
  
  if (!localStorage.getItem(PLANTS_KEY)) {
    const plantsWithHistory = getDefaultPlantsWithHistory()
    localStorage.setItem(PLANTS_KEY, JSON.stringify(plantsWithHistory))
  }
  
  if (!localStorage.getItem(ALERTS_KEY)) {
    const initialAlerts: Alert[] = [
      {
        id: "1",
        type: "warning",
        plantId: "2",
        plantName: "Pothos Dorado",
        message: "Humedad del suelo baja (45%). Se recomienda regar pronto.",
        time: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        priority: "high",
        read: false
      },
      {
        id: "2",
        type: "warning",
        plantId: "3",
        plantName: "Cactus San Pedro",
        message: "Temperatura elevada (26C). Considera mover a zona con sombra.",
        time: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        priority: "medium",
        read: false
      },
      {
        id: "3",
        type: "success",
        plantId: "1",
        plantName: "Monstera Deliciosa",
        message: "Riego manual registrado. Proximo riego estimado: En 3 dias.",
        time: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        priority: "low",
        read: true
      }
    ]
    localStorage.setItem(ALERTS_KEY, JSON.stringify(initialAlerts))
  }
  
  if (!localStorage.getItem(SETTINGS_KEY)) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(defaultSettings))
  }

  if (!localStorage.getItem(SPECIES_KEY)) {
    localStorage.setItem(SPECIES_KEY, JSON.stringify(defaultSpecies))
  }

  if (!localStorage.getItem(LAST_HISTORY_UPDATE_KEY)) {
    localStorage.setItem(LAST_HISTORY_UPDATE_KEY, new Date().toISOString())
  }

  if (!localStorage.getItem(FIRST_VISIT_KEY)) {
    localStorage.setItem(FIRST_VISIT_KEY, new Date().toISOString())
  }
}

// True only the very first time the site is opened in this browser.
export function isFirstVisit(): boolean {
  if (typeof window === "undefined") return false
  return !localStorage.getItem(FIRST_VISIT_KEY)
}

// ISO timestamp of when monitoring first started in this browser (set on the
// first visit), or null if it hasn't started yet.
export function getMonitoringStart(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem(FIRST_VISIT_KEY)
}

// Kick off the sensor-monitoring "logger". Call this the moment the user enters
// the site (not just when they open the demo): on the first visit it seeds the
// demo data and stamps the start time; on later visits it backfills the readings
// that should have been captured while the app was closed, so the history behaves
// like an always-on IoT device that has been running since the first visit.
export function bootstrapMonitoring(): { firstVisit: boolean } {
  if (typeof window === "undefined") return { firstVisit: false }
  const firstVisit = isFirstVisit()
  initializeStorage()
  updateAllPlantsHistory()
  return { firstVisit }
}

// Plants CRUD
export function getPlants(): Plant[] {
  if (typeof window === "undefined") return defaultPlants
  const data = localStorage.getItem(PLANTS_KEY)
  return data ? JSON.parse(data) : defaultPlants
}

export function getPlant(id: string): Plant | undefined {
  const plants = getPlants()
  return plants.find(p => p.id === id)
}

export function savePlants(plants: Plant[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem(PLANTS_KEY, JSON.stringify(plants))
}

export function addPlant(plant: Omit<Plant, "id" | "history" | "wateringHistory" | "createdAt" | "healthScore" | "trend">): Plant {
  const plants = getPlants()
  const newPlant: Plant = {
    ...plant,
    id: generateId(),
    history: generateInitialHistory(plant.humidity, plant.light, plant.temperature),
    wateringHistory: [],
    createdAt: new Date().toISOString(),
    healthScore: 85,
    trend: "stable"
  }
  plants.push(newPlant)
  savePlants(plants)
  return newPlant
}

export function updatePlant(id: string, updates: Partial<Plant>): Plant | null {
  const plants = getPlants()
  const index = plants.findIndex(p => p.id === id)
  if (index === -1) return null
  
  plants[index] = { ...plants[index], ...updates }
  savePlants(plants)
  return plants[index]
}

export function deletePlant(id: string): boolean {
  const plants = getPlants()
  const filtered = plants.filter(p => p.id !== id)
  if (filtered.length === plants.length) return false
  savePlants(filtered)
  return true
}

// Register watering
export function registerWatering(plantId: string): Plant | null {
  const plants = getPlants()
  const index = plants.findIndex(p => p.id === plantId)
  if (index === -1) return null
  
  const now = new Date().toISOString()
  plants[index].lastWatered = now
  plants[index].wateringHistory.push(now)
  
  // Update humidity to a higher value after watering
  plants[index].humidity = Math.min(plants[index].humidityMax, plants[index].humidity + 25)
  plants[index].humidityStatus = "optimal"
  
  // Recalculate health score
  plants[index].healthScore = calculateHealthScore(plants[index])
  plants[index].trend = "up"
  
  savePlants(plants)
  
  // Add success alert
  addAlert({
    type: "success",
    plantId,
    plantName: plants[index].name,
    message: `Riego registrado. Humedad actualizada a ${plants[index].humidity}%.`,
    priority: "low"
  })
  
  return plants[index]
}

// Update thresholds
export function updateThresholds(
  plantId: string, 
  thresholds: {
    humidityMin?: number
    humidityMax?: number
    lightMin?: number
    lightMax?: number
    tempMin?: number
    tempMax?: number
  }
): Plant | null {
  const plants = getPlants()
  const index = plants.findIndex(p => p.id === plantId)
  if (index === -1) return null
  
  if (thresholds.humidityMin !== undefined) plants[index].humidityMin = thresholds.humidityMin
  if (thresholds.humidityMax !== undefined) plants[index].humidityMax = thresholds.humidityMax
  if (thresholds.lightMin !== undefined) plants[index].lightMin = thresholds.lightMin
  if (thresholds.lightMax !== undefined) plants[index].lightMax = thresholds.lightMax
  if (thresholds.tempMin !== undefined) plants[index].tempMin = thresholds.tempMin
  if (thresholds.tempMax !== undefined) plants[index].tempMax = thresholds.tempMax
  
  // Recalculate statuses
  plants[index] = recalculateStatus(plants[index])
  
  savePlants(plants)
  return plants[index]
}

// Recalculate sensor status based on thresholds
function recalculateStatus(plant: Plant): Plant {
  // Humidity status
  if (plant.humidity < plant.humidityMin) {
    plant.humidityStatus = "warning"
  } else if (plant.humidity > plant.humidityMax) {
    plant.humidityStatus = "high"
  } else {
    plant.humidityStatus = "optimal"
  }
  
  // Light status
  if (plant.light < plant.lightMin) {
    plant.lightStatus = "warning"
  } else if (plant.light > plant.lightMax) {
    plant.lightStatus = "high"
  } else {
    plant.lightStatus = "optimal"
  }
  
  // Temperature status
  if (plant.temperature < plant.tempMin) {
    plant.temperatureStatus = "warning"
  } else if (plant.temperature > plant.tempMax) {
    plant.temperatureStatus = "high"
  } else {
    plant.temperatureStatus = "optimal"
  }
  
  plant.healthScore = calculateHealthScore(plant)
  
  return plant
}

function calculateHealthScore(plant: Plant): number {
  let score = 100
  
  // Humidity impact
  if (plant.humidityStatus !== "optimal") score -= 15
  
  // Light impact
  if (plant.lightStatus !== "optimal") score -= 10
  
  // Temperature impact
  if (plant.temperatureStatus !== "optimal") score -= 20
  
  // Days since watering penalty (if humidity is low)
  const daysSinceWatering = Math.floor((Date.now() - new Date(plant.lastWatered).getTime()) / (24 * 60 * 60 * 1000))
  if (daysSinceWatering > 7 && plant.humidityStatus === "warning") score -= 10
  
  return Math.max(0, Math.min(100, score))
}

// Add history entry for a plant (simulating sensor readings every 2 hours)
// More aggressive variations to trigger alerts
export function addHistoryEntry(plantId: string, forceVariation: boolean = false): Plant | null {
  const plants = getPlants()
  const index = plants.findIndex(p => p.id === plantId)
  if (index === -1) return null
  
  const plant = plants[index]
  const now = new Date()
  const hour = now.getHours()
  
  // More aggressive variations that can trigger alerts
  // 25% chance of going outside thresholds when forceVariation is true
  const shouldViolate = forceVariation ? Math.random() < 0.25 : Math.random() < 0.10
  
  let humidityChange = plant.humidity > plant.humidityMin ? -Math.random() * 5 : Math.random() * 3
  if (shouldViolate && Math.random() < 0.6) {
    // Force humidity to go low (more common issue)
    humidityChange = -(plant.humidity - plant.humidityMin + 3 + Math.random() * 8)
  }
  
  const lightVariation = hour >= 6 && hour <= 18 
    ? (Math.random() - 0.3) * 150 
    : -plant.light * 0.6
  
  let tempChange = (Math.random() - 0.5) * 3
  if (shouldViolate && Math.random() < 0.4) {
    // Force temperature outside threshold
    tempChange = Math.random() < 0.5 
      ? -(plant.temperature - plant.tempMin + 2 + Math.random() * 4)
      : (plant.tempMax - plant.temperature + 2 + Math.random() * 4)
  }
  
  const newEntry: PlantHistoryEntry = {
    timestamp: now.toISOString(),
    humidity: Math.max(5, Math.min(95, Math.round(plant.humidity + humidityChange))),
    light: Math.max(0, Math.round(plant.light + lightVariation)),
    temperature: Math.max(5, Math.min(40, Math.round((plant.temperature + tempChange) * 10) / 10))
  }
  
  // Update current values
  plant.humidity = newEntry.humidity
  plant.light = newEntry.light
  plant.temperature = newEntry.temperature
  
  // Add to history (keep last 168 entries = 14 days)
  plant.history.push(newEntry)
  if (plant.history.length > 168) {
    plant.history = plant.history.slice(-168)
  }
  
  // Recalculate status
  plants[index] = recalculateStatus(plant)
  
  // Check if alerts are needed based on new status
  if (plants[index].humidityStatus === "warning") {
    addAlert({
      type: "warning",
      plantId: plant.id,
      plantName: plant.name,
      message: `Humedad baja (${plants[index].humidity}%). Considera regar pronto.`,
      priority: "high"
    })
  } else if (plants[index].humidityStatus === "high") {
    addAlert({
      type: "warning",
      plantId: plant.id,
      plantName: plant.name,
      message: `Humedad muy alta (${plants[index].humidity}%). Riesgo de pudricion.`,
      priority: "medium"
    })
  }
  
  if (plants[index].temperatureStatus === "warning") {
    addAlert({
      type: "warning",
      plantId: plant.id,
      plantName: plant.name,
      message: `Temperatura baja (${plants[index].temperature}C). Mover a lugar mas calido.`,
      priority: "high"
    })
  } else if (plants[index].temperatureStatus === "high") {
    addAlert({
      type: "warning",
      plantId: plant.id,
      plantName: plant.name,
      message: `Temperatura alta (${plants[index].temperature}C). Mover a lugar mas fresco.`,
      priority: "high"
    })
  }
  
  if (plants[index].lightStatus === "warning") {
    addAlert({
      type: "info",
      plantId: plant.id,
      plantName: plant.name,
      message: `Luz insuficiente (${plants[index].light} lux). Considera reubicar.`,
      priority: "medium"
    })
  }
  
  // Update trend based on health score change
  const oldHealth = plant.healthScore
  if (plants[index].healthScore > oldHealth) {
    plants[index].trend = "up"
  } else if (plants[index].healthScore < oldHealth) {
    plants[index].trend = "down"
  } else {
    plants[index].trend = "stable"
  }
  
  savePlants(plants)
  return plants[index]
}

// Simulate history update for demo (more aggressive, always runs)
export function simulateHistoryUpdate(): void {
  const plants = getPlants()
  plants.forEach(plant => {
    addHistoryEntry(plant.id, true)
  })
}

// Backfill the readings that should have been captured while the app was closed,
// based on the real time elapsed since the last update. This lets the monitoring
// behave like an always-on logger that has been running since the first visit,
// instead of only recording while the demo tab is open. Runs in a single pass
// (one read / one write) and intentionally does NOT emit alerts, so returning
// after a long absence doesn't flood the alert feed with historical readings.
export function updateAllPlantsHistory(): void {
  if (typeof window === "undefined") return

  const lastUpdateStr = localStorage.getItem(LAST_HISTORY_UPDATE_KEY)
  const now = new Date()

  if (!lastUpdateStr) {
    localStorage.setItem(LAST_HISTORY_UPDATE_KEY, now.toISOString())
    return
  }

  const TWO_HOURS_MS = 2 * 60 * 60 * 1000
  const lastUpdate = new Date(lastUpdateStr).getTime()
  let missedSlots = Math.floor((now.getTime() - lastUpdate) / TWO_HOURS_MS)

  // Nothing to do until at least one 2-hour slot has elapsed.
  if (missedSlots < 1) return

  // Cap to the history window (168 entries = 14 days) so a long absence can't
  // generate an unbounded number of readings.
  missedSlots = Math.min(missedSlots, 168)

  const plants = getPlants()
  plants.forEach(plant => {
    for (let i = 1; i <= missedSlots; i++) {
      const timestamp = new Date(lastUpdate + i * TWO_HOURS_MS)
      const hour = timestamp.getHours()

      // Soil slowly dries out; light follows the day/night cycle; temperature
      // drifts with a small random walk around the current value.
      const humidityChange = plant.humidity > plant.humidityMin ? -Math.random() * 4 : Math.random() * 3
      const lightVariation = hour >= 6 && hour <= 18 ? (Math.random() - 0.3) * 150 : -plant.light * 0.6
      const tempChange = (Math.random() - 0.5) * 3

      plant.humidity = Math.max(5, Math.min(95, Math.round(plant.humidity + humidityChange)))
      plant.light = Math.max(0, Math.round(plant.light + lightVariation))
      plant.temperature = Math.max(5, Math.min(40, Math.round((plant.temperature + tempChange) * 10) / 10))

      plant.history.push({
        timestamp: timestamp.toISOString(),
        humidity: plant.humidity,
        light: plant.light,
        temperature: plant.temperature
      })
    }

    if (plant.history.length > 168) {
      plant.history = plant.history.slice(-168)
    }
  })

  // Refresh statuses/health for the final (current) values, then persist once.
  const updated = plants.map(plant => recalculateStatus(plant))
  savePlants(updated)
  localStorage.setItem(LAST_HISTORY_UPDATE_KEY, now.toISOString())
}

// Alerts
// Generate a collision-resistant unique id. Date.now() alone collides when many
// records are created in the same millisecond (e.g. several alerts during one
// history tick), which produced duplicate React keys.
function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function getAlerts(): Alert[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(ALERTS_KEY)
  if (!data) return []
  const alerts: Alert[] = JSON.parse(data)
  // Drop any legacy duplicate ids so React keys stay unique
  const seen = new Set<string>()
  return alerts.filter(a => {
    if (seen.has(a.id)) return false
    seen.add(a.id)
    return true
  })
}

export function addAlert(alert: Omit<Alert, "id" | "time" | "read">): Alert {
  const alerts = getAlerts()
  const newAlert: Alert = {
    ...alert,
    id: generateId(),
    time: new Date().toISOString(),
    read: false
  }
  alerts.unshift(newAlert)
  
  // Keep only last 50 alerts
  if (alerts.length > 50) {
    alerts.splice(50)
  }
  
  localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts))
  return newAlert
}

export function markAlertRead(id: string): void {
  const alerts = getAlerts()
  const index = alerts.findIndex(a => a.id === id)
  if (index !== -1) {
    alerts[index].read = true
    localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts))
  }
}

export function markAllAlertsRead(): void {
  const alerts = getAlerts()
  alerts.forEach(a => a.read = true)
  localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts))
}

export function deleteAlert(id: string): void {
  const alerts = getAlerts().filter(a => a.id !== id)
  localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts))
}

// Settings
export function getSettings(): AppSettings {
  if (typeof window === "undefined") return defaultSettings
  const data = localStorage.getItem(SETTINGS_KEY)
  return data ? JSON.parse(data) : defaultSettings
}

export function updateSettings(updates: Partial<AppSettings>): AppSettings {
  const settings = getSettings()
  const newSettings = {
    ...settings,
    ...updates,
    notifications: {
      ...settings.notifications,
      ...(updates.notifications || {})
    },
    defaultThresholds: {
      ...settings.defaultThresholds,
      ...(updates.defaultThresholds || {})
    }
  }
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings))
  return newSettings
}

// Species library
export function getSpecies(): SpeciesInfo[] {
  if (typeof window === "undefined") return defaultSpecies
  const data = localStorage.getItem(SPECIES_KEY)
  return data ? JSON.parse(data) : defaultSpecies
}

export function saveSpecies(species: SpeciesInfo[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem(SPECIES_KEY, JSON.stringify(species))
}

export function updateSpecies(name: string, updates: Partial<SpeciesInfo>): SpeciesInfo[] {
  const species = getSpecies()
  const index = species.findIndex(s => s.name === name)
  if (index !== -1) {
    species[index] = { ...species[index], ...updates }
    saveSpecies(species)
  }
  return species
}

// Reset all data
export function resetAllData(): void {
  if (typeof window === "undefined") return
  localStorage.removeItem(PLANTS_KEY)
  localStorage.removeItem(ALERTS_KEY)
  localStorage.removeItem(SETTINGS_KEY)
  localStorage.removeItem(SPECIES_KEY)
  localStorage.removeItem(LAST_HISTORY_UPDATE_KEY)
  initializeStorage()
}

// Convert image file to base64
export function imageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// Format relative time
export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
  if (diffMins < 1) return "Ahora"
  if (diffMins < 60) return `Hace ${diffMins} min`
  if (diffHours < 24) return `Hace ${diffHours}h`
  if (diffDays === 1) return "Ayer"
  if (diffDays < 7) return `Hace ${diffDays} dias`
  return date.toLocaleDateString("es-AR")
}

// Calculate next watering estimate
export function calculateNextWatering(plant: Plant): string {
  const lastWatered = new Date(plant.lastWatered)
  const now = new Date()
  const daysSinceWatering = Math.floor((now.getTime() - lastWatered.getTime()) / (24 * 60 * 60 * 1000))
  
  // Estimate based on plant type and humidity
  let wateringInterval = 7 // default
  
  if (plant.species.toLowerCase().includes("cactus") || plant.species.toLowerCase().includes("echeveria") || plant.species.toLowerCase().includes("suculenta")) {
    wateringInterval = 14
  } else if (plant.species.toLowerCase().includes("calathea") || plant.zone === "Interior humedo") {
    wateringInterval = 3
  } else if (plant.species.toLowerCase().includes("monstera") || plant.species.toLowerCase().includes("ficus")) {
    wateringInterval = 5
  }
  
  const daysUntilWatering = wateringInterval - daysSinceWatering
  
  if (daysUntilWatering <= 0) return "Hoy"
  if (daysUntilWatering === 1) return "Manana"
  return `En ${daysUntilWatering} dias`
}

// Export plants data to PDF
export async function exportToPDF(): Promise<void> {
  if (typeof window === "undefined") {
    throw new Error("exportToPDF must be run in the browser")
  }

  const { jsPDF } = await import("jspdf/dist/jspdf.es.min.js")
  
  const plants = getPlants()
  const doc = new jsPDF()
  
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 15
  let yPos = 20
  
  // Title
  doc.setFontSize(22)
  doc.setFont("helvetica", "bold")
  doc.text("Reporte Growia", pageWidth / 2, yPos, { align: "center" })
  yPos += 10
  
  // Date
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text(`Generado: ${new Date().toLocaleString("es-AR")}`, pageWidth / 2, yPos, { align: "center" })
  yPos += 15
  
  // Summary
  const totalPlants = plants.length
  const healthyPlants = plants.filter(p => p.healthScore >= 80).length
  const needAttention = plants.filter(p => p.healthScore < 70).length
  const avgHealth = Math.round(plants.reduce((sum, p) => sum + p.healthScore, 0) / totalPlants)
  
  doc.setFillColor(240, 247, 240)
  doc.roundedRect(margin, yPos, pageWidth - margin * 2, 25, 3, 3, "F")
  
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("Resumen General", margin + 5, yPos + 8)
  
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text(`Total plantas: ${totalPlants}  |  Saludables: ${healthyPlants}  |  Requieren atencion: ${needAttention}  |  Salud promedio: ${avgHealth}%`, margin + 5, yPos + 18)
  yPos += 35
  
  // Plants details
  for (let i = 0; i < plants.length; i++) {
    const plant = plants[i]
    
    // Check if we need a new page
    if (yPos > 250) {
      doc.addPage()
      yPos = 20
    }
    
    // Plant card background
    const cardHeight = 55
    doc.setFillColor(250, 250, 250)
    doc.roundedRect(margin, yPos, pageWidth - margin * 2, cardHeight, 3, 3, "F")
    
    // Plant name and species
    doc.setFontSize(14)
    doc.setFont("helvetica", "bold")
    doc.text(plant.name, margin + 5, yPos + 10)
    
    doc.setFontSize(9)
    doc.setFont("helvetica", "italic")
    doc.setTextColor(100, 100, 100)
    doc.text(plant.species, margin + 5, yPos + 17)
    doc.setTextColor(0, 0, 0)
    
    // Location and zone
    doc.setFont("helvetica", "normal")
    doc.text(`Ubicacion: ${plant.location} (${plant.zone})`, margin + 5, yPos + 25)
    
    // Health score with color
    const healthColor = plant.healthScore >= 80 ? [34, 139, 34] : plant.healthScore >= 60 ? [255, 165, 0] : [220, 20, 60]
    doc.setFillColor(healthColor[0], healthColor[1], healthColor[2])
    doc.circle(pageWidth - margin - 20, yPos + 12, 8, "F")
    doc.setFontSize(10)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(255, 255, 255)
    doc.text(`${plant.healthScore}`, pageWidth - margin - 20, yPos + 14, { align: "center" })
    doc.setTextColor(0, 0, 0)
    
    // Sensor readings
    doc.setFontSize(9)
    doc.setFont("helvetica", "normal")
    
    const humidityStatus = plant.humidityStatus === "optimal" ? "OK" : plant.humidityStatus === "warning" ? "BAJO" : "ALTO"
    const lightStatus = plant.lightStatus === "optimal" ? "OK" : plant.lightStatus === "warning" ? "BAJO" : "ALTO"
    const tempStatus = plant.temperatureStatus === "optimal" ? "OK" : plant.temperatureStatus === "warning" ? "BAJO" : "ALTO"
    
    doc.text(`Humedad: ${plant.humidity}% (${humidityStatus}) [${plant.humidityMin}-${plant.humidityMax}%]`, margin + 5, yPos + 35)
    doc.text(`Luz: ${plant.light} lux (${lightStatus}) [${plant.lightMin}-${plant.lightMax}]`, margin + 5, yPos + 42)
    doc.text(`Temp: ${plant.temperature}C (${tempStatus}) [${plant.tempMin}-${plant.tempMax}C]`, margin + 5, yPos + 49)
    
    // Last watered
    const lastWateredDate = new Date(plant.lastWatered).toLocaleDateString("es-AR")
    doc.text(`Ultimo riego: ${lastWateredDate}`, pageWidth - margin - 55, yPos + 35)
    doc.text(`Proximo: ${calculateNextWatering(plant)}`, pageWidth - margin - 55, yPos + 42)
    
    yPos += cardHeight + 8
  }

  // History section: the sensor data captured automatically every 5 minutes
  const pageHeight = doc.internal.pageSize.getHeight()
  doc.addPage()
  yPos = 20
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(16)
  doc.setFont("helvetica", "bold")
  doc.text("Historial de sensores", margin, yPos)
  yPos += 7
  doc.setFontSize(9)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(120, 120, 120)
  doc.text("Lecturas registradas automaticamente cada 5 minutos", margin, yPos)
  doc.setTextColor(0, 0, 0)
  yPos += 12

  const historyCount = 24 // last ~readings per plant
  for (const plant of plants) {
    if (yPos > pageHeight - 40) {
      doc.addPage()
      yPos = 20
    }

    doc.setFontSize(12)
    doc.setFont("helvetica", "bold")
    doc.text(plant.name, margin, yPos)
    yPos += 6

    // Table header
    doc.setFontSize(8)
    doc.setFont("helvetica", "bold")
    doc.setFillColor(240, 240, 240)
    doc.rect(margin, yPos - 4, pageWidth - margin * 2, 6, "F")
    doc.text("Fecha", margin + 2, yPos)
    doc.text("Humedad", margin + 95, yPos)
    doc.text("Luz", margin + 130, yPos)
    doc.text("Temp", margin + 160, yPos)
    yPos += 7

    doc.setFont("helvetica", "normal")
    const entries = plant.history.slice(-historyCount).reverse()
    for (const e of entries) {
      if (yPos > pageHeight - 15) {
        doc.addPage()
        yPos = 20
      }
      doc.text(new Date(e.timestamp).toLocaleString("es-AR"), margin + 2, yPos)
      doc.text(`${e.humidity}%`, margin + 95, yPos)
      doc.text(`${e.light}`, margin + 130, yPos)
      doc.text(`${e.temperature}C`, margin + 160, yPos)
      yPos += 5
    }
    yPos += 10
  }

  // Footer
  doc.setFontSize(8)
  doc.setTextColor(150, 150, 150)
  doc.text("Generado por Growia - Sistema de cuidado inteligente de plantas", pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: "center" })

  // Save
  doc.save(`growia-reporte-${new Date().toISOString().split("T")[0]}.pdf`)
}

// Extract current data for all plants right now and add history entries
export function extractAndRecordNow(): void {
  if (typeof window === "undefined") return
  const plants = getPlants()
  plants.forEach(p => addHistoryEntry(p.id))
  localStorage.setItem(LAST_HISTORY_UPDATE_KEY, new Date().toISOString())
}

// Export history (metrics) of a single plant to PDF
export async function exportPlantHistoryPDF(plantId: string, lastN: number = 48): Promise<void> {
  if (typeof window === "undefined") {
    throw new Error("exportPlantHistoryPDF must be run in the browser")
  }

  const plant = getPlant(plantId)
  if (!plant) throw new Error("Planta no encontrada")

  const { jsPDF } = await import("jspdf/dist/jspdf.es.min.js")
  const doc = new jsPDF({ unit: "pt" })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 40
  let y = 50

  doc.setFontSize(18)
  doc.text(`Historial - ${plant.name}`, pageWidth / 2, y, { align: "center" })
  y += 20
  doc.setFontSize(10)
  doc.text(`Generado: ${new Date().toLocaleString("es-AR")}`, pageWidth / 2, y, { align: "center" })
  y += 25

  // Table header
  doc.setFontSize(11)
  doc.setFillColor(240, 240, 240)
  doc.rect(margin, y - 12, pageWidth - margin * 2, 18, "F")
  doc.text("Fecha", margin + 5, y)
  doc.text("Humedad (%)", margin + 160, y)
  doc.text("Luz (lux)", margin + 300, y)
  doc.text("Temp (C)", margin + 420, y)
  y += 18

  const entries = plant.history.slice(-lastN).reverse()
  doc.setFontSize(10)
  for (const e of entries) {
    if (y > doc.internal.pageSize.getHeight() - 60) {
      doc.addPage()
      y = 50
    }
    const dateStr = new Date(e.timestamp).toLocaleString("es-AR")
    doc.text(dateStr, margin + 5, y)
    doc.text(String(e.humidity), margin + 160, y)
    doc.text(String(e.light), margin + 300, y)
    doc.text(String(e.temperature), margin + 420, y)
    y += 14
  }

  doc.save(`${plant.name.replace(/\s+/g, "_")}_historial.pdf`)
}
