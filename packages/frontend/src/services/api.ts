import {
  ChunkCitation,
  IndexedDocument,
  Itinerary,
  MCPToolDefinition,
  MCPToolResult,
  OrchestrationStepEvent,
  SystemHealth,
  TravelPreferenceFormValues,
} from '../types/index.js';

const API_BASE = '/api';

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  error?: string;
}

async function requestJson<T>(path: string, init: RequestInit, fallbackError: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, init);
  } catch {
    throw new Error('Não foi possível falar com o servidor. Verifique se o backend está rodando.');
  }

  const json = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;
  if (!response.ok || !json?.success) {
    throw new Error(json?.error || fallbackError);
  }
  return json.data;
}

const jsonPost = (body: unknown): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

function toGenerateItineraryPayload(form: TravelPreferenceFormValues) {
  return {
    destination: form.destination,
    days: form.days,
    budget: { amount: form.budgetAmount, currency: form.budgetCurrency },
    style: { type: form.styleType, pace: form.stylePace },
    travelersCount: form.travelersCount,
    specialInterests: form.specialInterests,
    departureDate: form.departureDate || undefined,
  };
}

export async function checkHealth(): Promise<SystemHealth> {
  const response = await fetch(`${API_BASE}/health`);
  if (!response.ok) throw new Error('O backend não respondeu ao health check.');
  return response.json();
}

export interface StreamCallbacks {
  onStep: (event: OrchestrationStepEvent) => void;
  onCompleted: (itinerary: Itinerary) => void;
  onError: (message: string) => void;
}

function parseServerSentEvent(block: string): { event: string; data: string } | null {
  let event = 'message';
  const dataLines: string[] = [];
  for (const line of block.split('\n')) {
    if (line.startsWith('event:')) event = line.slice(6).trim();
    else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
  }
  return dataLines.length > 0 ? { event, data: dataLines.join('\n') } : null;
}

export function streamItinerary(form: TravelPreferenceFormValues, callbacks: StreamCallbacks): () => void {
  const controller = new AbortController();
  let settled = false;

  const dispatch = (event: string, payload: unknown) => {
    if (event === 'node_step') {
      callbacks.onStep(payload as OrchestrationStepEvent);
    } else if (event === 'completed') {
      settled = true;
      callbacks.onCompleted((payload as { itinerary: Itinerary }).itinerary);
    } else if (event === 'error') {
      settled = true;
      callbacks.onError((payload as { error?: string }).error || 'Não foi possível criar o roteiro.');
    }
  };

  fetch(`${API_BASE}/itinerary/stream`, { ...jsonPost(toGenerateItineraryPayload(form)), signal: controller.signal })
    .then(async (response) => {
      if (!response.ok || !response.body) {
        throw new Error('O servidor não aceitou o pedido de roteiro.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split('\n\n');
        buffer = blocks.pop() ?? '';

        for (const block of blocks) {
          const message = parseServerSentEvent(block);
          if (!message) continue;
          try {
            dispatch(message.event, JSON.parse(message.data));
          } catch {
            callbacks.onError('Recebemos uma resposta incompleta do servidor.');
          }
        }
      }

      if (!settled) callbacks.onError('A conexão foi encerrada antes do roteiro ficar pronto.');
    })
    .catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      callbacks.onError(
        error instanceof TypeError
          ? 'Não foi possível falar com o servidor. Verifique se o backend está rodando.'
          : error instanceof Error
            ? error.message
            : 'Não foi possível criar o roteiro.'
      );
    });

  return () => controller.abort();
}

export function listRagDocuments(): Promise<{
  documents: IndexedDocument[];
  stats: { totalDocuments: number; totalChunks: number };
}> {
  return requestJson('/rag/documents', { method: 'GET' }, 'Não foi possível carregar os guias indexados.');
}

export function indexRagDocument(payload: {
  title: string;
  destination: string;
  content: string;
  metadata?: Record<string, unknown>;
}): Promise<IndexedDocument> {
  return requestJson('/rag/index', jsonPost(payload), 'Não foi possível indexar o guia.');
}

export function queryRag(payload: { query: string; destination?: string; limit?: number }): Promise<ChunkCitation[]> {
  return requestJson('/rag/query', jsonPost(payload), 'A busca semântica falhou.');
}

export async function deleteRagDocument(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/rag/documents/${encodeURIComponent(id)}`, { method: 'DELETE' });
  const json = (await response.json().catch(() => null)) as { success?: boolean; error?: string } | null;
  if (!response.ok || !json?.success) throw new Error(json?.error || 'Não foi possível remover o guia.');
}

export function listMcpTools(): Promise<MCPToolDefinition[]> {
  return requestJson('/mcp/tools', { method: 'GET' }, 'Não foi possível listar as ferramentas MCP.');
}

export async function executeMcpTool(toolName: string, args: Record<string, unknown>): Promise<MCPToolResult> {
  const response = await fetch(`${API_BASE}/mcp/execute`, jsonPost({ toolName, arguments: args }));
  const json = (await response.json().catch(() => null)) as ApiEnvelope<MCPToolResult> | null;
  if (!response.ok || !json) throw new Error(json?.error || 'A chamada MCP falhou.');
  return json.data;
}
