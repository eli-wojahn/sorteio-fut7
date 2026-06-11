import { z } from "zod";
import { DominantFoot, Position } from "../../../core/domain/football-domain";

export const positionOptions = Object.values(Position);
export const dominantFootOptions = Object.values(DominantFoot);

const scoreField = z.coerce.number().min(0, "Minimo: 0.").max(100, "Maximo: 100.");

export const generalAttributesSchema = z.object({
  pass: scoreField,
  ballControl: scoreField,
  shot: scoreField,
  finishing: scoreField,
  dribbling: scoreField,
  marking: scoreField,
  recovery: scoreField,
  pressure: scoreField,
  speed: scoreField,
  acceleration: scoreField,
  physicalStrength: scoreField,
  stamina: scoreField,
  positioning: scoreField,
  buildUpPlay: scoreField,
  leadership: scoreField,
  teamwork: scoreField,
});

export const goalkeeperAttributesSchema = z.object({
  reflexes: scoreField,
  goalExit: scoreField,
  distribution: scoreField,
  footPlay: scoreField,
});

export const playerFormSchema = z
  .object({
    nickname: z.string().trim().min(2, "Informe um nome com pelo menos 2 caracteres."),
    age: z.coerce.number().int("Informe uma idade valida.").min(10, "Idade minima: 10 anos.").max(99, "Idade maxima: 99 anos."),
    weight: z.coerce.number().positive("Informe um peso valido.").max(300, "Peso maximo: 300 kg."),
    dominantFoot: z.nativeEnum(DominantFoot, {
      error: "Selecione o pe dominante.",
    }),
    primaryPosition: z.nativeEnum(Position, {
      error: "Selecione a posicao principal.",
    }),
    secondaryPositions: z.array(z.nativeEnum(Position)).default([]),
    generalAttributes: generalAttributesSchema,
    goalkeeperAttributes: goalkeeperAttributesSchema,
  })
  .superRefine((value, context) => {
    if (value.secondaryPositions.includes(value.primaryPosition)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["secondaryPositions"],
        message: "A posicao principal nao pode ser repetida nas posicoes secundarias.",
      });
    }
  });

export type PlayerFormValues = z.infer<typeof playerFormSchema>;
