import { DocumentCitation } from '../../domain/entities/itinerary.entity.js';
import { tokenizePlaceName } from '../geo/place-name.js';

export interface GuideTip {
  readonly text: string;
  readonly source: string;
}

export interface TipSubject {
  readonly title: string;
  readonly location: string;
}

interface GuideLine {
  readonly label: string | null;
  readonly sentences: readonly string[];
  readonly source: string;
}

interface ScoredSentence {
  readonly text: string;
  readonly matches: number;
  readonly actionable: boolean;
  readonly mentionsOtherPlace: boolean;
}

const MIN_KEYWORD_LENGTH = 4;
const MAX_TIP_SENTENCES = 2;
const MAX_TIP_LENGTH = 300;

const STOPWORDS = new Set([
  'para', 'pela', 'pelo', 'pelas', 'pelos', 'como', 'mais', 'menos', 'entre', 'sobre', 'seus', 'suas', 'esta', 'este',
  'essa', 'esse', 'com', 'dos', 'das', 'uma', 'umas', 'uns', 'tour', 'visita', 'passeio', 'caminhada', 'museu', 'museum',
  'parque', 'park', 'jardim', 'jardins', 'garden', 'centro', 'praia', 'mercado', 'market', 'igreja', 'bairro', 'cidade',
  'ruas', 'avenida', 'praca', 'historico', 'historica', 'history', 'local', 'noite', 'tarde', 'manha', 'jantar', 'almoco',
  'vista', 'mirante', 'cafe', 'state', 'downtown', 'arte', 'artes', 'linha', 'biblioteca', 'library', 'restaurante',
  'centre', 'center', 'district', 'historic',
]);

const ACTIONABLE_CUES = new Set([
  'chegue', 'visite', 'evite', 'use', 'utilize', 'leve', 'peca', 'reserve', 'compre', 'prefira', 'suba', 'desca', 'saia',
  'tome', 'pague', 'carregue', 'confira', 'aproveite', 'experimente', 'fuja', 'caminhe', 'passeie', 'explore', 'aplauda',
  'alugue', 'tenha', 'mantenha', 'cumprimente', 'nunca', 'sempre', 'nao', 'planeje', 'embarque', 'fotografe', 'venha',
  'repare', 'deixe', 'assista',
]);

