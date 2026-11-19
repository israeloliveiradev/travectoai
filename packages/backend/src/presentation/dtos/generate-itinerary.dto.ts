import { z } from 'zod';

export const GenerateItinerarySchema = z.object({
  destination: z.string().trim().min(2, 'Informe um destino com pelo menos 2 caracteres.'),
  days: z.number().int().min(1, 'A viagem precisa de pelo menos 1 dia.').max(30, 'Planeje até 30 dias por roteiro.').default(3),
  budget: z.object({
    amount: z.number().positive('O orçamento precisa ser maior que zero.'),
    currency: z.string().length(3).default('BRL'),
    tier: z.enum(['backpacker', 'moderate', 'luxury']).optional(),
  }),
  style: z.object({
    type: z.enum([
      'cultural',
      'gastronomic',
      'adventure',
      'relax',
      'budget',
      'luxury',
      'family',
    ]).default('cultural'),
    pace: z.enum(['slow', 'balanced', 'fast']).default('balanced'),
  }),
  travelersCount: z.number().int().min(1, 'Informe pelo menos 1 viajante.').max(20).default(1),
  specialInterests: z.array(z.string().trim().min(1)).max(12).default([]),
  departureDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a data de ida no formato AAAA-MM-DD.')
    .optional(),
});

export type GenerateItineraryInput = z.infer<typeof GenerateItinerarySchema>;
