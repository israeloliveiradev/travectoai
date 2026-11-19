import { Request, Response } from 'express';
import { ZodError } from 'zod';
import { toItineraryDto } from '../../application/contracts/itinerary.contract.js';
import { GenerateItineraryUseCase } from '../../application/use-cases/generate-itinerary.use-case.js';
import { DestinationPreference } from '../../domain/entities/destination-preference.entity.js';
import { DestinationNotFoundError } from '../../domain/repositories/destination-atlas.interface.js';
import { OrchestrationStepEvent } from '../../domain/repositories/travel-orchestrator.interface.js';
import { Budget } from '../../domain/value-objects/budget.vo.js';
import { TravelStyle } from '../../domain/value-objects/travel-style.vo.js';
import { GenerateItineraryInput, GenerateItinerarySchema } from '../dtos/generate-itinerary.dto.js';

function startOfTodayUtc(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function toPreferences(input: GenerateItineraryInput): DestinationPreference {
  return new DestinationPreference({
    destination: input.destination,
    days: input.days,
    budget: Budget.create(input.budget.amount, input.budget.currency, input.budget.tier),
    style: TravelStyle.create(input.style.type, input.style.pace),
    travelersCount: input.travelersCount,
    specialInterests: input.specialInterests,
    departureDate: input.departureDate ? new Date(`${input.departureDate}T00:00:00.000Z`) : startOfTodayUtc(),
  });
}

function describeError(error: unknown): { status: number; message: string } {
  if (error instanceof ZodError) {
    return { status: 400, message: error.issues[0]?.message ?? 'Dados de viagem inválidos.' };
  }
  if (error instanceof DestinationNotFoundError) {
    return { status: 422, message: error.message };
  }
  return { status: 400, message: error instanceof Error ? error.message : 'Não foi possível criar o roteiro.' };
}

function withoutItineraryPayload(event: OrchestrationStepEvent): OrchestrationStepEvent {
  return event.step === 'synthesize_itinerary' ? { ...event, data: undefined } : event;
}

export class ItineraryController {
  constructor(private readonly generateUseCase: GenerateItineraryUseCase) {}

  async generate(req: Request, res: Response): Promise<void> {
    try {
      const preferences = toPreferences(GenerateItinerarySchema.parse(req.body));
      const itinerary = await this.generateUseCase.execute({ preferences });
      res.status(200).json({ success: true, data: toItineraryDto(itinerary) });
    } catch (error: unknown) {
      const { status, message } = describeError(error);
      res.status(status).json({ success: false, error: message });
    }
  }

  async stream(req: Request, res: Response): Promise<void> {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const sendEvent = (event: string, data: unknown) => {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    try {
      const preferences = toPreferences(GenerateItinerarySchema.parse(req.body));

      sendEvent('status', { step: 'init', message: 'Iniciando o planejamento da viagem.' });

      const itinerary = await this.generateUseCase.execute({
        preferences,
        onStep: (event) => sendEvent('node_step', withoutItineraryPayload(event)),
      });

      sendEvent('completed', { itinerary: toItineraryDto(itinerary), message: 'Roteiro pronto.' });
    } catch (error: unknown) {
      sendEvent('error', { error: describeError(error).message });
    } finally {
      res.end();
    }
  }
}
