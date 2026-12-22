import {
  BellRing,
  BookOpenText,
  CalendarCheck,
  ClipboardList,
  Eye,
  FileLock2,
  HeartHandshake,
  LifeBuoy,
  ListChecks,
  LockKeyhole,
  MessageSquareHeart,
  NotebookPen,
  ScrollText,
  ShieldCheck,
  Sparkles,
  UserRoundCheck,
  Wallet,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LeadForm } from "@/components/landing/lead-form";
import { TherapyFab } from "@/components/therapy-fab";
import { formatAgo } from "@/lib/dates";
import { latestPublicThreads } from "@/lib/forum";
import { PRINTABLES, pagesLabel } from "@/lib/printables";
import { Logo } from "@/components/logo";
import {
  MIN_MONTHLY,
  formatFreeUntil,
  formatPesos,
  freeDaysLeft,
  PLANS,
  planDiscount,
} from "@/lib/launch";
import { getSession, homeForRole, type Role } from "@/lib/session";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

const TITLE = "Anclaje · App para psicólogas, psicólogos y sus pacientes";
const DESCRIPTION =
  "Agenda de turnos con recordatorios por mail y WhatsApp, historia clínica, honorarios y tests con puntaje automático para vos; registro emocional, diario y autorregistros para tus pacientes. Todo cifrado.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  robots: { index: true, follow: true, "max-image-preview": "large" },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "Anclaje",
    url: "/",
    title: "Anclaje · Un ancla entre sesión y sesión",
    description:
      "Lo que tus pacientes sienten en la semana, ordenado para la próxima sesión. Para psicólogas y psicólogos.",
  },
};

/** Datos estructurados (schema.org) para que Google entienda qué es Anclaje. */
function jsonLd() {
  const app = {
    "@type": "SoftwareApplication",
    "@id": `${SITE_URL}/#app`,
    name: "Anclaje",
    url: `${SITE_URL}/`,
    description: DESCRIPTION,
    applicationCategory: "HealthApplication",
    applicationSubCategory: "Psicoterapia",
    operatingSystem: "Web, Android, iOS",
    inLanguage: "es",
    audience: { "@type": "Audience", audienceType: "Psicólogas, psicólogos y sus pacientes" },
    featureList: [
      "Rueda de emociones",
      "Diario íntimo",
      "Autorregistros",
      "Temas para la próxima sesión",
      "Plan de calma con respiración guiada y grounding",
      "Botón de ayuda con líneas de crisis",
      "Recordatorios",
      "Creador de tests con puntaje automático",
      "Tareas para pacientes",
      "Agenda de turnos únicos o semanales",
      "Recordatorio automático por mail el día anterior al turno",
      "Recordatorio de turno por WhatsApp con un toque",
      "Pedidos de turno desde el perfil profesional público",
      "Historia clínica",
      "Honorarios y cobros",
      "Datos cifrados",
      "Imprimibles gratis para el consultorio",
      "Comunidad entre colegas de la psicología",
    ],
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "ARS",
      lowPrice: MIN_MONTHLY,
      highPrice: Math.max(...PLANS.map((p) => p.monthly)),
      offerCount: PLANS.length,
    },
    publisher: { "@id": `${SITE_URL}/#org` },
  };
  const org = {
    "@type": "Organization",
    "@id": `${SITE_URL}/#org`,
    name: "Anclaje",
    // Cómo nos nombran: ayuda a buscadores y asistentes de IA a reconocer la marca.
    alternateName: [".anclaje", "Anclaje app", "Anclaje psicología"],
    description:
      "App argentina para psicólogas, psicólogos y sus pacientes, con un buscador de profesionales con matrícula verificada para terapia online y presencial.",
    areaServed: { "@type": "Country", name: "Argentina" },
    sameAs: ["https://www.instagram.com/anclaje.app/"],
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/icons/icon-512.png`,
    slogan: "Un ancla entre sesión y sesión",
  };
  const site = {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#web`,
    name: "Anclaje",
    url: `${SITE_URL}/`,
    alternateName: [".anclaje", "Anclaje app"],
    inLanguage: "es",
    publisher: { "@id": `${SITE_URL}/#org` },
    // Buscador de profesionales: Google puede ofrecerlo directo en los resultados.
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/profesionales?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
  // "<" escapado para que ningún texto pueda cerrar el <script>.
  const faq = {
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#faq`,
    mainEntity: FAQ.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [app, org, site, faq],
  }).replace(/</g, "\\u003c");
}

/** Preguntas frecuentes: se ven en la portada y van también como FAQPage en los datos
 * estructurados, para que buscadores y asistentes de IA respondan con lo que la app hace de verdad. */
