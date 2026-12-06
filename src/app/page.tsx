'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Search, MessageCircle, X, ChevronRight, Lock,
  LayoutDashboard, Package, Layers, Palette, Settings, Plus,
  Trash2, Edit3, Upload, AlertTriangle, CheckCircle2, ArrowUpRight,
  Instagram, Smartphone, LogOut, Menu, ShieldCheck,
  User, Users
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const THEME_PRESETS = [
  {
    name: 'Champagne Noir (Por defecto)',
    primary: '#141414',
    secondary: '#C5A880',
    background: '#FAF8F5',
    surface: '#FFFFFF',
    textPrimary: '#18181B',
    textSecondary: '#6E6A63',
  },
  {
    name: 'Obsidian & Gold',
    primary: '#D4AF37',
    secondary: '#27272A',
    background: '#0F0F11',
    surface: '#18181B',
    textPrimary: '#F4F4F5',
    textSecondary: '#A1A1AA',
  },
  {
    name: 'Alabaster & Sage',
    primary: '#23382C',
    secondary: '#A3B18A',
    background: '#F6F7F4',
    surface: '#FFFFFF',
    textPrimary: '#1C2520',
    textSecondary: '#5C6B62',
  },
  {
    name: 'Espresso & Sand',
    primary: '#3E2723',
    secondary: '#C8A98E',
    background: '#F7F3EE',
    surface: '#FFFFFF',
    textPrimary: '#2B1B17',
    textSecondary: '#796862',
  },
];

const FONT_OPTIONS = [
  { id: 'editorial', label: 'Editorial (Playfair Display + Jakarta)', heading: "'Playfair Display', Georgia, serif", body: "'Plus Jakarta Sans', system-ui, sans-serif" },
  { id: 'modern', label: 'Moderno Minimalista (Inter)', heading: "'Inter', system-ui, sans-serif", body: "'Inter', system-ui, sans-serif" },
  { id: 'classic', label: 'Clásico Sofisticado (Cormorant + Sans)', heading: "'Cormorant Garamond', Georgia, serif", body: "'Plus Jakarta Sans', system-ui, sans-serif" },
];

