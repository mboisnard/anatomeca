import { computed, ref, watch, type ComputedRef, type Ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { Machine } from '../../../core/machine.ts';
import type { Step } from '../../../core/story.ts';

/** `#learn-intake`: the address holds the step, so that a link leads to it. */
const PREFIX = '#learn-';

interface OpenStory {
  /** The step on screen, counted from 0, or -1 when the story is closed. */
  index: ComputedRef<number>;
  step: ComputedRef<Step | undefined>;
  /** A step that asks a question waits for the visitor before it shows the answer. */
  answered: Ref<boolean>;
  /** The part that the visitor asked to see alone, from its name in the text. */
  pointed: Ref<string | null>;
  open: (index: number) => void;
  close: () => void;
}

export function useStory(machine: () => Machine): OpenStory {
  const [route, router] = [useRoute(), useRouter()];
  const answered = ref(false);
  const pointed = ref<string | null>(null);
  const index = computed(() => machine().story.findIndex(({ id }) => route.hash === PREFIX + id));
  const step = computed(() => machine().story[index.value]);

  watch(index, () => {
    answered.value = false;
    pointed.value = null;
  }, { flush: 'sync' });

  function open(next: number): void {
    const target = machine().story[next];
    if (target) void router.replace({ hash: PREFIX + target.id });
  }

  function close(): void {
    void router.replace({ hash: '' });
  }

  return { index, step, answered, pointed, open, close };
}
