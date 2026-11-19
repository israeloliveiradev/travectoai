import { useCallback, useEffect, useRef, useState } from 'react';
import { streamItinerary } from '../services/api.js';
import {
  Itinerary,
  OrchestrationStepEvent,
  OrchestrationStepName,
  ResolvedDestinationPreview,
  TravelPreferenceFormValues,
} from '../types/index.js';

export type PlannerStatus = 'idle' | 'planning' | 'ready' | 'failed';

export function useItineraryPlanner() {
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [status, setStatus] = useState<PlannerStatus>('idle');
  const [currentStep, setCurrentStep] = useState<OrchestrationStepName | null>(null);
  const [stepEvents, setStepEvents] = useState<OrchestrationStepEvent[]>([]);
  const [destinationPreview, setDestinationPreview] = useState<ResolvedDestinationPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastRequest, setLastRequest] = useState<TravelPreferenceFormValues | null>(null);
  const abortRef = useRef<(() => void) | null>(null);

  useEffect(() => () => abortRef.current?.(), []);

  const planTrip = useCallback((form: TravelPreferenceFormValues, callbacks?: {
    onReady?: (itinerary: Itinerary, stepEvents: OrchestrationStepEvent[]) => void;
    onFailure?: (message: string) => void;
  }) => {
    abortRef.current?.();
    setStatus('planning');
    setError(null);
    setStepEvents([]);
    setDestinationPreview(null);
    setCurrentStep('collect_preferences');
    setLastRequest(form);
    const receivedEvents: OrchestrationStepEvent[] = [];

    abortRef.current = streamItinerary(form, {
      onStep: (event) => {
        receivedEvents.push(event);
        setCurrentStep(event.step);
        setStepEvents([...receivedEvents]);
        if (event.data?.destination) setDestinationPreview(event.data.destination);
      },
      onCompleted: (result) => {
        setItinerary(result);
        setCurrentStep('completed');
        setStatus('ready');
        callbacks?.onReady?.(result, [...receivedEvents]);
      },
      onError: (message) => {
        setError(message);
        setStatus('failed');
        callbacks?.onFailure?.(message);
      },
    });
  }, []);

  const showItinerary = useCallback((value: Itinerary) => {
    abortRef.current?.();
    setItinerary(value);
    setStatus('ready');
    setError(null);
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.();
    setItinerary(null);
    setStatus('idle');
    setCurrentStep(null);
    setDestinationPreview(null);
    setError(null);
  }, []);

  return {
    itinerary,
    status,
    currentStep,
    stepEvents,
    destinationPreview,
    error,
    lastRequest,
    planTrip,
    showItinerary,
    reset,
  };
}
