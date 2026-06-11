import type { Metadata } from "next";
import { LineupBuilder } from "../../src/features/lineup";

export const metadata: Metadata = {
  title: "Escalacao do Dia | Sorteador Inteligente",
  description: "Selecione os jogadores confirmados para a partida e salve a escalacao atual.",
};

export default function LineupPage() {
  return <LineupBuilder />;
}