const FAQ = [
  {
    q: "¿Anclaje sirve como agenda de turnos?",
    a: "Sí. Cargás turnos únicos o semanales y los ves en tu agenda. El día anterior al turno le llega a tu paciente un recordatorio por mail, automático, y desde la agenda le mandás el recordatorio por WhatsApp con un toque (o le avisás si lo cancelaste).",
  },
  {
    q: "¿Me pueden pedir turno por internet?",
    a: "Sí. Si activás tu perfil profesional público, con tu matrícula verificada, quien te encuentre en el buscador de Anclaje o en Google te puede pedir turno desde ahí. La solicitud te llega al panel y te avisa al celular o a la compu.",
  },
  {
    q: "¿Qué hace la app para mis pacientes?",
    a: "Les da una rueda de emociones, un diario, autorregistros, un plan de calma y un botón de ayuda con líneas de crisis. Cada paciente elige qué compartir con vos, y llegás a la sesión sabiendo cómo vino la semana.",
  },
  {
    q: "¿Puedo usarla con pacientes que no quieren instalar nada?",
    a: "Sí. Los cargás igual y te sirven para la agenda, la historia clínica y los honorarios. La app del paciente es opcional.",
  },
  {
    q: "¿Los datos están seguros?",
    a: "Son datos sensibles y los tratamos así: lo que escriben pacientes y profesionales se guarda cifrado, solo ves lo que cada paciente elige compartir y tus notas clínicas las ves solo vos. Cada paciente puede descargar o borrar todo lo suyo cuando quiera.",
  },
  {
    q: "¿Cuánto cuesta?",
    a: `La probás 14 días gratis, sin tarjeta. Después, desde ${formatPesos(MIN_MONTHLY)} por mes, con todo incluido. Los imprimibles y la Comunidad son gratis.`,
  },
  {
    q: "¿Hay material y una comunidad para profesionales?",
    a: "Sí. En Recursos hay imprimibles gratis para el consultorio, en PDF y sin crear cuenta. Y en la Comunidad podés hacer preguntas, pedir material y compartir lo tuyo con colegas.",
  },
];

const forPatients = [
  {
    icon: Sparkles,
    title: "Rueda de las emociones",
    text: "Ponerle nombre a lo que sienten, en segundos y desde el celular.",
  },
  {
    icon: NotebookPen,
    title: "Diario y autorregistros",
    text: "El diario es privado por defecto. Los autorregistros siguen el modelo cognitivo.",
  },
  {
    icon: HeartHandshake,
    title: "Plan de calma",
    text: "Lo que les sirve cuando la cosa se pone difícil, siempre a mano.",
  },
  {
    icon: LifeBuoy,
    title: "Ayuda urgente",
    text: "Un botón en todas las pantallas con el 911, el SAME y la línea de Asistencia al Suicida, más líneas locales.",
  },
];

const forYou = [
  {
    icon: MessageSquareHeart,
    title: "Lo que eligen compartir",
    text: "Llegás a la sesión sabiendo cómo vino la semana, y podés dejarles una devolución.",
  },
  {
    icon: CalendarCheck,
    title: "Agenda, turnos y recordatorios",
    text: "Turnos únicos o semanales. El día anterior les llega un mail solo, y con un toque les mandás el recordatorio por WhatsApp.",
  },
  {
    icon: ScrollText,
    title: "Historia clínica",
    text: "Ficha, notas y evaluaciones en un solo lugar, también de pacientes que no usan la app.",
  },
  {
    icon: ClipboardList,
    title: "Evaluaciones y tareas",
    text: "Armá tus cuestionarios, asigná tareas y recursos de tu biblioteca.",
  },
  {
    icon: Wallet,
    title: "Honorarios y cobros",
    text: "Tu lista de precios a mano, precios por paciente y lo cobrado en el mes, sin planillas aparte.",
  },
  {
    icon: BellRing,
    title: "Avisos al celular",
    text: "Te enterás cuando un paciente avisa que no puede venir o se suma a la app. Sin nombres en el aviso.",
  },
];

const security = [
  {
    icon: LockKeyhole,
    title: "Cifrado",
    text: "Todo lo que escriben tus pacientes y tus notas clínicas se guarda cifrado con AES-256.",
  },
  {
    icon: Eye,
    title: "Deciden ellos",
    text: "Cada paciente elige qué compartir con vos, entrada por entrada. Nadie más lo ve.",
  },
  {
    icon: FileLock2,
    title: "Tus notas son tuyas",
    text: "Las notas clínicas solo las ve quien las escribe. El panel de administración no muestra nada clínico.",
  },
  {
    icon: ShieldCheck,
    title: "Cada acceso queda registrado",
    text: "Pensada bajo la Ley 25.326 de datos personales y la 26.529 de historia clínica.",
  },
];

const highlights = [
  { icon: LockKeyhole, title: "Todo cifrado", text: "Lo sensible se guarda con AES-256" },
  { icon: HeartHandshake, title: "Sin culpa", text: "Sin rachas ni avisos que presionen" },
  { icon: UserRoundCheck, title: "Con o sin la app", text: "Todos tus pacientes en tu agenda" },
];

const steps = [
  {
    title: "Creá tu cuenta",
    text: "Tus datos, tu matrícula y una contraseña. Te lleva un minuto y entrás directo.",
  },
  {
    title: "Sumá a tus pacientes",
    text: "Les pasás un código por WhatsApp. Quien no quiera la app, lo cargás igual para la agenda.",
  },
  {
    title: "Empezá a usarla",
    text: "Entre sesión y sesión, ellos registran. Vos llegás con contexto.",
  },
];

