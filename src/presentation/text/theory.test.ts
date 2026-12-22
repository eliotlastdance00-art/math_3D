import { expect, it } from 'vitest';
import { messages } from '../../i18n/messages';
import { TOOLS } from '../navigation/tools';
import { CARDS } from './theory';

it('every tool has the same cards in every language, and each card but a consequence names its book', () => {
  for (const tool of TOOLS) {
    for (const m of Object.values(messages)) expect(m.theory.cards[tool]).toHaveLength(CARDS[tool].length);
    for (const card of CARDS[tool]) expect(card.kind === 'consequence' || card.book !== undefined).toBe(true);
  }
});