const LABELED_LINE = /^\*\*(.+?)\*\*\s*:\s*(.+)$/;
const SENTENCE_BOUNDARY = /(?<=[.!?])\s+(?=["“A-ZÁÉÍÓÚÂÊÔÃÕÀÇ0-9])/u;
const COMPLETE_SENTENCE = /[.!?]["”]?$/;
const PROPER_NOUN_AFTER_START = /\s["“]?[A-ZÁÉÍÓÚÂÊÔÃÕÀÇ][a-záéíóúâêôãõàç]/u;

function stripMarkdown(text: string): string {
  return text.replace(/\*\*|__|[*_`]/g, '').replace(/\s+/g, ' ').trim();
}

function parseGuideLines(citation: DocumentCitation): GuideLine[] {
  return citation.content
    .split('\n')
    .map((line) => line.trim().replace(/^[-*]\s+/, ''))
    .filter((line) => line.length > 0 && !line.startsWith('#'))
    .map((line) => {
      const labeled = line.match(LABELED_LINE);
      const label = labeled ? stripMarkdown(labeled[1]) : null;
      const body = stripMarkdown(labeled ? labeled[2] : line);
      const sentences = body.split(SENTENCE_BOUNDARY).filter((sentence) => COMPLETE_SENTENCE.test(sentence));
      const startsMidSentence = !labeled && /^[a-zà-ÿ]/.test(body);
      return { label, sentences: startsMidSentence ? [] : sentences, source: citation.source };
    })
    .filter((line) => line.sentences.length > 0);
}

function keywordsFor(text: string, excludedTerms: ReadonlySet<string>): Set<string> {
  return new Set(
    tokenizePlaceName(text).filter(
      (token) => token.length >= MIN_KEYWORD_LENGTH && !STOPWORDS.has(token) && !excludedTerms.has(token)
    )
  );
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function countMatches(text: string, keywords: ReadonlySet<string>): number {
  return new Set(tokenizePlaceName(text).filter((token) => keywords.has(token))).size;
}

function scoreSentence(sentence: string, keywords: ReadonlySet<string>): ScoredSentence {
  const tokens = tokenizePlaceName(sentence);
  return {
    text: sentence,
    matches: countMatches(sentence, keywords),
    actionable: tokens.some((token) => ACTIONABLE_CUES.has(token)),
    mentionsOtherPlace: PROPER_NOUN_AFTER_START.test(sentence.slice(1)),
  };
}

function selectTipSentences(scored: readonly ScoredSentence[]): string[] {
  const informative = scored.filter(
    (sentence) =>
      (sentence.matches === 1 || (sentence.matches > 1 && sentence.actionable)) ||
      (sentence.matches === 0 && sentence.actionable && !sentence.mentionsOtherPlace)
  );
  if (informative.length > 0) return informative.slice(0, MAX_TIP_SENTENCES).map((sentence) => sentence.text);

  const bestNamingSentence = [...scored].sort((first, second) => second.matches - first.matches)[0];
  return bestNamingSentence && bestNamingSentence.matches > 0 ? [bestNamingSentence.text] : [];
}

function composeTip(label: string | null, labelNamesSubject: boolean, sentences: string[]): string {
  const joined = sentences.join(' ');
  const withinLimit = joined.length <= MAX_TIP_LENGTH || sentences.length === 1 ? joined : sentences[0];
  if (!label || labelNamesSubject) return capitalize(withinLimit);
  return `${label}: ${withinLimit.charAt(0).toLowerCase()}${withinLimit.slice(1)}`;
}

interface SubjectTerms {
  readonly title: ReadonlySet<string>;
  readonly titleAndLocation: ReadonlySet<string>;
  readonly excluded: ReadonlySet<string>;
}

interface CandidateLine {
  readonly line: GuideLine;
  readonly score: number;
  readonly sentences: string[];
  readonly labelMentionsSubject: boolean;
}

const SUBJECT_LABEL_BONUS = 10;

function evaluateLine(line: GuideLine, terms: SubjectTerms): CandidateLine | null {
  const labelKeywords = line.label ? [...keywordsFor(line.label, terms.excluded)] : [];
  const labelIsSubject =
    labelKeywords.length > 0 &&
    labelKeywords.every((keyword) => terms.titleAndLocation.has(keyword)) &&
    labelKeywords.some((keyword) => terms.title.has(keyword));
  const bodyMatches = countMatches(line.sentences.join(' '), terms.title);
  if (!labelIsSubject && bodyMatches === 0) return null;

  const sentences = labelIsSubject
    ? line.sentences.slice(0, MAX_TIP_SENTENCES)
    : selectTipSentences(line.sentences.map((sentence) => scoreSentence(sentence, terms.title)));
  if (sentences.length === 0) return null;

  return {
    line,
    score: labelIsSubject ? SUBJECT_LABEL_BONUS + labelKeywords.length : bodyMatches,
    sentences,
    labelMentionsSubject: line.label !== null && countMatches(line.label, terms.titleAndLocation) > 0,
  };
}

export function extractGuideTip(
  citations: readonly DocumentCitation[],
  subject: TipSubject,
  excludedTerms: ReadonlySet<string>
): GuideTip | null {
  const terms: SubjectTerms = {
    title: keywordsFor(subject.title, excludedTerms),
    titleAndLocation: keywordsFor(`${subject.title} ${subject.location}`, excludedTerms),
    excluded: excludedTerms,
  };
  if (terms.title.size === 0) return null;

  let best: CandidateLine | null = null;
  for (const citation of citations) {
    for (const line of parseGuideLines(citation)) {
      const candidate = evaluateLine(line, terms);
      if (candidate && (!best || candidate.score > best.score)) best = candidate;
    }
  }

  if (!best) return null;
  return { text: composeTip(best.line.label, best.labelMentionsSubject, best.sentences), source: best.line.source };
}
