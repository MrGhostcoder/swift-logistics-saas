export function activeReferralCoins(rewards: { amount: number; reversed_at: string | null }[]) {
  return rewards.reduce((total, reward) => total + (reward.reversed_at ? 0 : Number(reward.amount)), 0);
}
