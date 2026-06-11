import type { Metadata } from "next";
import { TacticalBoard } from "../../../src/features/draw/tactical";

export const metadata: Metadata = {
  title: "Visualizacao Tatica | Sorteador Inteligente",
  description: "Visualiza os times sorteados em um campo society e permite reorganizacao visual.",
};

export default function TacticalDrawPage() {
  return <TacticalBoard />;
}
