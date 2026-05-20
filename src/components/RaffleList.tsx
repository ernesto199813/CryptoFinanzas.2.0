'use client';

import { useState } from 'react';
import { useAccount, useReadContract, useWriteContract } from 'wagmi';
import { formatUnits } from 'viem';
import { RAFFLE_MANAGER_ABI } from '@/lib/abi';
import { motion } from 'framer-motion';
import { Ticket, Users, Trophy, ExternalLink, Twitter, Disc, Link as LinkIcon, CheckCircle2 } from 'lucide-react';
import styles from '@/styles/RaffleList.module.css';

const RAFFLE_MANAGER_ADDRESS = process.env.NEXT_PUBLIC_RAFFLE_MANAGER_CONTRACT as `0x${string}`;

export default function RaffleList() {
  const { isConnected } = useAccount();
  const [activeTasks, setActiveTasks] = useState<{[key: number]: boolean}>({});

  const { data: nextRaffleId } = useReadContract({
    address: RAFFLE_MANAGER_ADDRESS,
    abi: RAFFLE_MANAGER_ABI,
    functionName: 'nextRaffleId',
  });

  const { writeContractAsync } = useWriteContract();

  // Mocking individual raffle data for the demo
  const raffles = [
    {
      id: 0,
      title: "Base Early Adopters Raffle",
      prize: "5000 BTK",
      endTime: "24h 15m",
      participants: 156,
      tasks: [
        { id: 1, text: "Follow @Base on Twitter", icon: <Twitter size={14}/> },
        { id: 2, text: "Join Official Discord", icon: <Disc size={14}/> },
      ]
    },
    {
      id: 1,
      title: "Social activity Reward Pool",
      prize: "2500 BTK",
      endTime: "3d 10h",
      participants: 89,
      tasks: [
        { id: 3, text: "Share Dashboard on Twitter", icon: <Twitter size={14}/> },
      ]
    }
  ];

  const toggleTask = (raffleId: number, taskId: number) => {
    setActiveTasks(prev => ({ ...prev, [taskId]: !prev[taskId] }));
  };

  const handleJoin = async (raffleId: number) => {
    try {
      await writeContractAsync({
        address: RAFFLE_MANAGER_ADDRESS,
        abi: RAFFLE_MANAGER_ABI,
        functionName: 'enterRaffle',
        args: [BigInt(raffleId)],
      });
    } catch (err) {
      console.error(err);
    }
  };

  if (!isConnected) return <div className={styles.centered}>Please connect your wallet to participate in raffles.</div>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Social <span className={styles.accent}>Raffles</span></h1>
        <p>Complete social tasks to earn entries and win amazing prizes.</p>
      </div>

      <div className={styles.raffleGrid}>
        {raffles.map((raffle, idx) => (
          <motion.div 
            key={raffle.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className={styles.raffleCard}
          >
            <div className={styles.cardHeader}>
              <div className={styles.prizeBadge}>
                <Trophy size={16} />
                {raffle.prize}
              </div>
              <div className={styles.timeBadge}>{raffle.endTime} left</div>
            </div>

            <h3 className={styles.raffleTitle}>{raffle.title}</h3>

            <div className={styles.statsRow}>
              <div className={styles.stat}>
                <Users size={14} />
                <span>{raffle.participants} Participants</span>
              </div>
            </div>

            <div className={styles.tasksSection}>
              <h4>Requirements</h4>
              <div className={styles.taskList}>
                {raffle.tasks.map(task => (
                  <div 
                    key={task.id} 
                    className={`${styles.taskItem} ${activeTasks[task.id] ? styles.taskCompleted : ''}`}
                    onClick={() => toggleTask(raffle.id, task.id)}
                  >
                    <div className={styles.taskLabel}>
                      {activeTasks[task.id] ? <CheckCircle2 size={16} color="#00ff88"/> : task.icon}
                      <span>{task.text}</span>
                    </div>
                    <ExternalLink size={14} className={styles.extIcon} />
                  </div>
                ))}
              </div>
            </div>

            <button 
              className={styles.joinBtn}
              onClick={() => handleJoin(raffle.id)}
              disabled={Object.keys(activeTasks).filter(k => raffle.tasks.find(t => t.id === Number(k))).length < raffle.tasks.length}
            >
              <Ticket size={18} />
              {Object.keys(activeTasks).filter(k => raffle.tasks.find(t => t.id === Number(k))).length < raffle.tasks.length 
                ? 'Complete Tasks to Join' 
                : 'Enter Raffle'}
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
