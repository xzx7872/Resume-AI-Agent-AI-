import { useEffect } from 'react';
import { useResumeStore } from '../stores/resumeStore';

export function useResume(id?: string) {
  const store = useResumeStore();

  useEffect(() => {
    if (id) store.fetchOne(id);
  }, [id]);

  return {
    ...store,
    save: async () => {
      if (store.current) {
        await store.update(store.current.id, store.current);
      }
    },
  };
}
