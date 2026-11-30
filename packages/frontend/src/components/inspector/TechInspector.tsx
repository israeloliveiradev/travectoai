import { X } from 'lucide-react';
import { KeyboardEvent, RefObject, useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/cn.js';
import { Itinerary, OrchestrationStepEvent, OrchestrationStepName } from '../../types/index.js';
import { IconButton } from '../ui/Button.js';
import { ArchitecturePanel } from './ArchitecturePanel.js';
import { ExecutionPanel } from './ExecutionPanel.js';
import { McpPanel } from './McpPanel.js';
import { RagPanel } from './RagPanel.js';

export type InspectorOpenSource = 'pointer' | 'keyboard';

type InspectorTab = 'execution' | 'rag' | 'mcp' | 'architecture';

const TABS: { id: InspectorTab; label: string }[] = [
  { id: 'execution', label: 'Execução' },
  { id: 'rag', label: 'RAG' },
  { id: 'mcp', label: 'MCP' },
  { id: 'architecture', label: 'Arquitetura' },
];

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

interface TechInspectorProps {
  isOpen: boolean;
  openSource: InspectorOpenSource;
  returnFocusRef: RefObject<HTMLElement>;
  stepEvents: OrchestrationStepEvent[];
  currentStep: OrchestrationStepName | null;
  itinerary: Itinerary | null;
  isWorstCase?: boolean;
  onToggleWorstCase?: () => void;
  onClose: () => void;
}

export function TechInspector(props: TechInspectorProps) {
  const { isOpen, openSource, onClose } = props;
  const initialTab = typeof window !== 'undefined' 
    ? (new URLSearchParams(window.location.search).get('tab') as InspectorTab) || 'execution'
    : 'execution';
  const [activeTab, setActiveTab] = useState<InspectorTab>(initialTab);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const isInstant = openSource === 'keyboard';

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const tab = new URLSearchParams(window.location.search).get('tab') as InspectorTab;
      if (tab && TABS.some(t => t.id === tab)) {
        setActiveTab(tab);
      }
    }
  }, [isOpen]);

  useEffect(() => {
    containerRef.current?.toggleAttribute('inert', !isOpen);
    if (isOpen) {
      closeButtonRef.current?.focus({ preventScroll: true });
    } else {
      props.returnFocusRef.current?.focus({ preventScroll: true });
    }
  }, [isOpen]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== 'Tab' || !panelRef.current) return;

    const focusable = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  return (
    <div ref={containerRef} className={cn('fixed inset-0 z-50', !isOpen && 'pointer-events-none')} aria-hidden={!isOpen}>
      <div
        onClick={onClose}
        className={cn(
          'absolute inset-0 bg-black/25 transition-opacity',
          isOpen ? 'opacity-100 duration-300' : 'opacity-0 duration-200',
          isInstant && 'duration-0'
        )}
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="inspector-title"
        onKeyDown={handleKeyDown}
        className={cn(
          'absolute inset-y-0 left-0 flex w-[min(38rem,100vw)] flex-col border-r border-hairline bg-canvas',
          'transition-[transform,visibility] ease-drawer',
          isOpen ? 'visible translate-x-0 shadow-drawer duration-300' : 'invisible -translate-x-full duration-200',
          isInstant && 'duration-0'
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b border-hairline bg-surface px-5 pb-0 pt-4">
          <div className="min-w-0">
            <h2 id="inspector-title" className="text-lg font-semibold text-ink">
              Inspetor técnico
            </h2>
            <p className="text-sm text-ink-3">Modo banca · LangGraph, RAG e MCP por trás do roteiro</p>
            <div role="tablist" aria-label="Seções do inspetor" className="mt-3 flex gap-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`inspector-tab-${tab.id}`}
                  aria-selected={activeTab === tab.id}
                  aria-controls={`inspector-panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'relative h-9 px-3 text-sm font-medium transition-colors duration-150',
                    activeTab === tab.id ? 'text-ink' : 'text-ink-3 hover:text-ink'
                  )}
                >
                  {tab.label}
                  {activeTab === tab.id && <span aria-hidden className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-ink" />}
                </button>
              ))}
            </div>
          </div>
          <IconButton ref={closeButtonRef} label="Fechar inspetor (Esc)" onClick={onClose}>
            <X className="h-4 w-4" aria-hidden />
          </IconButton>
        </header>

        <div
          role="tabpanel"
          id={`inspector-panel-${activeTab}`}
          aria-labelledby={`inspector-tab-${activeTab}`}
          className="flex-1 overflow-y-auto px-5 py-5"
        >
          {isOpen && activeTab === 'execution' && (
            <ExecutionPanel
              stepEvents={props.stepEvents}
              currentStep={props.currentStep}
              itinerary={props.itinerary}
              isWorstCase={props.isWorstCase}
              onToggleWorstCase={props.onToggleWorstCase}
            />
          )}
          {isOpen && activeTab === 'rag' && <RagPanel tripCitations={props.itinerary?.citations ?? []} />}
          {isOpen && activeTab === 'mcp' && <McpPanel stepEvents={props.stepEvents} />}
          {isOpen && activeTab === 'architecture' && <ArchitecturePanel itinerary={props.itinerary} />}
        </div>
      </aside>
    </div>
  );
}
