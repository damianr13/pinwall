import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, onTestFinished, test, vi } from 'vitest';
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

describe('taken over while the browser has no room', () => {
  /** An editor that has gone on from `Old` with `text` on screen; `makeRoom` lets it write. */
  function adoptWhenFull() {
    const old = left('Old\n', 1);
    const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    onTestFinished(() => full.mockRestore());
    const screen = { text: 'Old\n' };
    const { result } = renderHook(() => useDraft('usr_1', 'art_1', file, () => screen.text));
    act(() => expect(result.current.adopt(old)).toBe(true));
    expect(result.current.kept).toBe(false);
    const type = (text: string) => {
      screen.text = text;
      act(() => {
        result.current.changed(false);
        result.current.settle();
      });
    };
    return { old, result, type, makeRoom: () => full.mockRestore() };
  }

  test('the old draft stays for as long as it is the only one, then gives way', () => {
    const { result, type, makeRoom } = adoptWhenFull();
    type('Newer\n');
    expect(kept()).toEqual(['Old\n']);
    makeRoom();
    type('Newest\n');
    expect(result.current.kept).toBe(true);
    expect(kept()).toEqual(['Newest\n']);
  });

  test('saved or thrown away, it goes too', () => {
    const { result, type } = adoptWhenFull();
    type('Newer\n');
    act(() => result.current.forget());
    expect(kept()).toEqual([]);
  });

  test('left without saving, it stays', () => {
    const { result, type } = adoptWhenFull();
    type('Newer\n');
    act(() => result.current.leave());
    expect(kept()).toEqual(['Old\n']);
  });

  test('what its own editor, still open, has written there since is not touched', () => {
    const { old, result, type, makeRoom } = adoptWhenFull();
    makeRoom();
    writeDraft(old.key, { ...old, text: 'Of the other tab\n' });
    type('Newer\n');
    act(() => result.current.forget());
    expect(kept()).toEqual(['Of the other tab\n']);
  });
});
