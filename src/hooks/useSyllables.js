import { useMemo } from 'react';
import { countSyllables } from '../utils/syllableCounter';

export function useSyllables(line) {
  return useMemo(() => {
    return countSyllables(line);
  }, [line]);
}
