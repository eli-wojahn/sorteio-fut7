import { describe, expect, it } from "vitest";
import { Position } from "../football-domain";
import { positionLabels } from "../positionLabels";

describe("positionLabels", () => {
  it("maps positions to Portuguese display labels", () => {
    expect(positionLabels[Position.GOALKEEPER]).toBe("Goleiro");
    expect(positionLabels[Position.DEFENDER]).toBe("Zagueiro");
    expect(positionLabels[Position.WINGER]).toBe("Ala");
    expect(positionLabels[Position.MIDFIELDER]).toBe("Meio-campista");
    expect(positionLabels[Position.STRIKER]).toBe("Atacante");
    expect(positionLabels[Position.CENTER_FORWARD]).toBe("Centroavante");
  });
});