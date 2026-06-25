"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Image from "next/image"
import { 
  Droplets, 
  Sun, 
  Thermometer, 
  Smartphone, 
  Wifi, 
  Bell, 
  TrendingUp,
  Leaf,
  Zap,
  Shield,
  ChevronRight,
  Play,
  Users,
  Building2,
  Home,
  Sliders,
  BookOpen,
  Check,
  Star
} from "lucide-react"

interface LandingPageProps {
  onStartDemo: () => void
}

const testimonials = [
  {
    name: "Carlos M.",
    role: "Vivero Martinolli",
    quote: "Las alertas de riego nos ayudan a detectar problemas antes de que sean visibles. Muy útil para sectores con plantas delicadas.",
    rating: 5
  },
  {
    name: "Valeria S.",
    role: "Vivero Flor de Cactus",
    quote: "La personalización de umbrales por tipo de planta es exactamente lo que necesitábamos para nuestras suculentas.",
    rating: 5
  },
  {
    name: "Marcela R.",
    role: "El Jardín de las Flores",
    quote: "Poder monitorear remotamente sin estar en el vivero es increíble. Ya no perdemos plantas por descuidos nocturnos.",
    rating: 5
  }
]

export function LandingPage({ onStartDemo }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Leaf className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">Growia</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Funciones</a>
            <a href="#how-it-works" className="text-muted-foreground hover:text-foreground transition-colors">Cómo funciona</a>
            <a href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors">Precios</a>
            <a href="#testimonials" className="text-muted-foreground hover:text-foreground transition-colors">Testimonios</a>
          </nav>
          <Button onClick={onStartDemo} className="gap-2">
            <Play className="w-4 h-4" />
            Ver Demo
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="secondary" className="mb-6 gap-2">
              <Zap className="w-3 h-3" />
              Sistema IoT con sensores inteligentes
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 text-balance">
              Monitorea y cuida tus plantas con{" "}
              <span className="text-primary">alertas inteligentes</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
              Growia mide humedad del suelo, luz y temperatura en tiempo real. 
              Recibe alertas solo cuando tus plantas realmente lo necesitan. 
              Ideal para hogares y viveros.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" onClick={onStartDemo} className="gap-2">
                <Play className="w-5 h-5" />
                Probar Demo
              </Button>
              <Button size="lg" variant="outline" className="gap-2">
                Solicitar prueba piloto
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
            
            {/* Trust badges */}
            <div className="flex flex-wrap items-center justify-center gap-6 mt-10 text-muted-foreground text-sm">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-primary" />
                <span>Fácil de instalar</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-primary" />
                <span>Sin suscripción obligatoria</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-primary" />
                <span>Prueba piloto gratis</span>
              </div>
            </div>
          </div>

          {/* Hero Visual with real plant images */}
          <div className="mt-12 relative">
            <div className="absolute inset-0 bg-primary/5 rounded-3xl blur-3xl" />
            <Card className="relative mx-auto max-w-5xl overflow-hidden border-2">
              <CardContent className="p-0">
                <div className="bg-gradient-to-br from-secondary to-muted p-6 md:p-10">
                  <div className="grid md:grid-cols-3 gap-4">
                    {/* Plant cards with real images */}
                    <div className="bg-card rounded-2xl overflow-hidden shadow-lg">
                      <div className="h-32 relative">
                        <Image 
                          src="https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400&h=200&fit=crop" 
                          alt="Monstera Deliciosa"
                          fill
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
                        <Badge className="absolute bottom-2 left-2 bg-primary/90">Monstera</Badge>
                      </div>
                      <div className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Droplets className="w-4 h-4 text-chart-2" />
                            <span className="text-sm font-medium text-foreground">68%</span>
                          </div>
                          <Badge variant="secondary" className="text-xs bg-chart-1/20 text-chart-1">Óptimo</Badge>
                        </div>
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className="h-full w-[68%] bg-chart-2 rounded-full" />
                        </div>
                      </div>
                    </div>

                    <div className="bg-card rounded-2xl overflow-hidden shadow-lg">
                      <div className="h-32 relative">
                        <Image 
                          src="https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400&h=200&fit=crop" 
                          alt="Cactus"
                          fill
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
                        <Badge className="absolute bottom-2 left-2 bg-primary/90">Cactus</Badge>
                      </div>
                      <div className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Sun className="w-4 h-4 text-chart-3" />
                            <span className="text-sm font-medium text-foreground">1200 lux</span>
                          </div>
                          <Badge variant="secondary" className="text-xs bg-chart-3/20 text-chart-3">Alta luz</Badge>
                        </div>
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className="h-full w-[90%] bg-chart-3 rounded-full" />
                        </div>
                      </div>
                    </div>

                    <div className="bg-card rounded-2xl overflow-hidden shadow-lg">
                      <div className="h-32 relative">
                        <Image 
                          src="https://images.unsplash.com/photo-1597055181300-e3633a917e67?w=400&h=200&fit=crop" 
                          alt="Suculenta"
                          fill
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
                        <Badge className="absolute bottom-2 left-2 bg-primary/90">Suculenta</Badge>
                      </div>
                      <div className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Thermometer className="w-4 h-4 text-chart-4" />
                            <span className="text-sm font-medium text-foreground">23°C</span>
                          </div>
                          <Badge variant="secondary" className="text-xs bg-chart-1/20 text-chart-1">Óptimo</Badge>
                        </div>
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className="h-full w-[60%] bg-chart-4 rounded-full" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* User Types */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Diseñado para ti
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Ya sea que tengas plantas en casa o manejes un vivero, Growia se adapta a tus necesidades
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card className="p-6 hover:shadow-lg transition-shadow border-2 hover:border-primary/50">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Home className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">Para el Hogar</h3>
                  <p className="text-muted-foreground mb-4">
                    Cuida tus plantas de interior y exterior sin complicaciones. 
                    Recibe alertas cuando necesiten agua o atención.
                  </p>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <Check className="w-4 h-4 text-primary" />
                      Ideal para 1-20 plantas
                    </li>
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <Check className="w-4 h-4 text-primary" />
                      App simple e intuitiva
                    </li>
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <Check className="w-4 h-4 text-primary" />
                      Biblioteca de especies incluida
                    </li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow border-2 hover:border-primary/50">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-accent/20 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-7 h-7 text-accent-foreground" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">Para Viveros</h3>
                  <p className="text-muted-foreground mb-4">
                    Monitorea múltiples plantas y sectores desde una sola app. 
                    Estandariza el cuidado y evita pérdidas.
                  </p>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <Check className="w-4 h-4 text-primary" />
                      Agrupación por zonas/sectores
                    </li>
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <Check className="w-4 h-4 text-primary" />
                      Umbrales personalizables
                    </li>
                    <li className="flex items-center gap-2 text-muted-foreground">
                      <Check className="w-4 h-4 text-primary" />
                      Packs con descuento
                    </li>
                  </ul>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Features - Based on user interviews */}
      <section id="features" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">Funcionalidades clave</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Lo que realmente necesitas
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Diseñado en base a entrevistas con dueños de plantas y viveros
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon={<Bell className="w-6 h-6" />}
              title="Alertas Inteligentes"
              description="Notificaciones solo cuando hay un problema real. Sin ruido, sin spam. Tú decides qué alertas recibir."
              highlight
            />
            <FeatureCard
              icon={<Droplets className="w-6 h-6" />}
              title="Monitoreo de Humedad"
              description="Sensor capacitivo que mide la humedad del suelo sin oxidarse. Sabe cuándo regar y cuándo no."
            />
            <FeatureCard
              icon={<Sliders className="w-6 h-6" />}
              title="Umbrales Personalizados"
              description="Configura rangos específicos por tipo de planta. Un cactus no necesita lo mismo que una monstera."
              highlight
            />
            <FeatureCard
              icon={<Sun className="w-6 h-6" />}
              title="Sensor de Luz"
              description="Monitorea la luminosidad para ubicar cada planta donde reciba la luz que necesita."
            />
            <FeatureCard
              icon={<Users className="w-6 h-6" />}
              title="Zonas y Grupos"
              description="Agrupa plantas por sector, tipo o ubicación. Ideal para viveros con muchas plantas."
              highlight
            />
            <FeatureCard
              icon={<Thermometer className="w-6 h-6" />}
              title="Temperatura Ambiente"
              description="Controla la temperatura para proteger tus plantas de condiciones extremas."
            />
            <FeatureCard
              icon={<Smartphone className="w-6 h-6" />}
              title="Monitoreo Remoto"
              description="Ve el estado de tus plantas desde cualquier lugar, incluso cuando no estás en casa o el vivero."
            />
            <FeatureCard
              icon={<BookOpen className="w-6 h-6" />}
              title="Biblioteca de Especies"
              description="Parámetros ideales para cientos de especies. El sistema sabe qué necesita cada planta."
            />
            <FeatureCard
              icon={<Shield className="w-6 h-6" />}
              title="Riego Manual o Asistido"
              description="El sistema te avisa, tú decides. No hay riego automático que pueda arruinar tus plantas."
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Fácil de instalar y usar
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              No necesitas ser experto en tecnología. En minutos está funcionando.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <StepCard
              number="1"
              title="Coloca el sensor"
              description="Inserta el dispositivo en la maceta o sector. Es pequeño, discreto y resistente al agua."
              icon={<Wifi className="w-8 h-8" />}
            />
            <StepCard
              number="2"
              title="Conecta a WiFi"
              description="Abre la app, escanea el código y conecta a tu red. Toma menos de 2 minutos."
              icon={<Smartphone className="w-8 h-8" />}
            />
            <StepCard
              number="3"
              title="Recibe alertas"
              description="Cuando algo necesite atención, te avisamos. Sin notificaciones innecesarias."
              icon={<Bell className="w-8 h-8" />}
            />
          </div>
        </div>
      </section>

      {/* Pricing - v5 Argentina pricing */}
      <section id="pricing" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Precios en Argentina
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Pago único por el hardware. App con funciones básicas gratuitas.
            </p>
          </div>

          {/* Main products grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto mb-8">
            {/* Central */}
            <Card className="p-5">
              <div className="mb-4">
                <h3 className="text-base font-bold text-foreground mb-1">Unidad Central</h3>
                <p className="text-xs text-muted-foreground">Gateway WiFi (1 por sistema)</p>
              </div>
              <div className="mb-4">
                <span className="text-3xl font-bold text-foreground">$55.000</span>
                <span className="text-muted-foreground text-sm"> ARS</span>
              </div>
              <ul className="space-y-2 mb-4 text-sm">
                <PricingFeature>ESP32 con WiFi</PricingFeature>
                <PricingFeature>Recibe datos de hasta 20 nodos</PricingFeature>
                <PricingFeature>Conexión USB permanente</PricingFeature>
              </ul>
            </Card>

            {/* Nodo sensor */}
            <Card className="p-5">
              <div className="mb-4">
                <h3 className="text-base font-bold text-foreground mb-1">Nodo Sensor</h3>
                <p className="text-xs text-muted-foreground">1 por planta o sector</p>
              </div>
              <div className="mb-4">
                <span className="text-3xl font-bold text-foreground">$48.000</span>
                <span className="text-muted-foreground text-sm"> ARS</span>
              </div>
              <ul className="space-y-2 mb-4 text-sm">
                <PricingFeature>Sensor humedad suelo</PricingFeature>
                <PricingFeature>Sensor luz (LDR)</PricingFeature>
                <PricingFeature>Sensor temp/humedad ambiente</PricingFeature>
                <PricingFeature>Batería recargable USB-C</PricingFeature>
              </ul>
            </Card>

            {/* Módulo riego */}
            <Card className="p-5 bg-secondary/30">
              <Badge variant="secondary" className="mb-3 text-xs">Opcional</Badge>
              <div className="mb-4">
                <h3 className="text-base font-bold text-foreground mb-1">Módulo Riego</h3>
                <p className="text-xs text-muted-foreground">Automatiza el riego</p>
              </div>
              <div className="mb-4">
                <span className="text-3xl font-bold text-foreground">$38.000</span>
                <span className="text-muted-foreground text-sm"> ARS</span>
              </div>
              <ul className="space-y-2 mb-4 text-sm">
                <PricingFeature>Bomba de agua 5V</PricingFeature>
                <PricingFeature>Relé integrado</PricingFeature>
                <PricingFeature>Se conecta al nodo</PricingFeature>
              </ul>
            </Card>

            {/* Suscripción */}
            <Card className="p-5 bg-primary/5 border-primary/30">
              <Badge className="mb-3 text-xs">Premium</Badge>
              <div className="mb-4">
                <h3 className="text-base font-bold text-foreground mb-1">Suscripción App</h3>
                <p className="text-xs text-muted-foreground">Funciones avanzadas</p>
              </div>
              <div className="mb-4">
                <span className="text-3xl font-bold text-primary">$20.000</span>
                <span className="text-muted-foreground text-sm"> /mes</span>
              </div>
              <ul className="space-y-2 mb-4 text-sm">
                <PricingFeature>Historial ilimitado</PricingFeature>
                <PricingFeature>Reportes avanzados</PricingFeature>
                <PricingFeature>Múltiples usuarios</PricingFeature>
                <PricingFeature>Soporte prioritario</PricingFeature>
              </ul>
            </Card>
          </div>

          {/* Kits */}
          <div className="text-center mb-6">
            <h3 className="text-xl font-bold text-foreground mb-2">Kits armados</h3>
            <p className="text-sm text-muted-foreground">Comprá todo junto y ahorrá</p>
          </div>

          <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-3 max-w-6xl mx-auto">
            <Card className="p-4 text-center">
              <h4 className="font-semibold text-foreground text-sm mb-1">Starter</h4>
              <p className="text-xs text-muted-foreground mb-2">Central + 1 nodo</p>
              <p className="text-lg font-bold text-foreground">$95.000</p>
            </Card>
            
            <Card className="p-4 text-center border-2 border-primary relative">
              <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 text-xs px-2">Popular</Badge>
              <h4 className="font-semibold text-foreground text-sm mb-1">Duo</h4>
              <p className="text-xs text-muted-foreground mb-2">Central + 2 nodos</p>
              <p className="text-lg font-bold text-primary">$125.000</p>
            </Card>
            
            <Card className="p-4 text-center">
              <h4 className="font-semibold text-foreground text-sm mb-1">Family</h4>
              <p className="text-xs text-muted-foreground mb-2">Central + 5 nodos</p>
              <p className="text-lg font-bold text-foreground">$235.000</p>
            </Card>
            
            <Card className="p-4 text-center">
              <h4 className="font-semibold text-foreground text-sm mb-1">Green</h4>
              <p className="text-xs text-muted-foreground mb-2">Central + 10 nodos</p>
              <p className="text-lg font-bold text-foreground">$395.000</p>
            </Card>
            
            <Card className="p-4 text-center">
              <h4 className="font-semibold text-foreground text-sm mb-1">Pro</h4>
              <p className="text-xs text-muted-foreground mb-2">Central + 15 nodos</p>
              <p className="text-lg font-bold text-foreground">$560.000</p>
            </Card>
            
            <Card className="p-4 text-center bg-secondary/50">
              <h4 className="font-semibold text-foreground text-sm mb-1">Vivero</h4>
              <p className="text-xs text-muted-foreground mb-2">Central + 20 nodos</p>
              <p className="text-lg font-bold text-foreground">$720.000</p>
            </Card>
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground">
              Precios en pesos argentinos. App básica gratuita incluida con todos los kits.
            </p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Lo que dicen nuestros usuarios
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Feedback de pruebas piloto con viveros y hogares
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="p-6">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-chart-3 text-chart-3" />
                  ))}
                </div>
                <p className="text-foreground mb-4 italic">&ldquo;{testimonial.quote}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <Card className="max-w-4xl mx-auto bg-primary text-primary-foreground p-10 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Prueba Growia sin compromiso
            </h2>
            <p className="text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
              Participá de nuestra prueba piloto gratuita. Probalo en tus plantas y danos tu feedback.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                variant="secondary"
                onClick={onStartDemo}
                className="gap-2"
              >
                <Play className="w-5 h-5" />
                Ver Demo de la App
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10"
              >
                Solicitar prueba piloto
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 bg-card border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Leaf className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-foreground">Growia</span>
            </div>
            <p className="text-muted-foreground text-sm">
              2026 Growia. Sistema IoT de cuidado inteligente de plantas.
            </p>
            <div className="flex gap-6">
              <a href="#" className="text-muted-foreground hover:text-foreground text-sm">Privacidad</a>
              <a href="#" className="text-muted-foreground hover:text-foreground text-sm">Términos</a>
              <a href="#" className="text-muted-foreground hover:text-foreground text-sm">Contacto</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({ 
  icon, 
  title, 
  description,
  highlight
}: { 
  icon: React.ReactNode
  title: string
  description: string
  highlight?: boolean
}) {
  return (
    <Card className={`p-5 hover:shadow-lg transition-shadow ${highlight ? 'border-primary/50 bg-primary/5' : ''}`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${highlight ? 'bg-primary/20 text-primary' : 'bg-secondary text-foreground'}`}>
        {icon}
      </div>
      <h3 className="text-base font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </Card>
  )
}

function StepCard({ 
  number, 
  title, 
  description, 
  icon 
}: { 
  number: string
  title: string
  description: string
  icon: React.ReactNode
}) {
  return (
    <div className="text-center">
      <div className="relative inline-flex mb-6">
        <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
          {icon}
        </div>
        <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
          {number}
        </div>
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  )
}

function PricingFeature({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 text-sm text-foreground">
      <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
        <Check className="w-3 h-3 text-primary" />
      </div>
      {children}
    </li>
  )
}
