import { act, renderHook } from '@testing-library/react';
import { beforeEach, expect, test } from 'vitest';
import type { VersionDocument } from '../api/dto.ts';
import { newDraftKey, readDrafts, writeDraft } from './drafts.ts';
import { useDraft } from './use-draft.ts';

const file: VersionDocument = {
  version_id: 'ver_3',
  version_number: 3,
  path: 'README.md',
  content: 'Published\n',
};

beforeEach(() => window.localStorage.clear());

/** A draft another editor left. */
function left(text: string, at: number) {
  const draft = { version_id: 'ver_3', number: 3, at, text };
  const key = newDraftKey('usr_1', 'art_1');
  writeDraft(key, draft);
  return { ...draft, key };
}
const kept = () => readDrafts('usr_1', 'art_1').map((draft) => draft.text);

test('a draft is not taken over in place of another', () => {
  const [first, second] = [left('First\n', 2), left('Second\n', 1)];
  const { result } = renderHook(() => useDraft('usr_1', 'art_1', file, () => 'First\n'));
  act(() => expect(result.current.adopt(first)).toBe(true));
  act(() => expect(result.current.adopt(second)).toBe(false));
  expect(kept()).toEqual(['First\n', 'Second\n']);
});

test('nor in place of text that was typed, kept yet or not', () => {
  const other = left('Other\n', 1);
  const { result } = renderHook(() => useDraft('usr_1', 'art_1', file, () => 'Typed\n'));
  act(() => result.current.changed(false));
  act(() => expect(result.current.adopt(other)).toBe(false));
  act(() => void result.current.settle());
  act(() => result.current.leave());
  act(() => expect(result.current.adopt(other)).toBe(false));
  expect(kept()).toEqual(['Typed\n', 'Other\n']);
});
