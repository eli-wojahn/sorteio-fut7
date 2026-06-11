import type { Metadata } from "next";
import { PlayerFormScreen } from "../../../src/features/players";

interface EditPlayerPageProps {
  readonly params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "Editar Jogador | Sorteador Inteligente",
  description: "Edicao de dados do jogador cadastrado.",
};

export default async function EditPlayerPage({ params }: EditPlayerPageProps) {
  const { id } = await params;

  return <PlayerFormScreen mode="edit" playerId={id} />;
}
