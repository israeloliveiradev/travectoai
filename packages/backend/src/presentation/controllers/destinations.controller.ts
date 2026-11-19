import { Request, Response } from 'express';
import { ListCuratedDestinationsUseCase } from '../../application/use-cases/list-curated-destinations.use-case.js';

export class DestinationsController {
  constructor(private readonly listCuratedDestinations: ListCuratedDestinationsUseCase) {}

  list(_req: Request, res: Response): void {
    res.status(200).json({ success: true, data: this.listCuratedDestinations.execute() });
  }
}
