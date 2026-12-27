import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';

/** Whether the visitor can see the element. On a phone, the text leaves the machine a screen above. */
export function useOnScreen(element: Readonly<Ref<HTMLElement | null>>): Readonly<Ref<boolean>> {
  const onScreen = ref(true);
  let observer: IntersectionObserver | undefined;

  onMounted(() => {
    observer = new IntersectionObserver(([entry]) => {
      onScreen.value = entry?.isIntersecting ?? true;
    });
    if (element.value) observer.observe(element.value);
  });
  onBeforeUnmount(() => observer?.disconnect());

  return onScreen;
}
