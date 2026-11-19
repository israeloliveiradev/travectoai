import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Itinerary, OrchestrationStepEvent, OrchestrationStepName } from '../types/index.js';

export interface InspectorData {
  itinerary: Itinerary | null;
  stepEvents: OrchestrationStepEvent[];
  currentStep: OrchestrationStepName | null;
}

interface InspectorValue {
  data: InspectorData;
  publish: (data: InspectorData) => void;
}

const EMPTY: InspectorData = { itinerary: null, stepEvents: [], currentStep: null };

const InspectorContext = createContext<InspectorValue | null>(null);

export function InspectorProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<InspectorData>(EMPTY);
  const publish = useCallback((next: InspectorData) => setData(next), []);
  const value = useMemo(() => ({ data, publish }), [data, publish]);
  return <InspectorContext.Provider value={value}>{children}</InspectorContext.Provider>;
}

export function useInspectorData(): InspectorData {
  const value = useContext(InspectorContext);
  if (!value) throw new Error('useInspectorData precisa estar dentro de InspectorProvider.');
  return value.data;
}

export function usePublishToInspector(data: InspectorData): void {
  const value = useContext(InspectorContext);
  if (!value) throw new Error('usePublishToInspector precisa estar dentro de InspectorProvider.');
  const { publish } = value;

  useEffect(() => {
    publish(data);
  }, [publish, data.itinerary, data.stepEvents, data.currentStep]);

  useEffect(() => () => publish(EMPTY), [publish]);
}
