"use client";

import { useRef, useState, type FormEvent } from 'react';
import { 
  ShieldCheck, 
  MapPin, 
  History, 
  Package, 
  Truck, 
  Building2, 
  LineChart, 
  Cpu, 
  ChevronRight,
  CheckCircle2,
  Boxes,
  ClipboardList,
  LoaderCircle,
  X
} from 'lucide-react';
import Image from 'next/image';

const contactEndpoint = 'https://formsubmit.co/ajax/755b840f8dc2a74c07d9482ea7a19b2e';
const contactSlowNoticeMs = 15_000;
const contactTimeoutMs = 60_000;
const contactSlowNotice = 'Estamos procesando tu solicitud. Por favor, espera unos momentos.';
const contactSuccess = '¡Mensaje enviado correctamente! Gracias por contactar con CleanCore360.';
const contactError = 'No pudimos enviar tu mensaje en este momento. Por favor, inténtalo nuevamente en unos minutos.';
const contactUncertain = 'No pudimos confirmar la recepción de tu mensaje. Es posible que se haya enviado. Por favor, evita enviarlo nuevamente de inmediato.';

type ContactOutcome = 'sent' | 'error' | 'uncertain';
type ContactStatus = 'idle' | 'sending' | 'sending-slow' | ContactOutcome;

function getContactOutcome(result: unknown): ContactOutcome {
  if (typeof result !== 'object' || result === null) {
    return 'uncertain';
  }

  const success = 'success' in result ? result.success : undefined;
  const message = 'message' in result ? result.message : undefined;
  const hasError = 'error' in result && result.error;

  // FormSubmit can return HTTP 200 when it asks the recipient to activate the form.
  const rejectionMessage = typeof message === 'string' &&
    /\b(?:activat\w*|activaci[oó]n|activar|(?:please\s+)?(?:verify|confirm)\s+(?:your|the)\s+(?:form|e-?mail)|errors?|failed|unable|invalid|not\s+(?:submitted|sent|verified))\b/i.test(message);

  if (success === false || success === 'false' || hasError || rejectionMessage) {
    return 'error';
  }

  if ((success === true || success === 'true') && (message === undefined || typeof message === 'string')) {
    return 'sent';
  }

  return 'uncertain';
}

