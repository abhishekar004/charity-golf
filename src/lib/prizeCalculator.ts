export function calculatePrizePools(
    _activeSubscriberCount: number,
    totalSubscriptionRevenue: number, // actual pool contributions
    carriedOverJackpot: number
  ) {    
    // 5-match = 40%, 4-match = 35%, 3-match = 25%
    const pool5 = (totalSubscriptionRevenue * 0.40) + carriedOverJackpot;
    const pool4 = totalSubscriptionRevenue * 0.35;
    const pool3 = totalSubscriptionRevenue * 0.25;
  
    return {
        prizePoolTotal: Number(totalSubscriptionRevenue.toFixed(2)),
        pool5: Number(pool5.toFixed(2)),
        pool4: Number(pool4.toFixed(2)),
        pool3: Number(pool3.toFixed(2))
    }
  }
  
  export function splitPrize(poolAmount: number, winnerCount: number): number {
    if (winnerCount === 0) return 0;
    return Number((poolAmount / winnerCount).toFixed(2));
  }
