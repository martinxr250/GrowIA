"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import Image from "next/image"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from "recharts"
import {
  Droplets,
  Sun,
  Thermometer,
  Leaf,
  Bell,
  Settings,
  ArrowLeft,
  Plus,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  Zap,
  History,
  ChevronRight,
  Home,
  LayoutGrid,
  BookOpen,
  Filter,
  Search,
  MapPin,
  Sliders,
  Info,
  X,
  Check,
  Upload,
  Trash2,
  RefreshCw,
  ChevronDown,
  FileText
} from "lucide-react"
import {
  type Plant,
  type Alert,
  type AppSettings,
  type SpeciesInfo,
  bootstrapMonitoring,
  getMonitoringStart,
  getPlants,
  addPlant,
  updatePlant,
  deletePlant,
  registerWatering,
  updateThresholds,
  getAlerts,
  markAllAlertsRead,
  deleteAlert,
  getSettings,
  updateSettings,
  getSpecies,
  updateSpecies,
  resetAllData,
  imageToBase64,
  formatRelativeTime,
  calculateNextWatering,
  updateAllPlantsHistory,
  extractAndRecordNow,
  exportPlantHistoryPDF,
  exportToPDF
} from "@/lib/plant-storage"

interface AppDemoProps {
  onBack: () => void
}

const zones = [
  { id: "all", name: "Todas" },
  { id: "interior", name: "Interior" },
  { id: "exterior", name: "Exterior" },
  { id: "humedo", name: "Interior humedo" }
]

type TabType = "dashboard" | "plants" | "alerts" | "insights" | "library" | "settings"

