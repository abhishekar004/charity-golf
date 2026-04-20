export function runRandomDraw(allScores: number[]): number[] {
  // Pick 5 unique numbers randomly from the pool of all submitted scores
  const uniqueScores = Array.from(new Set(allScores));
  if (uniqueScores.length < 5) {
      // Fallback: fill up to 5 with random between 1-45 if not enough unique scores
      while(uniqueScores.length < 5) {
          const rand = Math.floor(Math.random() * 45) + 1;
          if (!uniqueScores.includes(rand)) uniqueScores.push(rand);
      }
  }

  // Shuffle and pick top 5
  return uniqueScores.sort(() => 0.5 - Math.random()).slice(0, 5).sort((a,b) => a-b);
}

export function runAlgorithmicDraw(allScores: number[]): number[] {
  // Build frequency map of all scores
  const freq: Record<number, number> = {};
  allScores.forEach(s => freq[s] = (freq[s] || 0) + 1);
  
  // Sort by frequency (most common first)
  const uniqueScores = Array.from(new Set(allScores)).sort((a, b) => freq[b] - freq[a]);

  if (uniqueScores.length < 5) {
      while(uniqueScores.length < 5) {
          const rand = Math.floor(Math.random() * 45) + 1;
          if (!uniqueScores.includes(rand)) uniqueScores.push(rand);
      }
  }

  // To add some randomness, we pick 3 of the most frequent, and 2 random from the rest
  const top3 = uniqueScores.slice(0, 3);
  const rest = uniqueScores.slice(3);
  
  const random2 = rest.sort(() => 0.5 - Math.random()).slice(0, 2);
  
  return [...top3, ...random2].sort((a,b) => a-b);
}

export function calculateMatches(userScores: number[], drawnNumbers: number[]): number {
  return userScores.filter(s => drawnNumbers.includes(s)).length;
}
