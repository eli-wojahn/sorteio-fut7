"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PlayerForm } from "./PlayerForm";
import { toPlayerFormValues, usePlayers } from "../hooks/usePlayers";
import type { PlayerFormValues } from "../schemas/playerFormSchema";

interface PlayerFormScreenProps {
  readonly mode: "create" | "edit";
  readonly playerId?: string;
}

export function PlayerFormScreen({ mode, playerId }: PlayerFormScreenProps) {
  const router = useRouter();
  const { isReady, createPlayer, updatePlayer, getPlayerById } = usePlayers();
  const player = mode === "edit" && playerId && isReady ? getPlayerById(playerId) : null;
  const initialValues: PlayerFormValues | undefined = player ? toPlayerFormValues(player) : undefined;
  const notFound = mode === "edit" && isReady && !player;

  async function handleSubmit(values: PlayerFormValues) {
    if (mode === "create") {
      createPlayer(values);
      router.push("/jogadores");
      return;
    }

    if (!playerId) {
      return;
    }

    updatePlayer(playerId, values);
    router.push("/jogadores");
  }

  if (mode === "edit" && !isReady) {
    return <p className="text-sm text-slate-500">Carregando jogador...</p>;
  }

  if (mode === "edit" && notFound) {
    return (
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-lg font-semibold text-slate-950">Jogador nao encontrado.</p>
        <Link
          href="/jogadores"
          className="mt-4 inline-flex rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
        >
          Voltar para listagem
        </Link>
      </div>
    );
  }

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          {mode === "create" ? "Novo jogador" : "Editar jogador"}
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
          {mode === "create"
            ? "Preencha os dados basicos para adicionar um novo jogador ao elenco."
            : "Atualize os dados principais do jogador cadastrado."}
        </p>
      </div>

      <PlayerForm
        defaultValues={initialValues}
        submitLabel={mode === "create" ? "Salvar Jogador" : "Atualizar Jogador"}
        onSubmit={handleSubmit}
      />
    </section>
  );
}