export function AppDemo({ onBack }: AppDemoProps) {
  const [plants, setPlants] = useState<Plant[]>([])
  const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null)
  const [activeTab, setActiveTab] = useState<TabType>("dashboard")
  const [selectedZone, setSelectedZone] = useState("all")
  const [showPlantDetail, setShowPlantDetail] = useState(false)
  const [showAddPlant, setShowAddPlant] = useState(false)
  const [showThresholdEditor, setShowThresholdEditor] = useState(false)
  const [showSpeciesDetail, setShowSpeciesDetail] = useState(false)
  const [showSpeciesEdit, setShowSpeciesEdit] = useState(false)
  const [speciesList, setSpeciesList] = useState<SpeciesInfo[]>([])
  const [selectedSpecies, setSelectedSpecies] = useState<SpeciesInfo | null>(null)
  const [addPlantInitialSpecies, setAddPlantInitialSpecies] = useState("")
  // When the threshold editor is opened from the plant detail, return to it on close
  const [reopenDetailAfterThreshold, setReopenDetailAfterThreshold] = useState(false)

  // Modal helpers to ensure only one modal is open at a time
  const closeAllModals = () => {
    setShowAddPlant(false)
    setShowPlantDetail(false)
    setShowThresholdEditor(false)
    setShowSpeciesDetail(false)
    setShowSpeciesEdit(false)
    setReopenDetailAfterThreshold(false)
  }

  const openModal = (name: "addPlant" | "plantDetail" | "thresholdEditor" | "speciesDetail" | "speciesEdit") => {
    closeAllModals()
    if (name === "addPlant") setShowAddPlant(true)
    if (name === "plantDetail") setShowPlantDetail(true)
    if (name === "thresholdEditor") setShowThresholdEditor(true)
    if (name === "speciesDetail") setShowSpeciesDetail(true)
    if (name === "speciesEdit") setShowSpeciesEdit(true)
  }

  // Open the add-plant modal, optionally pre-filled from a species
  const openAddPlant = (initialSpecies = "") => {
    setAddPlantInitialSpecies(initialSpecies)
    openModal('addPlant')
  }
  const [alertFilter, setAlertFilter] = useState<"all" | "high" | "unread">("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [historyView, setHistoryView] = useState<"humidity" | "light" | "temperature" | "all">("all")
  const historyUpdateRef = useRef<NodeJS.Timeout | null>(null)
  // When monitoring first started (ISO) and a ticking "now" to drive the live uptime.
  const [monitoringStart, setMonitoringStart] = useState<string | null>(null)
  const [nowTs, setNowTs] = useState(() => Date.now())

  // Initialize storage and load data
  useEffect(() => {
    // Idempotent: seeds data on first visit and backfills any readings missed
    // while the app was closed. page.tsx already runs this on first site entry,
    // but we keep it here so the demo also works if rendered on its own.
    bootstrapMonitoring()
    setMonitoringStart(getMonitoringStart())
    refreshData()

    // Live capture while the demo tab is open: record a reading every 5 minutes.
    const historyInterval = setInterval(() => {
      extractAndRecordNow()
      refreshData()
    }, 5 * 60 * 1000) // 5 minutes

    // Browsers throttle/pause setInterval in background tabs, so catch up the
    // readings missed while away whenever the user returns to the tab.
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        updateAllPlantsHistory()
        refreshData()
      }
    }
    document.addEventListener("visibilitychange", handleVisibility)

    return () => {
      clearInterval(historyInterval)
      document.removeEventListener("visibilitychange", handleVisibility)
      if (historyUpdateRef.current) {
        clearTimeout(historyUpdateRef.current)
      }
    }
  }, [])

  // Tick every second so the "monitoring on" uptime counter stays live.
  useEffect(() => {
    const tick = setInterval(() => setNowTs(Date.now()), 1000)
    return () => clearInterval(tick)
  }, [])

  const refreshData = useCallback(() => {
    const loadedPlants = getPlants()
    setPlants(loadedPlants)
    if (!selectedPlant && loadedPlants.length > 0) {
      setSelectedPlant(loadedPlants[0])
    } else if (selectedPlant) {
      const updated = loadedPlants.find(p => p.id === selectedPlant.id)
      if (updated) setSelectedPlant(updated)
    }
    setAlerts(getAlerts())
    setSettings(getSettings())
    setSpeciesList(getSpecies())
  }, [selectedPlant])

  const handleRegisterWatering = (plantId: string) => {
    registerWatering(plantId)
    refreshData()
  }

  const handleUpdateThresholds = (plantId: string, thresholds: Parameters<typeof updateThresholds>[1]) => {
    updateThresholds(plantId, thresholds)
    refreshData()
    setShowThresholdEditor(false)
    if (reopenDetailAfterThreshold) {
      setReopenDetailAfterThreshold(false)
      setShowPlantDetail(true)
    }
  }

  const closeThresholdEditor = () => {
    setShowThresholdEditor(false)
    if (reopenDetailAfterThreshold) {
      setReopenDetailAfterThreshold(false)
      setShowPlantDetail(true)
    }
  }

  const handleDeletePlant = (plantId: string) => {
    if (confirm("¿Estas seguro de eliminar esta planta?")) {
      deletePlant(plantId)
      setShowPlantDetail(false)
      setSelectedPlant(null)
      refreshData()
    }
  }

  const handleMarkAllRead = () => {
    markAllAlertsRead()
    refreshData()
  }

  const handleDeleteAlert = (alertId: string) => {
    deleteAlert(alertId)
    refreshData()
  }

  const handleUpdateSettings = (updates: Partial<AppSettings>) => {
    updateSettings(updates)
    refreshData()
  }

  const handleResetData = () => {
    if (confirm("¿Estas seguro de resetear todos los datos? Esta accion no se puede deshacer.")) {
      resetAllData()
      refreshData()
    }
  }

  const filteredPlants = plants.filter(plant => {
    const matchesZone = selectedZone === "all" || plant.zone.toLowerCase().includes(selectedZone.toLowerCase())
    const matchesSearch = plant.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          plant.species.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesZone && matchesSearch
  })

  const filteredAlerts = alerts.filter(alert => {
    if (alertFilter === "high") return alert.priority === "high"
    if (alertFilter === "unread") return !alert.read
    return true
  })

  const highPriorityAlerts = alerts.filter(a => a.priority === "high" && !a.read).length
  const averageHealth = plants.length > 0 
    ? Math.round(plants.reduce((acc, p) => acc + p.healthScore, 0) / plants.length) 
    : 0
  const plantsNeedingWater = plants.filter(p => p.humidityStatus === "warning").length

  // Prepare chart data for selected plant
  const chartData = selectedPlant?.history.slice(-24).map((entry, index) => {
    const date = new Date(entry.timestamp)
    return {
      time: date.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }),
      humidity: entry.humidity,
      light: entry.light,
      temperature: entry.temperature,
      index
    }
  }) || []

  // Live "monitoring on since…" labels for the header status indicator.
  const uptimeLabel = (() => {
    if (!monitoringStart) return ""
    let secs = Math.max(0, Math.floor((nowTs - new Date(monitoringStart).getTime()) / 1000))
    const days = Math.floor(secs / 86400); secs -= days * 86400
    const hours = Math.floor(secs / 3600); secs -= hours * 3600
    const mins = Math.floor(secs / 60); secs -= mins * 60
    if (days > 0) return `${days}d ${hours}h ${mins}m`
    if (hours > 0) return `${hours}h ${mins}m ${secs}s`
    if (mins > 0) return `${mins}m ${secs}s`
    return `${secs}s`
  })()
  const startLabel = monitoringStart
    ? new Date(monitoringStart).toLocaleString("es-AR", {
        day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit"
      })
    : ""

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      {/* Mobile App Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <button 
              onClick={onBack}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline text-sm">Volver</span>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Leaf className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-foreground">Growia</span>
              <Badge variant="secondary" className="ml-1 text-xs">Demo</Badge>
            </div>
            <div className="flex items-center gap-1">
              <Button 
                variant="ghost" 
                size="icon" 
                className="relative"
                onClick={() => setActiveTab("alerts")}
              >
                <Bell className="w-5 h-5" />
                {highPriorityAlerts > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-destructive rounded-full text-[10px] text-white flex items-center justify-center">
                    {highPriorityAlerts}
                  </span>
                )}
              </Button>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => setActiveTab("settings")}
              >
                <Settings className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Monitoring status: shows the sensor logger is on and for how long */}
          <div
            className="mt-2 flex items-center justify-center gap-2 text-xs"
            title={startLabel ? `Encendido desde el ${startLabel}` : undefined}
          >
            <span className="relative flex h-2 w-2" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
            </span>
            <span className="font-medium text-foreground">Monitoreo activo</span>
            {uptimeLabel && (
              <>
                <span className="text-muted-foreground" aria-hidden>·</span>
                <span className="text-muted-foreground">
                  encendido hace{" "}
                  <span className="font-medium text-foreground tabular-nums">{uptimeLabel}</span>
                </span>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-4 max-w-6xl">
        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1 mb-6 p-1 bg-muted rounded-xl">
          <NavButton 
            icon={<Home className="w-4 h-4" />} 
            label="Dashboard" 
            active={activeTab === "dashboard"} 
            onClick={() => setActiveTab("dashboard")} 
          />
          <NavButton 
            icon={<LayoutGrid className="w-4 h-4" />} 
            label="Plantas" 
            active={activeTab === "plants"} 
            onClick={() => setActiveTab("plants")} 
          />
          <NavButton 
            icon={<Bell className="w-4 h-4" />} 
            label="Alertas" 
            active={activeTab === "alerts"} 
            onClick={() => setActiveTab("alerts")}
            badge={highPriorityAlerts}
          />
          <NavButton 
            icon={<TrendingUp className="w-4 h-4" />} 
            label="Historial" 
            active={activeTab === "insights"} 
            onClick={() => setActiveTab("insights")} 
          />
          <NavButton 
            icon={<BookOpen className="w-4 h-4" />} 
            label="Biblioteca" 
            active={activeTab === "library"} 
            onClick={() => setActiveTab("library")} 
          />
          <NavButton 
            icon={<Sliders className="w-4 h-4" />} 
            label="Config" 
            active={activeTab === "settings"} 
            onClick={() => setActiveTab("settings")} 
          />
        </nav>

        {/* Add Plant Modal */}
        {showAddPlant && (
          <AddPlantModal
            onClose={() => setShowAddPlant(false)}
            onAdd={(plant) => {
              addPlant(plant)
              refreshData()
              setShowAddPlant(false)
            }}
            speciesLibrary={speciesList}
            initialSpecies={addPlantInitialSpecies}
          />
        )}

        {/* Threshold Editor Modal */}
        {showThresholdEditor && selectedPlant && (
          <ThresholdEditorModal
            plant={selectedPlant}
            onClose={closeThresholdEditor}
            onSave={(thresholds) => handleUpdateThresholds(selectedPlant.id, thresholds)}
          />
        )}

        {/* Plant Detail Modal */}
        {showPlantDetail && selectedPlant && (
          <PlantDetailModal
            plant={selectedPlant}
            onClose={() => setShowPlantDetail(false)}
            onWater={() => handleRegisterWatering(selectedPlant.id)}
            onEditThresholds={() => {
              setShowPlantDetail(false)
              setReopenDetailAfterThreshold(true)
              setShowThresholdEditor(true)
            }}
            onDelete={() => handleDeletePlant(selectedPlant.id)}
          />
        )}

        {/* Species Detail Modal (Ver) */}
        {showSpeciesDetail && selectedSpecies && (
          <SpeciesDetailModal
            species={selectedSpecies}
            onClose={() => setShowSpeciesDetail(false)}
            onEdit={() => openModal('speciesEdit')}
            onUse={() => openAddPlant(selectedSpecies.name)}
          />
        )}

        {/* Species Edit Modal (Editar) */}
        {showSpeciesEdit && selectedSpecies && (
          <SpeciesEditModal
            species={selectedSpecies}
            onClose={() => setShowSpeciesEdit(false)}
            onSave={(updates) => {
              const updated = updateSpecies(selectedSpecies.name, updates)
              setSpeciesList(updated)
              setSelectedSpecies(updated.find(s => s.name === selectedSpecies.name) ?? null)
              setShowSpeciesEdit(false)
            }}
          />
        )}

        {/* Dashboard Tab */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {/* Overview Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <OverviewCard
                icon={<Leaf className="w-5 h-5" />}
                label="Plantas"
                value={plants.length.toString()}
                subtitle="activas"
                color="primary"
              />
              <OverviewCard
                icon={<CheckCircle2 className="w-5 h-5" />}
                label="Salud promedio"
                value={`${averageHealth}%`}
                subtitle="de todas las plantas"
                color="chart-1"
              />
              <OverviewCard
                icon={<Droplets className="w-5 h-5" />}
                label="Necesitan agua"
                value={plantsNeedingWater.toString()}
                subtitle="plantas"
                color="chart-2"
              />
              <OverviewCard
                icon={<AlertTriangle className="w-5 h-5" />}
                label="Alertas"
                value={highPriorityAlerts.toString()}
                subtitle="sin leer"
                color="destructive"
              />
            </div>

            {/* Selected Plant Preview */}
            {selectedPlant && (
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Vista rapida</CardTitle>
                    <select 
                      className="text-sm bg-secondary rounded-lg px-3 py-1.5 border-0 outline-none cursor-pointer"
                      value={selectedPlant.id}
                      onChange={(e) => {
                        const plant = plants.find(p => p.id === e.target.value)
                        if (plant) setSelectedPlant(plant)
                      }}
                    >
                      {plants.map(plant => (
                        <option key={plant.id} value={plant.id}>{plant.name}</option>
                      ))}
                    </select>
                  </div>
                </CardHeader>
                <CardContent>
                  <div 
                    className="flex items-center gap-4 mb-4 cursor-pointer hover:bg-secondary/50 -mx-4 px-4 py-2 rounded-lg transition-colors"
                    onClick={() => openModal('plantDetail')}
                  >
                    <div className="w-14 h-14 rounded-xl overflow-hidden relative flex-shrink-0">
                      <Image 
                        src={selectedPlant.image} 
                        alt={selectedPlant.name}
                        fill
                        className="object-cover"
                        unoptimized={selectedPlant.image.startsWith("data:")}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground truncate">{selectedPlant.name}</h3>
                      <p className="text-sm text-muted-foreground">{selectedPlant.location}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1">
                        <span className="text-2xl font-bold text-primary">{selectedPlant.healthScore}</span>
                        {selectedPlant.trend === "up" ? (
                          <TrendingUp className="w-4 h-4 text-chart-1" />
                        ) : selectedPlant.trend === "down" ? (
                          <TrendingDown className="w-4 h-4 text-destructive" />
                        ) : null}
                      </div>
                      <p className="text-xs text-muted-foreground">Salud</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </div>

                  {/* Quick Sensors */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className={`p-3 rounded-xl text-center ${selectedPlant.humidityStatus !== "optimal" ? "bg-destructive/10" : "bg-secondary"}`}>
                      <Droplets className={`w-5 h-5 mx-auto mb-1 ${selectedPlant.humidityStatus !== "optimal" ? "text-destructive" : "text-chart-2"}`} />
                      <p className="text-lg font-bold text-foreground">{selectedPlant.humidity}%</p>
                      <p className="text-xs text-muted-foreground">Humedad</p>
                    </div>
                    <div className={`p-3 rounded-xl text-center ${selectedPlant.lightStatus !== "optimal" ? "bg-destructive/10" : "bg-secondary"}`}>
                      <Sun className={`w-5 h-5 mx-auto mb-1 ${selectedPlant.lightStatus !== "optimal" ? "text-destructive" : "text-chart-3"}`} />
                      <p className="text-lg font-bold text-foreground">{selectedPlant.light}</p>
                      <p className="text-xs text-muted-foreground">Lux</p>
                    </div>
                    <div className={`p-3 rounded-xl text-center ${selectedPlant.temperatureStatus !== "optimal" ? "bg-destructive/10" : "bg-secondary"}`}>
                      <Thermometer className={`w-5 h-5 mx-auto mb-1 ${selectedPlant.temperatureStatus !== "optimal" ? "text-destructive" : "text-chart-4"}`} />
                      <p className="text-lg font-bold text-foreground">{selectedPlant.temperature}°</p>
                      <p className="text-xs text-muted-foreground">Temp</p>
                    </div>
                  </div>

                  {/* Watering Info */}
                  <div className="mt-4 p-3 bg-primary/5 rounded-xl border border-primary/20">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                          <Droplets className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            Proximo riego: {calculateNextWatering(selectedPlant)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Ultimo: {formatRelativeTime(selectedPlant.lastWatered)}
                          </p>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        variant="secondary"
                        onClick={() => handleRegisterWatering(selectedPlant.id)}
                      >
                        Regar
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Actions */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button variant="outline" className="h-auto py-4 flex flex-col gap-2" onClick={() => setActiveTab("plants")}>
                <LayoutGrid className="w-5 h-5 text-primary" />
                <span className="text-sm">Ver plantas</span>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex flex-col gap-2" onClick={() => setActiveTab("alerts")}>
                <Bell className="w-5 h-5 text-chart-4" />
                <span className="text-sm">Alertas ({highPriorityAlerts})</span>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex flex-col gap-2" onClick={() => setActiveTab("library")}>
                <BookOpen className="w-5 h-5 text-chart-2" />
                <span className="text-sm">Biblioteca</span>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex flex-col gap-2" onClick={() => openAddPlant()}>
                <Plus className="w-5 h-5 text-chart-1" />
                <span className="text-sm">Agregar planta</span>
              </Button>
            </div>
          </div>
        )}

        {/* Plants Tab */}
        {activeTab === "plants" && (
          <div className="space-y-4">
            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Buscar plantas..."
                  className="w-full pl-9 pr-4 py-2 bg-secondary rounded-lg text-sm outline-none focus:ring-2 ring-primary"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button className="gap-2" onClick={() => openAddPlant()}>
                <Plus className="w-4 h-4" />
                Agregar
              </Button>
            </div>

            {/* Zone Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {zones.map(zone => (
                <button
                  key={zone.id}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    selectedZone === zone.id 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-secondary text-muted-foreground hover:text-foreground'
                  }`}
                  onClick={() => setSelectedZone(zone.id)}
                >
                  {zone.name} ({zone.id === "all" ? plants.length : plants.filter(p => p.zone.toLowerCase().includes(zone.id)).length})
                </button>
              ))}
            </div>

            {/* Plants Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPlants.map(plant => (
                <Card 
                  key={plant.id} 
                  className={`overflow-hidden cursor-pointer transition-all hover:shadow-lg ${
                    selectedPlant?.id === plant.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => {
                      setSelectedPlant(plant)
                      openModal('plantDetail')
                    }}
                >
                  <div className="h-32 relative">
                    <Image 
                      src={plant.image} 
                      alt={plant.name}
                      fill
                      className="object-cover"
                      unoptimized={plant.image.startsWith("data:")}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                    <div className="absolute bottom-2 left-2 right-2 flex items-end justify-between">
                      <Badge variant="secondary" className="bg-background/80">{plant.zone}</Badge>
                      <div className="flex items-center gap-1 bg-background/80 rounded-full px-2 py-1">
                        <span className="text-sm font-bold text-primary">{plant.healthScore}</span>
                        {plant.trend === "up" ? (
                          <TrendingUp className="w-3 h-3 text-chart-1" />
                        ) : plant.trend === "down" ? (
                          <TrendingDown className="w-3 h-3 text-destructive" />
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-foreground mb-1">{plant.name}</h3>
                    <p className="text-xs text-muted-foreground mb-3">{plant.location}</p>
                    <div className="flex items-center gap-4 text-xs">
                      <div className="flex items-center gap-1">
                        <Droplets className={`w-3 h-3 ${plant.humidityStatus !== 'optimal' ? 'text-destructive' : 'text-chart-2'}`} />
                        <span className={plant.humidityStatus !== 'optimal' ? 'text-destructive font-medium' : ''}>{plant.humidity}%</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Sun className={`w-3 h-3 ${plant.lightStatus !== 'optimal' ? 'text-destructive' : 'text-chart-3'}`} />
                        <span>{plant.light}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Thermometer className={`w-3 h-3 ${plant.temperatureStatus !== 'optimal' ? 'text-destructive' : 'text-chart-4'}`} />
                        <span>{plant.temperature}°</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredPlants.length === 0 && (
              <div className="text-center py-12">
                <Leaf className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No se encontraron plantas</p>
                <Button className="mt-4" onClick={() => openAddPlant()}>
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar primera planta
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Alerts Tab */}
        {activeTab === "alerts" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-foreground">Notificaciones</h2>
              <div className="flex gap-2">
                <select 
                  className="text-sm bg-secondary rounded-lg px-3 py-1.5 border-0 outline-none"
                  value={alertFilter}
                  onChange={(e) => setAlertFilter(e.target.value as typeof alertFilter)}
                >
                  <option value="all">Todas</option>
                  <option value="high">Solo urgentes</option>
                  <option value="unread">Sin leer</option>
                </select>
                <Button variant="ghost" size="sm" onClick={handleMarkAllRead}>
                  Marcar leidas
                </Button>
              </div>
            </div>
            
            {highPriorityAlerts > 0 && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-xl flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-destructive" />
                <p className="text-sm text-foreground">
                  Tienes <strong>{highPriorityAlerts}</strong> {highPriorityAlerts === 1 ? 'alerta que requiere' : 'alertas que requieren'} atencion inmediata
                </p>
              </div>
            )}
            
            <div className="space-y-3">
              {filteredAlerts.map(alert => (
                <AlertCard 
                  key={alert.id} 
                  alert={alert} 
                  onViewPlant={() => {
                    const plant = plants.find(p => p.id === alert.plantId)
                    if (plant) {
                      setSelectedPlant(plant)
                      openModal('plantDetail')
                    }
                  }}
                  onDelete={() => handleDeleteAlert(alert.id)}
                />
              ))}
            </div>

            {filteredAlerts.length === 0 && (
              <div className="text-center py-12">
                <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No hay alertas</p>
              </div>
            )}
          </div>
        )}

        {/* Insights/History Tab */}
        {activeTab === "insights" && selectedPlant && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-foreground mb-1">Historial de sensores</h2>
                <p className="text-sm text-muted-foreground">Ultimas 48 horas de datos</p>
              </div>
              <select 
                className="text-sm bg-secondary rounded-lg px-3 py-1.5 border-0 outline-none"
                value={selectedPlant.id}
                onChange={(e) => {
                  const plant = plants.find(p => p.id === e.target.value)
                  if (plant) setSelectedPlant(plant)
                }}
              >
                {plants.map(plant => (
                  <option key={plant.id} value={plant.id}>{plant.name}</option>
                ))}
              </select>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost" onClick={() => exportPlantHistoryPDF(selectedPlant.id)}>
                  Exportar historial (PDF)
                </Button>
              </div>
            </div>

            {/* View selector */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {[
                { id: "all", label: "Todos" },
                { id: "humidity", label: "Humedad" },
                { id: "light", label: "Luz" },
                { id: "temperature", label: "Temperatura" }
              ].map(view => (
                <button
                  key={view.id}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    historyView === view.id 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-secondary text-muted-foreground hover:text-foreground'
                  }`}
                  onClick={() => setHistoryView(view.id as typeof historyView)}
                >
                  {view.label}
                </button>
              ))}
            </div>

            {/* Chart */}
            <Card className="p-4">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis 
                      dataKey="time" 
                      tick={{ fontSize: 10 }}
                      stroke="var(--muted-foreground)"
                      interval="preserveStartEnd"
                    />
                    <YAxis 
                      yAxisId="humidity"
                      orientation="left"
                      tick={{ fontSize: 10 }}
                      stroke="var(--chart-2)"
                      domain={[0, 100]}
                      hide={historyView !== "all" && historyView !== "humidity"}
                    />
                    <YAxis 
                      yAxisId="light"
                      orientation="right"
                      tick={{ fontSize: 10 }}
                      stroke="var(--chart-3)"
                      domain={[0, 2000]}
                      hide={historyView !== "light"}
                    />
                    <YAxis 
                      yAxisId="temp"
                      orientation="right"
                      tick={{ fontSize: 10 }}
                      stroke="var(--chart-4)"
                      domain={[0, 40]}
                      hide={historyView !== "temperature"}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px"
                      }}
                    />
                    <Legend />
                    
                    {/* Threshold reference lines (direct children so recharts detects them) */}
                    {(historyView === "all" || historyView === "humidity") && (
                      <ReferenceLine
                        yAxisId="humidity"
                        y={selectedPlant.humidityMin}
                        stroke="var(--destructive)"
                        strokeDasharray="5 5"
                        label={{ value: `Min ${selectedPlant.humidityMin}%`, fontSize: 10, fill: "var(--destructive)", position: "insideBottomRight" }}
                      />
                    )}
                    {(historyView === "all" || historyView === "humidity") && (
                      <ReferenceLine
                        yAxisId="humidity"
                        y={selectedPlant.humidityMax}
                        stroke="var(--destructive)"
                        strokeDasharray="5 5"
                        label={{ value: `Max ${selectedPlant.humidityMax}%`, fontSize: 10, fill: "var(--destructive)", position: "insideTopRight" }}
                      />
                    )}
                    {historyView === "light" && (
                      <ReferenceLine
                        yAxisId="light"
                        y={selectedPlant.lightMin}
                        stroke="var(--destructive)"
                        strokeDasharray="5 5"
                        label={{ value: `Min ${selectedPlant.lightMin}`, fontSize: 10, fill: "var(--destructive)", position: "insideBottomRight" }}
                      />
                    )}
                    {historyView === "light" && (
                      <ReferenceLine
                        yAxisId="light"
                        y={selectedPlant.lightMax}
                        stroke="var(--destructive)"
                        strokeDasharray="5 5"
                        label={{ value: `Max ${selectedPlant.lightMax}`, fontSize: 10, fill: "var(--destructive)", position: "insideTopRight" }}
                      />
                    )}
                    {historyView === "temperature" && (
                      <ReferenceLine
                        yAxisId="temp"
                        y={selectedPlant.tempMin}
                        stroke="var(--destructive)"
                        strokeDasharray="5 5"
                        label={{ value: `Min ${selectedPlant.tempMin}°`, fontSize: 10, fill: "var(--destructive)", position: "insideBottomRight" }}
                      />
                    )}
                    {historyView === "temperature" && (
                      <ReferenceLine
                        yAxisId="temp"
                        y={selectedPlant.tempMax}
                        stroke="var(--destructive)"
                        strokeDasharray="5 5"
                        label={{ value: `Max ${selectedPlant.tempMax}°`, fontSize: 10, fill: "var(--destructive)", position: "insideTopRight" }}
                      />
                    )}
                    <Line
                      yAxisId="humidity"
                      type="monotone"
                      dataKey="humidity"
                      stroke="var(--chart-2)"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                      name="Humedad (%)"
                      hide={historyView !== "all" && historyView !== "humidity"}
                    />
                    <Line
                      yAxisId="light"
                      type="monotone"
                      dataKey="light"
                      stroke="var(--chart-3)"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                      name="Luz (lux)"
                      hide={historyView !== "all" && historyView !== "light"}
                    />
                    <Line
                      yAxisId="temp"
                      type="monotone"
                      dataKey="temperature"
                      stroke="var(--chart-4)"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                      name="Temp (°C)"
                      hide={historyView !== "all" && historyView !== "temperature"}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Current thresholds summary */}
            <Card className="p-4">
              <h3 className="font-medium text-foreground mb-4 flex items-center gap-2">
                <Sliders className="w-4 h-4" />
                Umbrales configurados para {selectedPlant.name}
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="p-3 bg-secondary rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Droplets className="w-4 h-4 text-chart-2" />
                    <span className="text-sm font-medium">Humedad</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {selectedPlant.humidityMin}% - {selectedPlant.humidityMax}%
                  </p>
                </div>
                <div className="p-3 bg-secondary rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Sun className="w-4 h-4 text-chart-3" />
                    <span className="text-sm font-medium">Luz</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {selectedPlant.lightMin} - {selectedPlant.lightMax} lux
                  </p>
                </div>
                <div className="p-3 bg-secondary rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Thermometer className="w-4 h-4 text-chart-4" />
                    <span className="text-sm font-medium">Temperatura</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {selectedPlant.tempMin}°C - {selectedPlant.tempMax}°C
                  </p>
                </div>
              </div>
              <Button 
                variant="outline" 
                className="w-full mt-4"
                onClick={() => openModal('thresholdEditor')}
              >
                <Sliders className="w-4 h-4 mr-2" />
                Ajustar umbrales
              </Button>
            </Card>

            {/* Watering history */}
            <Card className="p-4">
              <h3 className="font-medium text-foreground mb-4 flex items-center gap-2">
                <History className="w-4 h-4" />
                Historial de riegos
              </h3>
              {selectedPlant.wateringHistory.length > 0 ? (
                <div className="space-y-2">
                  {selectedPlant.wateringHistory.slice(-10).reverse().map((date, index) => (
                    <div key={index} className="flex items-center gap-3 text-sm">
                      <Droplets className="w-4 h-4 text-chart-2" />
                      <span className="text-muted-foreground">
                        {new Date(date).toLocaleDateString("es-AR", { 
                          weekday: "short",
                          day: "numeric", 
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Sin registros de riego</p>
              )}
            </Card>
          </div>
        )}

        {/* Library Tab */}
        {activeTab === "library" && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-2">Biblioteca de Especies</h2>
              <p className="text-sm text-muted-foreground">Parametros ideales para cada tipo de planta. Usa estos valores como base al agregar una planta.</p>
            </div>

            <div className="grid gap-3">
              {speciesList.map((species, index) => (
                <Card key={index} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-medium text-foreground">{species.name}</h3>
                      <Badge variant="secondary" className="mt-1 text-xs">{species.type}</Badge>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedSpecies(species)
                          openModal('speciesDetail')
                        }}
                      >
                        <Info className="w-4 h-4 mr-1" />
                        Ver
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedSpecies(species)
                          openModal('speciesEdit')
                        }}
                      >
                        <Sliders className="w-4 h-4 mr-1" />
                        Editar
                      </Button>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-4 gap-4 text-xs">
                    <div>
                      <p className="text-muted-foreground mb-1">Humedad</p>
                      <p className="font-medium text-foreground">{species.humidityMin}-{species.humidityMax}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Luz</p>
                      <p className="font-medium text-foreground">{species.lightMin}-{species.lightMax} lux</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Temp</p>
                      <p className="font-medium text-foreground">{species.tempMin}-{species.tempMax}°C</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Riego</p>
                      <p className="font-medium text-foreground">{species.water}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === "settings" && settings && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-2">Configuracion</h2>
              <p className="text-sm text-muted-foreground">Personaliza tu experiencia con Growia</p>
            </div>

            <Card className="p-4">
              <h3 className="font-medium text-foreground mb-4">Notificaciones</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">Alertas de riego</p>
                    <p className="text-xs text-muted-foreground">Notificar cuando una planta necesite agua</p>
                  </div>
                  <Switch 
                    checked={settings.notifications.watering}
                    onCheckedChange={(checked) => handleUpdateSettings({
                      notifications: { ...settings.notifications, watering: checked }
                    })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">Alertas de temperatura</p>
                    <p className="text-xs text-muted-foreground">Notificar por condiciones extremas</p>
                  </div>
                  <Switch 
                    checked={settings.notifications.temperature}
                    onCheckedChange={(checked) => handleUpdateSettings({
                      notifications: { ...settings.notifications, temperature: checked }
                    })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">Resumen diario</p>
                    <p className="text-xs text-muted-foreground">Recibir un resumen cada manana</p>
                  </div>
                  <Switch 
                    checked={settings.notifications.dailySummary}
                    onCheckedChange={(checked) => handleUpdateSettings({
                      notifications: { ...settings.notifications, dailySummary: checked }
                    })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">Solo alertas urgentes</p>
                    <p className="text-xs text-muted-foreground">Reducir notificaciones al minimo</p>
                  </div>
                  <Switch 
                    checked={settings.notifications.urgentOnly}
                    onCheckedChange={(checked) => handleUpdateSettings({
                      notifications: { ...settings.notifications, urgentOnly: checked }
                    })}
                  />
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <h3 className="font-medium text-foreground mb-4">Umbrales por defecto para nuevas plantas</h3>
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-foreground flex items-center gap-2">
                      <Droplets className="w-4 h-4 text-chart-2" />
                      Humedad
                    </p>
                    <span className="text-sm font-medium text-primary">
                      {settings.defaultThresholds.humidityMin}% - {settings.defaultThresholds.humidityMax}%
                    </span>
                  </div>
                  <Slider 
                    value={[settings.defaultThresholds.humidityMin, settings.defaultThresholds.humidityMax]} 
                    max={100} 
                    step={5}
                    onValueChange={([min, max]) => handleUpdateSettings({
                      defaultThresholds: { ...settings.defaultThresholds, humidityMin: min, humidityMax: max }
                    })}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-foreground flex items-center gap-2">
                      <Thermometer className="w-4 h-4 text-chart-4" />
                      Temperatura
                    </p>
                    <span className="text-sm font-medium text-primary">
                      {settings.defaultThresholds.tempMin}°C - {settings.defaultThresholds.tempMax}°C
                    </span>
                  </div>
                  <Slider 
                    value={[settings.defaultThresholds.tempMin, settings.defaultThresholds.tempMax]} 
                    max={45} 
                    step={1}
                    onValueChange={([min, max]) => handleUpdateSettings({
                      defaultThresholds: { ...settings.defaultThresholds, tempMin: min, tempMax: max }
                    })}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-foreground flex items-center gap-2">
                      <Sun className="w-4 h-4 text-chart-3" />
                      Luz
                    </p>
                    <span className="text-sm font-medium text-primary">
                      {settings.defaultThresholds.lightMin} - {settings.defaultThresholds.lightMax} lux
                    </span>
                  </div>
                  <Slider 
                    value={[settings.defaultThresholds.lightMin, settings.defaultThresholds.lightMax]} 
                    max={2000} 
                    step={50}
                    onValueChange={([min, max]) => handleUpdateSettings({
                      defaultThresholds: { ...settings.defaultThresholds, lightMin: min, lightMax: max }
                    })}
                  />
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <h3 className="font-medium text-foreground mb-4">Datos</h3>
              <div className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={async () => {
                    try {
                      await exportToPDF()
                    } catch {
                      alert("No se pudo generar el PDF. Intenta de nuevo.")
                    }
                  }}
                >
                  <FileText className="w-4 h-4" />
                  Exportar datos (PDF)
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start gap-2 text-destructive hover:text-destructive"
                  onClick={handleResetData}
                >
                  <Trash2 className="w-4 h-4" />
                  Resetear todos los datos
                </Button>
              </div>
            </Card>
          </div>
        )}
      </main>

      {/* Bottom Navigation (Mobile) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border md:hidden z-40">
        <div className="grid grid-cols-5 py-1">
          <MobileNavItem 
            icon={<Home className="w-5 h-5" />} 
            label="Inicio" 
            active={activeTab === "dashboard"} 
            onClick={() => setActiveTab("dashboard")} 
          />
          <MobileNavItem 
            icon={<LayoutGrid className="w-5 h-5" />} 
            label="Plantas" 
            active={activeTab === "plants"} 
            onClick={() => setActiveTab("plants")} 
          />
          <MobileNavItem 
            icon={<Bell className="w-5 h-5" />} 
            label="Alertas" 
            active={activeTab === "alerts"} 
            onClick={() => setActiveTab("alerts")}
            badge={highPriorityAlerts}
          />
          <MobileNavItem 
            icon={<TrendingUp className="w-5 h-5" />} 
            label="Historial" 
            active={activeTab === "insights"} 
            onClick={() => setActiveTab("insights")} 
          />
          <MobileNavItem 
            icon={<Sliders className="w-5 h-5" />} 
            label="Config" 
            active={activeTab === "settings"} 
            onClick={() => setActiveTab("settings")} 
          />
        </div>
      </nav>
    </div>
  )
}

// Add Plant Modal Component
function AddPlantModal({
  onClose,
  onAdd,
  speciesLibrary,
  initialSpecies = ""
}: {
  onClose: () => void
  onAdd: (plant: Parameters<typeof addPlant>[0]) => void
  speciesLibrary: SpeciesInfo[]
  initialSpecies?: string
}) {
  const initial = speciesLibrary.find(s => s.name === initialSpecies)
  const [name, setName] = useState("")
  const [species, setSpecies] = useState(initial?.name ?? "")
  const [location, setLocation] = useState("")
  const [zone, setZone] = useState("Interior")
  const [image, setImage] = useState("")
  const [careNotes, setCareNotes] = useState(initial?.notes ?? "")
  const [humidityMin, setHumidityMin] = useState(initial?.humidityMin ?? 40)
  const [humidityMax, setHumidityMax] = useState(initial?.humidityMax ?? 70)
  const [lightMin, setLightMin] = useState(initial?.lightMin ?? 300)
  const [lightMax, setLightMax] = useState(initial?.lightMax ?? 1000)
  const [tempMin, setTempMin] = useState(initial?.tempMin ?? 18)
  const [tempMax, setTempMax] = useState(initial?.tempMax ?? 28)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const base64 = await imageToBase64(file)
      setImage(base64)
    }
  }

  const handleSpeciesSelect = (speciesName: string) => {
    const selected = speciesLibrary.find(s => s.name === speciesName)
    if (selected) {
      setSpecies(selected.name)
      setHumidityMin(selected.humidityMin)
      setHumidityMax(selected.humidityMax)
      setLightMin(selected.lightMin)
      setLightMax(selected.lightMax)
      setTempMin(selected.tempMin)
      setTempMax(selected.tempMax)
    }
  }

  const handleSubmit = () => {
    if (!name || !species || !location) {
      alert("Por favor completa nombre, especie y ubicacion")
      return
    }

    const currentHumidity = Math.round((humidityMin + humidityMax) / 2)
    const currentLight = Math.round((lightMin + lightMax) / 2)
    const currentTemp = Math.round((tempMin + tempMax) / 2)

    onAdd({
      name,
      species,
      location,
      zone,
      image: image || "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=300&h=300&fit=crop",
      humidity: currentHumidity,
      humidityMin,
      humidityMax,
      light: currentLight,
      lightMin,
      lightMax,
      temperature: currentTemp,
      tempMin,
      tempMax,
      humidityStatus: "optimal",
      lightStatus: "optimal",
      temperatureStatus: "optimal",
      lastWatered: new Date().toISOString(),
      autoWatering: false,
      careNotes
    })
  }

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Agregar nueva planta</CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Image upload */}
          <div className="flex flex-col items-center gap-4">
            <div 
              className="w-32 h-32 rounded-xl bg-secondary flex items-center justify-center overflow-hidden cursor-pointer hover:bg-secondary/80 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              {image ? (
                <Image src={image} alt="Preview" width={128} height={128} className="object-cover w-full h-full" />
              ) : (
                <div className="text-center">
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <span className="text-xs text-muted-foreground">Subir imagen</span>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
          </div>

          {/* Basic info */}
          <div className="space-y-3">
            <div>
              <Label htmlFor="name">Nombre</Label>
              <Input 
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Mi Monstera"
              />
            </div>

            <div>
              <Label htmlFor="species">Especie</Label>
              <select
                id="species"
                className="w-full px-3 py-2 bg-secondary rounded-lg text-sm outline-none focus:ring-2 ring-primary"
                value={species}
                onChange={(e) => handleSpeciesSelect(e.target.value)}
              >
                <option value="">Seleccionar especie...</option>
                {speciesLibrary.map(s => (
                  <option key={s.name} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="location">Ubicacion</Label>
              <Input 
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ej: Sala de estar"
              />
            </div>

            <div>
              <Label htmlFor="zone">Zona</Label>
              <select
                id="zone"
                className="w-full px-3 py-2 bg-secondary rounded-lg text-sm outline-none focus:ring-2 ring-primary"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
              >
                <option value="Interior">Interior</option>
                <option value="Exterior">Exterior</option>
                <option value="Interior humedo">Interior humedo</option>
              </select>
            </div>

            <div>
              <Label htmlFor="notes">Notas de cuidado</Label>
              <Textarea 
                id="notes"
                value={careNotes}
                onChange={(e) => setCareNotes(e.target.value)}
                placeholder="Consejos especiales para esta planta..."
                rows={2}
              />
            </div>
          </div>

          {/* Thresholds */}
          <div className="space-y-4 pt-4 border-t">
            <h4 className="font-medium text-sm">Umbrales de alerta</h4>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-chart-2" />
                  Humedad
                </Label>
                <span className="text-sm text-muted-foreground">{humidityMin}% - {humidityMax}%</span>
              </div>
              <Slider 
                value={[humidityMin, humidityMax]} 
                max={100} 
                step={5}
                onValueChange={([min, max]) => {
                  setHumidityMin(min)
                  setHumidityMax(max)
                }}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="flex items-center gap-2">
                  <Sun className="w-4 h-4 text-chart-3" />
                  Luz
                </Label>
                <span className="text-sm text-muted-foreground">{lightMin} - {lightMax} lux</span>
              </div>
              <Slider 
                value={[lightMin, lightMax]} 
                max={2000} 
                step={50}
                onValueChange={([min, max]) => {
                  setLightMin(min)
                  setLightMax(max)
                }}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-chart-4" />
                  Temperatura
                </Label>
                <span className="text-sm text-muted-foreground">{tempMin}°C - {tempMax}°C</span>
              </div>
              <Slider 
                value={[tempMin, tempMax]} 
                max={45} 
                step={1}
                onValueChange={([min, max]) => {
                  setTempMin(min)
                  setTempMax(max)
                }}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Cancelar
            </Button>
            <Button className="flex-1" onClick={handleSubmit}>
              <Plus className="w-4 h-4 mr-2" />
              Agregar
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Threshold Editor Modal
function ThresholdEditorModal({
  plant,
  onClose,
  onSave
}: {
  plant: Plant
  onClose: () => void
  onSave: (thresholds: Parameters<typeof updateThresholds>[1]) => void
}) {
  const [humidityMin, setHumidityMin] = useState(plant.humidityMin)
  const [humidityMax, setHumidityMax] = useState(plant.humidityMax)
  const [lightMin, setLightMin] = useState(plant.lightMin)
  const [lightMax, setLightMax] = useState(plant.lightMax)
  const [tempMin, setTempMin] = useState(plant.tempMin)
  const [tempMax, setTempMax] = useState(plant.tempMax)

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Ajustar umbrales - {plant.name}</CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="flex items-center gap-2">
                <Droplets className="w-4 h-4 text-chart-2" />
                Humedad
              </Label>
              <span className="text-sm font-medium text-primary">{humidityMin}% - {humidityMax}%</span>
            </div>
            <Slider 
              value={[humidityMin, humidityMax]} 
              max={100} 
              step={5}
              onValueChange={([min, max]) => {
                setHumidityMin(min)
                setHumidityMax(max)
              }}
            />
            <p className="text-xs text-muted-foreground mt-1">Actual: {plant.humidity}%</p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-chart-3" />
                Luz
              </Label>
              <span className="text-sm font-medium text-primary">{lightMin} - {lightMax} lux</span>
            </div>
            <Slider 
              value={[lightMin, lightMax]} 
              max={2000} 
              step={50}
              onValueChange={([min, max]) => {
                setLightMin(min)
                setLightMax(max)
              }}
            />
            <p className="text-xs text-muted-foreground mt-1">Actual: {plant.light} lux</p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-chart-4" />
                Temperatura
              </Label>
              <span className="text-sm font-medium text-primary">{tempMin}°C - {tempMax}°C</span>
            </div>
            <Slider 
              value={[tempMin, tempMax]} 
              max={45} 
              step={1}
              onValueChange={([min, max]) => {
                setTempMin(min)
                setTempMax(max)
              }}
            />
            <p className="text-xs text-muted-foreground mt-1">Actual: {plant.temperature}°C</p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Cancelar
            </Button>
            <Button 
              className="flex-1" 
              onClick={() => onSave({
                humidityMin,
                humidityMax,
                lightMin,
                lightMax,
                tempMin,
                tempMax
              })}
            >
              <Check className="w-4 h-4 mr-2" />
              Guardar
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Plant Detail Modal
function PlantDetailModal({
  plant,
  onClose,
  onWater,
  onEditThresholds,
  onDelete
}: {
  plant: Plant
  onClose: () => void
  onWater: () => void
  onEditThresholds: () => void
  onDelete: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl overflow-hidden relative">
              <Image 
                src={plant.image} 
                alt={plant.name}
                fill
                className="object-cover"
                unoptimized={plant.image.startsWith("data:")}
              />
            </div>
            <div>
              <CardTitle>{plant.name}</CardTitle>
              <p className="text-sm text-muted-foreground">{plant.species}</p>
              <div className="flex items-center gap-2 mt-1">
                <MapPin className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{plant.location}</span>
                <Badge variant="secondary" className="text-xs">{plant.zone}</Badge>
              </div>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Health Score */}
          <div className="flex items-center justify-between p-4 bg-secondary rounded-xl">
            <div>
              <p className="text-sm text-muted-foreground">Puntuacion de salud</p>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-bold text-primary">{plant.healthScore}</span>
                {plant.trend === "up" ? (
                  <TrendingUp className="w-5 h-5 text-chart-1" />
                ) : plant.trend === "down" ? (
                  <TrendingDown className="w-5 h-5 text-destructive" />
                ) : null}
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Proximo riego</p>
              <p className="font-medium text-foreground">{calculateNextWatering(plant)}</p>
            </div>
          </div>

          {/* Sensor Data with Thresholds */}
          <div className="space-y-4">
            <h4 className="font-medium text-foreground">Sensores en tiempo real</h4>
            
            <SensorDetailCard
              icon={<Droplets className="w-5 h-5" />}
              label="Humedad del suelo"
              value={plant.humidity}
              unit="%"
              min={plant.humidityMin}
              max={plant.humidityMax}
              status={plant.humidityStatus}
              color="chart-2"
            />
            
            <SensorDetailCard
              icon={<Sun className="w-5 h-5" />}
              label="Luminosidad"
              value={plant.light}
              unit=" lux"
              min={plant.lightMin}
              max={plant.lightMax}
              status={plant.lightStatus}
              color="chart-3"
            />
            
            <SensorDetailCard
              icon={<Thermometer className="w-5 h-5" />}
              label="Temperatura"
              value={plant.temperature}
              unit="°C"
              min={plant.tempMin}
              max={plant.tempMax}
              status={plant.temperatureStatus}
              color="chart-4"
            />
          </div>

          {/* Care Notes */}
          {plant.careNotes && (
            <div className="p-4 bg-primary/5 rounded-xl border border-primary/20">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-foreground mb-1">Notas de cuidado</p>
                  <p className="text-sm text-muted-foreground">{plant.careNotes}</p>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button className="flex-1 gap-2" onClick={onWater}>
              <Droplets className="w-4 h-4" />
              Registrar riego
            </Button>
            <Button variant="outline" className="flex-1 gap-2" onClick={onEditThresholds}>
              <Sliders className="w-4 h-4" />
              Ajustar umbrales
            </Button>
          </div>

          <Button 
            variant="ghost" 
            className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={onDelete}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Eliminar planta
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

// Species Detail Modal (Ver) - shows all info for a library species
function SpeciesDetailModal({
  species,
  onClose,
  onEdit,
  onUse
}: {
  species: SpeciesInfo
  onClose: () => void
  onEdit: () => void
  onUse: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle>{species.name}</CardTitle>
            <Badge variant="secondary" className="mt-2 text-xs">{species.type}</Badge>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-secondary rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <Droplets className="w-4 h-4 text-chart-2" />
                <span className="text-sm font-medium">Humedad</span>
              </div>
              <p className="text-lg font-bold text-foreground">{species.humidityMin}% - {species.humidityMax}%</p>
            </div>
            <div className="p-3 bg-secondary rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <Sun className="w-4 h-4 text-chart-3" />
                <span className="text-sm font-medium">Luz</span>
              </div>
              <p className="text-lg font-bold text-foreground">{species.lightMin} - {species.lightMax} lux</p>
            </div>
            <div className="p-3 bg-secondary rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <Thermometer className="w-4 h-4 text-chart-4" />
                <span className="text-sm font-medium">Temperatura</span>
              </div>
              <p className="text-lg font-bold text-foreground">{species.tempMin}°C - {species.tempMax}°C</p>
            </div>
            <div className="p-3 bg-secondary rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <RefreshCw className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Riego</span>
              </div>
              <p className="text-lg font-bold text-foreground">{species.water}</p>
            </div>
          </div>

          {species.notes && (
            <div className="p-4 bg-primary/5 rounded-xl border border-primary/20">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-foreground mb-1">Cuidados</p>
                  <p className="text-sm text-muted-foreground">{species.notes}</p>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1 gap-2" onClick={onEdit}>
              <Sliders className="w-4 h-4" />
              Editar
            </Button>
            <Button className="flex-1 gap-2" onClick={onUse}>
              <Plus className="w-4 h-4" />
              Usar esta especie
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Species Edit Modal (Editar) - edit and persist a library species
function SpeciesEditModal({
  species,
  onClose,
  onSave
}: {
  species: SpeciesInfo
  onClose: () => void
  onSave: (updates: Partial<SpeciesInfo>) => void
}) {
  const [type, setType] = useState(species.type)
  const [water, setWater] = useState(species.water)
  const [humidityMin, setHumidityMin] = useState(species.humidityMin)
  const [humidityMax, setHumidityMax] = useState(species.humidityMax)
  const [lightMin, setLightMin] = useState(species.lightMin)
  const [lightMax, setLightMax] = useState(species.lightMax)
  const [tempMin, setTempMin] = useState(species.tempMin)
  const [tempMax, setTempMax] = useState(species.tempMax)
  const [notes, setNotes] = useState(species.notes)

  const waterOptions = Array.from(new Set(["Muy bajo", "Bajo", "Moderado", "Frecuente", "Muy frecuente", species.water]))

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Editar especie - {species.name}</CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="species-type">Tipo</Label>
              <Input
                id="species-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                placeholder="Ej: Tropical"
              />
            </div>
            <div>
              <Label htmlFor="species-water">Riego</Label>
              <select
                id="species-water"
                className="w-full px-3 py-2 bg-secondary rounded-lg text-sm outline-none focus:ring-2 ring-primary"
                value={water}
                onChange={(e) => setWater(e.target.value)}
              >
                {waterOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="flex items-center gap-2">
                <Droplets className="w-4 h-4 text-chart-2" />
                Humedad
              </Label>
              <span className="text-sm font-medium text-primary">{humidityMin}% - {humidityMax}%</span>
            </div>
            <Slider
              value={[humidityMin, humidityMax]}
              max={100}
              step={5}
              onValueChange={([min, max]) => {
                setHumidityMin(min)
                setHumidityMax(max)
              }}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-chart-3" />
                Luz
              </Label>
              <span className="text-sm font-medium text-primary">{lightMin} - {lightMax} lux</span>
            </div>
            <Slider
              value={[lightMin, lightMax]}
              max={2000}
              step={50}
              onValueChange={([min, max]) => {
                setLightMin(min)
                setLightMax(max)
              }}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-chart-4" />
                Temperatura
              </Label>
              <span className="text-sm font-medium text-primary">{tempMin}°C - {tempMax}°C</span>
            </div>
            <Slider
              value={[tempMin, tempMax]}
              max={45}
              step={1}
              onValueChange={([min, max]) => {
                setTempMin(min)
                setTempMax(max)
              }}
            />
          </div>

          <div>
            <Label htmlFor="species-notes">Cuidados</Label>
            <Textarea
              id="species-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Consejos de cuidado para esta especie..."
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              className="flex-1"
              onClick={() => onSave({
                type,
                water,
                humidityMin,
                humidityMax,
                lightMin,
                lightMax,
                tempMin,
                tempMax,
                notes
              })}
            >
              <Check className="w-4 h-4 mr-2" />
              Guardar
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Helper Components
function NavButton({
  icon, 
  label, 
  active, 
  onClick,
  badge
}: { 
  icon: React.ReactNode
  label: string
  active: boolean
  onClick: () => void
  badge?: number
}) {
  return (
    <button 
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors relative ${
        active ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
      }`}
      onClick={onClick}
    >
      {icon}
      {label}
      {(badge ?? 0) > 0 && (
        <span className="w-5 h-5 bg-destructive rounded-full text-[10px] text-white flex items-center justify-center">
          {badge}
        </span>
      )}
    </button>
  )
}

function MobileNavItem({ 
  icon, 
  label, 
  active, 
  onClick,
  badge 
}: { 
  icon: React.ReactNode
  label: string
  active: boolean
  onClick: () => void
  badge?: number
}) {
  return (
    <button 
      className="flex flex-col items-center justify-center gap-0.5 py-2 relative"
      onClick={onClick}
    >
      <div className={active ? "text-primary" : "text-muted-foreground"}>
        {icon}
      </div>
      {(badge ?? 0) > 0 && (
        <span className="absolute top-1 right-1/4 w-4 h-4 bg-destructive rounded-full text-[10px] text-white flex items-center justify-center">
          {badge}
        </span>
      )}
      <span className={`text-[10px] ${active ? "text-primary font-medium" : "text-muted-foreground"}`}>
        {label}
      </span>
    </button>
  )
}

function OverviewCard({ 
  icon, 
  label, 
  value, 
  subtitle,
  color
}: { 
  icon: React.ReactNode
  label: string
  value: string
  subtitle: string
  color: string
}) {
  return (
    <Card className="p-4">
      <div className={`w-10 h-10 rounded-xl bg-${color}/10 flex items-center justify-center text-${color} mb-3`}>
        {icon}
      </div>
      <p className="text-2xl font-bold text-foreground">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
    </Card>
  )
}

function SensorDetailCard({ 
  icon, 
  label, 
  value,
  unit,
  min,
  max,
  status,
  color
}: { 
  icon: React.ReactNode
  label: string
  value: number
  unit: string
  min: number
  max: number
  status: "optimal" | "warning" | "high"
  color: string
}) {
  const percentage = Math.min(Math.max(((value - min) / (max - min)) * 100, 0), 100)
  const statusConfig = {
    optimal: { label: "Optimo", class: "text-chart-1 bg-chart-1/20" },
    warning: { label: "Bajo", class: "text-destructive bg-destructive/20" },
    high: { label: "Alto", class: "text-destructive bg-destructive/20" }
  }

  return (
    <div className="p-4 bg-secondary rounded-xl">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg bg-${color}/20 flex items-center justify-center text-${color}`}>
            {icon}
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-xl font-bold text-foreground">{value}{unit}</p>
          </div>
        </div>
        <Badge variant="secondary" className={statusConfig[status].class}>
          {statusConfig[status].label}
        </Badge>
      </div>
      <div className="relative">
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div 
            className={`h-full ${status === "optimal" ? `bg-${color}` : "bg-destructive"} rounded-full transition-all`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground mt-1">
          <span>{min}{unit}</span>
          <span>{max}{unit}</span>
        </div>
      </div>
    </div>
  )
}

function AlertCard({ 
  alert, 
  onViewPlant,
  onDelete
}: { 
  alert: Alert
  onViewPlant: () => void
  onDelete: () => void
}) {
  const typeConfig = {
    warning: { icon: <AlertTriangle className="w-5 h-5" />, color: "text-chart-4 bg-chart-4/20", border: "border-chart-4/30" },
    info: { icon: <Info className="w-5 h-5" />, color: "text-chart-2 bg-chart-2/20", border: "border-chart-2/30" },
    success: { icon: <CheckCircle2 className="w-5 h-5" />, color: "text-chart-1 bg-chart-1/20", border: "border-chart-1/30" }
  }

  return (
    <Card className={`p-4 ${alert.priority === 'high' && !alert.read ? 'border-2 ' + typeConfig[alert.type].border : ''} ${alert.read ? 'opacity-60' : ''}`}>
      <div className="flex items-start gap-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${typeConfig[alert.type].color}`}>
          {typeConfig[alert.type].icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="font-medium text-foreground">{alert.plantName}</p>
            {alert.priority === 'high' && !alert.read && (
              <Badge variant="destructive" className="text-xs">Urgente</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{alert.message}</p>
          <div className="flex items-center justify-between mt-2">
            <p className="text-xs text-muted-foreground">{formatRelativeTime(alert.time)}</p>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={onViewPlant}>
                Ver planta
              </Button>
              <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive hover:text-destructive" onClick={onDelete}>
                <X className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
