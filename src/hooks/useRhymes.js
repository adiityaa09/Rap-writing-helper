import { useState, useEffect, useCallback } from 'react';

export function useRhymes(word) {
  const [perfectRhymes, setPerfectRhymes] = useState([]);
  const [nearRhymes, setNearRhymes] = useState([]);
  const [slantRhymes, setSlantRhymes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchRhymes = useCallback(async (searchWord) => {
    if (!searchWord || searchWord.length < 2) {
      setPerfectRhymes([]);
      setNearRhymes([]);
      setSlantRhymes([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [perfectRes, nearRes, slantRes] = await Promise.all([
        fetch(`https://api.datamuse.com/words?rel_rhy=${searchWord}&max=12`),
        fetch(`https://api.datamuse.com/words?rel_nry=${searchWord}&max=12`),
        fetch(`https://api.datamuse.com/words?sl=${searchWord}&max=12`)
      ]);

      if (!perfectRes.ok || !nearRes.ok || !slantRes.ok) {
        throw new Error('Failed to fetch from Datamuse');
      }

      const perfectData = await perfectRes.json();
      const nearData = await nearRes.json();
      const slantData = await slantRes.json();

      setPerfectRhymes(perfectData.map(item => item.word));
      setNearRhymes(nearData.map(item => item.word));
      setSlantRhymes(slantData.map(item => item.word));
    } catch (err) {
      setError('Could not fetch rhymes. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRhymes(word);
  }, [word, fetchRhymes]);

  return { perfectRhymes, nearRhymes, slantRhymes, loading, error };
}
