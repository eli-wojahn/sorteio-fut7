import type { Metadata } from "next";
import { PlayerFormScreen } from "../../../src/features/players";

export const metadata: Metadata = {
  title: "Novo Jogador | Sorteador Inteligente",
  description: "Cadastro de um novo jogador para a partida.",
};

export default function NewPlayerPage() {
  return <PlayerFormScreen mode="create" />;
}
