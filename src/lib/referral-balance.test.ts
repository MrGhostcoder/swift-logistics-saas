import { it } from 'node:test';
import { strict as assert } from 'node:assert';
import { activeReferralCoins } from './referral-balance';
it('counts credited referral coins', () => assert.equal(activeReferralCoins([{ amount: 5, reversed_at: null }]), 5));
it('excludes reversed coins', () => assert.equal(activeReferralCoins([{ amount: 5, reversed_at: '2026-12-07' }]), 0));
it('restored coins count again', () => assert.equal(activeReferralCoins([{ amount: 5, reversed_at: null }, { amount: 3, reversed_at: '2026-12-07' }]), 5));
