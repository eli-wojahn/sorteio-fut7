"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { DominantFoot, Position } from "../../../core/domain/football-domain";
import { positionLabels } from "../../../core/domain/positionLabels";
import type { PlayerFormValues } from "../schemas/playerFormSchema";
import { dominantFootOptions, playerFormSchema, positionOptions } from "../schemas/playerFormSchema";
import { computePlayerStrength } from "../playerStrength";

interface PlayerFormProps {
  readonly defaultValues?: PlayerFormValues;
  readonly submitLabel: string;
  readonly onSubmit: (values: PlayerFormValues) => void | Promise<void>;
  readonly isSubmitting?: boolean;
}

const dominantFootLabels: Record<DominantFoot, string> = {
  RIGHT: "Direito",
  LEFT: "Esquerdo",
  BOTH: "Ambidestro",
};

const generalFieldGroups = [
  {
    title: "Ataque",
    fields: [
      ["generalAttributes.pass", "Passe"],
      ["generalAttributes.ballControl", "Controle de bola"],
      ["generalAttributes.shot", "Chute"],
      ["generalAttributes.finishing", "Finalizacao"],
      ["generalAttributes.dribbling", "Drible"],
    ],
  },
  {
    title: "Defesa",
    fields: [
      ["generalAttributes.marking", "Marcacao"],
      ["generalAttributes.recovery", "Recuperacao"],
      ["generalAttributes.pressure", "Pressao"],
    ],
  },
  {
    title: "Fisico",
    fields: [
      ["generalAttributes.speed", "Velocidade"],
      ["generalAttributes.acceleration", "Arrancada"],
      ["generalAttributes.physicalStrength", "Forca fisica"],
      ["generalAttributes.stamina", "Resistencia"],
    ],
  },
  {
    title: "Tatico",
    fields: [
      ["generalAttributes.positioning", "Posicionamento"],
      ["generalAttributes.buildUpPlay", "Construcao"],
      ["generalAttributes.leadership", "Lideranca"],
      ["generalAttributes.teamwork", "Trabalho em equipe"],
    ],
  },
] as const;

const goalkeeperFields = [
  ["goalkeeperAttributes.reflexes", "Reflexos"],
  ["goalkeeperAttributes.goalExit", "Saida do gol"],
  ["goalkeeperAttributes.distribution", "Distribuicao"],
  ["goalkeeperAttributes.footPlay", "Jogo com os pes"],
] as const;

const inputClassName =
  "w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

const numericFieldRegisterOptions = {
  setValueAs: (value: unknown) => {
    if (value === "" || value === null || value === undefined) {
      return 0;
    }

    const parsed = typeof value === "number" ? value : Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  },
};

