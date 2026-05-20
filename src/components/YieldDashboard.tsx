'use client';

import { useState, useEffect } from 'react';
import { useAccount, useReadContract, useWriteContract, useWatchContractEvent } from 'wagmi';
import { formatUnits, parseUnits } from 'viem';
import { BASE_TOKEN_ABI, YIELD_POOL_ABI } from '@/lib/abi';
import { motion } from 'framer-motion';
import { TrendingUp, Lock, Unlock, Gift, ShieldCheck, Info } from 'lucide-react';
import styles from '@/styles/YieldDashboard.module.css';

const TOKEN_ADDRESS = process.env.NEXT_PUBLIC_TOKEN_CONTRACT as `0x${string}`;
const YIELD_POOL_ADDRESS = process.env.NEXT_PUBLIC_YIELD_POOL_CONTRACT as `0x${string}`;

export default function YieldDashboard() {
  const { address, isConnected } = useAccount();
  const [stakeAmount, setStakeAmount] = useState('');
  const [unstakeAmount, setUnstakeAmount] = useState('');
  const [isStaking, setIsStaking] = useState(false);
  const [isUnstaking, setIsUnstaking] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);

  // Contract Readings
  const { data: userStakingInfo, refetch: refetchStaking } = useReadContract({
    address: YIELD_POOL_ADDRESS,
    abi: YIELD_POOL_ABI,
    functionName: 'userInfo',
    args: [address as `0x${string}`],
    query: { enabled: !!address },
  });

  const { data: pendingRewards, refetch: refetchRewards } = useReadContract({
    address: YIELD_POOL_ADDRESS,
    abi: YIELD_POOL_ABI,
    functionName: 'calculateReward',
    args: [address as `0x${string}`],
    query: { enabled: !!address, refetchInterval: 10000 },
  });

  const { data: apr } = useReadContract({
    address: YIELD_POOL_ADDRESS,
    abi: YIELD_POOL_ABI,
    functionName: 'rewardRate',
  });

  const { writeContractAsync } = useWriteContract();

  const handleStake = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stakeAmount || !address) return;
    try {
      setIsStaking(true);
      // Approve first (simplified for demo, usually two steps)
      await writeContractAsync({
        address: TOKEN_ADDRESS,
        abi: BASE_TOKEN_ABI,
        functionName: 'approve',
        args: [YIELD_POOL_ADDRESS, parseUnits(stakeAmount, 18)],
      });
      // Then stake
      await writeContractAsync({
        address: YIELD_POOL_ADDRESS,
        abi: YIELD_POOL_ABI,
        functionName: 'stake',
        args: [parseUnits(stakeAmount, 18)],
      });
      setStakeAmount('');
      refetchStaking();
    } catch (err) {
      console.error(err);
    } finally {
      setIsStaking(false);
    }
  };

  const handleUnstake = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unstakeAmount || !address) return;
    try {
      setIsUnstaking(true);
      await writeContractAsync({
        address: YIELD_POOL_ADDRESS,
        abi: YIELD_POOL_ABI,
        functionName: 'unstake',
        args: [parseUnits(unstakeAmount, 18)],
      });
      setUnstakeAmount('');
      refetchStaking();
    } catch (err) {
      console.error(err);
    } finally {
      setIsUnstaking(false);
    }
  };

  const handleClaim = async () => {
    if (!address) return;
    try {
      setIsClaiming(true);
      await writeContractAsync({
        address: YIELD_POOL_ADDRESS,
        abi: YIELD_POOL_ABI,
        functionName: 'claimRewards',
      });
      refetchRewards();
      refetchStaking();
    } catch (err) {
      console.error(err);
    } finally {
      setIsClaiming(false);
    }
  };

  if (!isConnected) return <div className={styles.centered}>Please connect your wallet to view Yield Pools.</div>;

  return (
    <div className={styles.container}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={styles.hero}>
        <h1>Yield <span className={styles.accent}>Generation</span></h1>
        <p>Stake your Base Tokens and earn rewards passively with 10% APR.</p>
      </motion.div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <TrendingUp className={styles.icon} />
          <div className={styles.statInfo}>
            <span>Estimated APR</span>
            <h3>{apr ? Number(apr).toString() : '10'}%</h3>
          </div>
        </div>
        <div className={styles.statCard}>
          <Lock className={styles.icon} />
          <div className={styles.statInfo}>
            <span>My Staked Tokens</span>
            <h3>{userStakingInfo ? formatUnits((userStakingInfo as any)[0], 18) : '0.00'} BTK</h3>
          </div>
        </div>
        <div className={styles.statCard}>
          <Gift className={styles.icon} />
          <div className={styles.statInfo}>
            <span>Rewards Earned</span>
            <h3>{pendingRewards ? formatUnits(pendingRewards as bigint, 18) : '0.0000'} BTK</h3>
          </div>
          <button onClick={handleClaim} disabled={isClaiming || !pendingRewards} className={styles.claimBtn}>
            {isClaiming ? 'Claiming...' : 'Claim'}
          </button>
        </div>
      </div>

      <div className={styles.interactionGrid}>
        {/* Stake Card */}
        <div className={styles.card}>
          <div className={styles.cardTitle}><ShieldCheck size={20} /> Stake Tokens</div>
          <form onSubmit={handleStake} className={styles.form}>
            <input 
              type="number" 
              placeholder="0.0 BTK" 
              value={stakeAmount}
              onChange={(e) => setStakeAmount(e.target.value)}
            />
            <button type="submit" disabled={isStaking} className={styles.stakeBtn}>
              {isStaking ? 'Processing...' : 'Stake Tokens'}
            </button>
          </form>
          <div className={styles.cardHint}><Info size={14}/> 1. Approve 2. Stake</div>
        </div>

        {/* Unstake Card */}
        <div className={styles.card}>
          <div className={styles.cardTitle}><Unlock size={20} /> Unstake Tokens</div>
          <form onSubmit={handleUnstake} className={styles.form}>
            <input 
              type="number" 
              placeholder="0.0 BTK" 
              value={unstakeAmount}
              onChange={(e) => setUnstakeAmount(e.target.value)}
            />
            <button type="submit" disabled={isUnstaking} className={styles.unstakeBtn}>
              {isUnstaking ? 'Processing...' : 'Withdraw Tokens'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
