import { describe, expect, it } from "vitest";
import type { ForumViewer } from "./forum";
import { cleanPdfName, forumAttachmentVisible, forumAuthorName } from "./forum-access";

const anon: ForumViewer = { kind: "anon" };
const patient: ForumViewer = { kind: "patient", userId: "u1" };
const pro: ForumViewer = {
  kind: "pro",
  userId: "u2",
  professionalId: "p2",
  rulesAt: null,
  blocked: false,
};
const admin: ForumViewer = { kind: "admin", userId: "u3", professionalId: null, rulesAt: null };

const pub = { status: "PUBLISHED", visibility: "PUBLIC" } as const;
const coll = { status: "PUBLISHED", visibility: "COLLEAGUES" } as const;
const hidden = { status: "HIDDEN", visibility: "PUBLIC" } as const;

describe("forumAttachmentVisible", () => {
  it("lo público lo baja cualquiera", () => {
    const att = { uploaderId: "p9", thread: pub, reply: null };
    expect(forumAttachmentVisible(att, anon)).toBe(true);
    expect(forumAttachmentVisible(att, patient)).toBe(true);
  });

  it("solo colegas: profesionales y admin", () => {
    const att = { uploaderId: "p9", thread: coll, reply: null };
    expect(forumAttachmentVisible(att, anon)).toBe(false);
    expect(forumAttachmentVisible(att, patient)).toBe(false);
    expect(forumAttachmentVisible(att, pro)).toBe(true);
    expect(forumAttachmentVisible(att, admin)).toBe(true);
  });

  it("lo bajado solo lo ve el admin", () => {
    expect(forumAttachmentVisible({ uploaderId: "p2", thread: hidden, reply: null }, pro)).toBe(
      false,
    );
    expect(forumAttachmentVisible({ uploaderId: "p2", thread: hidden, reply: null }, admin)).toBe(
      true,
    );
    const inHiddenReply = {
      uploaderId: "p9",
      thread: null,
      reply: { status: "HIDDEN", thread: pub },
    } as const;
    expect(forumAttachmentVisible(inHiddenReply, anon)).toBe(false);
  });

  it("lo suelto (sin publicar) solo quien lo subió", () => {
    expect(forumAttachmentVisible({ uploaderId: "p2", thread: null, reply: null }, pro)).toBe(true);
    expect(forumAttachmentVisible({ uploaderId: "p9", thread: null, reply: null }, pro)).toBe(
      false,
    );
    expect(forumAttachmentVisible({ uploaderId: "p9", thread: null, reply: null }, admin)).toBe(
      false,
    );
  });
});

describe("cleanPdfName", () => {
  it("limpia rutas y caracteres raros", () => {
    expect(cleanPdfName("C:/fakepath/Registro ABC (niños).PDF")).toBe("Registro ABC (niños).pdf");
    expect(cleanPdfName('<script>"x".pdf')).toBe("script x.pdf");
    expect(cleanPdfName(".pdf")).toBe("material.pdf");
  });
});

describe("forumAuthorName", () => {
  it("el admin firma como equipo", () => {
    expect(forumAuthorName({ displayName: "Admin X", user: { role: "ADMIN" } })).toBe(
      "Equipo .anclaje",
    );
    expect(forumAuthorName({ displayName: "Lic. Ana", user: { role: "PROFESSIONAL" } })).toBe(
      "Lic. Ana",
    );
  });
});
