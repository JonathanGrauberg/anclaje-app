import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { contactEmail } from "@/lib/email";

// Borrador de términos y condiciones; lo revisa un abogado antes de darlo por definitivo (ver
// DECISIONES.md, "Privacidad y términos").

export const metadata: Metadata = {
  title: "Términos y condiciones",
  description:
    "Las condiciones de uso de Anclaje para pacientes, profesionales de la psicología y quienes visitan la Comunidad y los recursos gratuitos.",
  alternates: { canonical: "/terminos" },
  robots: { index: true, follow: true, "max-image-preview": "large" },
};

const UPDATED = "8 de diciembre de 2026";

export default function TerminosPage() {
  const email = contactEmail();
  const contact = email ? (
    <a href={`mailto:${email}`} className="underline">
      {email}
    </a>
  ) : (
    "el formulario de contacto de la portada"
  );

  return (
    <LegalPage
      title="Términos y condiciones"
      updated={UPDATED}
      intro={
        <>
          <p>
            Estos términos son el acuerdo entre vos y Anclaje (un servicio de webistudio, Paraná,
            Entre Ríos, Argentina) para usar el sitio anclaje.com.ar y la app. Al crear una cuenta o
            usar el servicio los aceptás. Si algo no te cierra, escribinos a {contact}.
          </p>
          <p>
            Cómo tratamos tus datos está explicado en la{" "}
            <Link href="/privacidad" className="underline">
              política de privacidad
            </Link>
            , que forma parte de estos términos.
          </p>
        </>
      }
      sections={[
        {
          id: "que-es",
          title: "Qué es Anclaje (y qué no)",
          body: (
            <>
              <p>
                Anclaje es una herramienta para acompañar la psicoterapia: registros emocionales,
                tareas entre sesiones, gestión de consultorio, un directorio de profesionales, una
                comunidad y recursos para imprimir.
              </p>
              <p>
                <strong>
                  Anclaje no es un servicio de emergencias, no da diagnósticos ni reemplaza la
                  atención de una o un profesional de la salud.
                </strong>{" "}
                Si estás en riesgo o pensás en hacerte daño, llamá al <strong>911</strong>, al{" "}
                <strong>135</strong> (Centro de Asistencia al Suicida, gratuito desde CABA y GBA) o
                al <strong>0800-345-1435</strong> (resto del país), o andá a la guardia más cercana.
              </p>
            </>
          ),
        },
        {
          id: "cuentas",
          title: "Tu cuenta",
          body: (
            <ul>
              <li>Tenés que dar datos reales y mantener tu contraseña en secreto.</li>
              <li>La cuenta es personal: no la compartas ni uses la de otra persona.</li>
              <li>
                Las personas menores de 18 años usan Anclaje dentro de un tratamiento y con el
                acompañamiento de su profesional y de quien tenga su responsabilidad parental, según
                corresponda.
              </li>
              <li>Si sospechás que alguien entró a tu cuenta, cambiá la contraseña y avisanos.</li>
            </ul>
          ),
        },
        {
          id: "pacientes",
          title: "Si sos paciente",
          body: (
            <ul>
              <li>Usar la app como paciente es gratis.</li>
              <li>
                Vos decidís qué compartís con tu profesional. Lo que compartís, ella lo puede leer;
                lo privado, no.
              </li>
              <li>
                Tu profesional no está obligada a leer tus registros en tiempo real ni a responder
                fuera del encuadre que acuerden. Lo urgente no se resuelve por la app.
              </li>
              <li>Podés descargar tus datos o borrar tu cuenta cuando quieras desde Ajustes.</li>
            </ul>
          ),
        },
        {
          id: "profesionales",
          title: "Si sos profesional",
          body: (
            <ul>
              <li>
                Declarás tener título habilitante y matrícula vigente en tu jurisdicción, y nos
                autorizás a verificarla. Podemos suspender cuentas cuya matrícula no se pueda
                verificar.
              </li>
              <li>
                Sos responsable de la atención que brindás, del uso de la información de tus
                pacientes, de obtener su consentimiento y de cumplir con tu código de ética y con la
                normativa aplicable (entre otras, la Ley 26.529 de derechos del paciente y la Ley
                25.326 de datos personales). Anclaje guarda y protege esa información por tu cuenta,
                pero no la usa ni decide sobre ella.
              </li>
              <li>
                Si activás tu perfil público, lo que pongas ahí lo puede ver cualquiera y aparece en
                buscadores. Tiene que ser verdadero y no puede prometer resultados.
              </li>
              <li>
                Los pedidos de turno que lleguen por tu perfil son entre vos y quien te escribe.
                Anclaje no cobra comisión por la consulta ni interviene en los honorarios.
              </li>
            </ul>
          ),
        },
        {
          id: "planes",
          title: "Planes y pagos",
          body: (
            <ul>
              <li>
                Las cuentas profesionales pueden tener un período de prueba gratis. Después, el
                servicio se paga con una suscripción a través de Mercado Pago, al precio publicado
                en el sitio al momento de suscribirte.
              </li>
              <li>
                Podés cancelar la suscripción cuando quieras; seguís usando el plan hasta el final
                del período ya pagado. Si se te deja de cobrar, la cuenta pasa a un modo limitado y
                tus datos no se borran.
              </li>
              <li>
                Si cambiamos el precio, te avisamos con al menos 30 días de anticipación; si no
                estás de acuerdo podés cancelar antes de que empiece a regir.
              </li>
              <li>
                Tenés derecho a arrepentirte de la contratación dentro de los 10 días corridos,
                según la Ley 24.240 de Defensa del Consumidor, escribiéndonos a {contact}.
              </li>
            </ul>
          ),
        },
        {
          id: "comunidad",
          title: "Comunidad y contenido que publicás",
          body: (
            <>
              <ul>
                <li>
                  Sos responsable de lo que publicás. No publiques datos que permitan identificar a
                  pacientes, aunque cambies el nombre: casos clínicos, solo anonimizados de verdad.
                </li>
                <li>
                  No se permite contenido ofensivo, discriminatorio, publicitario engañoso, que
                  infrinja derechos de autor o que ponga en riesgo a otras personas.
                </li>
                <li>
                  Podemos ocultar o borrar contenido que no cumpla estas reglas y suspender cuentas
                  que las incumplan reiteradamente.
                </li>
                <li>
                  Lo que publicás sigue siendo tuyo. Nos das permiso para mostrarlo dentro de
                  Anclaje (y en buscadores, si lo publicás como público) mientras no lo borres.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "recursos",
          title: "Recursos y contenido de Anclaje",
          body: (
            <p>
              Los textos, el diseño, la rueda de las emociones, los recursos imprimibles y el resto
              del contenido de Anclaje son nuestros. Podés imprimir y usar los recursos gratis con
              tus pacientes o para vos, sin venderlos ni quitarles la marca. Son material de apoyo y
              no reemplazan el criterio profesional.
            </p>
          ),
        },
        {
          id: "uso",
          title: "Uso permitido",
          body: (
            <p>
              No intentes acceder a cuentas o datos ajenos, vulnerar la seguridad, sobrecargar el
              servicio, extraer información de forma automatizada ni usar Anclaje para algo ilegal.
              Si encontrás una falla de seguridad, avisanos a {contact} y no la difundas.
            </p>
          ),
        },
        {
          id: "responsabilidad",
          title: "Disponibilidad y responsabilidad",
          body: (
            <ul>
              <li>
                Trabajamos para que Anclaje funcione siempre y tus datos estén a salvo, pero puede
                haber cortes o errores. Te recomendamos no depender solo de la app para información
                crítica.
              </li>
              <li>
                Anclaje no responde por las decisiones clínicas de las y los profesionales ni por la
                relación entre profesional y paciente.
              </li>
              <li>
                Nada en estos términos limita los derechos que te da la Ley 24.240 de Defensa del
                Consumidor.
              </li>
            </ul>
          ),
        },
        {
          id: "baja",
          title: "Baja de la cuenta",
          body: (
            <p>
              Podés dejar de usar Anclaje cuando quieras. Nosotros podemos suspender o cerrar una
              cuenta que incumpla estos términos, avisándote salvo que haya un riesgo para otras
              personas. Si dejamos de prestar el servicio, te vamos a avisar con anticipación para
              que puedas descargar tus datos.
            </p>
          ),
        },
        {
          id: "cambios",
          title: "Cambios y ley aplicable",
          body: (
            <p>
              Si cambiamos estos términos te avisamos en la app o por mail antes de que rijan. Se
              aplican las leyes de la República Argentina; para cualquier conflicto, son competentes
              los tribunales que correspondan a tu domicilio cuando actúes como consumidor.
            </p>
          ),
        },
      ]}
    />
  );
}
