import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { 
    DropdownMenu, 
    DropdownMenuContent, 
    DropdownMenuItem, 
    DropdownMenuLabel, 
    DropdownMenuSeparator, 
    DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
    Sidebar, 
    SidebarContent, 
    SidebarHeader, 
    SidebarInset, 
    SidebarProvider, 
    SidebarTrigger
} from "@/components/ui/sidebar";
import Logo from "@/components/logo";
import { DashboardNav } from "@/components/dashboard-nav";
import { Home, Settings, LogOut, User, PanelLeft } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" variant="sidebar" side="left">
        <SidebarHeader className="p-4 flex items-center justify-center">
          <Link href="/dashboard" className="flex items-center gap-2">
            <Logo className="h-8 w-auto" />
            {/* <span className="sidebar-logo-text text-lg font-semibold font-headline bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
              AquaIntel
            </span> */}
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <DashboardNav />
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6 shadow-soft-sm">
          <div className="flex items-center gap-3">
            {/* Mobile sidebar trigger */}
            <SidebarTrigger className="md:hidden h-9 w-9">
              <PanelLeft className="h-5 w-5" />
            </SidebarTrigger>
            
            {/* Desktop: Title with toggle on the right */}
            <div className="hidden md:flex items-center gap-3">
              <h1 className="text-lg font-semibold md:text-xl font-headline bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                AquaIntel Platform
              </h1>
              {/* <SidebarTrigger className="h-9 w-9">
                <PanelLeft className="h-5 w-5" />
              </SidebarTrigger> */}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild className="rounded-full w-9 h-9">
              <Link href="/">
                <Home className="h-4 w-4" />
              </Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar className="h-10 w-10 border-2 border-primary/50">
                    <AvatarImage src="https://picsum.photos/100" alt="@shadcn" />
                    <AvatarFallback>SR</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">Dr. Serena Reynolds</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      serena.r@cmlre.org
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="flex gap-2">
                  <User className="w-4 h-4"/> 
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem className="flex gap-2">
                  <Settings className="w-4 h-4" /> 
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="flex gap-2">
                  <LogOut className="w-4 h-4"/> 
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8 selection:bg-primary/20 selection:text-primary">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}