export function countSyllables(line) {
  if (!line || typeof line !== 'string' || !line.trim()) return 0;
  
  const words = line.trim().split(/\s+/);
  
  return words.reduce((total, word) => {
    // Remove punctuation
    const cleanWord = word.replace(/[^a-zA-Z]/g, '').toLowerCase();
    if (!cleanWord) return total;
    
    // Count vowel groups
    const vowelGroups = cleanWord.match(/[aeiouy]+/g);
    
    // Fallback: at least 1 syllable per word
    const count = vowelGroups ? vowelGroups.length : 1;
    
    return total + count;
  }, 0);
}
