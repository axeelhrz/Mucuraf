"use client";

import Link from "next/link";
import Image from "next/image";
import { UserControl } from "./user-control";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { AuthButtons } from "./auth-buttons";
import CarritoTrigger from "../carrito/carrito-trigger";
import { UserData, Local } from "@/types/user";

const navRoutes = [
  {
    href: "/impresiones",
    label: "Impresiones",
  },
  // {
  //   href: "/tienda",
  //   label: "Tienda",
  // },
  // {
  //   href: "/contacto",
  //   label: "Contacto",
  // },
];



export default function SiteHeader({ userData, locales }: { userData?: UserData; locales: Local[] }) {
  const pathname = usePathname();
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <nav className="mx-auto flex h-14 items-center justify-between px-4 sm:h-16 sm:px-6 lg:px-8">
        {/* Logo a la izquierda */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-semibold tracking-tight"
            aria-label="Ir al inicio"
          >
            <Image
              src="/logo.png"
              alt="Mucura Logo"
              width={40}
              height={40}
              className="h-8 w-auto sm:h-10"
            />
          </Link>
        </div>

        {/* Rutas de navegación centradas */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden md:flex items-center gap-6">
          {navRoutes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                "font-medium text-gray-700 hover:text-primary transition-colors",
                pathname === route.href && "text-primary"
              )}
            >
              {route.label}
            </Link>
          ))}
        </div>

        {/* Botones de autenticación o avatar a la derecha */}
        <div className="flex items-center gap-3">
          {userData ? (
            <>
              <CarritoTrigger locales={locales} />
              <UserControl userId={userData.id} userData={userData} />
            </>
          ) : (
            <>
              <AuthButtons />
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
