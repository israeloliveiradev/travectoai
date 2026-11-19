import { CuratedDestinationSummary, IDestinationCatalog } from '../../domain/repositories/destination-catalog.interface.js';

export class ListCuratedDestinationsUseCase {
  constructor(private readonly catalog: IDestinationCatalog) {}

  execute(): CuratedDestinationSummary[] {
    return this.catalog.listCurated();
  }
}
