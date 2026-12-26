import { computed, type ComputedRef } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { Machine } from '../../core/machine.ts';

interface SelectedPart {
  selected: ComputedRef<string | null>;
  select: (part: string | null) => void;
}

/** The part the visitor looks at. The address holds it, so that a link leads to a part. */
export function useSelectedPart(machine: () => Machine): SelectedPart {
  const [route, router] = [useRoute(), useRouter()];
  const selected = computed(() => {
    const id = route.hash.slice(1);
    return id in machine().parts ? id : null;
  });

  function select(part: string | null): void {
    if (part !== selected.value) void router.replace({ hash: part ? `#${part}` : '' });
  }

  return { selected, select };
}
