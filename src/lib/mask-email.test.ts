import { describe, expect, it } from "vitest";
import { maskEmail } from "./utils";

describe("maskEmail", () => {
  it("deja la primera y la última letra y el dominio", () => {
    expect(maskEmail("juanperez@gmail.com")).toBe("j*******z@gmail.com");
  });
  it("no revela nada de direcciones muy cortas", () => {
    expect(maskEmail("ab@x.com")).toBe("a*@x.com");
    expect(maskEmail("a@x.com")).toBe("a*@x.com");
  });
  it("no rompe con algo que no es un email", () => {
    expect(maskEmail("sin-arroba")).toBe("***");
  });
});
