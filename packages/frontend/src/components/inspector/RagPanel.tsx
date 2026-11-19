import { Plus, Search, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { useRagEngine } from '../../hooks/useRagEngine.js';
import { DocumentCitation } from '../../types/index.js';
import { Button } from '../ui/Button.js';
import { Field, TextInput } from '../ui/Field.js';

const SAMPLE_GUIDE = {
  title: 'Guia Local: Florianópolis',
  destination: 'Florianópolis',
  content: `# Guia Local Travecto: Florianópolis

## Mobilidade e épocas de visita
O trânsito para o Norte (Jurerê, Canasvieiras) e para o Sul (Campeche, Pântano do Sul) fica intenso de dezembro a fevereiro. Para a trilha da Lagoinha do Leste, comece antes das 8h30.

## Gastronomia
- **Ribeirão da Ilha**: os produtores de ostras frescas ficam à beira da baía. Peça a sequência de ostras gratinadas no fim da tarde.`,
};

export function RagPanel({ tripCitations }: { tripCitations: DocumentCitation[] }) {
  const { documents, stats, queryResults, isSearching, isIndexing, error, search, indexDocument, deleteDoc } = useRagEngine();
  const [query, setQuery] = useState('bagagem shinkansen');
  const [destinationFilter, setDestinationFilter] = useState('');
  const [isIndexFormOpen, setIsIndexFormOpen] = useState(false);
  const [draft, setDraft] = useState({ title: '', destination: '', content: '' });

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    search(query, destinationFilter.trim() || undefined);
  };

  const handleIndex = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft.title.trim() || !draft.destination.trim() || draft.content.trim().length < 20) {
      toast.error('Preencha título, destino e pelo menos 20 caracteres de conteúdo.');
      return;
    }
    try {
      await indexDocument({ title: draft.title.trim(), destination: draft.destination.trim(), content: draft.content.trim() });
      toast.success(`Guia "${draft.title.trim()}" indexado`);
      setDraft({ title: '', destination: '', content: '' });
      setIsIndexFormOpen(false);
    } catch (indexError) {
      toast.error(indexError instanceof Error ? indexError.message : 'Não foi possível indexar o guia.');
    }
  };

  const handleDelete = async (id: string, title: string) => {
    await deleteDoc(id);
    toast(`Guia "${title}" removido do índice`);
  };

  return (
    <div className="space-y-6">
      <p className="tabular text-sm text-ink-2">
        {stats.totalDocuments} guias · {stats.totalChunks} chunks indexados com Recursive Text Splitter
      </p>

      {error && <p className="rounded-control bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}

      <section aria-labelledby="rag-search-title">
        <h3 id="rag-search-title" className="text-md font-semibold text-ink">
          Busca semântica
        </h3>
        <form onSubmit={handleSearch} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <TextInput aria-label="Consulta" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ex.: horário missa vaticano" />
          <TextInput
            aria-label="Filtrar por destino"
            value={destinationFilter}
            onChange={(event) => setDestinationFilter(event.target.value)}
            placeholder="Destino (opcional)"
            className="sm:w-40"
          />
          <Button type="submit" variant="primary" disabled={isSearching}>
            <Search className="h-4 w-4" aria-hidden />
            Buscar
          </Button>
        </form>
        {queryResults.length > 0 && (
          <ul className="mt-3 space-y-2">
            {queryResults.map((chunk) => (
              <li key={chunk.chunkId} className="rounded-card border border-hairline bg-surface p-3">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="truncate text-sm font-semibold text-ink">{chunk.source}</p>
                  <span className="tabular shrink-0 font-mono text-xs text-ink-2">cos {chunk.score.toFixed(4)}</span>
                </div>
                <p className="mt-1 line-clamp-4 whitespace-pre-wrap text-xs text-ink-2">{chunk.content}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {tripCitations.length > 0 && (
        <section aria-labelledby="rag-trip-title">
          <h3 id="rag-trip-title" className="text-md font-semibold text-ink">
            Fragmentos usados neste roteiro
          </h3>
          <ul className="mt-3 space-y-2">
            {tripCitations.map((citation) => (
              <li key={citation.chunkId} className="rounded-card border border-hairline bg-surface p-3">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="truncate text-sm font-semibold text-ink">{citation.source}</p>
                  {citation.relevanceScore !== undefined && (
                    <span className="tabular shrink-0 font-mono text-xs text-ink-2">cos {citation.relevanceScore.toFixed(4)}</span>
                  )}
                </div>
                <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-xs text-ink-2">{citation.content}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="rag-docs-title">
        <div className="flex items-center justify-between gap-3">
          <h3 id="rag-docs-title" className="text-md font-semibold text-ink">
            Guias indexados
          </h3>
          <Button size="sm" onClick={() => setIsIndexFormOpen((open) => !open)} aria-expanded={isIndexFormOpen}>
            <Plus className="h-3.5 w-3.5" aria-hidden />
            Indexar guia
          </Button>
        </div>

        {isIndexFormOpen && (
          <form onSubmit={handleIndex} className="mt-3 grid gap-3 rounded-card border border-hairline bg-surface p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Título">
                {(props) => <TextInput {...props} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />}
              </Field>
              <Field label="Destino">
                {(props) => (
                  <TextInput {...props} value={draft.destination} onChange={(event) => setDraft({ ...draft, destination: event.target.value })} />
                )}
              </Field>
            </div>
            <Field label="Conteúdo em Markdown">
              {(props) => (
                <textarea
                  {...props}
                  rows={7}
                  value={draft.content}
                  onChange={(event) => setDraft({ ...draft, content: event.target.value })}
                  className="w-full rounded-control border border-hairline bg-surface p-3 font-mono text-xs text-ink focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15"
                />
              )}
            </Field>
            <div className="flex flex-wrap justify-between gap-2">
              <Button size="sm" variant="ghost" onClick={() => setDraft(SAMPLE_GUIDE)}>
                Usar exemplo (Florianópolis)
              </Button>
              <Button size="sm" type="submit" variant="primary" disabled={isIndexing}>
                {isIndexing ? 'Indexando…' : 'Fatiar e indexar'}
              </Button>
            </div>
          </form>
        )}

        <ul className="mt-3 divide-y divide-[var(--hairline)] overflow-hidden rounded-card border border-hairline bg-surface">
          {documents.map((document) => (
            <li key={document.id} className="flex items-start justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{document.title}</p>
                <p className="tabular text-xs text-ink-3">
                  {document.destination} · {document.chunkCount} chunks · {document.wordCount} palavras
                </p>
              </div>
              <Button
                size="sm"
                variant="danger"
                aria-label={`Remover ${document.title}`}
                onClick={() => handleDelete(document.id, document.title)}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
