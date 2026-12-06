import type { Metadata } from 'next';
import './globals.css';

// Metadatos generales de la aplicación para SEO y pestaña del navegador
export const metadata: Metadata = {
title: 'Catálogo Oficial de Cases | Protección y Diseño',
description:
'Explora modelos de cases por marca y código de celular. Consulta disponibilidad directa por WhatsApp.',
};

// Componente raíz obligatorio en Next.js App Router
export default function RootLayout({
children,
}: {
children: React.ReactNode;
}) {
return (


{/* Tipografías de Google Fonts usadas por los temas visuales de la tienda */}


{children}

);
}
