import { BookOpen, CheckCircle2, ChevronDown, ChevronUp, FileText, Info, Plus, Search, Sparkles, Trash2, Zap } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { useRagEngine } from '../../hooks/useRagEngine.js';
import { cn } from '../../lib/cn.js';
import { DocumentCitation } from '../../types/index.js';
import { Button } from '../ui/Button.js';
import { Field, TextInput } from '../ui/Field.js';

const SAMPLE_GUIDE = {
  title: 'Guia Local: Florianópolis (Ilha da Magia)',
  destination: 'Florianópolis',
  content: `# Guia Oficial Travecto: Florianópolis e Praias

## Mobilidade Urbana e Melhores Horários de Deslocamento
O trânsito para o Norte (Jurerê, Canasvieiras) e para o Sul da Ilha (Campeche, Pântano do Sul) sofre retenções intensas na SC-401 e SC-405 na alta temporada (dezembro a março). Para a famosa trilha da Lagoinha do Leste saindo de Matadeiro, inicie a caminhada impreterivelmente antes das 08h30 para encontrar sombra na subida e estacionamento seguro.

## Gastronomia Açoriana e Rota das Ostras
- **Ribeirão da Ilha**: O maior polo produtor de ostras frescas do Brasil fica nas fazendas marinhas ao longo da rodovia Baldicero Filomeno. Peça a sequência de ostras gratinadas ao entardecer no Ostradamus ou no U醉.
- **Lagoa da Conceição**: O centrinho boêmio reúne cafés artesanais e cervejarias locais. Não deixe de provar a Tainha na brasa ou a Sequência de Camarão típica.

## Dicas Locais e Bagagem em Praias
Nas praias do Leste (Praia Mole e Joaquina), o vento terral favorece a prática do surf. Mantenha mochilas sempre fechadas e utilize protetor solar biodegradável nas piscinas naturais da Barra da Lagoa.`,
};

const RAG_PRESETS = [
  { label: '🚅 Tóquio: Bagagem Shinkansen', query: 'bagagem shinkansen regras malas', destination: 'Tóquio' },
  { label: '🎨 Paris: Regras do Louvre', query: 'louvre agendamento bolsas malas seguranca', destination: 'Paris' },
  { label: '🏛️ Roma: Vaticano Dress Code', query: 'vaticano dress code ombros joelhos roupas', destination: 'Roma' },
  { label: '🦇 Austin: Morcegos na Ponte', query: 'morcegos congress bridge por do sol', destination: 'Austin' },
  { label: '🏖️ Rio: Trem do Corcovado', query: 'corcovado trem horario manha cedo van', destination: 'Rio de Janeiro' },
];