export default function Home() {
  const catalogDialog = useRef<HTMLDialogElement>(null);
  const contactInFlight = useRef(false);
  const [contactStatus, setContactStatus] = useState<ContactStatus>('idle');
  const isSendingContact = contactStatus === 'sending' || contactStatus === 'sending-slow';

  function openCatalog() {
    catalogDialog.current?.showModal();
  }

  async function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (contactInFlight.current) return;

    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const fields = Object.fromEntries(new FormData(form));
    contactInFlight.current = true;
    setContactStatus('sending');
    const slowNotice = window.setTimeout(() => setContactStatus('sending-slow'), contactSlowNoticeMs);

    try {
      const response = await fetch(contactEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(fields),
        redirect: 'error',
        signal: AbortSignal.timeout(contactTimeoutMs),
      });

      if (!response.ok) {
        // A gateway failure or timeout does not confirm whether the submission reached FormSubmit.
        setContactStatus(response.status >= 500 || response.status === 408 ? 'uncertain' : 'error');
        return;
      }

      const outcome = getContactOutcome(await response.json());
      if (outcome === 'sent') form.reset();
      setContactStatus(outcome);
    } catch {
      setContactStatus('uncertain');
    } finally {
      window.clearTimeout(slowNotice);
      contactInFlight.current = false;
    }
  }

  return (
    <div id="inicio" className="min-h-screen bg-slate-50">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <a href="#inicio" aria-label="CleanCore360, inicio" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">C</div>
            <span className="text-xl font-bold tracking-tight text-slate-900">CleanCore<span className="text-brand-600">360</span></span>
          </a>
          <div className="hidden md:flex items-center gap-3 lg:gap-8 text-sm font-medium text-slate-600">
            <a href="#quienes-somos" className="hover:text-brand-700 transition-colors">¿Quiénes Somos?</a>
            <a href="#servicios" className="hover:text-brand-700 transition-colors">¿Qué Ofrecemos?</a>
            <a href="#cobertura" className="hover:text-brand-700 transition-colors">Cobertura</a>
            <a href="#diferencial" className="hover:text-brand-700 transition-colors">Valor Diferencial</a>
            <a href="#futuro" className="hover:text-brand-700 transition-colors">Innovación</a>
          </div>
          <a href="#contacto" className="bg-brand-700 text-white px-4 sm:px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-brand-800 transition-all shadow-lg shadow-brand-200">
            Contactar
          </a>
        </div>
      </nav>

      <main>
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-slate-50 via-slate-50/80 to-transparent z-10" />
          <Image 
            src="/hero-bg.png" 
            alt=""
            fill 
            sizes="100vw"
            className="object-cover object-center opacity-40"
            preload
          />
        </div>
        
        <div className="section-padding relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100 text-brand-700 text-xs font-bold uppercase tracking-wider mb-6">
              <ShieldCheck className="w-4 h-4" />
              Líderes en Gestión de Limpieza
            </div>
            <h1 className="heading-lg mb-6 leading-[1.1]">
              Soluciones integrales de <span className="text-brand-600">limpieza profesional</span> para empresas
            </h1>
            <p className="text-lg text-slate-600 mb-10 leading-relaxed max-w-2xl">
              CleanCore360 ofrece productos, insumos y servicios de limpieza en México, con gestión estratégica para empresas e instituciones.
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap gap-4">
              <a href="#servicios" className="bg-brand-700 text-white px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-brand-800 transition-all shadow-xl shadow-brand-200">
                Ver Soluciones <ChevronRight className="w-5 h-5" />
              </a>
              <a href="#historia" className="bg-white text-slate-900 border border-slate-200 px-8 py-4 rounded-xl font-bold hover:bg-slate-50 transition-all text-center flex items-center justify-center">
                Nuestra Historia
              </a>
              <button 
                type="button"
                aria-haspopup="dialog"
                onClick={openCatalog}
                className="bg-brand-50 text-brand-700 border border-brand-200 px-8 py-4 rounded-xl font-bold hover:bg-brand-100 transition-all text-center flex items-center justify-center gap-2"
              >
                <Package className="w-5 h-5" /> Catálogo de Productos
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ¿Quiénes Somos? */}
      <section id="quienes-somos" className="section-padding">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-6">¿Quiénes Somos?</h2>
            <div className="space-y-4 text-muted">
              <p>
                CleanCore360 es una empresa mexicana con más de 10 años de experiencia, nacida en Pachuca, Hidalgo, donde inició operaciones como una jarcería enfocada en atender necesidades locales de limpieza.
              </p>
              <p>
                Gracias a la experiencia adquirida y una visión de crecimiento constante, hace 4 años trasladamos nuestras operaciones a EDOMEX, fortaleciendo nuestra capacidad operativa y estratégica.
              </p>
            </div>
            
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="text-3xl font-bold text-brand-600 mb-1">10+</div>
                <div className="text-sm font-medium text-slate-500 uppercase tracking-wide">Años de Exp.</div>
              </div>
              <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="text-3xl font-bold text-brand-600 mb-1">6+</div>
                <div className="text-sm font-medium text-slate-500 uppercase tracking-wide">En Hidalgo</div>
              </div>
              <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="text-3xl font-bold text-brand-600 mb-1">4+</div>
                <div className="text-sm font-medium text-slate-500 uppercase tracking-wide">En Naucalpan</div>
              </div>
            </div>
          </div>
          
        </div>
      </section>

      {/* Cobertura Estratégica - Full Width Horizontal */}
      <section id="cobertura" className="bg-white py-12">
        <div className="section-padding">
          <div className="bg-slate-900 rounded-[3rem] p-8 md:p-12 lg:p-16 text-white relative overflow-hidden border border-white/5 shadow-2xl">
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-500/5 rounded-full blur-[120px] -mr-64 -mt-64" />
            
            <div className="relative z-10 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-400 text-xs font-bold uppercase tracking-widest mb-6">
                  <MapPin className="w-4 h-4" /> Alcance Regional
                </div>
                <h2 className="text-4xl font-bold mb-6">
                  Cobertura <span className="text-brand-400">Estratégica</span>
                </h2>
                <p className="text-slate-400 mb-10 text-lg leading-relaxed">
                  Contamos con una red logística robusta para atender de manera eficiente la zona centro del país.
                </p>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-10">
                  {[
                    'CDMX', 
                    'EDOMEX', 
                    'Toluca',
                    'Hidalgo', 
                    'Puebla', 
                    'Querétaro', 
                    'Morelos'
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-brand-500/50 transition-all group">
                      <CheckCircle2 className="w-4 h-4 text-brand-400" />
                      <span className="text-slate-300 font-semibold text-sm tracking-tight">{item}</span>
                    </div>
                  ))}
                </div>
                
                <div className="p-6 rounded-2xl bg-brand-500/10 border border-brand-500/20">
                  <p className="text-brand-100 leading-relaxed italic text-sm">
                    “Garantizamos tiempos de entrega competitivos y un servicio personalizado en cada una de nuestras rutas.”
                  </p>
                </div>
              </div>

              <div className="w-full relative h-[350px] md:h-[500px] rounded-[2rem] overflow-hidden bg-slate-950/40 border border-white/5 shadow-inner flex items-center justify-center">
                <Image 
                  src="/mexico_full_map_coverage_1777423971052.png" 
                  alt="Mapa de la zona centro de México que atiende CleanCore360"
                  fill 
                  sizes="(min-width: 1280px) 502px, (min-width: 1024px) 40vw, (min-width: 768px) calc(100vw - 144px), calc(100vw - 112px)"
                  className="object-contain p-8"
                />
                <div className="absolute top-6 right-6 bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
                  <span className="text-[10px] font-bold tracking-widest uppercase text-slate-400">Zona Activa</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Historia (Timeline) */}
      <section id="historia" className="bg-white py-24">
        <div className="section-padding">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900">Nuestra Historia</h2>
            <p className="text-slate-500 mt-2">De comercio local a solución empresarial regional</p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { 
                title: 'Inicio', 
                place: 'Pachuca, Hidalgo', 
                desc: 'Jarcería tradicional y atención personalizada.',
                icon: History
              },
              { 
                title: 'Expansión', 
                place: 'Fabricación Propia', 
                desc: 'Diversificación de catálogo y procesos estructurados.',
                icon: Boxes
              },
              { 
                title: 'Reubicación', 
                place: 'Naucalpan, EdoMéx', 
                desc: 'Mayor capacidad logística y conectividad metropolitana.',
                icon: Building2
              },
              { 
                title: 'Presente', 
                place: 'Enfoque Corporativo', 
                desc: 'Cobertura regional, procesos documentados y control operativo.',
                icon: LineChart
              }
            ].map((item, i) => (
              <div key={i} className="relative group">
                <div className="mb-6 w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-brand-600 group-hover:bg-brand-600 group-hover:text-white transition-all duration-300">
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-900 mb-1">{item.title}</h3>
                <div className="text-brand-700 text-sm font-semibold mb-3">{item.place}</div>
                <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ¿Qué Ofrecemos? */}
      <section id="servicios" className="section-padding">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">¿Qué Ofrecemos?</h2>
          <p className="text-slate-500 max-w-2xl mx-auto">Soluciones integrales para oficinas, escuelas, fábricas, comercios y corporativos.</p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8">
          <div className="relative bg-white rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-lg transition-all duration-500 overflow-hidden flex flex-col group ring-2 ring-transparent hover:ring-brand-500/20 focus-within:ring-brand-600">
            <div className="relative h-64 w-full overflow-hidden bg-slate-100">
              <Image 
                src="/productos.png" 
                alt="Productos e insumos de limpieza profesional de CleanCore360"
                fill 
                sizes="(min-width: 1280px) 600px, (min-width: 768px) calc(50vw - 40px), calc(100vw - 48px)"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-slate-900/20 to-transparent" />
              <div className="absolute bottom-6 left-6 w-14 h-14 bg-white/95 backdrop-blur-sm rounded-2xl flex items-center justify-center text-brand-600 shadow-xl border border-white/20">
                <Package className="w-7 h-7" />
              </div>
            </div>
            <div className="p-8 md:p-10 flex-1 bg-white">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Productos de limpieza profesional</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  'Químicos de limpieza',
                  'Jarcería',
                  'Papelería higiénica',
                  'Insumos institucionales',
                  'Equipamiento',
                  'Suministros especiales'
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-slate-600 text-sm font-medium">
                    <div className="w-2 h-2 rounded-full bg-brand-500 shadow-sm shadow-brand-200" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              aria-label="Abrir catálogo de productos de limpieza"
              aria-haspopup="dialog"
              onClick={openCatalog}
              className="absolute inset-0 cursor-pointer rounded-[2rem]"
            />
          </div>
          
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-lg transition-all duration-500 overflow-hidden flex flex-col group">
            <div className="relative h-64 w-full overflow-hidden bg-slate-100">
              <Image 
                src="/servicios.png" 
                alt="Servicios y Logística CleanCore360" 
                fill 
                sizes="(min-width: 1280px) 600px, (min-width: 768px) calc(50vw - 40px), calc(100vw - 48px)"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-slate-900/20 to-transparent" />
              <div className="absolute bottom-6 left-6 w-14 h-14 bg-white/95 backdrop-blur-sm rounded-2xl flex items-center justify-center text-emerald-600 shadow-xl border border-white/20">
                <Truck className="w-7 h-7" />
              </div>
            </div>
            <div className="p-8 md:p-10 flex-1 bg-white">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Servicios & Logística</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  'Cotizaciones a medida',
                  'Administración de pedidos',
                  'Control documental',
                  'Inventarios',
                  'Entregas programadas',
                  'Seguimiento de consumo'
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-slate-600 text-sm font-medium">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Valor Diferencial */}
      <section id="diferencial" className="bg-slate-900 py-24 text-white overflow-hidden relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-500/5 rounded-full blur-3xl" />
        <div className="section-padding relative z-10">
          <div className="max-w-3xl mx-auto text-center mb-20">
            <h2 className="text-4xl font-bold mb-6">Nuestro Valor Diferencial</h2>
            <p className="text-brand-400 text-xl font-medium mb-8 italic">“No competimos únicamente por precio. Competimos por soluciones, eficiencia y valor.”</p>
            <p className="text-slate-400 leading-relaxed">
              Nuestra propuesta es convertirnos en aliados estratégicos para la gestión eficiente de sus recursos de limpieza.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { 
                title: 'Adaptabilidad', 
                desc: 'Opciones adaptadas a necesidades reales y distintos presupuestos.',
                image: '/adaptabilidad.png'
              },
              { 
                title: 'Trazabilidad', 
                desc: 'Historial y control de consumo con trazabilidad documental completa.',
                image: '/trazabilidad-route.png'
              },
              { 
                title: 'Eficiencia', 
                desc: 'Optimización de compras y servicio integral centralizado.',
                image: '/eficiencia.png'
              }
            ].map((item, i) => (
              <div key={i} className="group p-0 rounded-[2rem] bg-white/5 border border-white/10 backdrop-blur-sm overflow-hidden flex flex-col hover:border-brand-500/50 transition-all duration-500">
                <div className="relative h-48 w-full overflow-hidden">
                  <Image 
                    src={item.image} 
                    alt=""
                    fill 
                    sizes="(min-width: 1280px) 390px, (min-width: 768px) calc((100vw - 112px) / 3), calc(100vw - 48px)"
                    className="object-cover group-hover:scale-110 transition-transform duration-700 opacity-70 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent opacity-80" />
                </div>
                <div className="p-8 pt-6">
                  <h3 className="text-xl font-bold mb-4 text-brand-400 group-hover:text-brand-300 transition-colors">{item.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed group-hover:text-slate-300 transition-colors">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Innovación y ERP */}
      <section id="futuro" className="section-padding overflow-hidden">
        <div className="bg-slate-900 rounded-[3rem] p-8 md:p-16 text-white relative border border-white/5 shadow-2xl">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/10 rounded-full blur-[100px] -mr-32 -mt-32" />
          
          <div className="relative z-10 grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-400 text-xs font-bold uppercase tracking-wider mb-6">
                <Cpu className="w-4 h-4" /> Innovación Tecnológica
              </div>
              <h2 className="text-4xl md:text-5xl font-bold mb-8 leading-tight">
                Transformación Digital: <span className="text-brand-400">Nuestro ERP Propio</span>
              </h2>
              <p className="text-slate-400 mb-10 text-lg leading-relaxed">
                Estamos desarrollando un ecosistema digital diseñado para fortalecer la experiencia del cliente y optimizar nuestras operaciones de principio a fin.
              </p>
              
              <div className="grid sm:grid-cols-2 gap-6 mb-12">
                {[
                  { title: 'Cotizaciones Digitales', desc: 'Respuesta inmediata y precisa.' },
                  { title: 'Inventario Real', desc: 'Stock siempre actualizado.' },
                  { title: 'Transparencia Total', desc: 'Trazabilidad en cada pedido.' },
                  { title: 'Historial Central', desc: 'Todos tus consumos en un lugar.' }
                ].map((item) => (
                  <div key={item.title} className="flex flex-col gap-2">
                    <div className="flex items-center gap-3 text-brand-400">
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="font-bold text-slate-100">{item.title}</span>
                    </div>
                    <span className="text-sm text-slate-400 ml-8">{item.desc}</span>
                  </div>
                ))}
              </div>

              <div className="p-8 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-md">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
                  <ClipboardList className="w-6 h-6 text-brand-400" /> Procesos Documentados
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    'Control Administrativo',
                    'Seguimiento Comercial',
                    'Planeación Logística',
                    'Control de Inventario'
                  ].map((item) => (
                    <div key={item} className="p-3 bg-white/5 rounded-xl text-[10px] uppercase tracking-wider font-bold text-slate-400 border border-white/5">
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="relative group">
              <div className="absolute -inset-4 bg-brand-500/20 rounded-[2.5rem] blur-2xl opacity-50 group-hover:opacity-75 transition-opacity" />
              <div className="relative rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl bg-slate-950 aspect-[4/3] lg:aspect-auto lg:h-[600px]">
                <Image 
                  src="/erp-preview.png" 
                  alt="Vista previa del portal del cliente de CleanCore360"
                  fill 
                  sizes="(min-width: 1280px) 518px, (min-width: 1024px) calc(50vw - 120px), (min-width: 768px) calc(100vw - 176px), calc(100vw - 112px)"
                  className="object-cover group-hover:scale-105 transition-transform duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                <div className="absolute bottom-8 left-8 right-8 p-6 bg-slate-900/80 backdrop-blur-md rounded-2xl border border-white/10">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-bold text-brand-400 uppercase tracking-widest mb-1">Próximo Lanzamiento</div>
                      <div className="text-lg font-bold">Portal del Cliente v2.0</div>
                    </div>
                    <div className="w-12 h-12 bg-brand-600 rounded-full flex items-center justify-center">
                      <div className="w-3 h-3 bg-white rounded-full animate-ping" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contacto */}
      <section id="contacto" className="section-padding bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="bg-slate-900 rounded-[3rem] overflow-hidden shadow-2xl flex flex-col md:flex-row border border-white/5">
            <div className="p-8 md:p-16 md:w-1/2 bg-brand-700 text-white flex flex-col justify-between">
              <div>
                <h2 className="text-4xl font-bold mb-6 leading-tight">¿Listo para transformar tu gestión de limpieza?</h2>
                <p className="text-brand-100 text-lg mb-10 leading-relaxed">
                  Déjanos tus datos y un consultor experto se pondrá en contacto contigo para diseñar una solución a tu medida.
                </p>
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
                      <MapPin className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-brand-100 uppercase tracking-widest mb-0.5">Ubicación</div>
                      <div className="font-semibold text-white">Naucalpan, Estado de México</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-12 pt-12 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-brand-600 font-bold">C</div>
                  <span className="font-bold tracking-tight text-white">CleanCore<span className="text-brand-100">360</span></span>
                </div>
              </div>
            </div>
            
            <div className="p-8 md:p-16 md:w-1/2 bg-slate-900">
              <form method="post" onSubmit={submitContact} className="space-y-6">
                {/* FormSubmit configuration */}
                <input type="hidden" name="_subject" value="Nuevo contacto desde CleanCore360 Landing" />
                <input type="hidden" name="_template" value="table" />
                <input type="text" name="_honey" hidden autoComplete="off" />
                
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="nombre" className="text-xs font-bold text-slate-400 uppercase tracking-wider">Nombre Completo</label>
                    <input 
                      id="nombre"
                      type="text" 
                      name="nombre"
                      required
                      autoComplete="name"
                      maxLength={120}
                      readOnly={isSendingContact}
                      placeholder="Ej. Juan Pérez" 
                      className="w-full bg-white/5 border border-slate-500 rounded-xl px-4 py-3 text-white placeholder:text-slate-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-400 transition-all outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="email" className="text-xs font-bold text-slate-400 uppercase tracking-wider">Correo Electrónico</label>
                    <input 
                      id="email"
                      type="email" 
                      name="email"
                      required
                      autoComplete="email"
                      maxLength={254}
                      readOnly={isSendingContact}
                      placeholder="juan@empresa.com" 
                      className="w-full bg-white/5 border border-slate-500 rounded-xl px-4 py-3 text-white placeholder:text-slate-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-400 transition-all outline-none"
                    />
                  </div>
                </div>
                
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="telefono" className="text-xs font-bold text-slate-400 uppercase tracking-wider">Teléfono</label>
                    <input 
                      id="telefono"
                      type="tel" 
                      name="telefono"
                      required
                      autoComplete="tel"
                      maxLength={25}
                      pattern={String.raw`\+?(?:[\s\(\).\-]*[0-9]){7,15}[\s\(\).\-]*`}
                      title="Escribe entre 7 y 15 dígitos. Puedes incluir el prefijo internacional."
                      readOnly={isSendingContact}
                      placeholder="55 1234 5678" 
                      className="w-full bg-white/5 border border-slate-500 rounded-xl px-4 py-3 text-white placeholder:text-slate-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-400 transition-all outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="empresa" className="text-xs font-bold text-slate-400 uppercase tracking-wider">Empresa</label>
                    <input 
                      id="empresa"
                      type="text" 
                      name="empresa"
                      autoComplete="organization"
                      maxLength={150}
                      readOnly={isSendingContact}
                      placeholder="Nombre de tu empresa" 
                      className="w-full bg-white/5 border border-slate-500 rounded-xl px-4 py-3 text-white placeholder:text-slate-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-400 transition-all outline-none"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="mensaje" className="text-xs font-bold text-slate-400 uppercase tracking-wider">Mensaje</label>
                  <textarea 
                    id="mensaje"
                    name="mensaje"
                    required
                    maxLength={3000}
                    readOnly={isSendingContact}
                    rows={4}
                    placeholder="¿En qué podemos ayudarte?" 
                    className="w-full bg-white/5 border border-slate-500 rounded-xl px-4 py-3 text-white placeholder:text-slate-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-400 transition-all outline-none resize-none"
                  />
                </div>
                
                <button 
                  type="submit"
                  disabled={isSendingContact}
                  className="w-full bg-brand-700 text-white py-4 rounded-xl font-bold hover:bg-brand-800 transition-all shadow-xl shadow-brand-900/20 flex items-center justify-center gap-2 group disabled:cursor-wait"
                >
                  {isSendingContact ? (
                    <>
                      <LoaderCircle aria-hidden="true" className="w-5 h-5 motion-safe:animate-spin" />
                      Enviando mensaje...
                    </>
                  ) : (
                    <>Enviar Mensaje <ChevronRight aria-hidden="true" className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>
                  )}
                </button>

                <div role="status" aria-live="polite" aria-atomic="true" className="empty:!mt-0">
                  {contactStatus === 'sending' && <span className="sr-only">Enviando mensaje...</span>}
                  {contactStatus === 'sending-slow' && <p className="rounded-xl bg-slate-800 px-4 py-3 text-sm text-slate-100">{contactSlowNotice}</p>}
                  {contactStatus === 'sent' && <p className="rounded-xl bg-emerald-950 px-4 py-3 text-sm text-emerald-100">{contactSuccess}</p>}
                  {contactStatus === 'error' && <p className="rounded-xl bg-red-950 px-4 py-3 text-sm text-red-100">{contactError}</p>}
                  {contactStatus === 'uncertain' && <p className="rounded-xl bg-amber-950 px-4 py-3 text-sm text-amber-100">{contactUncertain}</p>}
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
      </main>

      {/* Footer / Contacto */}
      <footer className="bg-slate-50 pt-20 pb-10 border-t border-slate-200">
        <div className="section-padding">
          <div className="grid md:grid-cols-2 gap-12 mb-16">
            <div>
              <a href="#inicio" aria-label="CleanCore360, inicio" className="flex items-center gap-2 mb-6 hover:opacity-80 transition-opacity">
                <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">C</div>
                <span className="text-xl font-bold tracking-tight text-slate-900">CleanCore<span className="text-brand-600">360</span></span>
              </a>
              <p className="text-slate-500 max-w-sm mb-8">
                Evolución, cobertura y soluciones empresariales para un entorno más limpio, eficiente y profesional.
              </p>
            </div>
            
            <div className="text-right">
              <h2 className="font-bold text-slate-900 mb-4">¿Hacia Dónde Vamos?</h2>
              <p className="text-slate-500 mb-6 italic">
                “Ser una empresa líder en soluciones integrales de limpieza empresarial en la región centro del país.”
              </p>
              <div className="flex flex-wrap justify-end gap-4">
                <span className="px-4 py-2 bg-slate-200 rounded-full text-xs font-bold text-slate-600">Fabricación</span>
                <span className="px-4 py-2 bg-slate-200 rounded-full text-xs font-bold text-slate-600">Distribución</span>
                <span className="px-4 py-2 bg-slate-200 rounded-full text-xs font-bold text-slate-600">Logística</span>
              </div>
            </div>
          </div>
          
          <div className="pt-10 border-t border-slate-200 text-center">
            <p className="text-sm text-slate-500">© 2026 CleanCore360. Todos los derechos reservados. México.</p>
          </div>
        </div>
      </footer>

      {/* Modal de Productos */}
      <dialog ref={catalogDialog} aria-labelledby="catalogo-titulo" className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-transparent p-0">
        <div className="flex h-full items-center justify-center p-4 sm:p-6 bg-slate-900/80 backdrop-blur-sm">
          <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white z-10">
              <h2 id="catalogo-titulo" className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                <Package className="w-6 h-6 text-brand-600" />
                Catálogo de Productos
              </h2>
              <button 
                type="button"
                aria-label="Cerrar catálogo"
                onClick={() => catalogDialog.current?.close()}
                className="w-10 h-10 shrink-0 bg-slate-100 hover:bg-slate-200 rounded-full flex items-center justify-center text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1 bg-slate-50">
              <div className="flex flex-col gap-8">
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                  <h3 className="text-xl font-bold text-slate-800 mb-4 px-2">Químicos</h3>
                  <Image src="/quimicos.png" alt="Catálogo de químicos de limpieza" width={1792} height={2382} sizes="(min-width: 1080px) 944px, 100vw" className="w-full h-auto rounded-xl shadow-sm" />
                </div>
                
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                  <h3 className="text-xl font-bold text-slate-800 mb-4 px-2">Jarcería</h3>
                  <Image src="/jarceria.png" alt="Catálogo de artículos de jarcería" width={1792} height={2382} sizes="(min-width: 1080px) 944px, 100vw" className="w-full h-auto rounded-xl shadow-sm" />
                </div>
                
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                  <h3 className="text-xl font-bold text-slate-800 mb-4 px-2">Insumos</h3>
                  <Image src="/insumos.png" alt="Catálogo de insumos de limpieza" width={896} height={1191} sizes="(min-width: 1080px) 944px, 100vw" className="w-full h-auto rounded-xl shadow-sm" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
