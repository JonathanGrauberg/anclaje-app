import { NextResponse, type NextRequest } from "next/server";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { cleanPdfName, FORUM_LIMITS, forumAuthor } from "@/lib/forum";
import { MAX_FILE_BYTES, newStorageKey, sniffType, storage } from "@/lib/storage";

// Subida de un PDF para el foro de la Comunidad. Queda "suelto" hasta que se publica el hilo o la
// respuesta que lo lleva. Solo PDF: nada de fotos (riesgo de que aparezca un paciente).
export async function POST(request: NextRequest) {
  const a = await forumAuthor();
  if (!a) return NextResponse.json({ error: "Ingresá con tu cuenta profesional" }, { status: 401 });

  // Límite contado en la base (en Vercel no sirve contar en memoria).
  const today = await prisma.forumAttachment.count({
    where: { uploaderId: a.professionalId, createdAt: { gte: new Date(Date.now() - 86_400_000) } },
  });
  if (today >= FORUM_LIMITS.uploadsPerDay)
    return NextResponse.json(
      { error: "Ya subiste muchos archivos hoy. Seguí mañana." },
      { status: 429 },
    );

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File))
    return NextResponse.json({ error: "Falta el archivo" }, { status: 400 });
  if (file.size > MAX_FILE_BYTES)
    return NextResponse.json({ error: "El PDF pesa más de 10 MB" }, { status: 413 });

  const data = Buffer.from(await file.arrayBuffer());
  if (sniffType(data) !== "application/pdf")
    return NextResponse.json({ error: "Solo se pueden adjuntar PDF" }, { status: 415 });

  const key = newStorageKey("forum", "application/pdf");
  await storage().put(key, data, "application/pdf");
  const att = await prisma.forumAttachment.create({
    data: {
      storageKey: key,
      fileName: cleanPdfName(file.name),
      sizeBytes: data.length,
      uploaderId: a.professionalId,
    },
    select: { id: true, fileName: true, sizeBytes: true },
  });
  await audit({
    actorId: a.userId,
    action: "create",
    entityType: "ForumAttachment",
    entityId: att.id,
  });
  return NextResponse.json(att);
}
