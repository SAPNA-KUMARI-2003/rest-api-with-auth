"use client";

import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header({ setIsOpen }) {
  return (
    <header className="flex h-14 items-center justify-between border-b px-4 sm:px-6 bg-background">

      {/* Mobile hamburger button */}
      <Button
        variant="ghost"
        size="icon"
        className="sm:hidden"
        onClick={() => setIsOpen(true)}
      >
        <Menu className="h-6 w-6" />
      </Button>

      <h1 className="text-lg font-semibold">TaskFlow</h1>

      <div></div>
    </header>
  );
}
