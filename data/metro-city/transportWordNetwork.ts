import { TRANSPORT_COMPARISON_SAMPLE } from './transportComparisonSample';

type LocalizedLabel = {
  en: string;
  zh: string;
};

export type TransportModeNetworkNode = {
  id: string;
  type: 'mode';
  modeId: string;
  label: LocalizedLabel;
  color: string;
  size: number;
};

export type TransportWordNetworkNode = {
  id: string;
  type: 'word';
  label: LocalizedLabel;
  color: string;
  size: number;
  count: number;
  modeIds: string[];
};

export type TransportNetworkNode = TransportModeNetworkNode | TransportWordNetworkNode;

export type TransportNetworkLink = {
  id: string;
  source: string;
  target: string;
  modeId: string;
  wordId: string;
  color: string;
};

export const TRANSPORT_WORD_COLORS = [
  '#6554D9',
  '#E45A3C',
  '#A87500',
  '#0787B4',
  '#D85D7E',
  '#16884F',
] as const;

const normalizeWord = (label: string) => label.trim().toLocaleLowerCase().replace(/[^a-z0-9]+/g, '-');

const modeNodes: TransportModeNetworkNode[] = TRANSPORT_COMPARISON_SAMPLE.map((mode) => ({
  id: `mode:${mode.id}`,
  type: 'mode',
  modeId: mode.id,
  label: mode.label,
  color: 'var(--color-ink)',
  size: 42,
}));

const wordsByKey = new Map<string, TransportWordNetworkNode>();
const networkLinks: TransportNetworkLink[] = [];

TRANSPORT_COMPARISON_SAMPLE.forEach((mode) => {
  const modeId = `mode:${mode.id}`;

  mode.words.forEach((word) => {
    const key = normalizeWord(word.label.en);
    const wordId = `word:${key}`;
    let node = wordsByKey.get(key);

    if (!node) {
      node = {
        id: wordId,
        type: 'word',
        label: word.label,
        color: TRANSPORT_WORD_COLORS[wordsByKey.size % TRANSPORT_WORD_COLORS.length],
        size: 4 + word.count * 0.45,
        count: word.count,
        modeIds: [],
      };
      wordsByKey.set(key, node);
    } else {
      node.count = Math.max(node.count, word.count);
      node.size = 4 + node.count * 0.45;
    }

    if (!node.modeIds.includes(mode.id)) node.modeIds.push(mode.id);

    networkLinks.push({
      id: `${modeId}-${wordId}`,
      source: modeId,
      target: wordId,
      modeId: mode.id,
      wordId,
      color: node.color,
    });
  });
});

export const TRANSPORT_NETWORK_NODES: TransportNetworkNode[] = [
  ...modeNodes,
  ...wordsByKey.values(),
];

export const TRANSPORT_NETWORK_LINKS = networkLinks;
