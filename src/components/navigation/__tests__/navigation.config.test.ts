import { describe, expect, it } from "vitest";
import { isNavigationItemActive, resolveBackAction } from "../navigation.config";

describe("navigation.config", () => {
  describe("isNavigationItemActive", () => {
    it("activates Home only at root path", () => {
      expect(isNavigationItemActive("/", "/")).toBe(true);
      expect(isNavigationItemActive("/jogadores", "/")).toBe(false);
    });

    it("activates section item for nested routes", () => {
      expect(isNavigationItemActive("/jogadores", "/jogadores")).toBe(true);
      expect(isNavigationItemActive("/jogadores/novo", "/jogadores")).toBe(true);
      expect(isNavigationItemActive("/sorteio", "/jogadores")).toBe(false);
    });
  });

  describe("resolveBackAction", () => {
    it("returns players back action for create screen", () => {
      expect(resolveBackAction("/jogadores/novo")).toEqual({
        href: "/jogadores",
        label: "Voltar para jogadores",
      });
    });

    it("returns players back action for dynamic player screens", () => {
      expect(resolveBackAction("/jogadores/abc123")).toEqual({
        href: "/jogadores",
        label: "Voltar para jogadores",
      });
    });

    it("does not return back action for main pages", () => {
      expect(resolveBackAction("/")).toBeNull();
      expect(resolveBackAction("/jogadores")).toBeNull();
      expect(resolveBackAction("/escalacao")).toBeNull();
      expect(resolveBackAction("/sorteio")).toBeNull();
      expect(resolveBackAction("/dashboard")).toBeNull();
    });
  });
});