export function PlayerForm({ defaultValues, submitLabel, onSubmit, isSubmitting = false }: PlayerFormProps) {
  const initialValues = useMemo<PlayerFormValues>(
    () =>
      defaultValues ?? {
        nickname: "",
        age: 18,
        weight: 70,
        dominantFoot: dominantFootOptions[0],
        primaryPosition: positionOptions[0],
        secondaryPositions: [],
        generalAttributes: {
          pass: 0,
          ballControl: 0,
          shot: 0,
          finishing: 0,
          dribbling: 0,
          marking: 0,
          recovery: 0,
          pressure: 0,
          speed: 0,
          acceleration: 0,
          physicalStrength: 0,
          stamina: 0,
          positioning: 0,
          buildUpPlay: 0,
          leadership: 0,
          teamwork: 0,
        },
        goalkeeperAttributes: {
          reflexes: 0,
          goalExit: 0,
          distribution: 0,
          footPlay: 0,
        },
      },
    [defaultValues],
  );

  const {
    control,
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<PlayerFormValues>({
    resolver: zodResolver(playerFormSchema),
    defaultValues: initialValues,
  });

  useEffect(() => {
    reset(initialValues);
  }, [initialValues, reset]);

  const primaryPosition = useWatch({ control, name: "primaryPosition" });
  const secondaryPositions = useWatch({ control, name: "secondaryPositions" }) ?? [];
  const generalAttributes = useWatch({ control, name: "generalAttributes" });
  const goalkeeperAttributes = useWatch({ control, name: "goalkeeperAttributes" });

  const strengthPreview = useMemo(() => {
    if (!generalAttributes || !primaryPosition || !goalkeeperAttributes) {
      return null;
    }

    try {
      return computePlayerStrength({
        primaryPosition,
        totalPositions: 1 + secondaryPositions.length,
        generalAttributes,
        goalkeeperAttributes: primaryPosition === Position.GOALKEEPER ? goalkeeperAttributes : undefined,
      });
    } catch {
      return null;
    }
  }, [generalAttributes, goalkeeperAttributes, primaryPosition, secondaryPositions.length]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 rounded-[2rem] border border-zinc-200 bg-white/95 p-6 shadow-sm sm:p-8">
      <div className="grid gap-6 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-medium text-zinc-700">Nome</span>
          <input className={inputClassName} placeholder="Ex.: Rafael" {...register("nickname")} />
          {errors.nickname ? <p className="text-sm text-rose-600">{errors.nickname.message}</p> : null}
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-zinc-700">Idade</span>
          <input className={inputClassName} type="number" min={10} max={99} {...register("age", { valueAsNumber: true })} />
          {errors.age ? <p className="text-sm text-rose-600">{errors.age.message}</p> : null}
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-zinc-700">Peso (kg)</span>
          <input className={inputClassName} type="number" min={1} step="0.1" {...register("weight", { valueAsNumber: true })} />
          {errors.weight ? <p className="text-sm text-rose-600">{errors.weight.message}</p> : null}
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-zinc-700">Pe dominante</span>
          <select className={inputClassName} {...register("dominantFoot")}>
            {dominantFootOptions.map((option) => (
              <option key={option} value={option}>
                {dominantFootLabels[option]}
              </option>
            ))}
          </select>
          {errors.dominantFoot ? <p className="text-sm text-rose-600">{errors.dominantFoot.message}</p> : null}
        </label>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,18rem),1fr]">
        <label className="space-y-2">
          <span className="text-sm font-medium text-zinc-700">Posicao principal</span>
          <select className={inputClassName} {...register("primaryPosition")}>
            {positionOptions.map((option) => (
              <option key={option} value={option}>
                {positionLabels[option]}
              </option>
            ))}
          </select>
          {errors.primaryPosition ? <p className="text-sm text-rose-600">{errors.primaryPosition.message}</p> : null}
        </label>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-zinc-700">Posicoes secundarias</legend>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {positionOptions.map((option) => {
              const checked = secondaryPositions.includes(option);
              const disabled = option === primaryPosition;

              return (
                <label
                  key={option}
                  className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm transition ${
                    disabled
                      ? "cursor-not-allowed border-zinc-100 bg-zinc-50 text-zinc-400"
                      : "cursor-pointer border-zinc-200 bg-white text-zinc-700 hover:border-emerald-300"
                  }`}
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500"
                    checked={checked}
                    disabled={disabled}
                    onChange={(event) => {
                      if (event.target.checked) {
                        setValue(
                          "secondaryPositions",
                          [...secondaryPositions, option].filter(
                            (position, index, positions) => positions.indexOf(position) === index,
                          ),
                          { shouldValidate: true },
                        );
                        return;
                      }

                      setValue(
                        "secondaryPositions",
                        secondaryPositions.filter((position) => position !== option),
                        { shouldValidate: true },
                      );
                    }}
                  />
                  <span>{positionLabels[option]}</span>
                </label>
              );
            })}
          </div>
          {errors.secondaryPositions ? <p className="text-sm text-rose-600">{errors.secondaryPositions.message}</p> : null}
        </fieldset>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr,0.9fr]">
        <div className="space-y-6">
          {generalFieldGroups.map((group) => (
            <section key={group.title} className="space-y-4 rounded-[1.75rem] border border-zinc-200 bg-zinc-50/60 p-5">
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-700">{group.title}</h3>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {group.fields.map(([fieldName, label]) => (
                  <label key={fieldName} className="space-y-2">
                    <span className="text-sm font-medium text-zinc-700">{label}</span>
                    <input
                      className={inputClassName}
                      type="number"
                      min={0}
                      max={100}
                      {...register(fieldName, numericFieldRegisterOptions)}
                    />
                  </label>
                ))}
              </div>
            </section>
          ))}

          {primaryPosition === Position.GOALKEEPER ? (
            <section className="space-y-4 rounded-[1.75rem] border border-sky-200 bg-sky-50/70 p-5">
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-800">Atributos de goleiro</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {goalkeeperFields.map(([fieldName, label]) => (
                  <label key={fieldName} className="space-y-2">
                    <span className="text-sm font-medium text-zinc-700">{label}</span>
                    <input
                      className={inputClassName}
                      type="number"
                      min={0}
                      max={100}
                      {...register(fieldName, numericFieldRegisterOptions)}
                    />
                  </label>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4 rounded-[1.75rem] border border-emerald-200 bg-emerald-50/70 p-5">
          <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-800">Indicadores calculados</h3>
          {strengthPreview ? (
            <dl className="grid gap-3 text-sm text-zinc-700">
              <div className="flex items-center justify-between gap-4 rounded-2xl bg-white px-4 py-3">
                <dt>Forca ofensiva</dt>
                <dd className="font-semibold text-zinc-950">{strengthPreview.offensiveStrength.toFixed(2)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-2xl bg-white px-4 py-3">
                <dt>Forca defensiva</dt>
                <dd className="font-semibold text-zinc-950">{strengthPreview.defensiveStrength.toFixed(2)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-2xl bg-white px-4 py-3">
                <dt>Forca fisica</dt>
                <dd className="font-semibold text-zinc-950">{strengthPreview.physicalStrength.toFixed(2)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-2xl bg-white px-4 py-3">
                <dt>Forca tatica</dt>
                <dd className="font-semibold text-zinc-950">{strengthPreview.tacticalStrength.toFixed(2)}</dd>
              </div>
              {primaryPosition === Position.GOALKEEPER ? (
                <div className="flex items-center justify-between gap-4 rounded-2xl bg-white px-4 py-3">
                  <dt>Forca de goleiro</dt>
                  <dd className="font-semibold text-zinc-950">{strengthPreview.goalkeeperStrength.toFixed(2)}</dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-4 rounded-2xl bg-zinc-950 px-4 py-4 text-white">
                <dt>Forca total</dt>
                <dd className="text-lg font-semibold">{strengthPreview.overallStrength.toFixed(2)}</dd>
              </div>
            </dl>
          ) : null}
        </aside>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-w-40 items-center justify-center rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
