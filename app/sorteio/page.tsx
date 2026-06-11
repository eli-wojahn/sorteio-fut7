import type { Metadata } from "next";
import { SmartDrawBoard } from "../../src/features/draw";

export const metadata: Metadata = {
  title: "Sorteio Inteligente | Sorteador Inteligente",
  description: "Gera dois times equilibrados a partir da escalacao salva.",
};

export default function SmartDrawPage() {
  return <SmartDrawBoard />;
}