export function RagPanel({ tripCitations }: { tripCitations: DocumentCitation[] }) {
  const { documents, stats, queryResults, isSearching, isIndexing, error, search, indexDocument, deleteDoc } = useRagEngine();
  const [query, setQuery] = useState('bagagem shinkansen');
  const [destinationFilter, setDestinationFilter] = useState('Tóquio');
  const [isIndexFormOpen, setIsIndexFormOpen] = useState(false);
  const [draft, setDraft] = useState({ title: '', destination: '', content: '' });

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    search(query, destinationFilter.trim() || undefined);
  };

  const handlePreset = (preset: typeof RAG_PRESETS[0]) => {
    setQuery(preset.query);
    setDestinationFilter(preset.destination);
    search(preset.query, preset.destination);
    toast.info(`Buscando no RAG: "${preset.label}"`);
  };

  const handleIndexSample = async () => {
    try {
      await indexDocument(SAMPLE_GUIDE);
      toast.success('Guia de Florianópolis indexado com sucesso! Veja os chunks aumentarem.');
    } catch (indexError) {
      toast.error(indexError instanceof Error ? indexError.message : 'Erro ao indexar guia de teste.');
    }
  };

  const handleIndex = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft.title.trim() || !draft.destination.trim() || draft.content.trim().length < 20) {
      toast.error('Preencha título, destino e pelo menos 20 caracteres de conteúdo.');
      return;
    }
    try {
      await indexDocument({ title: draft.title.trim(), destination: draft.destination.trim(), content: draft.content.trim() });
      toast.success(`Guia "${draft.title.trim()}" indexado com sucesso!`);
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
      {/* Banner Explicativo Pedagógico para a Banca */}
      <section className="rounded-card border border-accent/30 bg-accent/5 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-accent text-canvas">
            <BookOpen className="h-5 w-5" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-ink">
                RAG (Retrieval-Augmented Generation)
              </h3>
              <span className="rounded-full bg-accent/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-accent">
                TF-IDF + Similaridade de Cosseno
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-2">
              O Travecto consulta guias turísticos locais curados em Markdown para que o agente planejador <strong>não alucine</strong> regras de transporte, horários e normas de visitação.
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-accent/15 pt-2 text-xs text-ink-2">
              <div>
                <span className="font-semibold text-ink">Total indexado:</span>{' '}
                <span className="font-mono text-accent font-semibold">{stats.totalDocuments} guias</span> ({stats.totalChunks} chunks)
              </div>
              <div>
                <span className="font-semibold text-ink">Chunking:</span> 600 chars (120 overlap)
              </div>
            </div>
          </div>
        </div>
      </section>

      {error && <p className="rounded-control bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}

      {/* Demonstração Rápida para a Banca */}
      <section aria-labelledby="rag-presets-title">
        <div className="flex items-center justify-between">
          <h4 id="rag-presets-title" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-3">
            <Zap className="h-3.5 w-3.5 text-accent" aria-hidden />
            Atalhos para Apresentação na Banca
          </h4>
          <span className="text-[11px] text-ink-3">1 clique para simular</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {RAG_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handlePreset(preset)}
              className="pressable rounded-control border border-hairline bg-surface px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-accent/5 hover:text-accent"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>

      {/* Caixa de Busca Semântica */}
      <section aria-labelledby="rag-search-title" className="rounded-card border border-hairline bg-surface p-4">
        <h4 id="rag-search-title" className="text-sm font-semibold text-ink">
          Testar Busca Semântica Vetorial
        </h4>
        <p className="mt-0.5 text-xs text-ink-3">
          Calcula o produto escalar dos termos normalizados contra os 37 chunks da base.
        </p>

        <form onSubmit={handleSearch} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <TextInput
            aria-label="Consulta RAG"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ex.: bagagem shinkansen"
            className="flex-1"
          />
          <TextInput
            aria-label="Filtrar por destino"
            value={destinationFilter}
            onChange={(event) => setDestinationFilter(event.target.value)}
            placeholder="Destino (ex: Tóquio)"
            className="sm:w-36"
          />
          <Button type="submit" variant="primary" disabled={isSearching}>
            <Search className="h-4 w-4" aria-hidden />
            {isSearching ? 'Buscando…' : 'Buscar'}
          </Button>
        </form>

        {queryResults.length > 0 && (
          <div className="mt-4 space-y-2.5 border-t border-hairline pt-3">
            <p className="text-xs font-semibold text-ink-2">
              Resultados recuperados ({queryResults.length} fragmentos ranqueados):
            </p>
            <ul className="space-y-2">
              {queryResults.map((chunk, index) => {
                const scorePercent = Math.min(100, Math.round(chunk.score * 100));
                return (
                  <li key={chunk.chunkId} className="rounded-control border border-hairline bg-canvas p-3 transition-colors hover:border-accent/40">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-[11px] font-bold text-accent">
                          {index + 1}
                        </span>
                        <p className="truncate text-xs font-semibold text-ink">{chunk.source}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="rounded bg-surface px-1.5 py-0.5 font-mono text-[11px] font-medium text-accent">
                          cos {chunk.score.toFixed(4)} ({scorePercent}%)
                        </span>
                      </div>
                    </div>

                    {/* Barra visual de relevância */}
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-300"
                        style={{ width: `${Math.max(10, scorePercent)}%` }}
                      />
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-ink-2">{chunk.content}</p>
                    <div className="mt-2 flex items-center gap-1 text-[11px] text-success">
                      <CheckCircle2 className="h-3 w-3" aria-hidden />
                      <span>Alimenta a atividade correspondente com o selo <strong>"Dica Local"</strong></span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>

      {/* Citações usadas no roteiro atual */}
      {tripCitations.length > 0 && (
        <section aria-labelledby="rag-trip-title" className="rounded-card border border-accent/20 bg-accent/5 p-4">
          <div className="flex items-center justify-between">
            <h4 id="rag-trip-title" className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <Sparkles className="h-4 w-4 text-accent" aria-hidden />
              Fragmentos RAG Ativos Neste Roteiro ({tripCitations.length})
            </h4>
            <span className="rounded bg-accent/15 px-2 py-0.5 text-[11px] font-medium text-accent">Injetados no Grafo</span>
          </div>
          <p className="mt-1 text-xs text-ink-2">
            Estes foram os textos recuperados no nó <code>retrieve_context</code> e exibidos nos cards do itinerário:
          </p>
          <ul className="mt-3 space-y-2">
            {tripCitations.map((citation) => (
              <li key={citation.chunkId} className="rounded-control border border-hairline bg-surface p-3">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="truncate text-xs font-semibold text-ink">{citation.source}</p>
                  {citation.relevanceScore !== undefined && (
                    <span className="font-mono text-[11px] text-accent">cos {citation.relevanceScore.toFixed(4)}</span>
                  )}
                </div>
                <p className="mt-1 text-xs text-ink-2 line-clamp-3">{citation.content}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Seção de Atualização Dinâmica (Indexar Novo Guia) */}
      <section aria-labelledby="rag-docs-title" className="rounded-card border border-hairline bg-surface p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h4 id="rag-docs-title" className="text-sm font-semibold text-ink">
              Base de Conhecimento ({stats.totalDocuments} Guias)
            </h4>
            <p className="text-xs text-ink-3">Como atualizar a base de conhecimento em tempo real</p>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="secondary"
              onClick={handleIndexSample}
              disabled={isIndexing || documents.some((d) => d.destination.toLowerCase().includes('florian'))}
              title="Indexar guia de teste de Florianópolis ao vivo"
            >
              <Zap className="h-3.5 w-3.5 text-accent" aria-hidden />
              + Florianópolis ao vivo
            </Button>
            <Button size="sm" onClick={() => setIsIndexFormOpen((open) => !open)} aria-expanded={isIndexFormOpen}>
              <Plus className="h-3.5 w-3.5" aria-hidden />
              Criar Guia
            </Button>
          </div>
        </div>

        {isIndexFormOpen && (
          <form onSubmit={handleIndex} className="mt-3 grid gap-3 rounded-control border border-hairline bg-canvas p-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Título do Guia">
                {(props) => (
                  <TextInput
                    {...props}
                    value={draft.title}
                    onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                    placeholder="Ex: Guia Local: Salvador (Bahia)"
                  />
                )}
              </Field>
              <Field label="Destino">
                {(props) => (
                  <TextInput
                    {...props}
                    value={draft.destination}
                    onChange={(event) => setDraft({ ...draft, destination: event.target.value })}
                    placeholder="Ex: Salvador"
                  />
                )}
              </Field>
            </div>
            <Field label="Conteúdo em Markdown (com dicas, horários e segredos)">
              {(props) => (
                <textarea
                  {...props}
                  rows={6}
                  value={draft.content}
                  onChange={(event) => setDraft({ ...draft, content: event.target.value })}
                  placeholder="Escreva em formato Markdown. O sistema aplicará Recursive Text Splitter automaticamente..."
                  className="w-full rounded-control border border-hairline bg-surface p-3 font-mono text-xs text-ink focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15"
                />
              )}
            </Field>
            <div className="flex flex-wrap justify-between gap-2">
              <Button size="sm" variant="ghost" onClick={() => setDraft(SAMPLE_GUIDE)}>
                Preencher com Exemplo (Florianópolis)
              </Button>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => setIsIndexFormOpen(false)}>
                  Cancelar
                </Button>
                <Button size="sm" type="submit" variant="primary" disabled={isIndexing}>
                  {isIndexing ? 'Fatiando e Indexando…' : 'Fatiar e Indexar Agora'}
                </Button>
              </div>
            </div>
          </form>
        )}

        <ul className="mt-3 divide-y divide-hairline overflow-hidden rounded-control border border-hairline bg-canvas">
          {documents.map((document) => (
            <li key={document.id} className="flex items-start justify-between gap-3 px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-ink">{document.title}</p>
                <p className="tabular text-[11px] text-ink-3">
                  Destino: <span className="font-medium text-ink-2">{document.destination}</span> · {document.chunkCount} chunks · {document.wordCount} palavras
                </p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                aria-label={`Remover ${document.title}`}
                onClick={() => handleDelete(document.id, document.title)}
                className="text-danger hover:bg-danger/10"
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
