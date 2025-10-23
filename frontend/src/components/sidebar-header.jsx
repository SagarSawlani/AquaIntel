"use client";

import { useSidebar } from "@/components/ui/sidebar";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { PanelLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";

function SidebarHeader() {
  const { state } = useSidebar();

  return (
    <div className="flex items-center justify-between p-4 border-b border-border">
      <div className="flex items-center gap-2">
        {/* AquaIntel Logo - Replace with your actual logo */}
        <div className="flex items-center justify-center w-8 h-8 bg-blue-600 rounded-lg">
          <span className="text-white font-bold text-sm">AI</span>
        </div>
        
        {/* Show text only when sidebar is expanded */}
        {state === "expanded" && (
          <span className="font-semibold text-lg">AquaIntel</span>
        )}
      </div>
      
      {/* Custom smaller toggle button */}
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          "h-8 w-8 text-foreground/80 hover:text-foreground transition-all",
          state === "collapsed" && "h-6 w-6" // Even smaller when collapsed
        )}
        onClick={() => useSidebar().toggleSidebar()}
      >
        <PanelLeft className={cn(
          "h-4 w-4 transition-transform",
          state === "collapsed" && "rotate-180"
        )} />
        <span className="sr-only">Toggle Sidebar</span>
      </Button>
    </div>
  );
}