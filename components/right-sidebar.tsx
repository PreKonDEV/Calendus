"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Settings, ChevronLeft, ChevronRight } from "lucide-react"
import { RulesModal } from "@/components/regles/rules-modal"
import { cn } from "@/lib/utils"

interface RightSidebarProps {
  children: React.ReactNode
}

export function RightSidebar({ children }: RightSidebarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [showRules, setShowRules] = useState(false)

  return (
    <div className="relative flex w-full h-full">
      <div className={cn("flex-1 transition-all duration-300", isOpen && "mr-64")}>
        {children}
      </div>

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="right" className="w-64 p-0">
          <SheetHeader className="p-4 border-b">
            <SheetTitle>Options</SheetTitle>
          </SheetHeader>

          <div className="flex-1 p-4 overflow-y-auto">
            <Button
              variant="outline"
              className="justify-start w-full gap-2"
              onClick={() => {
                setShowRules(true)
                setIsOpen(false)
              }}
            >
              <Settings className="w-4 h-4" />
              Créer des règles
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <Button
        variant="outline"
        size="icon"
        className={cn(
          "fixed right-0 top-1/2 z-50 h-8 w-8 -translate-y-1/2 rounded-l-md rounded-r-none border-r-0",
          isOpen && "right-64"
        )}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? (
          <ChevronRight className="w-4 h-4" />
        ) : (
          <ChevronLeft className="w-4 h-4" />
        )}
      </Button>

      <RulesModal open={showRules} onOpenChange={setShowRules} />
    </div>
  )
}