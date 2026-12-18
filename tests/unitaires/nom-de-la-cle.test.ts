import { describe, expect, it } from "vitest";
import { nomDeLaCle } from "@/components/comptes/passkey";

// Le bouton rouge de l'inscription dit ce que l'appareil va demander : « Créer avec Face ID ».
describe("nomDeLaCle", () => {
  it("nomme la clé de chaque appareil", () => {
    expect(nomDeLaCle("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1")).toBe("Face ID");
    expect(nomDeLaCle("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15")).toBe("Touch ID");
    expect(nomDeLaCle("Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36")).toBe("mon empreinte");
    expect(nomDeLaCle("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36")).toBe("Windows Hello");
  });
  it("ne devine pas sur un appareil inconnu", () => {
    expect(nomDeLaCle("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36")).toBeNull();
  });
});
