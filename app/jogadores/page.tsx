import type { Metadata } from "next";
import { PlayersListView } from "../../src/features/players";

export const metadata: Metadata = {
  title: "Jogadores | Sorteador Inteligente",
  description: "Cadastro e gestao de jogadores da pelada.",
};

export default function PlayersPage() {
  return <PlayersListView />;
}
