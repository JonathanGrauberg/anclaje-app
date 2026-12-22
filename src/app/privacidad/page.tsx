import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { contactEmail } from "@/lib/email";

// Borrador de política de privacidad (Ley 25.326). Describe lo que la app hace de verdad; antes de
// darlo por definitivo lo revisa un abogado (ver DECISIONES.md, "Privacidad y términos").

export const metadata: Metadata = {
  title: "Política de privacidad",
  description:
    "Qué datos guarda Anclaje, para qué, quién los puede ver, cómo se protegen y cómo ejercer tus derechos de acceso, rectificación y supresión.",
  alternates: { canonical: "/privacidad" },
  robots: { index: true, follow: true, "max-image-preview": "large" },
};

const UPDATED = "8 de diciembre de 2026";

export default function PrivacidadPage() {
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
      title="Política de privacidad"
      updated={UPDATED}
      intro={
        <>
          <p>
            Anclaje es una app para acompañar la psicoterapia: tus registros, lo que compartís con
            tu psicóloga o psicólogo y la gestión de su consultorio. Lo que se guarda acá son{" "}
            <strong className="text-foreground">datos sensibles de salud</strong>, y los tratamos
            así: con el mínimo necesario, cifrados y sin usarlos para nada más que el servicio.
          </p>
          <p>
            Esta política explica qué datos guardamos, para qué, quién los puede ver y qué podés
            hacer con ellos. Se rige por la Ley 25.326 de Protección de los Datos Personales.
          </p>
        </>
      }
      sections={[
        {
          id: "responsable",
          title: "Quién es responsable",
          body: (
            <>
              <p>
                Anclaje es un servicio desarrollado y operado por webistudio, con domicilio en
                Paraná, Entre Ríos, Argentina. Para cualquier consulta sobre tus datos escribinos a{" "}
                {contact}.
              </p>
              <p>
                Hay dos roles distintos. Sobre tu cuenta (nombre, email, contraseña, plan), Anclaje
                es el responsable. Sobre la información clínica que una profesional carga de sus
                pacientes (historia clínica, notas, turnos), la responsable es la profesional, que
                la guarda en Anclaje como herramienta; nosotros solo la almacenamos y protegemos por
                cuenta de ella.
              </p>
            </>
          ),
        },
        {
          id: "datos",
          title: "Qué datos guardamos",
          body: (
            <>
              <p>
                <strong>Si usás la app como paciente:</strong>
              </p>
              <ul>
                <li>
                  Tu nombre, email y contraseña (la contraseña se guarda cifrada, nunca en texto).
                </li>
                <li>
                  Lo que registrás: emociones de la rueda, diario, autorregistros, plan de calma,
                  temas para la próxima sesión, respuestas a tareas y cuestionarios.
                </li>
                <li>El vínculo con tu profesional y las devoluciones que ella te deja.</li>
              </ul>
              <p>
                <strong>Si usás la app como profesional:</strong>
              </p>
              <ul>
                <li>Nombre, email, contraseña, matrícula y jurisdicción (para verificarla).</li>
                <li>
                  Lo que cargás de tu consultorio: pacientes, agenda, historia clínica, notas,
                  evaluaciones, honorarios y cobros.
                </li>
                <li>
                  Si activás tu perfil público: foto, presentación, formación, ciudad, dirección,
                  teléfono y coberturas que elijas mostrar.
                </li>
                <li>
                  Tu plan y el estado de la suscripción (los datos de pago los maneja Mercado Pago).
                </li>
              </ul>
              <p>
                <strong>Si pedís un turno desde un perfil público:</strong> tu nombre, tu contacto y
                el mensaje que dejes, para que le lleguen a esa profesional.
              </p>
              <p>
                <strong>Si participás de la Comunidad:</strong> lo que publicás, tu nombre
                profesional y los PDF que adjuntes.
              </p>
              <p>
                <strong>Datos técnicos:</strong> registros de acceso con fines de seguridad (por
                ejemplo, para frenar intentos de ingreso repetidos) y un registro de auditoría de
                quién consultó o modificó información clínica.
              </p>
            </>
          ),
        },
        {
          id: "para-que",
          title: "Para qué los usamos",
          body: (
            <>
              <ul>
                <li>Para que la app funcione: guardar tus registros y mostrártelos.</li>
                <li>
                  Para que tu profesional vea lo que vos decidiste compartir con ella, y nada más.
                </li>
                <li>
                  Para mandarte mails y avisos que hacen al servicio: confirmaciones, recordatorios
                  de turnos, recuperación de contraseña. Las notificaciones del celular son
                  opcionales.
                </li>
                <li>Para cobrar el plan a las profesionales, a través de Mercado Pago.</li>
                <li>Para cuidar la seguridad de las cuentas y prevenir abusos.</li>
              </ul>
              <p>
                <strong>
                  No vendemos ni alquilamos tus datos, no los usamos para publicidad y no entrenamos
                  modelos de inteligencia artificial con ellos.
                </strong>{" "}
                No usamos cookies de publicidad ni de seguimiento.
              </p>
            </>
          ),
        },
        {
          id: "quien-ve",
          title: "Quién puede ver qué",
          body: (
            <>
              <ul>
                <li>
                  <strong>Tu diario es privado por defecto.</strong> La rueda y los autorregistros
                  se comparten por defecto con tu profesional, y podés cambiarlo en cada registro o
                  en tus ajustes.
                </li>
                <li>
                  Tu profesional solo ve lo compartido, mientras el vínculo esté activo. Si lo
                  desvinculás, deja de verlo.
                </li>
                <li>
                  Las notas clínicas privadas de una profesional solo las ve ella. Las devoluciones
                  que te deja las ves vos.
                </li>
                <li>
                  El equipo de Anclaje no lee tus registros. Solo podríamos acceder a datos técnicos
                  para resolver un problema puntual, con registro de auditoría.
                </li>
                <li>
                  Lo que publicás en la Comunidad y en un perfil público lo ve quien entre al sitio
                  (o solo colegas, si así lo elegís en la Comunidad).
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "seguridad",
          title: "Cómo los protegemos",
          body: (
            <ul>
              <li>
                Todo el texto libre (diario, autorregistros, notas, historia clínica, devoluciones,
                respuestas abiertas) se guarda <strong>cifrado</strong> con AES-256-GCM, con claves
                que no están en la base de datos.
              </li>
              <li>La conexión con la app es siempre cifrada (HTTPS).</li>
              <li>
                Los permisos se controlan en el servidor: ocultar algo en la pantalla no es lo que
                lo protege.
              </li>
              <li>Los archivos (fotos y PDF) se guardan en un almacenamiento privado.</li>
              <li>
                Limitamos los intentos de ingreso y registramos cada acceso de una profesional a
                información clínica.
              </li>
            </ul>
          ),
        },
        {
          id: "proveedores",
          title: "Con quién trabajamos",
          body: (
            <>
              <p>
                Para funcionar usamos estos proveedores, que tratan los datos solo para prestarnos
                el servicio:
              </p>
              <ul>
                <li>
                  <strong>Vercel</strong> (Estados Unidos): aloja la app.
                </li>
                <li>
                  <strong>Neon</strong> (servidores en San Pablo, Brasil): base de datos.
                </li>
                <li>
                  <strong>Cloudflare R2</strong>: almacenamiento privado de fotos y PDF.
                </li>
                <li>
                  <strong>Resend</strong> (región San Pablo, Brasil): envío de mails.
                </li>
                <li>
                  <strong>Mercado Pago</strong>: cobro de los planes. Anclaje no ve ni guarda los
                  datos de tu tarjeta.
                </li>
                <li>
                  <strong>Google</strong>: solo si elegís ingresar con tu cuenta de Google
                  (recibimos tu nombre, email y foto). En ese caso Google sabe que usás Anclaje,
                  pero nunca recibe nada de lo que registrás. Si preferís que no lo sepa, entrá con
                  email y contraseña.
                </li>
              </ul>
              <p>
                Algunos de estos servidores están fuera de Argentina. Al usar Anclaje prestás tu
                consentimiento para esa transferencia, que hacemos con proveedores que ofrecen
                medidas de seguridad adecuadas y la información sensible viaja y se guarda cifrada.
              </p>
            </>
          ),
        },
        {
          id: "conservacion",
          title: "Cuánto tiempo los guardamos",
          body: (
            <ul>
              <li>Mientras tengas la cuenta activa.</li>
              <li>
                Si sos paciente y borrás tu cuenta, se borran tus registros. Lo que tu profesional
                haya guardado en su historia clínica queda bajo su responsabilidad profesional, que
                por ley la obliga a conservarla durante el plazo que corresponda.
              </li>
              <li>Los pedidos de turno que no se confirman por mail se borran a los 3 días.</li>
              <li>
                Los registros de seguridad y auditoría se conservan el tiempo necesario para cumplir
                con la ley y proteger el servicio.
              </li>
            </ul>
          ),
        },
        {
          id: "derechos",
          title: "Tus derechos",
          body: (
            <>
              <p>
                Podés pedir acceso a tus datos, corregirlos, actualizarlos o suprimirlos, de forma
                gratuita. Como paciente, desde <strong>Ajustes</strong> podés{" "}
                <strong>descargar tus datos</strong> y <strong>borrar tu cuenta</strong> cuando
                quieras. Para cualquier otro pedido escribinos a {contact}: respondemos dentro de
                los plazos de la Ley 25.326 (10 días para el acceso, 5 días hábiles para rectificar
                o suprimir).
              </p>
              <p>
                La Agencia de Acceso a la Información Pública, en su carácter de Órgano de Control
                de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que
                interpongan quienes resulten afectados en sus derechos por incumplimiento de las
                normas vigentes en materia de protección de datos personales.
              </p>
            </>
          ),
        },
        {
          id: "menores",
          title: "Menores de edad",
          body: (
            <p>
              Las y los menores de 18 años usan Anclaje dentro de un tratamiento, con su profesional
              y con el consentimiento de quien tenga su responsabilidad parental, según corresponda
              a su edad y a lo que indique la profesional.
            </p>
          ),
        },
        {
          id: "cookies",
          title: "Cookies y almacenamiento local",
          body: (
            <p>
              Usamos solo cookies necesarias para mantener tu sesión iniciada. En tu dispositivo
              guardamos preferencias como el modo oscuro, las opciones de accesibilidad o si
              cerraste un aviso. No usamos cookies de publicidad ni de analítica de terceros.
            </p>
          ),
        },
        {
          id: "cambios",
          title: "Cambios en esta política",
          body: (
            <p>
              Si cambiamos algo importante, lo vamos a avisar en la app o por mail antes de que
              empiece a regir. También podés ver acá la fecha de la última actualización. Ver
              también los{" "}
              <Link href="/terminos" className="underline">
                términos y condiciones
              </Link>
              .
            </p>
          ),
        },
      ]}
    />
  );
}
