import { describe, expect, it, vi } from "vitest";

vi.mock("next/server", () => ({ connection: async () => {} }));

describe("/api/sante", () => {
  it("répond 503 sans détail quand la base ne répond pas", async () => {
    vi.resetModules();
    vi.doMock("@/server/db", () => ({ baseRepond: async () => false }));
    const { GET } = await import("@/app/api/sante/route");
    const r = await GET();
    expect(r.status).toBe(503);
    expect(await r.json()).toEqual({ statut: "erreur" });
    expect(r.headers.get("cache-control")).toBe("no-store");
  });

  it("répond 200 quand la base répond", async () => {
    vi.resetModules();
    vi.doMock("@/server/db", () => ({ baseRepond: async () => true }));
    const { GET } = await import("@/app/api/sante/route");
    const r = await GET();
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ statut: "ok" });
  });
});