export default function StorePlatform() {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);

  const [brands, setBrands] = useState<any[]>([]);
  const [deviceCodes, setDeviceCodes] = useState<any[]>([]);
  const [colors, setColors] = useState<any[]>([]);
  const [caseModels, setCaseModels] = useState<any[]>([]);
  const [storeSettings, setStoreSettings] = useState({
    store_name: 'STUDIO CASE',
    store_description: 'Protección especializada y diseños exclusivos para tu celular.',
    whatsapp_number: '51999888777',
    instagram_url: '',
    tiktok_url: '',
    contact_email: '',
    show_exact_stock: false,
    low_stock_threshold: 3,
  });
  const [themeSettings, setThemeSettings] = useState({
    preset_name: 'Champagne Noir (Por defecto)',
    color_primary: '#141414',
    color_secondary: '#C5A880',
    color_background: '#FAF8F5',
    color_surface: '#FFFFFF',
    color_text_primary: '#18181B',
    color_text_secondary: '#6E6A63',
    font_id: 'editorial',
    logo_url: '',
    hero_image_url: 'https://images.unsplash.com/photo-1616348436168-de43ad0db179?auto=format&fit=crop&w=1600&q=85',
    hero_title: 'Protección a la medida de tu celular.',
    hero_subtitle: 'Encuentra tu modelo de case ideal por marca y código exacto.',
    hero_cta_text: 'Buscar mi Modelo',
  });

  const [isAdminRoute, setIsAdminRoute] = useState(false);
  const [adminTab, setAdminTab] = useState('dashboard');
  const [selectedCaseModal, setSelectedCaseModal] = useState<any>(null);

  const [filterBrand, setFilterBrand] = useState('all');
  const [filterCode, setFilterCode] = useState('all');
  const [filterStyleType, setFilterStyleType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('admin')) {
      setIsAdminRoute(true);
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const fetchAllData = useCallback(async () => {
    try {
      const [
        { data: brandsData },
        { data: codesData },
        { data: colorsData },
        { data: casesData },
        { data: storeData },
        { data: themeData },
      ] = await Promise.all([
        supabase.from('brands').select('*').order('display_order', { ascending: true }),
        supabase.from('device_codes').select('*').order('code', { ascending: true }),
        supabase.from('colors').select('*').order('name', { ascending: true }),
        supabase
          .from('case_models')
          .select('*, case_brand_colors(*), case_lote_designs(*), case_code_inventory(*)')
          .order('created_at', { ascending: false }),
        supabase.from('store_settings').select('*').eq('id', 1).single(),
        supabase.from('theme_settings').select('*').eq('id', 1).single(),
      ]);

      if (brandsData) setBrands(brandsData);
      if (codesData) setDeviceCodes(codesData);
      if (colorsData) setColors(colorsData);
      if (casesData) setCaseModels(casesData);
      if (storeData) setStoreSettings(storeData);
      if (themeData) setThemeSettings(themeData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const uploadImageToSupabase = async (file: File, folder: string): Promise<string | null> => {
    const ext = file.name.split('.').pop() || 'jpg';
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error } = await supabase.storage.from('catalog-media').upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });
    if (error) {
      showToast(`Error subiendo imagen: ${error.message}`, 'error');
      return null;
    }
    const { data } = supabase.storage.from('catalog-media').getPublicUrl(fileName);
    return data.publicUrl;
  };

  const activeFont = useMemo(
    () => FONT_OPTIONS.find((f) => f.id === themeSettings.font_id) || FONT_OPTIONS[0],
    [themeSettings.font_id]
  );

  const buildWhatsAppUrl = (customText?: string) => {
    const cleanPhone = (storeSettings.whatsapp_number || '').replace(/\D/g, '');
    const defaultMsg = `Hola ${storeSettings.store_name}, quisiera consultar por los modelos de cases disponibles.`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(customText || defaultMsg)}`;
  };

  const getStockBadge = (stock: number) => {
    if (stock <= 0) {
      return { label: 'Agotado', color: '#991B1B', bg: '#FEE2E2', available: false };
    }
    if (stock <= (storeSettings.low_stock_threshold || 3)) {
      return {
        label: storeSettings.show_exact_stock ? `Últimas ${stock} uds.` : 'Últimas unidades',
        color: '#B45309',
        bg: '#FEF3C7',
        available: true,
      };
    }
    return {
      label: storeSettings.show_exact_stock ? `${stock} disponibles` : 'Disponible',
      color: '#166534',
      bg: '#DCFCE7',
      available: true,
    };
  };

  const publishedCases = useMemo(() => caseModels.filter((c) => c.is_published), [caseModels]);
  const newArrivals = useMemo(() => publishedCases.filter((c) => c.is_new), [publishedCases]);

  const filteredCatalog = useMemo(() => {
    return publishedCases.filter((item) => {
      if (filterStyleType !== 'all' && item.variant_mode !== filterStyleType) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = item.name.toLowerCase().includes(q);
        const matchLote = (item.lote_name || '').toLowerCase().includes(q);
        const matchCode = (item.case_code_inventory || []).some((inv: any) => {
          const codeObj = deviceCodes.find((dc) => dc.id === inv.device_code_id);
          return codeObj?.code.toLowerCase().includes(q);
        });
        if (!matchName && !matchLote && !matchCode) return false;
      }

      if (filterBrand !== 'all' || filterCode !== 'all') {
        const hasMatch = (item.case_code_inventory || []).some((inv: any) => {
          const codeObj = deviceCodes.find((dc) => dc.id === inv.device_code_id);
          if (filterBrand !== 'all' && codeObj?.brand_id !== filterBrand) return false;
          if (filterCode !== 'all' && inv.device_code_id !== filterCode) return false;
          return true;
        });
        if (!hasMatch) return false;
      }

      return true;
    });
  }, [publishedCases, searchQuery, filterBrand, filterCode, filterStyleType, deviceCodes]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-200 text-sm">
        Cargando catálogo...
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: themeSettings.color_background,
        color: themeSettings.color_text_primary,
        fontFamily: activeFont.body,
        minHeight: '100vh',
      }}
      className="transition-colors duration-300"
    >
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-zinc-900 text-white text-sm shadow-2xl border border-zinc-700">
          {toast.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {session && !isAdminRoute && (
        <div className="bg-zinc-950 text-zinc-200 text-xs px-4 py-2 flex items-center justify-between">
          <span>Sesión de administrador activa ({session.user.email})</span>
          <button
            onClick={() => setIsAdminRoute(true)}
            className="px-3 py-1 rounded-lg bg-amber-400 text-zinc-950 font-semibold"
          >
            Ir al Panel Admin
          </button>
        </div>
      )}

      {!isAdminRoute ? (
        <div>
          <header
            style={{
              backgroundColor: themeSettings.color_surface,
              borderColor: `${themeSettings.color_text_secondary}22`,
            }}
            className="border-b sticky top-0 z-40 backdrop-blur-md bg-opacity-95"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
              <a href="#inicio" className="flex items-center gap-3">
                {themeSettings.logo_url ? (
                  <img
                    src={themeSettings.logo_url}
                    alt={storeSettings.store_name}
                    className="h-10 w-auto object-contain rounded"
                  />
                ) : (
                  <div
                    style={{ backgroundColor: themeSettings.color_primary, color: themeSettings.color_surface }}
                    className="w-9 h-9 rounded-xl flex items-center justify-center font-semibold tracking-wider text-sm"
                  >
                    {(storeSettings.store_name || 'SC').slice(0, 2).toUpperCase()}
                  </div>
                )}
                <span
                  style={{ fontFamily: activeFont.heading }}
                  className="text-xl sm:text-2xl font-semibold tracking-tight"
                >
                  {storeSettings.store_name}
                </span>
              </a>

              <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
                <a href="#inicio" className="hover:opacity-70 transition">Inicio</a>
                <a href="#catalogo" className="hover:opacity-70 transition">Modelos de Case</a>
                <a href="#novedades" className="hover:opacity-70 transition">Novedades</a>
                <a href="#contacto" className="hover:opacity-70 transition">Contacto</a>
              </nav>

              <div className="flex items-center gap-3">
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ backgroundColor: themeSettings.color_primary, color: themeSettings.color_surface }}
                  className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium hover:opacity-90 transition shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Pedir por WhatsApp</span>
                </a>
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden p-2 rounded-lg border border-current/15"
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {mobileMenuOpen && (
              <div
                style={{ backgroundColor: themeSettings.color_surface }}
                className="md:hidden border-t border-current/10 px-4 py-4 space-y-3 text-sm"
              >
                <a href="#inicio" onClick={() => setMobileMenuOpen(false)} className="block py-2 font-medium">Inicio</a>
                <a href="#catalogo" onClick={() => setMobileMenuOpen(false)} className="block py-2 font-medium">Modelos de Case</a>
                <a href="#novedades" onClick={() => setMobileMenuOpen(false)} className="block py-2 font-medium">Novedades</a>
                <a href="#contacto" onClick={() => setMobileMenuOpen(false)} className="block py-2 font-medium">Contacto</a>
              </div>
            )}
          </header>

          <section id="inicio" className="relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
              <div
                style={{
                  backgroundColor: themeSettings.color_surface,
                  borderColor: `${themeSettings.color_text_secondary}20`,
                }}
                className="rounded-3xl overflow-hidden border shadow-sm grid grid-cols-1 lg:grid-cols-12"
              >
                <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center">
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {brands.filter((b) => b.is_frequent).map((b) => (
                      <span
                        key={b.id}
                        style={{
                          backgroundColor: `${themeSettings.color_secondary}25`,
                          color: themeSettings.color_text_primary,
                        }}
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                      >
                        {b.name}
                      </span>
                    ))}
                  </div>

                  <h1
                    style={{ fontFamily: activeFont.heading }}
                    className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.12] mb-5"
                  >
                    {themeSettings.hero_title}
                  </h1>

                  <p
                    style={{ color: themeSettings.color_text_secondary }}
                    className="text-base sm:text-lg leading-relaxed mb-8 max-w-lg"
                  >
                    {themeSettings.hero_subtitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-4">
                    <a
                      href="#catalogo"
                      style={{ backgroundColor: themeSettings.color_primary, color: themeSettings.color_surface }}
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-medium hover:opacity-90 transition shadow-md"
                    >
                      <span>{themeSettings.hero_cta_text}</span>
                      <ChevronRight className="w-4 h-4" />
                    </a>
                    <a
                      href={buildWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ borderColor: `${themeSettings.color_text_secondary}40` }}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-medium border hover:opacity-75 transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Consultar Código</span>
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-6 relative min-h-[300px] sm:min-h-[420px] bg-zinc-200">
                  <img
                    src={themeSettings.hero_image_url}
                    alt="Portada"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </section>

          <section id="catalogo" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="mb-8">
              <p
                style={{ color: themeSettings.color_secondary }}
                className="text-xs font-semibold uppercase tracking-widest mb-1.5"
              >
                Selecciona tu estilo de funda
              </p>
              <h2 style={{ fontFamily: activeFont.heading }} className="text-2xl sm:text-4xl font-semibold">
                Modelos de Cases Disponibles
              </h2>
            </div>

            <div
              style={{
                backgroundColor: themeSettings.color_surface,
                borderColor: `${themeSettings.color_text_secondary}22`,
              }}
              className="p-4 sm:p-6 rounded-2xl border mb-8 shadow-sm space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
                <div className="relative lg:col-span-5">
                  <Search
                    style={{ color: themeSettings.color_text_secondary }}
                    className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Escribe un modelo (ej. Silicone, 360) o código (ej. A27)..."
                    style={{
                      backgroundColor: themeSettings.color_background,
                      borderColor: `${themeSettings.color_text_secondary}25`,
                    }}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm focus:outline-none"
                  />
                </div>

                <div className="lg:col-span-2">
                  <select
                    value={filterBrand}
                    onChange={(e) => {
                      setFilterBrand(e.target.value);
                      setFilterCode('all');
                    }}
                    style={{
                      backgroundColor: themeSettings.color_background,
                      borderColor: `${themeSettings.color_text_secondary}25`,
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none"
                  >
                    <option value="all">Todas las marcas</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <select
                    value={filterCode}
                    onChange={(e) => setFilterCode(e.target.value)}
                    style={{
                      backgroundColor: themeSettings.color_background,
                      borderColor: `${themeSettings.color_text_secondary}25`,
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none"
                  >
                    <option value="all">Todos los códigos</option>
                    {deviceCodes
                      .filter((dc) => filterBrand === 'all' || dc.brand_id === filterBrand)
                      .map((dc) => {
                        const b = brands.find((br) => br.id === dc.brand_id);
                        return (
                          <option key={dc.id} value={dc.id}>
                            {filterBrand === 'all' ? `${b?.name} ${dc.code}` : dc.code}
                          </option>
                        );
                      })}
                  </select>
                </div>

                <div className="lg:col-span-3">
                  <select
                    value={filterStyleType}
                    onChange={(e) => setFilterStyleType(e.target.value)}
                    style={{
                      backgroundColor: themeSettings.color_background,
                      borderColor: `${themeSettings.color_text_secondary}25`,
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none"
                  >
                    <option value="all">Todos los estilos (Colores y Diseños)</option>
                    <option value="colors">Solo Colores Sólidos / Metálicos</option>
                    <option value="lote_designs">Solo Lotes con Diseños (Hombre/Mujer)</option>
                  </select>
                </div>
              </div>
            </div>

            {filteredCatalog.length === 0 ? (
              <div
                style={{ backgroundColor: themeSettings.color_surface, borderColor: `${themeSettings.color_text_secondary}22` }}
                className="rounded-3xl border p-12 text-center"
              >
                <Smartphone className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <h3 className="text-lg font-semibold mb-1">Aún no hay modelos publicados con este filtro</h3>
                <p style={{ color: themeSettings.color_text_secondary }} className="text-sm mb-5 max-w-md mx-auto">
                  Escríbenos directamente por WhatsApp indicando la marca y el código de tu celular para confirmarte disponibilidad.
                </p>
                <a
                  href={buildWhatsAppUrl('Hola, quisiera consultar qué modelos de cases tienen disponibles para mi celular.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ backgroundColor: themeSettings.color_primary, color: themeSettings.color_surface }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium"
                >
                  <MessageCircle className="w-4 h-4" /> Consultar por WhatsApp
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCatalog.map((caseItem) => (
                  <CaseModelCard
                    key={caseItem.id}
                    caseItem={caseItem}
                    brands={brands}
                    deviceCodes={deviceCodes}
                    colors={colors}
                    themeSettings={themeSettings}
                    activeFont={activeFont}
                    getStockBadge={getStockBadge}
                    activeCodeFilter={filterCode}
                    onSelect={() => setSelectedCaseModal(caseItem)}
                  />
                ))}
              </div>
            )}
          </section>

          {newArrivals.length > 0 && (
            <section id="novedades" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <div className="mb-8">
                <p style={{ color: themeSettings.color_secondary }} className="text-xs font-semibold uppercase tracking-widest mb-1.5">
                  Recién Llegados
                </p>
                <h2 style={{ fontFamily: activeFont.heading }} className="text-2xl sm:text-3xl font-semibold">
                  Nuevos Ingresos y Lotes
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {newArrivals.map((caseItem) => (
                  <CaseModelCard
                    key={caseItem.id}
                    caseItem={caseItem}
                    brands={brands}
                    deviceCodes={deviceCodes}
                    colors={colors}
                    themeSettings={themeSettings}
                    activeFont={activeFont}
                    getStockBadge={getStockBadge}
                    onSelect={() => setSelectedCaseModal(caseItem)}
                  />
                ))}
              </div>
            </section>
          )}

          <footer
            id="contacto"
            style={{
              backgroundColor: themeSettings.color_surface,
              borderColor: `${themeSettings.color_text_secondary}22`,
            }}
            className="border-t mt-16"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
              <div>
                <h3 style={{ fontFamily: activeFont.heading }} className="text-xl font-semibold mb-3">
                  {storeSettings.store_name}
                </h3>
                <p style={{ color: themeSettings.color_text_secondary }} className="text-sm leading-relaxed max-w-sm">
                  {storeSettings.store_description}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider mb-4">Marcas Principales</h4>
                <p style={{ color: themeSettings.color_text_secondary }} className="text-sm leading-relaxed">
                  {brands.map((b) => b.name).join(' • ')}
                </p>
                <p style={{ color: themeSettings.color_text_secondary }} className="text-sm mt-3">
                  WhatsApp directo: +{storeSettings.whatsapp_number}
                </p>
                {storeSettings.contact_email && (
                  <p style={{ color: themeSettings.color_text_secondary }} className="text-sm mt-1">
                    Correo: {storeSettings.contact_email}
                  </p>
                )}
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider mb-4">Síguenos y Cotiza</h4>
                <div className="flex items-center gap-3">
                  {storeSettings.instagram_url && (
                    <a
                      href={storeSettings.instagram_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-full border border-current/15 hover:opacity-70 transition"
                      aria-label="Instagram"
                    >
                      <Instagram className="w-4 h-4" />
                    </a>
                  )}
                  {storeSettings.tiktok_url && (
                    <a
                      href={storeSettings.tiktok_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-full border border-current/15 hover:opacity-70 transition"
                      aria-label="TikTok"
                    >
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                      </svg>
                    </a>
                  )}
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-full border border-current/15 hover:opacity-70 transition"
                    aria-label="WhatsApp"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
            <div
              style={{ borderColor: `${themeSettings.color_text_secondary}15`, color: themeSettings.color_text_secondary }}
              className="border-t py-6 text-center text-xs flex items-center justify-center gap-4"
            >
              <span>© {new Date().getFullYear()} {storeSettings.store_name}. Catálogo Digital Oficial.</span>
              <button
                onClick={() => setIsAdminRoute(true)}
                className="opacity-30 hover:opacity-80 transition inline-flex items-center gap-1"
                title="Acceso Administración"
              >
                <Lock className="w-3 h-3" />
              </button>
            </div>
          </footer>

          <a
            href={buildWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-[#25D366] text-white font-medium text-sm shadow-xl hover:scale-105 transition-transform"
          >
            <MessageCircle className="w-5 h-5 fill-current" />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>

          {selectedCaseModal && (
            <CaseDetailModal
              caseItem={selectedCaseModal}
              brands={brands}
              deviceCodes={deviceCodes}
              colors={colors}
              themeSettings={themeSettings}
              activeFont={activeFont}
              getStockBadge={getStockBadge}
              buildWhatsAppUrl={buildWhatsAppUrl}
              onClose={() => setSelectedCaseModal(null)}
            />
          )}
        </div>
      ) : (
        <AdminPanel
          session={session}
          onBackToStore={() => setIsAdminRoute(false)}
          activeTab={adminTab}
          setActiveTab={setAdminTab}
          caseModels={caseModels}
          brands={brands}
          deviceCodes={deviceCodes}
          colors={colors}
          storeSettings={storeSettings}
          themeSettings={themeSettings}
          refreshData={fetchAllData}
          uploadImage={uploadImageToSupabase}
          showToast={showToast}
        />
      )}
    </div>
  );
}

function CaseModelCard({
  caseItem,
  brands,
  deviceCodes,
  colors,
  themeSettings,
  activeFont,
  getStockBadge,
  activeCodeFilter = 'all',
  onSelect,
}: any) {
  const inventory = caseItem.case_code_inventory || [];
  const relevantInventory = useMemo(() => {
    if (activeCodeFilter && activeCodeFilter !== 'all') {
      return inventory.filter((inv: any) => inv.device_code_id === activeCodeFilter);
    }
    return inventory;
  }, [inventory, activeCodeFilter]);

  const totalStock = useMemo(
    () => relevantInventory.reduce((sum: number, inv: any) => sum + (Number(inv.stock_quantity) || 0), 0),
    [relevantInventory]
  );

  const stockBadge = getStockBadge(totalStock);

  const compatibleBrands = useMemo(() => {
    const brandIds = [
      ...new Set(
        relevantInventory
          .map((inv: any) => deviceCodes.find((dc: any) => dc.id === inv.device_code_id)?.brand_id)
          .filter(Boolean)
      ),
    ];
    return brands.filter((b: any) => brandIds.includes(b.id));
  }, [relevantInventory, deviceCodes, brands]);

  const generalColors = useMemo(() => {
    if (caseItem.variant_mode !== 'colors') return [];
    const colorIds = [...new Set((caseItem.case_brand_colors || []).map((bc: any) => bc.color_id))];
    return colors.filter((c: any) => colorIds.includes(c.id));
  }, [caseItem, colors]);

  const designs = caseItem.case_lote_designs || [];
  const hombreCount = designs.filter((d: any) => d.gender_category === 'hombre').length;
  const mujerCount = designs.filter((d: any) => d.gender_category === 'mujer').length;

  return (
    <article
      onClick={onSelect}
      style={{
        backgroundColor: themeSettings.color_surface,
        borderColor: `${themeSettings.color_text_secondary}22`,
      }}
      className="group rounded-2xl border overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between"
    >
      <div>
        <div className="relative aspect-[4/3] bg-zinc-100 overflow-hidden">
          <img
            src={caseItem.cover_image_url || 'https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?auto=format&fit=crop&w=900&q=80'}
            alt={caseItem.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {caseItem.is_new && (
              <span
                style={{ backgroundColor: themeSettings.color_primary, color: themeSettings.color_surface }}
                className="px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider shadow-xs"
              >
                Nuevo
              </span>
            )}
            <span
              style={{ backgroundColor: stockBadge.bg, color: stockBadge.color }}
              className="px-2.5 py-1 rounded-full text-[10px] font-semibold shadow-xs"
            >
              {stockBadge.label}
            </span>
          </div>
        </div>

        <div className="p-5">
          <p
            style={{ color: themeSettings.color_secondary }}
            className="text-[11px] font-bold uppercase tracking-wider mb-1"
          >
            {caseItem.variant_mode === 'lote_designs'
              ? `Diseños por Lote • ${caseItem.lote_name || 'Colección'}`
              : 'Colores Sólidos / Metálicos'}
          </p>

          <h3
            style={{ fontFamily: activeFont.heading }}
            className="text-xl font-semibold tracking-tight mb-2 group-hover:opacity-80 transition"
          >
            {caseItem.name}
          </h3>

          <p
            style={{ color: themeSettings.color_text_secondary }}
            className="text-xs leading-relaxed line-clamp-2 mb-4"
          >
            {caseItem.description}
          </p>

          <div className="flex flex-wrap gap-1.5 mb-3">
            {compatibleBrands.map((brand: any) => (
              <span
                key={brand.id}
                style={{ backgroundColor: themeSettings.color_background }}
                className="px-2.5 py-0.5 rounded-md text-[11px] font-medium border border-current/10"
              >
                {brand.name}
              </span>
            ))}
          </div>

          {caseItem.variant_mode === 'colors' ? (
            <div className="flex items-center gap-1.5 pt-1">
              {generalColors.slice(0, 6).map((col: any) => (
                <span
                  key={col.id}
                  title={col.name}
                  style={{ backgroundColor: col.hex_code }}
                  className="w-4 h-4 rounded-full border border-black/20"
                />
              ))}
              {generalColors.length > 6 && (
                <span style={{ color: themeSettings.color_text_secondary }} className="text-[11px] ml-1">
                  +{generalColors.length - 6}
                </span>
              )}
            </div>
          ) : (
            <div
              style={{ color: themeSettings.color_text_secondary }}
              className="text-[11px] font-medium flex items-center gap-3 pt-1"
            >
              <span>Hombre: {hombreCount} diseños</span>
              <span>•</span>
              <span>Mujer: {mujerCount} diseños</span>
            </div>
          )}
        </div>
      </div>

      <div
        style={{ borderColor: `${themeSettings.color_text_secondary}15` }}
        className="px-5 py-3.5 border-t flex items-center justify-between text-xs font-semibold"
      >
        <span>Ver códigos y opciones</span>
        <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
      </div>
    </article>
  );
}

function CaseDetailModal({
  caseItem,
  brands,
  deviceCodes,
  colors,
  themeSettings,
  activeFont,
  getStockBadge,
  buildWhatsAppUrl,
  onClose,
}: any) {
  const inventory = caseItem.case_code_inventory || [];
  const availableBrands = useMemo(() => {
    const brandIds = [
      ...new Set(
        inventory
          .map((inv: any) => deviceCodes.find((dc: any) => dc.id === inv.device_code_id)?.brand_id)
          .filter(Boolean)
      ),
    ];
    return brands.filter((b: any) => brandIds.includes(b.id));
  }, [inventory, deviceCodes, brands]);

  const [selectedBrandId, setSelectedBrandId] = useState(availableBrands[0]?.id || '');

  const codesForSelectedBrand = useMemo(() => {
    return inventory
      .map((inv: any) => {
        const codeObj = deviceCodes.find((dc: any) => dc.id === inv.device_code_id);
        if (!codeObj || codeObj.brand_id !== selectedBrandId) return null;
        return {
          ...codeObj,
          stock: inv.stock_quantity,
          invId: inv.id,
        };
      })
      .filter(Boolean);
  }, [inventory, deviceCodes, selectedBrandId]);

  const [selectedCodeId, setSelectedCodeId] = useState(codesForSelectedBrand[0]?.id || '');

  useEffect(() => {
    setSelectedCodeId(codesForSelectedBrand[0]?.id || '');
  }, [selectedBrandId, codesForSelectedBrand]);

  const brandColors = useMemo(() => {
    const links = (caseItem.case_brand_colors || []).filter((bc: any) => bc.brand_id === selectedBrandId);
    const ids = links.map((l: any) => l.color_id);
    return colors.filter((c: any) => ids.includes(c.id));
  }, [caseItem.case_brand_colors, selectedBrandId, colors]);

  const [selectedColorId, setSelectedColorId] = useState(brandColors[0]?.id || '');

  useEffect(() => {
    setSelectedColorId(brandColors[0]?.id || '');
  }, [selectedBrandId, brandColors]);

  const [selectedGender, setSelectedGender] = useState<'hombre' | 'mujer'>('hombre');
  const designsForGender = useMemo(
    () => (caseItem.case_lote_designs || []).filter((d: any) => d.gender_category === selectedGender),
    [caseItem.case_lote_designs, selectedGender]
  );
  const [selectedDesignId, setSelectedDesignId] = useState(designsForGender[0]?.id || '');

  useEffect(() => {
    setSelectedDesignId(designsForGender[0]?.id || '');
  }, [selectedGender, designsForGender]);

  const activeBrand = brands.find((b: any) => b.id === selectedBrandId);
  const activeCodeItem = codesForSelectedBrand.find((c: any) => c.id === selectedCodeId);
  const activeColor = colors.find((c: any) => c.id === selectedColorId);
  const activeDesign = designsForGender.find((d: any) => d.id === selectedDesignId);

  const stockBadge = getStockBadge(activeCodeItem?.stock ?? 0);

  const previewImage =
    caseItem.variant_mode === 'lote_designs'
      ? activeDesign?.image_url || caseItem.cover_image_url
      : caseItem.cover_image_url;

  const waMessage = useMemo(() => {
    const brandText = activeBrand?.name || 'Por confirmar';
    const codeText = activeCodeItem?.code || 'Por confirmar';

    if (caseItem.variant_mode === 'lote_designs') {
      const genderText = selectedGender === 'hombre' ? 'Hombre' : 'Mujer';
      const designText = activeDesign?.label || 'Por confirmar';
      return [
        'Hola, quisiera consultar información sobre este producto:',
        `Modelo de Case: ${caseItem.name}`,
        caseItem.lote_name ? `Lote: ${caseItem.lote_name}` : null,
        `Marca: ${brandText}`,
        `Código: ${codeText}`,
        `Categoría de diseño: ${genderText}`,
        `Diseño: ${designText}`,
        '¿Podrían brindarme información sobre precio y disponibilidad?',
      ]
        .filter(Boolean)
        .join('\n');
    }

    const colorText = activeColor?.name || 'Por confirmar';
    return [
      'Hola, quisiera consultar información sobre este producto:',
      `Modelo de Case: ${caseItem.name}`,
      `Marca: ${brandText}`,
      `Código: ${codeText}`,
      `Color: ${colorText}`,
      '¿Podrían brindarme información sobre precio y disponibilidad?',
    ].join('\n');
  }, [caseItem, activeBrand, activeCodeItem, activeColor, selectedGender, activeDesign]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: themeSettings.color_surface,
          color: themeSettings.color_text_primary,
        }}
        className="w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl border border-current/10 my-auto"
      >
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 bg-zinc-100 relative min-h-[260px] md:min-h-[460px] flex flex-col justify-between">
            <img
              src={previewImage || 'https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?auto=format&fit=crop&w=900&q=80'}
              alt={caseItem.name}
              className="w-full h-full object-cover absolute inset-0"
            />
            <button
              onClick={onClose}
              className="md:hidden relative z-10 self-end m-3 p-2 rounded-full bg-black/60 text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="relative z-10 mt-auto p-4 bg-gradient-to-t from-black/75 via-black/35 to-transparent text-white">
              <p className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold">
                {caseItem.variant_mode === 'lote_designs'
                  ? `${caseItem.lote_name || 'Lote'} • ${selectedGender === 'hombre' ? 'Hombre' : 'Mujer'}`
                  : `Galería ${activeBrand?.name || 'General'}`}
              </p>
              <p className="text-xs text-zinc-200 mt-0.5">
                {caseItem.variant_mode === 'lote_designs'
                  ? activeDesign?.label || 'Selecciona un diseño'
                  : 'Colores disponibles para la marca seleccionada'}
              </p>
            </div>
          </div>

          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5 max-h-[85vh] overflow-y-auto">
            <div>
              <div className="flex items-start justify-between gap-4 mb-2">
                <div>
                  <span
                    style={{ color: themeSettings.color_secondary }}
                    className="text-[11px] font-bold uppercase tracking-widest"
                  >
                    {caseItem.variant_mode === 'lote_designs' ? 'Lote con Diseños' : 'Colores por Marca'}
                  </span>
                  <h3 style={{ fontFamily: activeFont.heading }} className="text-2xl sm:text-3xl font-semibold">
                    {caseItem.name}
                  </h3>
                </div>
                <button
                  onClick={onClose}
                  className="hidden md:inline-flex p-2 rounded-full hover:bg-black/5 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p style={{ color: themeSettings.color_text_secondary }} className="text-sm leading-relaxed mb-5">
                {caseItem.description}
              </p>

              <div className="mb-4">
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2">
                  1. Selecciona la Marca
                </label>
                <div className="flex flex-wrap gap-2">
                  {availableBrands.map((brand: any) => {
                    const active = brand.id === selectedBrandId;
                    return (
                      <button
                        key={brand.id}
                        type="button"
                        onClick={() => setSelectedBrandId(brand.id)}
                        style={
                          active
                            ? { backgroundColor: themeSettings.color_primary, color: themeSettings.color_surface }
                            : { borderColor: `${themeSettings.color_text_secondary}30` }
                        }
                        className="px-3.5 py-1.5 rounded-full text-xs font-medium border transition"
                      >
                        {brand.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mb-5">
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2">
                  2. Código disponible ({activeBrand?.name || ''})
                </label>
                <div className="flex flex-wrap gap-2">
                  {codesForSelectedBrand.map((codeItem: any) => {
                    const active = codeItem.id === selectedCodeId;
                    return (
                      <button
                        key={codeItem.invId}
                        type="button"
                        onClick={() => setSelectedCodeId(codeItem.id)}
                        style={
                          active
                            ? { backgroundColor: themeSettings.color_secondary, color: '#141414' }
                            : { borderColor: `${themeSettings.color_text_secondary}30` }
                        }
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold border transition"
                      >
                        {codeItem.code}
                      </button>
                    );
                  })}
                </div>
              </div>

              {caseItem.variant_mode === 'colors' ? (
                <div className="mb-4">
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-2">
                    3. Colores en {activeBrand?.name || 'general'}:{' '}
                    <span className="font-normal opacity-75">
                      {activeColor ? activeColor.name : 'Consulta disponibilidad'}
                    </span>
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {brandColors.map((col: any) => {
                      const active = col.id === selectedColorId;
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => setSelectedColorId(col.id)}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs border transition ${
                            active ? 'ring-2 ring-offset-1 font-semibold' : 'opacity-80 hover:opacity-100'
                          }`}
                          style={{ borderColor: `${themeSettings.color_text_secondary}35` }}
                        >
                          <span
                            style={{ backgroundColor: col.hex_code }}
                            className="w-3.5 h-3.5 rounded-full border border-black/20"
                          />
                          <span>{col.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="mb-4 space-y-3">
                  <label className="block text-xs font-semibold uppercase tracking-wider">
                    3. Diseños de {caseItem.lote_name || 'este Lote'} (Hombre / Mujer)
                  </label>
                  <div className="inline-flex rounded-xl p-1 bg-zinc-100 border border-zinc-200">
                    <button
                      type="button"
                      onClick={() => setSelectedGender('hombre')}
                      className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                        selectedGender === 'hombre'
                          ? 'bg-zinc-900 text-white shadow-xs'
                          : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      <User className="w-3.5 h-3.5" /> Hombre
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedGender('mujer')}
                      className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                        selectedGender === 'mujer'
                          ? 'bg-zinc-900 text-white shadow-xs'
                          : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" /> Mujer
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {designsForGender.map((design: any) => {
                      const active = design.id === selectedDesignId;
                      return (
                        <button
                          key={design.id}
                          type="button"
                          onClick={() => setSelectedDesignId(design.id)}
                          className={`p-1.5 rounded-xl border text-left transition flex items-center gap-2 ${
                            active
                              ? 'border-zinc-900 bg-zinc-900/5 ring-1 ring-zinc-900 font-semibold'
                              : 'border-zinc-200 hover:border-zinc-400'
                          }`}
                        >
                          <img
                            src={design.image_url}
                            alt={design.label}
                            className="w-9 h-9 rounded-lg object-cover shrink-0 bg-zinc-100"
                          />
                          <span className="text-[11px] leading-tight line-clamp-2">{design.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div
                style={{ backgroundColor: themeSettings.color_background }}
                className="p-3.5 rounded-2xl flex items-center justify-between border border-current/10"
              >
                <div>
                  <p className="text-xs font-medium">
                    Disponibilidad código {activeCodeItem?.code || '---'}:
                  </p>
                </div>
                <span
                  style={{ backgroundColor: stockBadge.bg, color: stockBadge.color }}
                  className="px-3 py-1 rounded-full text-xs font-semibold"
                >
                  {stockBadge.label}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={buildWhatsAppUrl(waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-6 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg transition"
              >
                <MessageCircle className="w-5 h-5 fill-current" />
                <span>Consultar Precio y Stock por WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminPanel({
  session,
  onBackToStore,
  activeTab,
  setActiveTab,
  caseModels,
  brands,
  deviceCodes,
  colors,
  storeSettings,
  themeSettings,
  refreshData,
  uploadImage,
  showToast,
}: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const metrics = useMemo(() => {
    const totalModels = caseModels.length;
    const totalCodesAssigned = caseModels.reduce((acc: number, c: any) => acc + (c.case_code_inventory?.length || 0), 0);
    const totalUnits = caseModels.reduce(
      (acc: number, c: any) =>
        acc + (c.case_code_inventory || []).reduce((s: number, inv: any) => s + inv.stock_quantity, 0),
      0
    );
    const lowStockCodes = caseModels.reduce(
      (acc: number, c: any) =>
        acc +
        (c.case_code_inventory || []).filter(
          (inv: any) => inv.stock_quantity > 0 && inv.stock_quantity <= (storeSettings.low_stock_threshold || 3)
        ).length,
      0
    );
    const outOfStockCodes = caseModels.reduce(
      (acc: number, c: any) => acc + (c.case_code_inventory || []).filter((inv: any) => inv.stock_quantity <= 0).length,
      0
    );
    const newModelsCount = caseModels.filter((c: any) => c.is_new).length;

    return { totalModels, totalCodesAssigned, totalUnits, lowStockCodes, outOfStockCodes, newModelsCount };
  }, [caseModels, storeSettings.low_stock_threshold]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setAuthLoading(false);
    if (error) {
      showToast('Correo o contraseña incorrectos.', 'error');
    } else {
      showToast('Bienvenido al panel administrativo.');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    onBackToStore();
  };

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-zinc-950 text-zinc-100">
        <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-400/30 text-amber-300 flex items-center justify-center mb-5">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-semibold mb-1">Acceso Administrativo</h1>
          <p className="text-sm text-zinc-400 mb-6">
            Ingresa con el correo y contraseña que creaste en Supabase.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Correo administrativo</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tucorreo@ejemplo.com"
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Contraseña</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm focus:outline-none focus:border-amber-400"
              />
            </div>
            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold text-sm transition disabled:opacity-50"
            >
              {authLoading ? 'Ingresando...' : 'Ingresar al Panel'}
            </button>
          </form>

          <button
            onClick={onBackToStore}
            className="mt-5 w-full text-center text-xs text-zinc-400 hover:text-white"
          >
            ← Volver a la tienda pública
          </button>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Resumen', icon: LayoutDashboard },
    { id: 'cases', label: 'Modelos y Lotes', icon: Package },
    { id: 'inventory', label: 'Códigos, Colores y Stock', icon: Layers },
    { id: 'theme', label: 'Personalización Visual', icon: Palette },
    { id: 'settings', label: 'Configuración', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col lg:flex-row">
      <aside className="lg:w-64 bg-zinc-900 border-b lg:border-b-0 lg:border-r border-zinc-800 p-4 flex flex-col justify-between">
        <div>
          <div className="px-3 py-2 mb-4">
            <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold">Panel Privado</p>
            <p className="text-base font-semibold truncate">{storeSettings.store_name}</p>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition ${
                    active
                      ? 'bg-amber-400 text-zinc-950'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-800/70'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 mt-4 border-t border-zinc-800 flex lg:flex-col gap-2">
          <button
            onClick={onBackToStore}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs text-zinc-300 hover:text-white hover:bg-zinc-800 transition"
          >
            Ver Tienda Pública
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs text-red-400 hover:bg-red-500/10 transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold">Resumen del Catálogo Real</h2>
              <p className="text-sm text-zinc-400">Conectado en tiempo real a Supabase PostgreSQL.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'Modelos Case', value: metrics.totalModels },
                { label: 'Códigos Activos', value: metrics.totalCodesAssigned },
                { label: 'Unidades Stock', value: metrics.totalUnits },
                { label: 'Pocas Unidades', value: metrics.lowStockCodes, accent: 'text-amber-400' },
                { label: 'Códigos Agotados', value: metrics.outOfStockCodes, accent: 'text-red-400' },
                { label: 'Novedades / Lotes', value: metrics.newModelsCount, accent: 'text-emerald-400' },
              ].map((stat) => (
                <div key={stat.label} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
                  <p className="text-xs text-zinc-400 mb-1">{stat.label}</p>
                  <p className={`text-2xl font-semibold ${stat.accent || 'text-white'}`}>{stat.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'cases' && (
          <AdminCaseModelsManager
            caseModels={caseModels}
            brands={brands}
            colors={colors}
            refreshData={refreshData}
            uploadImage={uploadImage}
            showToast={showToast}
          />
        )}

        {activeTab === 'inventory' && (
          <AdminCodesAndColorsManager
            caseModels={caseModels}
            brands={brands}
            deviceCodes={deviceCodes}
            colors={colors}
            refreshData={refreshData}
            showToast={showToast}
          />
        )}

        {activeTab === 'theme' && (
          <AdminThemeManager
            themeSettings={themeSettings}
            refreshData={refreshData}
            uploadImage={uploadImage}
            showToast={showToast}
          />
        )}

        {activeTab === 'settings' && (
          <AdminStoreSettingsManager
            storeSettings={storeSettings}
            refreshData={refreshData}
            showToast={showToast}
          />
        )}
      </main>
    </div>
  );
}

function AdminCaseModelsManager({ caseModels, brands, colors, refreshData, uploadImage, showToast }: any) {
  const [editingCase, setEditingCase] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const openNewCase = () => {
    setEditingCase({
      id: null,
      name: '',
      variant_mode: 'colors',
      lote_name: '',
      description: '',
      cover_image_url: 'https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?auto=format&fit=crop&w=900&q=80',
      is_published: true,
      is_new: true,
      is_featured: false,
      selectedBrandColors: {} as Record<string, string[]>,
      designs: {
        hombre: [] as any[],
        mujer: [] as any[],
      },
    });
  };

  const openEditCase = (item: any) => {
    const mapColors: Record<string, string[]> = {};
    (item.case_brand_colors || []).forEach((bc: any) => {
      if (!mapColors[bc.brand_id]) mapColors[bc.brand_id] = [];
      mapColors[bc.brand_id].push(bc.color_id);
    });

    const allDesigns = item.case_lote_designs || [];
    setEditingCase({
      ...item,
      selectedBrandColors: mapColors,
      designs: {
        hombre: allDesigns.filter((d: any) => d.gender_category === 'hombre'),
        mujer: allDesigns.filter((d: any) => d.gender_category === 'mujer'),
      },
    });
  };

  const handleSaveCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCase.name.trim()) return;
    setSaving(true);

    const slug = `${editingCase.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const payload = {
      name: editingCase.name.trim(),
      slug: editingCase.slug || slug,
      variant_mode: editingCase.variant_mode,
      lote_name: editingCase.lote_name || '',
      description: editingCase.description || '',
      cover_image_url: editingCase.cover_image_url || '',
      is_published: editingCase.is_published,
      is_new: editingCase.is_new,
      is_featured: editingCase.is_featured,
      updated_at: new Date().toISOString(),
    };

    let modelId = editingCase.id;
    if (modelId) {
      const { error } = await supabase.from('case_models').update(payload).eq('id', modelId);
      if (error) {
        showToast(error.message, 'error');
        setSaving(false);
        return;
      }
    } else {
      const { data, error } = await supabase.from('case_models').insert(payload).select().single();
      if (error || !data) {
        showToast(error?.message || 'Error al crear', 'error');
        setSaving(false);
        return;
      }
      modelId = data.id;
    }

    if (editingCase.variant_mode === 'colors') {
      await supabase.from('case_brand_colors').delete().eq('case_model_id', modelId);
      const rows: any[] = [];
      Object.entries(editingCase.selectedBrandColors || {}).forEach(([brandId, cIds]: any) => {
        (cIds || []).forEach((colorId: string) => {
          rows.push({ case_model_id: modelId, brand_id: brandId, color_id: colorId });
        });
      });
      if (rows.length > 0) {
        await supabase.from('case_brand_colors').insert(rows);
      }
    } else {
      await supabase.from('case_lote_designs').delete().eq('case_model_id', modelId);
      const designRows: any[] = [];
      (['hombre', 'mujer'] as const).forEach((gender) => {
        (editingCase.designs?.[gender] || []).forEach((d: any, idx: number) => {
          designRows.push({
            case_model_id: modelId,
            gender_category: gender,
            label: d.label,
            image_url: d.image_url,
            display_order: idx,
          });
        });
      });
      if (designRows.length > 0) {
        await supabase.from('case_lote_designs').insert(designRows);
      }
    }

    setSaving(false);
    setEditingCase(null);
    await refreshData();
    showToast('Modelo guardado en la base de datos.');
  };

  const handleDeleteCase = async (id: string) => {
    await supabase.from('case_models').delete().eq('id', id);
    await refreshData();
    showToast('Modelo eliminado.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Modelos de Case y Lotes</h2>
          <p className="text-sm text-zinc-400">Crea tus modelos de cases y sube tus fotos directamente a la nube.</p>
        </div>
        <button
          onClick={openNewCase}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold text-sm transition"
        >
          <Plus className="w-4 h-4" /> Nuevo Modelo de Case
        </button>
      </div>

      {editingCase && (
        <form onSubmit={handleSaveCase} className="bg-zinc-900 border border-amber-400/40 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">{editingCase.id ? `Editar: ${editingCase.name}` : 'Crear Nuevo Modelo'}</h3>
            <button type="button" onClick={() => setEditingCase(null)} className="text-zinc-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Nombre del Modelo de Case</label>
              <input
                type="text"
                required
                value={editingCase.name}
                onChange={(e) => setEditingCase({ ...editingCase, name: e.target.value })}
                placeholder="Ej. Silicone o Protección 360 - Lote 1"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Tipo de Variantes</label>
              <select
                value={editingCase.variant_mode}
                onChange={(e) => setEditingCase({ ...editingCase, variant_mode: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
              >
                <option value="colors">Colores Sólidos / Metálicos (por Marca)</option>
                <option value="lote_designs">Lote con Diseños (Hombre / Mujer)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Nombre de Lote (si aplica)</label>
              <input
                type="text"
                value={editingCase.lote_name || ''}
                onChange={(e) => setEditingCase({ ...editingCase, lote_name: e.target.value })}
                placeholder="Ej. Lote 1"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Descripción Comercial</label>
            <textarea
              rows={2}
              required
              value={editingCase.description}
              onChange={(e) => setEditingCase({ ...editingCase, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <img src={editingCase.cover_image_url} alt="Portada" className="w-20 h-20 rounded-xl object-cover border border-zinc-700" />
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-medium cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Subir Foto Principal
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const url = await uploadImage(file, 'models');
                  if (url) setEditingCase({ ...editingCase, cover_image_url: url });
                }}
              />
            </label>
          </div>

          {editingCase.variant_mode === 'colors' ? (
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Colores Disponibles por Marca
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {brands.map((brand: any) => {
                  const activeIds = editingCase.selectedBrandColors?.[brand.id] || [];
                  const toggleColor = (colorId: string) => {
                    const next = activeIds.includes(colorId)
                      ? activeIds.filter((id: string) => id !== colorId)
                      : [...activeIds, colorId];
                    setEditingCase({
                      ...editingCase,
                      selectedBrandColors: { ...editingCase.selectedBrandColors, [brand.id]: next },
                    });
                  };
                  return (
                    <div key={brand.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 space-y-2">
                      <p className="text-xs font-semibold text-amber-300">{brand.name}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {colors.map((col: any) => {
                          const checked = activeIds.includes(col.id);
                          return (
                            <button
                              key={col.id}
                              type="button"
                              onClick={() => toggleColor(col.id)}
                              className={`px-2 py-0.5 rounded-full text-[11px] flex items-center gap-1 border ${
                                checked ? 'bg-zinc-800 border-amber-400 text-white' : 'border-zinc-800 text-zinc-500'
                              }`}
                            >
                              <span style={{ backgroundColor: col.hex_code }} className="w-2.5 h-2.5 rounded-full inline-block" />
                              <span>{col.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(['hombre', 'mujer'] as const).map((gender) => {
                const list = editingCase.designs?.[gender] || [];
                return (
                  <div key={gender} className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                        Diseños {gender === 'hombre' ? 'Hombre' : 'Mujer'} ({list.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = [
                            ...list,
                            {
                              label: `Diseño ${gender === 'hombre' ? 'H' : 'M'}${list.length + 1}`,
                              image_url: editingCase.cover_image_url,
                            },
                          ];
                          setEditingCase({
                            ...editingCase,
                            designs: { ...editingCase.designs, [gender]: next },
                          });
                        }}
                        className="text-xs px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700"
                      >
                        + Añadir diseño
                      </button>
                    </div>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {list.map((d: any, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 bg-zinc-900 p-2 rounded-xl">
                          <img src={d.image_url} alt={d.label} className="w-9 h-9 rounded-lg object-cover shrink-0" />
                          <input
                            type="text"
                            value={d.label}
                            onChange={(e) => {
                              const copy = [...list];
                              copy[idx] = { ...copy[idx], label: e.target.value };
                              setEditingCase({ ...editingCase, designs: { ...editingCase.designs, [gender]: copy } });
                            }}
                            className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1 text-xs"
                          />
                          <label className="px-2 py-1 rounded bg-zinc-800 text-[11px] cursor-pointer hover:bg-zinc-700">
                            Foto
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const url = await uploadImage(file, 'lotes');
                                if (url) {
                                  const copy = [...list];
                                  copy[idx] = { ...copy[idx], image_url: url };
                                  setEditingCase({ ...editingCase, designs: { ...editingCase.designs, [gender]: copy } });
                                }
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              const copy = list.filter((_: any, i: number) => i !== idx);
                              setEditingCase({ ...editingCase, designs: { ...editingCase.designs, [gender]: copy } });
                            }}
                            className="p-1 text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap gap-6 pt-2">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={editingCase.is_published}
                onChange={(e) => setEditingCase({ ...editingCase, is_published: e.target.checked })}
              />
              <span>Publicado en la tienda</span>
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={editingCase.is_new}
                onChange={(e) => setEditingCase({ ...editingCase, is_new: e.target.checked })}
              />
              <span>Marcar como Novedad</span>
            </label>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setEditingCase(null)} className="px-4 py-2.5 rounded-xl bg-zinc-800 text-sm">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold text-sm disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Guardar Modelo'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {caseModels.map((item: any) => (
          <div key={item.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <img src={item.cover_image_url} alt={item.name} className="w-14 h-14 rounded-xl object-cover shrink-0 bg-zinc-800" />
              <div className="min-w-0">
                <p className="font-semibold text-sm truncate">{item.name}</p>
                <p className="text-xs text-zinc-400">
                  {item.variant_mode === 'lote_designs' ? 'Lote Hombre/Mujer' : 'Colores por marca'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button onClick={() => openEditCase(item)} className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700">
                <Edit3 className="w-4 h-4" />
              </button>
              <button onClick={() => handleDeleteCase(item.id)} className="p-2 rounded-lg bg-zinc-800 hover:bg-red-500/20 text-red-400">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminCodesAndColorsManager({ caseModels, brands, deviceCodes, colors, refreshData, showToast }: any) {
  const [selectedCaseId, setSelectedCaseId] = useState(caseModels[0]?.id || '');
  const [newCodeBrandId, setNewCodeBrandId] = useState(brands[0]?.id || '');
  const [newCodeText, setNewCodeText] = useState('');
  const [newCodeStock, setNewCodeStock] = useState(5);

  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#7C3AED');

  useEffect(() => {
    if (!selectedCaseId && caseModels[0]?.id) setSelectedCaseId(caseModels[0].id);
  }, [caseModels, selectedCaseId]);

  const activeCase = caseModels.find((c: any) => c.id === selectedCaseId) || caseModels[0];

  const handleAddCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCodeText.trim() || !activeCase) return;
    const cleanCode = newCodeText.trim();

    let codeRecord = deviceCodes.find(
      (dc: any) => dc.brand_id === newCodeBrandId && dc.code.toLowerCase() === cleanCode.toLowerCase()
    );

    if (!codeRecord) {
      const { data, error } = await supabase
        .from('device_codes')
        .insert({ brand_id: newCodeBrandId, code: cleanCode })
        .select()
        .single();
      if (error || !data) {
        showToast(error?.message || 'Error al registrar código', 'error');
        return;
      }
      codeRecord = data;
    }

    const { error: invErr } = await supabase.from('case_code_inventory').insert({
      case_model_id: activeCase.id,
      device_code_id: codeRecord.id,
      stock_quantity: Math.max(0, Number(newCodeStock) || 0),
    });

    if (invErr) {
      showToast('Ese código ya existe en este modelo.', 'error');
      return;
    }

    setNewCodeText('');
    setNewCodeStock(5);
    await refreshData();
    showToast(`Código ${cleanCode} agregado.`);
  };

  const handleUpdateStock = async (invId: string, nextStock: number) => {
    await supabase
      .from('case_code_inventory')
      .update({ stock_quantity: Math.max(0, nextStock), updated_at: new Date().toISOString() })
      .eq('id', invId);
    await refreshData();
  };

  const handleRemoveCode = async (invId: string) => {
    await supabase.from('case_code_inventory').delete().eq('id', invId);
    await refreshData();
    showToast('Código eliminado.');
  };

  const handleCreateColor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColorName.trim()) return;
    const { error } = await supabase.from('colors').insert({ name: newColorName.trim(), hex_code: newColorHex });
    if (error) {
      showToast('Ese color ya existe.', 'error');
      return;
    }
    setNewColorName('');
    await refreshData();
    showToast('Color creado.');
  };

  const handleDeleteColor = async (colorId: string) => {
    await supabase.from('colors').delete().eq('id', colorId);
    await refreshData();
    showToast('Color eliminado.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Códigos de Celulares, Colores y Stock</h2>
        <p className="text-sm text-zinc-400">Asigna códigos (ej. A27) y stock real a cada modelo de case.</p>
      </div>

      {caseModels.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-sm text-zinc-400">
          Primero crea un modelo de case en la pestaña "Modelos y Lotes".
        </div>
      ) : (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-5">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Modelo de Case</label>
            <select
              value={activeCase?.id || ''}
              onChange={(e) => setSelectedCaseId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm font-medium"
            >
              {caseModels.map((c: any) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <form onSubmit={handleAddCode} className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-zinc-800">
            <div className="sm:col-span-4">
              <label className="block text-[11px] text-zinc-400 mb-1">Marca</label>
              <select
                value={newCodeBrandId}
                onChange={(e) => setNewCodeBrandId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
              >
                {brands.map((b: any) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-4">
              <label className="block text-[11px] text-zinc-400 mb-1">Código (ej. A27)</label>
              <input
                type="text"
                required
                value={newCodeText}
                onChange={(e) => setNewCodeText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] text-zinc-400 mb-1">Stock</label>
              <input
                type="number"
                min={0}
                value={newCodeStock}
                onChange={(e) => setNewCodeStock(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
              />
            </div>
            <div className="sm:col-span-2 flex items-end">
              <button type="submit" className="w-full py-2 px-3 rounded-xl bg-amber-400 text-zinc-950 font-semibold text-sm">
                + Agregar
              </button>
            </div>
          </form>

          <div className="divide-y divide-zinc-800 border border-zinc-800 rounded-xl overflow-hidden bg-zinc-950">
            {(activeCase?.case_code_inventory || []).map((inv: any) => {
              const codeObj = deviceCodes.find((dc: any) => dc.id === inv.device_code_id);
              const brandObj = brands.find((b: any) => b.id === codeObj?.brand_id);
              return (
                <div key={inv.id} className="p-3.5 flex items-center justify-between gap-4">
                  <p className="text-sm font-medium">
                    <span className="text-amber-300">{brandObj?.name}</span> • {codeObj?.code}
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      defaultValue={inv.stock_quantity}
                      onBlur={(e) => handleUpdateStock(inv.id, Number(e.target.value))}
                      className="w-20 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-sm text-center"
                    />
                    <button onClick={() => handleRemoveCode(inv.id)} className="p-1.5 rounded-lg text-red-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
        <h3 className="text-base font-semibold">Catálogo de Colores Disponibles</h3>
        <form onSubmit={handleCreateColor} className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-[11px] text-zinc-400 mb-1">Nombre del color</label>
            <input
              type="text"
              required
              value={newColorName}
              onChange={(e) => setNewColorName(e.target.value)}
              placeholder="Ej. Verde Menta, Rojo Rubí..."
              className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] text-zinc-400 mb-1">Tono</label>
            <input
              type="color"
              value={newColorHex}
              onChange={(e) => setNewColorHex(e.target.value)}
              className="w-11 h-10 rounded-lg bg-zinc-950 border border-zinc-800 cursor-pointer p-0.5"
            />
          </div>
          <button type="submit" className="px-4 py-2.5 rounded-xl bg-amber-400 text-zinc-950 font-semibold text-sm">
            + Crear Color
          </button>
        </form>

        <div className="flex flex-wrap gap-2 pt-2">
          {colors.map((col: any) => (
            <div key={col.id} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-950 border border-zinc-800 text-xs">
              <span style={{ backgroundColor: col.hex_code }} className="w-3.5 h-3.5 rounded-full border border-white/20" />
              <span>{col.name}</span>
              <button type="button" onClick={() => handleDeleteColor(col.id)} className="text-zinc-500 hover:text-red-400">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AdminThemeManager({ themeSettings, refreshData, uploadImage, showToast }: any) {
  const [form, setForm] = useState(themeSettings);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('theme_settings').update(form).eq('id', 1);
    if (!error) {
      await refreshData();
      showToast('Identidad visual guardada en la nube.');
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-semibold">Personalización Visual</h2>
        <p className="text-sm text-zinc-400">Todos los cambios aquí se aplican a todos tus visitantes en internet.</p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-semibold">Temas Predefinidos</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {THEME_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  preset_name: preset.name,
                  color_primary: preset.primary,
                  color_secondary: preset.secondary,
                  color_background: preset.background,
                  color_surface: preset.surface,
                  color_text_primary: preset.textPrimary,
                  color_text_secondary: preset.textSecondary,
                })
              }
              className="p-4 rounded-xl border border-zinc-800 bg-zinc-950 hover:border-amber-400 text-left flex items-center justify-between"
            >
              <span className="text-sm font-medium">{preset.name}</span>
              <div className="flex gap-1.5">
                <span style={{ backgroundColor: preset.primary }} className="w-5 h-5 rounded-full border border-white/20" />
                <span style={{ backgroundColor: preset.secondary }} className="w-5 h-5 rounded-full border border-white/20" />
              </div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-3">
          {[
            { key: 'color_primary', label: 'Color Principal' },
            { key: 'color_secondary', label: 'Color Secundario' },
            { key: 'color_background', label: 'Fondo' },
            { key: 'color_surface', label: 'Tarjetas' },
            { key: 'color_text_primary', label: 'Texto Principal' },
            { key: 'color_text_secondary', label: 'Texto Secundario' },
          ].map((item) => (
            <div key={item.key} className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 flex items-center justify-between">
              <span className="text-xs text-zinc-300">{item.label}</span>
              <input
                type="color"
                value={form[item.key] || '#141414'}
                onChange={(e) => setForm({ ...form, [item.key]: e.target.value })}
                className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-2">
            <p className="text-xs font-medium text-zinc-300">Logotipo</p>
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Subir Logo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const url = await uploadImage(file, 'branding');
                  if (url) setForm({ ...form, logo_url: url });
                }}
              />
            </label>
          </div>
          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-2">
            <p className="text-xs font-medium text-zinc-300">Imagen de Portada</p>
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Subir Portada
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const url = await uploadImage(file, 'branding');
                  if (url) setForm({ ...form, hero_image_url: url });
                }}
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Título Principal</label>
            <input
              type="text"
              value={form.hero_title || ''}
              onChange={(e) => setForm({ ...form, hero_title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Tipografía</label>
            <select
              value={form.font_id || 'editorial'}
              onChange={(e) => setForm({ ...form, font_id: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>{f.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">Subtítulo de Portada</label>
          <textarea
            rows={2}
            value={form.hero_subtitle || ''}
            onChange={(e) => setForm({ ...form, hero_subtitle: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
          />
        </div>
      </div>

      <button type="submit" className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold text-sm">
        Guardar Apariencia
      </button>
    </form>
  );
}

function AdminStoreSettingsManager({ storeSettings, refreshData, showToast }: any) {
  const [form, setForm] = useState(storeSettings);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('store_settings').update(form).eq('id', 1);
    if (!error) {
      await refreshData();
      showToast('Configuración comercial guardada.');
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-semibold">Configuración Comercial</h2>
        <p className="text-sm text-zinc-400">Nombre de tu tienda, WhatsApp, Instagram, TikTok y correo.</p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Nombre Comercial</label>
            <input
              type="text"
              required
              value={form.store_name || ''}
              onChange={(e) => setForm({ ...form, store_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">WhatsApp (con código país, ej. 51999888777)</label>
            <input
              type="text"
              required
              value={form.whatsapp_number || ''}
              onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">URL Instagram</label>
            <input
              type="url"
              value={form.instagram_url || ''}
              onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">URL TikTok</label>
            <input
              type="url"
              value={form.tiktok_url || ''}
              onChange={(e) => setForm({ ...form, tiktok_url: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">Correo de Contacto</label>
          <input
            type="email"
            value={form.contact_email || ''}
            onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
          />
        </div>

        <label className="flex items-start gap-3 cursor-pointer pt-2">
          <input
            type="checkbox"
            checked={!!form.show_exact_stock}
            onChange={(e) => setForm({ ...form, show_exact_stock: e.target.checked })}
            className="mt-1"
          />
          <div>
            <p className="text-sm font-medium">Mostrar cantidad exacta de unidades al público</p>
          </div>
        </label>
      </div>

      <button type="submit" className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold text-sm">
        Guardar Cambios
      </button>
    </form>
  );
}