export default async function Home() {
  // Con sesión abierta la landing se ve igual (para mostrarla), pero con el acceso al panel.
  // Si la base no responde, la landing se muestra igual (como sin sesión).
  const session = await getSession().catch(() => null);
  const panel = session ? homeForRole((session.user.role ?? "PATIENT") as Role) : null;
  const threads = await latestPublicThreads(4).catch(() => []);
  const now = new Date();
  // Lanzamiento: quien se suma hasta FREE_UNTIL (src/lib/launch.ts) la usa gratis para siempre.
  // Pasada la fecha, no se muestra.
  const daysLeft = freeDaysLeft();
  const freeUntil = formatFreeUntil();

  return (
    <div className="flex flex-1 flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd() }} />
      <main id="contenido" className="flex-1">
        {/* Hero: el consultorio verde, el faro y el lema */}
        <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[#2d4d47] text-white lg:min-h-[min(100svh,920px)]">
          <Image
            src="/landing/fondo-hero.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover object-[70%_50%]"
          />
          {/* La forma oscura redondeada de la izquierda (alineada con el fondo) */}
          <Image
            src="/landing/forma-redondeada.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className="-z-10 hidden object-cover object-[70%_50%] lg:block"
          />
          {/* En celular, un velo para que el texto se lea sobre la pared */}
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-gradient-to-b from-[#1e3331]/85 via-[#1e3331]/40 to-transparent lg:hidden"
          />

          <header className="relative z-20">
            <nav
              aria-label="Principal"
              className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-8"
            >
              <Link href="/" aria-label="Anclaje, inicio" className="text-white">
                <Logo withText className="text-white" />
              </Link>
              <div className="flex items-center gap-1 sm:gap-2">
                {NAV.map(([href, label, from]) => (
                  <a
                    key={href}
                    href={href}
                    className={cn(
                      "hidden rounded-lg px-2.5 py-2 text-sm font-medium tracking-wide whitespace-nowrap text-white/85 uppercase hover:text-white",
                      NAV_FROM[from ?? "lg"],
                    )}
                  >
                    {label}
                  </a>
                ))}
                <Link
                  href={panel ?? "/ingresar"}
                  className="ml-1 rounded-md border border-white/70 px-4 py-2 text-sm font-medium tracking-wide whitespace-nowrap uppercase transition-colors hover:bg-white/10 xl:ml-2"
                >
                  {panel ? "Mi panel" : "Ingresar"}
                </Link>
                {!panel && (
                  <Link
                    href="/registrarse?tipo=profesional"
                    className="hidden rounded-md bg-white px-4 py-2 text-sm font-semibold tracking-wide whitespace-nowrap text-[#1e3331] uppercase transition-colors hover:bg-[#faf7f2] sm:block"
                  >
                    Crear cuenta
                  </Link>
                )}
              </div>
            </nav>
            {/* En el celu y la tablet el menú de arriba no entra: dejamos a mano las secciones
                abiertas. */}
            <div className="mx-auto flex max-w-7xl flex-wrap gap-2 px-4 sm:px-8 lg:hidden">
              {(
                [
                  ["/comunidad", "Comunidad"],
                  ["/recursos", "Recursos gratis"],
                ] as const
              ).map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className="rounded-full border border-white/40 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-white uppercase backdrop-blur-sm hover:bg-white/20"
                >
                  {label}
                </Link>
              ))}
            </div>
          </header>

          <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pt-8 sm:px-8 lg:justify-center lg:pt-0 lg:pb-24">
            <div className="flex max-w-xl flex-col gap-5 lg:ml-auto lg:max-w-[62%] lg:items-center lg:text-center">
              {daysLeft > 0 && (
                <a
                  href="#planes"
                  className="flex w-fit flex-col rounded-3xl bg-[#fcc107] px-4 py-2 text-sm text-[#1e3331] shadow-lg transition-transform hover:-translate-y-0.5 lg:items-center"
                >
                  <span className="font-bold">
                    Sumate antes del {freeUntil} y usala gratis para siempre ·{" "}
                    {daysLeft === 1 ? "último día" : `quedan ${daysLeft} días`}
                  </span>
                  <span className="text-xs font-medium opacity-80">
                    Después, desde {formatPesos(MIN_MONTHLY)} por mes. Ver planes
                  </span>
                </a>
              )}
              <h1 className="text-[2.75rem] leading-[0.95] font-extrabold tracking-[-0.045em] text-balance drop-shadow-[0_6px_24px_rgba(0,0,0,0.35)] sm:text-6xl lg:text-7xl xl:text-[5.25rem]">
                Un ancla entre sesión y sesión.
              </h1>
              <p className="max-w-lg text-lg leading-relaxed text-white/85 drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)]">
                Tus pacientes registran cómo se sienten durante la semana, a su ritmo y sin culpa.
                Vos llegás a cada sesión con contexto, y con tu agenda, historia clínica y
                honorarios en el mismo lugar.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/registrarse?tipo=profesional"
                  className="rounded-md bg-white px-6 py-3 font-semibold text-[#1e3331] shadow-lg transition-transform hover:-translate-y-0.5"
                >
                  {daysLeft > 0 ? "Crear mi cuenta gratis" : "Crear mi cuenta"}
                </Link>
                <a
                  href="#como-funciona"
                  className="rounded-md border border-white/70 px-6 py-3 font-medium transition-colors hover:bg-white/10"
                >
                  Ver cómo funciona
                </a>
              </div>
            </div>
          </div>

          <Image
            src="/landing/faro.webp"
            alt=""
            width={900}
            height={1229}
            priority
            sizes="(min-width: 1024px) 34vw, 55vw"
            className="pointer-events-none absolute bottom-0 left-[-6%] z-0 h-[42%] w-auto drop-shadow-2xl sm:left-[-2%] sm:h-[48%] lg:left-[2%] lg:h-[82%]"
          />
        </section>

        {/* Tres datos, montados sobre el borde del hero */}
        <div className="relative z-20 mx-auto -mt-10 w-full max-w-5xl px-4 sm:px-8">
          <ul className="bg-card grid divide-y overflow-hidden rounded-2xl border shadow-xl sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {highlights.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-center gap-4 p-5">
                <span className="bg-primary-soft text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="text-muted-foreground text-sm">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Cómo funciona: los dos lados */}
        <section id="como-funciona" className="scroll-mt-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-20 sm:px-8 md:py-28">
            <div className="flex max-w-2xl flex-col gap-3">
              <p className="text-primary text-sm font-semibold tracking-widest uppercase">
                Cómo funciona
              </p>
              <h2 className="text-4xl font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
                Dos lados de la misma terapia
              </h2>
              <p className="text-muted-foreground text-lg">
                Una app tranquila para tus pacientes, sin rachas ni notificaciones que presionen. Y
                un panel claro para vos.
              </p>
            </div>
            <div className="grid gap-16 lg:grid-cols-2 lg:gap-10">
              <SideCard
                title="Para vos"
                hint="Desde la compu, la tablet o el celular"
                image={{ src: "/landing/living-para-vos.webp", w: 1000, h: 711 }}
                cta={{ href: "#probar", label: "Quiero probarla" }}
                items={forYou}
              />
              <SideCard
                title="Para tus pacientes"
                hint="Desde el celular, se instala como una app"
                image={{ src: "/landing/living-para-paciente.webp", w: 1000, h: 873 }}
                cta={{ href: "#probar", label: "Sumalos" }}
                items={forPatients}
              />
            </div>
          </div>
        </section>

        {/* Lo que ve el paciente: capturas reales de la app (cuenta de ejemplo) */}
        <section id="app-paciente" className="scroll-mt-8 bg-[#fdf0c4] text-[#2a2416]">
          <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-20 sm:px-8 md:py-28">
            <div className="flex max-w-2xl flex-col gap-3">
              <p className="text-sm font-semibold tracking-widest text-[#8a5a00] uppercase">
                Lo que ve tu paciente
              </p>
              <h2 className="text-4xl font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
                Así es la app en su celular
              </h2>
              <p className="text-lg text-[#2a2416]/80">
                Simple, cálida y sin presión. Registra lo que siente cuando le pasa, y vos lo ves
                ordenado en tu panel antes de la sesión. Solo lo que elige compartir.
              </p>
            </div>
            <ul className="-mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0 md:grid md:grid-cols-3 md:gap-x-8 md:gap-y-14 md:overflow-visible">
              {PATIENT_SCREENS.map((s) => (
                <li
                  key={s.src}
                  className="flex w-[72vw] max-w-[300px] shrink-0 snap-center flex-col gap-4 md:w-auto md:max-w-none"
                >
                  <div className="mx-auto w-full max-w-[300px] rounded-[2.6rem] bg-[#1e3331] p-2.5 shadow-[0_30px_60px_-25px_rgba(30,51,49,0.55)]">
                    <Image
                      src={s.src}
                      alt={s.alt}
                      width={780}
                      height={1688}
                      sizes="(min-width: 768px) 300px, 72vw"
                      className="w-full rounded-[2.1rem]"
                    />
                  </div>
                  <div className="mx-auto flex max-w-[300px] flex-col gap-1">
                    <p className="text-lg font-bold">{s.title}</p>
                    <p className="text-[#2a2416]/80">{s.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="text-sm text-[#2a2416]/70">
              Capturas reales de la app, con una paciente de ejemplo. Se instala desde el navegador,
              sin pasar por las tiendas. En el celular, deslizá para ver más.
            </p>

            {/* Botón de ayuda urgente */}
            <div className="grid items-center gap-10 rounded-[2rem] bg-[#1e3331] p-6 text-white sm:p-10 lg:grid-cols-[1.1fr_1fr]">
              <div className="flex flex-col gap-5">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-[#f08b80]/20 text-[#f8b4ab]">
                  <LifeBuoy className="size-6" aria-hidden />
                </span>
                <h3 className="text-3xl font-extrabold tracking-[-0.03em] text-balance sm:text-4xl">
                  Un botón de Ayuda, siempre a mano
                </h3>
                <p className="text-lg text-white/85">
                  En todas las pantallas de la app hay un botón de Ayuda. Con un toque, tu paciente
                  llama al 911, al SAME (107) o a la línea de Asistencia al Suicida: 135 en CABA y
                  Gran Buenos Aires, <span className="whitespace-nowrap">0800-345-1435</span> en
                  todo el país. Gratis y las 24 horas.
                </p>
                <ul className="flex flex-col gap-3 text-white/85">
                  <li className="flex gap-3">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#fcc107]" />
                    Sumamos líneas locales de cada zona, como el Hospital Escuela de Salud Mental de
                    Paraná, siempre con la aclaración de dónde atienden.
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#fcc107]" />
                    Si en una evaluación marca una respuesta de riesgo, la app le muestra en el
                    momento su plan de calma y las líneas de ayuda, y a vos te queda el aviso en el
                    panel.
                  </li>
                </ul>
                <p className="text-sm text-white/60">
                  Anclaje no es un servicio de urgencias: es un puente para que pida ayuda rápido.
                </p>
              </div>
              <div className="mx-auto w-full max-w-[300px] rounded-[2.6rem] bg-black/30 p-2.5 shadow-[0_30px_60px_-25px_rgba(0,0,0,0.6)]">
                <Image
                  src="/landing/app-ayuda.webp"
                  alt="El botón de Ayuda abierto: 911, SAME 107, Asistencia al Suicida 135 y 0800, y el Hospital Escuela de Paraná."
                  width={780}
                  height={1688}
                  sizes="300px"
                  className="w-full rounded-[2.1rem]"
                />
              </div>
            </div>

            {/* Lo que hace la profesional con todo eso */}
            <div className="grid items-center gap-10 rounded-[2rem] bg-white/70 p-6 sm:p-10 lg:grid-cols-[1fr_1.1fr]">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <p className="text-sm font-semibold tracking-widest text-[#8a5a00] uppercase">
                    Y vos, desde tu panel
                  </p>
                  <h3 className="text-3xl font-extrabold tracking-[-0.03em] text-balance sm:text-4xl">
                    Vos decidís qué le proponés. Tu paciente, qué te comparte.
                  </h3>
                </div>
                <ul className="flex flex-col gap-5">
                  {PRO_CONTROLS.map(({ icon: Icon, title, text }) => (
                    <li key={title} className="flex gap-4">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#fcc107] text-[#2a2416]">
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <span className="flex flex-col gap-0.5">
                        <span className="font-bold">{title}</span>
                        <span className="text-[#2a2416]/80">{text}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <figure className="flex flex-col gap-3">
                <div className="overflow-hidden rounded-2xl bg-[#1e3331] shadow-[0_30px_60px_-25px_rgba(30,51,49,0.55)]">
                  <div className="flex gap-1.5 px-4 py-3" aria-hidden>
                    <span className="size-2.5 rounded-full bg-white/30" />
                    <span className="size-2.5 rounded-full bg-white/30" />
                    <span className="size-2.5 rounded-full bg-white/30" />
                  </div>
                  <Image
                    src="/landing/pro-evaluacion.webp"
                    alt="Resultado de una evaluación en el panel: puntaje total, respuestas con sus puntos y aviso de ítem crítico."
                    width={1215}
                    height={930}
                    sizes="(min-width: 1024px) 560px, 92vw"
                    className="w-full"
                  />
                </div>
                <figcaption className="text-sm text-[#2a2416]/70">
                  Así te llega una evaluación respondida: el puntaje ya calculado, cada respuesta
                  con sus puntos y un aviso si se marcó un ítem crítico.
                </figcaption>
              </figure>
            </div>
            <p className="text-sm text-[#2a2416]/70">
              * El PHQ-9 y el GAD-7 vienen con la puntuación y los rangos ya cargados; el texto de
              las preguntas lo copiás de la versión validada en español que uses, por sus
              condiciones de uso.
            </p>
          </div>
        </section>

        {/* Seguridad: arriba el lema y el sillón, abajo las cuatro garantías en una fila */}
        <section id="seguridad" className="scroll-mt-8 bg-[#4f786e] text-white">
          <div className="relative isolate overflow-hidden">
            <div className="absolute inset-y-0 right-0 -z-10 hidden w-1/2 lg:block">
              <Image
                src="/landing/sillon.webp"
                alt=""
                fill
                sizes="50vw"
                className="object-cover object-[40%_88%]"
              />
              {/* Funde el borde de la foto con el color de la sección */}
              <div className="absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-[#4f786e] to-transparent" />
            </div>
            <div className="mx-auto grid max-w-7xl px-4 sm:px-8 lg:min-h-[26rem] lg:grid-cols-2">
              <div className="flex flex-col justify-center gap-6 py-14 lg:py-16 lg:pr-10">
                <h2 className="text-5xl leading-[0.95] font-extrabold tracking-[-0.045em] text-balance sm:text-6xl">
                  Lo que <span className="text-[#1d2f2c]">se dice</span> en terapia{" "}
                  <span className="text-[#1d2f2c]">queda</span> en terapia
                </h2>
                <p className="max-w-md text-lg text-white/85">
                  Son datos sensibles y los tratamos así: ante la duda, privado. Cada paciente puede
                  descargar o borrar todo lo suyo cuando quiera.
                </p>
              </div>
            </div>
            <div className="relative h-64 sm:h-80 lg:hidden">
              <Image
                src="/landing/sillon.webp"
                alt=""
                fill
                sizes="100vw"
                className="object-cover object-[45%_85%]"
              />
            </div>
          </div>
          <div className="bg-[#1d2f2c]/30">
            <ul className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
              {security.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex flex-col gap-2">
                  <Icon className="size-5 text-[#fcc107]" aria-hidden />
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-sm leading-relaxed text-white/80">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Lo abierto a todo el mundo: recursos para imprimir y la Comunidad. También sirve para
            que los buscadores encuentren esas secciones desde la portada. */}
        <section id="gratis" className="scroll-mt-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-20 sm:px-8 md:py-28">
            <div className="flex max-w-2xl flex-col gap-3">
              <p className="text-primary text-sm font-semibold tracking-widest uppercase">
                Gratis, sin cuenta
              </p>
              <h2 className="text-4xl font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
                Material para tu consultorio y colegas con quienes pensarlo
              </h2>
              <p className="text-muted-foreground text-lg">
                Aunque todavía no uses la app, podés descargar imprimibles y sumarte a la Comunidad.
              </p>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="bg-card flex flex-col gap-5 rounded-3xl border p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="bg-primary-soft text-primary flex size-11 items-center justify-center rounded-2xl">
                    <ScrollText className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="text-xl font-bold">Recursos para imprimir</h3>
                    <p className="text-muted-foreground text-sm">
                      {PRINTABLES.length} materiales en PDF, gratis
                    </p>
                  </div>
                </div>
                <ul className="divide-y">
                  {PRINTABLES.slice(0, 6).map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={`/recursos/${p.slug}`}
                        className="flex items-center justify-between gap-3 py-2.5 hover:underline"
                      >
                        <span className="font-medium">{p.title}</span>
                        <span className="text-muted-foreground shrink-0 text-xs">
                          {p.topic} · {pagesLabel(p.variants?.[0]?.pages ?? p.pages)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/recursos"
                  className="bg-primary text-primary-foreground mt-auto inline-flex h-12 w-fit items-center rounded-full px-6 font-semibold shadow-sm hover:brightness-110"
                >
                  Ver los {PRINTABLES.length} recursos
                </Link>
              </div>
              <div className="bg-card flex flex-col gap-5 rounded-3xl border p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-[#fdf0c4] text-[#6b5310]">
                    <MessageSquareHeart className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="text-xl font-bold">Comunidad</h3>
                    <p className="text-muted-foreground text-sm">
                      Preguntas, material y aportes entre colegas de la psicología
                    </p>
                  </div>
                </div>
                {threads.length > 0 ? (
                  <ul className="divide-y">
                    {threads.map((t) => (
                      <li key={t.slug}>
                        <Link
                          href={`/comunidad/${t.slug}`}
                          className="flex items-center justify-between gap-3 py-2.5 hover:underline"
                        >
                          <span className="font-medium">{t.title}</span>
                          <span className="text-muted-foreground shrink-0 text-xs">
                            {formatAgo(t.createdAt, now)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground">
                    Un espacio para hacer preguntas de consultorio, pedir material y compartir lo
                    que te sirve.
                  </p>
                )}
                <Link
                  href="/comunidad"
                  className="mt-auto inline-flex h-12 w-fit items-center rounded-full border px-6 font-semibold hover:bg-[#f1ece4]"
                >
                  Entrar a la Comunidad
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Planes: precios para quien se sume desde diciembre; tachados mientras dure la promo */}
        <section id="planes" className="scroll-mt-8 bg-[#f1ece4]">
          <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-20 sm:px-8 md:py-28">
            <div className="flex max-w-2xl flex-col gap-3">
              <p className="text-primary text-sm font-semibold tracking-widest uppercase">Planes</p>
              <h2 className="text-4xl font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
                {daysLeft > 0
                  ? `Sumate antes del ${freeUntil} y es gratis para siempre`
                  : "Elegí cómo querés pagar"}
              </h2>
              <p className="text-muted-foreground text-lg">
                {daysLeft > 0
                  ? `Las y los profesionales que se sumen hasta el ${freeUntil} no pagan nunca: la app queda de regalo. Quien llegue después elige uno de estos planes.`
                  : "Probala 14 días gratis, sin tarjeta. Después elegís el plan: todo incluido en los tres, y cuanto más largo, menos pagás por mes."}{" "}
                Tus pacientes usan la app sin pagar.
              </p>
            </div>
            <ul className="grid gap-6 md:grid-cols-3">
              {PLANS.map((plan) => {
                const discount = planDiscount(plan.monthly);
                const total = plan.monthly * plan.months;
                const best = plan.id === "anual";
                return (
                  <li
                    key={plan.id}
                    className={
                      best
                        ? "relative flex flex-col gap-6 rounded-[2rem] bg-[#1e3331] p-7 text-white shadow-[0_30px_60px_-25px_rgba(30,51,49,0.6)]"
                        : "bg-card relative flex flex-col gap-6 rounded-[2rem] p-7 shadow-[0_10px_30px_-14px_rgba(30,51,49,0.28)]"
                    }
                  >
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-xl font-bold">{plan.label}</h3>
                      {discount > 0 && (
                        <span className="rounded-full bg-[#fcc107] px-3 py-1 text-xs font-bold text-[#1e3331]">
                          Ahorrás {discount} %
                        </span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1">
                      <p className="flex items-baseline gap-2">
                        <span
                          className={
                            daysLeft > 0
                              ? "text-3xl font-extrabold tabular-nums line-through decoration-[#f08b80] decoration-[3px] opacity-60"
                              : "text-4xl font-extrabold tabular-nums"
                          }
                        >
                          {daysLeft > 0 && <span className="sr-only">Antes </span>}
                          {formatPesos(plan.monthly)}
                        </span>
                        <span className={best ? "text-white/70" : "text-muted-foreground"}>
                          por mes
                        </span>
                      </p>
                      <p
                        className={best ? "text-sm text-white/70" : "text-muted-foreground text-sm"}
                      >
                        {plan.months === 1
                          ? "Pagás mes a mes."
                          : `${formatPesos(total)} cada ${plan.months === 12 ? "año" : "6 meses"}.`}
                      </p>
                    </div>
                    {daysLeft > 0 && (
                      <p className="flex flex-col border-t border-current/15 pt-5">
                        <span
                          className={
                            best
                              ? "text-4xl font-extrabold tracking-tight text-[#fcc107]"
                              : "text-primary text-4xl font-extrabold tracking-tight"
                          }
                        >
                          Gratis
                        </span>
                        <span className="font-semibold">
                          para siempre, si te sumás antes del {freeUntil}
                        </span>
                      </p>
                    )}
                    <Link
                      href="/registrarse?tipo=profesional"
                      className={
                        best
                          ? "mt-auto rounded-full bg-white px-5 py-3 text-center font-semibold text-[#1e3331] transition-transform active:scale-[0.98]"
                          : "bg-primary text-primary-foreground mt-auto rounded-full px-5 py-3 text-center font-semibold transition-transform active:scale-[0.98]"
                      }
                    >
                      {daysLeft > 0 ? "Quiero sumarme gratis" : "Probar 14 días gratis"}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="flex flex-col gap-4">
              <p className="font-semibold">Los tres planes incluyen todo:</p>
              <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                {PLAN_FEATURES.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <span className="bg-primary mt-2 size-1.5 shrink-0 rounded-full" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
              <p className="text-muted-foreground text-sm">
                Precios en pesos argentinos, para quien se sume desde el 1 de diciembre. No te
                pedimos tarjeta.
              </p>
            </div>
          </div>
        </section>

        {/* Preguntas frecuentes (también van como FAQPage en los datos estructurados) */}
        <section id="preguntas" className="scroll-mt-8">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-8 md:py-28 lg:grid-cols-[1fr_1.6fr]">
            <div className="flex flex-col gap-3">
              <p className="text-primary text-sm font-semibold tracking-widest uppercase">
                Preguntas frecuentes
              </p>
              <h2 className="text-4xl font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
                Lo que suelen preguntarnos
              </h2>
            </div>
            <div className="bg-card divide-y rounded-3xl border">
              {FAQ.map((f) => (
                <details key={f.q} className="group px-6 py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                    <h3>{f.q}</h3>
                    <span
                      className="text-primary text-2xl leading-none transition-transform group-open:rotate-45"
                      aria-hidden
                    >
                      +
                    </span>
                  </summary>
                  <p className="text-muted-foreground mt-3 leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Cómo empezar + formulario */}
        <section id="probar" className="scroll-mt-8">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-8 md:py-28 lg:grid-cols-[1fr_1.2fr]">
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-3">
                <p className="text-primary text-sm font-semibold tracking-widest uppercase">
                  Empezá hoy
                </p>
                <h2 className="text-4xl font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
                  Probala con tus pacientes
                </h2>
                <p className="text-muted-foreground text-lg">
                  Estamos sumando a los primeros profesionales.
                  {daysLeft > 0 && (
                    <>
                      {" "}
                      Si te sumás hasta el {freeUntil}, la usás gratis para siempre. Después, desde{" "}
                      {formatPesos(MIN_MONTHLY)} por mes.
                    </>
                  )}
                  {daysLeft === 0 && " Probala 14 días gratis, sin tarjeta."}
                </p>
              </div>
              {daysLeft > 0 && (
                <div
                  className="flex items-center gap-5 rounded-3xl bg-[#1e3331] p-5 text-white shadow-lg sm:p-6"
                  role="note"
                >
                  <div className="flex size-20 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#fcc107] text-[#1e3331]">
                    <span className="text-3xl leading-none font-extrabold tabular-nums">
                      {daysLeft}
                    </span>
                    <span className="text-xs font-semibold">{daysLeft === 1 ? "día" : "días"}</span>
                  </div>
                  <div>
                    <p className="text-lg font-semibold">
                      {daysLeft === 1
                        ? "¡Hoy es el último día para sumarte gratis para siempre!"
                        : `Quedan ${daysLeft} días para sumarte gratis para siempre.`}
                    </p>
                    <p className="text-sm text-white/75">
                      Quien se sume hasta el {freeUntil} no paga nunca. ¡No te la pierdas!
                    </p>
                  </div>
                </div>
              )}
              <Link
                href="/registrarse?tipo=profesional"
                className="bg-primary text-primary-foreground w-fit rounded-full px-7 py-4 text-lg font-semibold shadow-lg transition-transform hover:-translate-y-0.5"
              >
                {daysLeft > 0 ? "Crear mi cuenta gratis" : "Crear mi cuenta"}
              </Link>
              <ol className="flex flex-col gap-5">
                {steps.map((s, i) => (
                  <li key={s.title} className="flex gap-4">
                    <span className="bg-primary text-primary-foreground flex size-10 shrink-0 items-center justify-center rounded-full font-bold tabular-nums">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="font-semibold">{s.title}</h3>
                      <p className="text-muted-foreground text-sm leading-relaxed">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="text-muted-foreground flex items-center gap-2 text-sm">
                <UserRoundCheck className="text-primary size-4" aria-hidden />
                ¿Sos paciente? Pedile a tu psicóloga o psicólogo que te invite.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <div>
                <h3 className="text-xl font-semibold">¿Preferís que te escribamos primero?</h3>
                <p className="text-muted-foreground text-sm">
                  Dejanos tus datos y te contactamos para contarte cómo funciona.
                </p>
              </div>
              <LeadForm />
            </div>
          </div>
        </section>
      </main>

      {/* Para quien busca terapia: no se lo mostramos a quien ya tiene cuenta. */}
      {!panel && <TherapyFab />}
      <footer className="bg-[#1e3331] text-white/75">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 text-sm sm:px-8 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-2 text-white">
            <Logo withText className="text-white" />
            <p className="text-white/70">Hecho en Paraná, Entre Ríos.</p>
          </div>
          <p className="max-w-md leading-relaxed">
            <BookOpenText className="mr-1.5 inline size-4 align-[-3px]" aria-hidden />
            Anclaje acompaña la terapia, no la reemplaza, y no es un servicio de urgencias. Si estás
            en peligro, llamá al 911. Para hablar con alguien: 135 (CABA y GBA) o 0800-345-1435
            (todo el país), gratis las 24 h.
          </p>
          <nav aria-label="Más de Anclaje" className="flex flex-col gap-2">
            <Link href="/profesionales" className="font-medium text-white hover:underline">
              Terapia online: encontrá profesional
            </Link>
            <Link href="/comunidad" className="font-medium text-white hover:underline">
              Comunidad
            </Link>
            <Link href="/recursos" className="font-medium text-white hover:underline">
              Recursos gratis
            </Link>
            <Link href={panel ?? "/ingresar"} className="font-medium text-white hover:underline">
              {panel ? "Ir a mi panel" : "Ingresar"}
            </Link>
            <span className="mt-2 flex gap-3 text-xs">
              <Link href="/privacidad" className="hover:underline">
                Privacidad
              </Link>
              <Link href="/terminos" className="hover:underline">
                Términos
              </Link>
            </span>
          </nav>
        </div>
      </footer>
    </div>
  );
}

const PATIENT_SCREENS = [
  {
    src: "/landing/app-inicio-v2.webp",
    alt: "Inicio de la app del paciente: saludo, su próxima sesión y accesos a la rueda, el diario y más.",
    title: "Su inicio",
    text: "Ve su próxima sesión y tiene a mano todo lo que le propusiste.",
  },
  {
    src: "/landing/app-rueda-v2.webp",
    alt: "La rueda de las emociones con seis familias: miedo, ira, asco, tristeza, felicidad y sorpresa.",
    title: "La rueda de las emociones",
    text: "Pone en palabras lo que siente en segundos, con la intensidad.",
  },
  {
    src: "/landing/app-proxima-sesion-v2.webp",
    alt: "Lista de temas que la paciente quiere hablar en la próxima sesión.",
    title: "Para la próxima sesión",
    text: "Anota lo que quiere hablar, y vos lo ves antes de arrancar.",
  },
  {
    src: "/landing/app-autorregistro.webp",
    alt: "Lista de autorregistros: el pensamiento y cuánto lo creía antes y después.",
    title: "Autorregistros",
    text: "Paso a paso, para mirar un pensamiento: situación, emoción, evidencia y alternativa.",
  },
  {
    src: "/landing/app-plan-de-calma.webp",
    alt: "Plan de calma con un ejercicio de respiración guiada.",
    title: "Su plan de calma",
    text: "Respiración guiada y lo que arman juntos, para los momentos difíciles.",
  },
  {
    src: "/landing/app-tareas.webp",
    alt: "Tareas y evaluaciones que propuso la psicóloga, con comentarios del paciente.",
    title: "Tareas y evaluaciones",
    text: "Lo que le propusiste, a su ritmo y sin rachas. Responde los cuestionarios desde el celular.",
  },
];

const PRO_CONTROLS = [
  {
    icon: Eye,
    title: "Ves solo lo que comparte",
    text: "La rueda y los autorregistros se comparten por defecto; el diario es privado. Tu paciente lo puede cambiar en cada registro.",
  },
  {
    icon: ListChecks,
    title: "Le asignás tareas",
    text: "Con fecha y recursos de tu biblioteca. Ves cuáles hizo y lo que te comentó.",
  },
  {
    icon: HeartHandshake,
    title: "Arman juntos su plan de calma",
    text: "Le cargás técnicas, frases, actividades y contactos de confianza. Lo tiene a mano cuando la cosa se pone difícil.",
  },
  {
    icon: ClipboardList,
    title: "Evaluaciones con puntaje automático",
    text: "Armás tus cuestionarios o partís de las plantillas del PHQ-9 y GAD-7*. El puntaje, el rango y los ítems críticos se calculan solos. Incluido, sin pagar por cada test.",
  },
  {
    icon: MessageSquareHeart,
    title: "Le dejás devoluciones",
    text: "Sobre lo que compartió, para que sepa que lo leíste.",
  },
];

const PLAN_FEATURES = [
  "La app para tus pacientes: rueda, diario, autorregistros, plan de calma y botón de Ayuda",
  "Lo que comparten, ordenado antes de cada sesión",
  "Devoluciones, tareas y biblioteca de recursos",
  "Evaluaciones con puntaje automático",
  "Agenda de turnos con recordatorios por mail y WhatsApp",
  "Historia clínica y notas privadas",
  "Honorarios y cobros",
  "Todo cifrado y con acceso solo tuyo",
];

/** Desde qué ancho se ve cada link (las clases enteras, para que Tailwind las encuentre). Las
 * secciones de la misma página que no entran («Lo que ve tu paciente», «Seguridad») quedan a un
 * scroll de distancia. */
const NAV_FROM = { lg: "lg:block", xl: "xl:block" } as const;

const NAV: [string, string, (keyof typeof NAV_FROM)?][] = [
  ["/profesionales", "Terapia online"],
  ["#como-funciona", "Cómo funciona", "xl"],
  ["#planes", "Precios"],
  ["/comunidad", "Comunidad"],
  ["/recursos", "Recursos"],
  ["#probar", "Contacto"],
];

/** Tarjeta grande verde de cada lado (con su living) y debajo lo que incluye. */
function SideCard({
  title,
  hint,
  image,
  cta,
  items,
}: {
  title: string;
  hint: string;
  image: { src: string; w: number; h: number };
  cta: { href: string; label: string };
  items: { icon: React.ComponentType<{ className?: string }>; title: string; text: string }[];
}) {
  return (
    <div className="flex flex-col gap-14">
      <div className="relative flex min-h-[22rem] flex-col gap-4 rounded-[2rem] bg-gradient-to-b from-[#0f6a61] to-[#1f2f2e] p-7 text-white shadow-xl sm:min-h-[26rem] sm:p-10">
        <h3 className="text-4xl font-extrabold tracking-[-0.045em] drop-shadow-[0_4px_16px_rgba(0,0,0,0.3)] sm:text-6xl">
          {title}
        </h3>
        <p className="text-lg text-white/70 sm:text-2xl sm:tracking-tight">{hint}</p>
        <a
          href={cta.href}
          className="relative z-10 w-fit rounded-md bg-white px-5 py-2.5 text-sm font-semibold tracking-wide text-[#1e3331] uppercase transition-transform hover:-translate-y-0.5"
        >
          {cta.label}
        </a>
        <Image
          src={image.src}
          alt=""
          width={image.w}
          height={image.h}
          sizes="(min-width: 1024px) 30vw, 70vw"
          className="pointer-events-none absolute right-4 -bottom-8 h-auto w-[62%] drop-shadow-2xl sm:right-8 sm:w-[56%]"
        />
      </div>
      <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
        {items.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-3">
            <span className="bg-primary-soft text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
              <Icon className="size-5" aria-hidden />
            </span>
            <div>
              <p className="font-semibold">{title}</p>
              <p className="text-muted-foreground text-sm leading-relaxed">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
