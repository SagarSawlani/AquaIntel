import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Fish,
  GitMerge,
  Globe,
  LayoutGrid,
  BarChart,
  BrainCircuit,
  Database
} from 'lucide-react';
import Logo from '@/components/logo';

export default function Home() {
  return (
    <div className="flex flex-col min-h-dvh bg-background selection:bg-primary/20 selection:text-primary">
      <header className="px-4 lg:px-6 h-16 flex items-center bg-background/80 backdrop-blur-sm sticky top-0 z-50 border-b border-border/60 shadow-soft-sm">
        <Link href="#" className="flex items-center justify-center" prefetch={false}>
          <Logo className="h-8 w-auto" />
        </Link>
        <nav className="ml-auto hidden md:flex gap-2 sm:gap-4">
          <Link
            href="#features"
            className="text-sm font-medium text-foreground/80 hover:text-foreground relative after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 after:origin-center hover:after:scale-x-100 px-2 py-1"
            prefetch={false}
          >
            Features
          </Link>
          <Link
            href="#testimonials"
            className="text-sm font-medium text-foreground/80 hover:text-foreground relative after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 after:origin-center hover:after:scale-x-100 px-2 py-1"
            prefetch={false}
          >
            Testimonials
          </Link>
           <Link
            href="/dashboard"
            className="text-sm font-medium text-foreground/80 hover:text-foreground relative after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 after:origin-center hover:after:scale-x-100 px-2 py-1"
            prefetch={false}
          >
            Dashboard
          </Link>
        </nav>
        <Button asChild className="ml-4 transition-transform duration-300 hover:scale-105">
          <Link href="/dashboard">Get Started</Link>
        </Button>
      </header>
      <main className="flex-1">
        <section className="w-full py-20 md:py-32 lg:py-40 relative overflow-hidden">
           <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent -z-10 animate-fade-in" />
          <div className="container mx-auto px-4 md:px-6 text-center">
            <div className="max-w-3xl mx-auto space-y-6 animate-fade-in" style={{animationDelay: '200ms'}}>
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl font-headline bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                AquaIntel: Unlocking the Secrets of the Ocean
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground">
                A unified platform for marine data, enabling cross-domain analysis, visualization, and AI-driven insights for scientists and researchers.
              </p>
              <div className="space-x-4">
                <Button asChild size="lg" className="transition-transform duration-300 hover:scale-105">
                  <Link href="/dashboard">Access Dashboard</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="transition-transform duration-300 hover:scale-105">
                  <Link href="#features">Learn More</Link>
                </Button>
              </div>
            </div>
            <div className="mt-12 lg:mt-20 max-w-5xl mx-auto animate-fade-in" style={{animationDelay: '400ms'}}>
                 <Image
                  src="https://images.unsplash.com/photo-1606139584379-0151d5374485?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                  alt="Ocean"
                  width={1920}
                  height={1080}
                  priority
                  quality={100}
                  className="rounded-2xl object-cover"
                  />

            
            </div>
          </div>
        </section>

        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-background">
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground">Key Features</div>
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Advanced Tools for Marine Research</h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                AquaIntel integrates cutting-edge technology to provide a comprehensive suite of tools for data analysis and visualization.
              </p>
            </div>
            <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { icon: LayoutGrid, title: "Central Dashboard", description: "View key metrics, recent uploads, and AI-generated alerts in a modern, intuitive dashboard." },
                { icon: Globe, title: "Geospatial Mapping", description: "Render ocean data layers like temperature and salinity on an interactive map." },
                { icon: BrainCircuit, title: "AI Correlation Tool", description: "Discover hidden relationships between diverse datasets with our AI-powered analysis tool." },
                { icon: Fish, title: "Otolith Analysis", description: "Automatically extract morphometric data from otolith images using advanced AI models." },
                { icon: Database, title: "Unified Datasets", description: "Manage and browse all your scientific datasets from one centralized location." },
                { icon: BarChart, title: "Data Visualization", description: "Create insightful charts and graphs to better understand your research data." },
              ].map((feature, i) => (
                <Card key={i} className="flex flex-col transition-all duration-300 hover:shadow-soft-md hover:-translate-y-1">
                  <CardHeader className="flex flex-row items-center gap-4">
                      <div className="bg-primary/10 text-primary p-3 rounded-lg">
                          <feature.icon className="h-6 w-6" />
                      </div>
                      <CardTitle className="text-xl font-headline">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="testimonials" className="w-full py-12 md:py-24 lg:py-32 bg-muted/40">
            <div className="container mx-auto px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground">Testimonials</div>
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Trusted by Leading Marine Scientists</h2>
                    <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                        Hear what researchers are saying about the AquaIntel platform.
                    </p>
                </div>
                <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12">
                    <Card className="bg-background/80 backdrop-blur-sm transition-all duration-300 hover:shadow-soft-md">
                        <CardContent className="p-6">
                            <div className="space-y-4">
                                <p className="text-lg italic text-foreground/90">"AquaIntel has revolutionized how we approach data analysis. The AI correlation tool uncovered insights we hadn't seen in years of manual analysis."</p>
                                <div className="flex items-center gap-4 pt-2">
                                    <Avatar className="w-12 h-12 border-2 border-primary/50">
                                        <AvatarImage src="https://picsum.photos/100?random=10" data-ai-hint="person face" />
                                        <AvatarFallback>DE</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold text-foreground">Dr. Alistair Finch</p>
                                        <p className="text-sm text-muted-foreground">Oceanographic Institute</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-background/80 backdrop-blur-sm transition-all duration-300 hover:shadow-soft-md">
                        <CardContent className="p-6">
                            <div className="space-y-4">
                                <p className="text-lg italic text-foreground/90">"The ability to visualize geospatial and eDNA data on a single platform is a game-changer for biodiversity research. It's intuitive and incredibly powerful."</p>
                                <div className="flex items-center gap-4 pt-2">
                                    <Avatar className="w-12 h-12 border-2 border-primary/50">
                                        <AvatarImage src="https://picsum.photos/100?random=11" data-ai-hint="woman face" />
                                        <AvatarFallback>LR</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold text-foreground">Dr. Lena Rodriguez</p>
                                        <p className="text-sm text-muted-foreground">Center for Marine Biology</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>
      </main>
      <footer className="bg-muted/20 border-t border-border/60">
        <div className="container mx-auto py-8 px-4 md:px-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                 <div className="flex items-center gap-4">
                    <Logo className="h-8 w-auto" />
                    <p className="text-sm text-muted-foreground">&copy; 2024 AquaIntel. All rights reserved.</p>
                 </div>
                <nav className="flex gap-4 sm:gap-6">
                    <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors" prefetch={false}>
                        Terms of Service
                    </Link>
                    <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors" prefetch={false}>
                        Privacy
                    </Link>
                     <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors" prefetch={false}>
                        Contact
                    </Link>
                </nav>
            </div>
        </div>
      </footer>
    </div>
  );
}