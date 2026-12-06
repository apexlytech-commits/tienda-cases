import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
title: 'Catálogo Oficial de Cases | Protección y Diseño',
description:
'Explora modelos de cases por marca y código de celular. Consulta disponibilidad directa por WhatsApp.',
};

export default function RootLayout({
children,
}: {
children: React.ReactNode;
}) {
return (







{children}


);
}
