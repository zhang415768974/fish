import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Coffee, 
  User, 
  TrendingUp, 
  AlertTriangle, 
  Zap,
  ShoppingBag,
  CheckCircle2,
  XCircle,
  FileText,
  Droplets,
  Coins
} from 'lucide-react';

// --- Types ---
interface Task {
  id: string;
  label: string;
  current: number;
  target: number;
  completed: boolean;
}

interface Item {
  id: string;
  name: string;
  description: string;
  price: number;
  unlockedAtLevel: number;
  icon: React.ReactNode;
}

interface LevelInfo {
  level: number;
  name: string;
  nextExp: number;
  description: string;
}

// --- Config ---
const LEVELS: LevelInfo[] = [
  { level: 1, name: '纯情实习生', nextExp: 50, description: '“这就是你以后的工位了。”' },
  { level: 2, name: '转正预备役', nextExp: 50, description: '“学会用最少的钱养活自己。”' },
  { level: 3, name: '正式螺丝钉', nextExp: 50, description: '“转发这条锦鲤，今天不加班。”' },
  { level: 4, name: '部门老黄牛', nextExp: 50, description: '“多一个鱼缸，多一份工。”' },
  { level: 5, name: '带薪蹲坑专员', nextExp: 50, description: '“嘘，老板来了！”' },
  { level: 6, name: '摸鱼合伙人', nextExp: 50, description: '“鱼的叛肉期来了。”' },
  { level: 7, name: '下午茶猎手', nextExp: 50, description: '“隔壁的奶茶比较香。”' },
  { level: 8, name: '甩锅练习生', nextExp: 50, description: '“祸水东引。”' },
  { level: 9, name: '内卷幸存者', nextExp: 50, description: '“混沌，是上升的阶梯。”' },
  { level: 10, name: '摸鱼办主任', nextExp: 50, description: '“伪装，是职场第一课。”' },
];

const SHOP_ITEMS: Item[] = [
  { id: 'basic_food', name: '基础鱼粮', description: '虽然难吃，但能活命。', price: 5, unlockedAtLevel: 1, icon: <Coffee className="w-4 h-4" /> },
  { id: 'coffee_grounds', name: '廉价咖啡渣', description: '兴奋度x2，高产出，但极度污染水质。', price: 5, unlockedAtLevel: 2, icon: <Zap className="w-4 h-4 text-amber-900" /> },
  { id: 'clean_water', name: '换水服务', description: '恢复100%水质。', price: 10, unlockedAtLevel: 2, icon: <Droplets className="w-4 h-4 text-blue-500" /> },
  { id: 'lucky_draw', name: '幸运抽奖', description: '消耗 50 精力，5% 概率获得锦鲤鱼卵。', price: 0, unlockedAtLevel: 3, icon: <Coins className="w-4 h-4 text-yellow-500" /> },
  { id: 'tank_expansion', name: '申请办公用品经费', description: '解锁第二个鱼缸（饭盒改装缸）。', price: 300, unlockedAtLevel: 4, icon: <ShoppingBag className="w-4 h-4" /> },
  { id: 'ribbon_fish', name: '猎头推荐：深海带鱼', description: '银亮如刀，会疯狂弹射掉落金币。', price: 500, unlockedAtLevel: 6, icon: <TrendingUp className="w-4 h-4 text-slate-400" /> },
  { id: 'shield', name: '【免死金牌】挂坠', description: '自动抵御同事偷窃碎片。', price: 50, unlockedAtLevel: 8, icon: <CheckCircle2 className="w-4 h-4 text-yellow-600" /> },
];

export default function App() {
  // --- Game State ---
  const [level, setLevel] = useState(1);
  const [points, setPoints] = useState(0);
  const [exp, setExp] = useState(0);
  const [energy, setEnergy] = useState(0);
  const [stress, setStress] = useState(0);
  const [waterQuality, setWaterQuality] = useState(100);
  const [fishGrowth, setFishGrowth] = useState(0);
  const [isHyper, setIsHyper] = useState(false);
  
  // Level 3 States
  const [hasKoi, setHasKoi] = useState(false);
  const [koiHatched, setKoiHatched] = useState(false);
  const [koiTimer, setKoiTimer] = useState(0); 
  const [isLuckyBuffActive, setIsLuckyBuffActive] = useState(false);

  // Level 4-10 States
  const [isSecondTankUnlocked, setIsSecondTankUnlocked] = useState(false);
  const [hasRibbonFish, setHasRibbonFish] = useState(false);
  const [isRibbonDashing, setIsRibbonDashing] = useState(false);
  const [isDisguised, setIsDisguised] = useState<'none' | 'excel' | 'wps'>('none');
  const [bossProgress, setBossProgress] = useState(0);
  const [shieldActive, setShieldActive] = useState(false);
  const [isChaosTime, setIsChaosTime] = useState(false);
  const [view, setView] = useState<'desk' | 'colleagues'>('desk');
  const [teaFragments, setTeaFragments] = useState(0);
  const [fakeColleagues, setFakeColleagues] = useState([
    { id: 'wang', name: '王富贵', hasFragments: true, isAtToilet: false },
    { id: 'li', name: '李组长', hasFragments: false, isAtToilet: true },
    { id: 'zhao', name: '赵主管', hasFragments: true, isAtToilet: false },
  ]);
  
  // UI State
  const [isInitialPopupOpen, setIsInitialPopupOpen] = useState(true);
  const [isGrayscale, setIsGrayscale] = useState(true);
  const [showShop, setShowShop] = useState(false);
  const [poos, setPoos] = useState<{ id: number; x: number; y: number; val: number }[]>([]);
  const [poos2, setPoos2] = useState<{ id: number; x: number; y: number; val: number }[]>([]);
  const [floatingText, setFloatingText] = useState<{ id: number; x: number; y: number; text: string; color: string }[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  const [hasGraduated, setHasGraduated] = useState(false);
  const [theftAlert, setTheftAlert] = useState<{ thief: string; item: string; amount: number } | null>(null);
  const [shieldSuccessAlert, setShieldSuccessAlert] = useState<{ thief: string; item: string } | null>(null);
  const [bossCaughtAlert, setBossCaughtAlert] = useState<{ amount: number } | null>(null);
  
  // --- Task Initialization ---
  useEffect(() => {
    if (level === 1) {
      setTasks([
        { id: 'energy', label: '集 10 点精力 (点鱼缸外)', current: 0, target: 10, completed: false },
        { id: 'poo', label: '集 1 个便便 (点掉落物)', current: 0, target: 1, completed: false },
        { id: 'feed', label: '购买并喂 1 份鱼粮', current: 0, target: 1, completed: false },
      ]);
    } else if (level === 2) {
      setTasks([
        { id: 'coffee', label: '咖啡渣喂鱼 3 次', current: 0, target: 3, completed: false },
        { id: 'clean', label: '进行 1 次换水', current: 0, target: 1, completed: false },
        { id: 'sell', label: '售卖 1 条成熟草鱼', current: 0, target: 1, completed: false },
      ]);
    } else if (level === 3) {
      setTasks([
        { id: 'hatch', label: '成功孵化 1 条锦鲤 (抽奖获得鱼卵)', current: 0, target: 1, completed: false },
        { id: 'survive', label: '锦鲤存活 20 分钟 (当前: 0/20)', current: 0, target: 20, completed: false },
        { id: 'wealth', label: '累计赚取 100 金币 (身价翻倍)', current: 0, target: 100, completed: false },
      ]);
    } else if (level === 4) {
      setTasks([
        { id: 'two_tanks', label: '同时让两个鱼缸都有鱼 (草鱼+锦鲤)', current: 0, target: 1, completed: false },
        { id: 'double_poo', label: '两个缸 5 分钟内都有产出', current: 0, target: 1, completed: false },
      ]);
    } else if (level === 5) {
      setTasks([
        { id: 'excel_feed', label: 'Excel状态下完成1次喂食', current: 0, target: 1, completed: false },
        { id: 'excel_time', label: '累计使用Excel伪装10分钟', current: 0, target: 10, completed: false },
      ]);
    } else if (level === 6) {
      setTasks([
        { id: 'dash', label: '使用一次带鱼横跳并收鱼鳞', current: 0, target: 1, completed: false },
      ]);
    } else if (level === 7) {
      setTasks([
        { id: 'steal', label: '偷取同事 3 个下午茶碎片', current: 0, target: 3, completed: false },
      ]);
    } else if (level === 8) {
      setTasks([
        { id: 'shield', label: '免死金牌生效一次', current: 0, target: 1, completed: false },
      ]);
    } else if (level === 9) {
      setTasks([
        { id: 'chaos', label: 'IT故障乱斗时间偷到产出', current: 0, target: 1, completed: false },
      ]);
    } else if (level === 10) {
      setTasks([
        { id: 'exam_disguise', label: 'Excel伪装下铲屎', current: 0, target: 1, completed: false },
        { id: 'exam_shield', label: '免死金牌生效', current: 0, target: 1, completed: false },
        { id: 'exam_coexist', label: '带鱼锦鲤共存10秒钟', current: 0, target: 10, completed: false },
        { id: 'exam_chaos', label: '乱斗时间收获产出', current: 0, target: 1, completed: false },
      ]);
    }
  }, [level]);

  // Chaos Mode Random Trigger
  useEffect(() => {
    if (level >= 9) {
      const interval = setInterval(() => {
        // High frequency for task completion
        const chance = level >= 10 ? 0.6 : 0.4;
        if (Math.random() < chance && !isChaosTime) {
          setIsChaosTime(true);
          setTimeout(() => setIsChaosTime(false), 20000); // 20s chaos
        }
      }, 15000); // Check every 15s
      return () => clearInterval(interval);
    }
  }, [level, isChaosTime]);

  // Boss Logic
  useEffect(() => {
    if (level >= 5) {
      const int = setInterval(() => {
        setBossProgress(p => {
          if (p >= 100) {
            // Boss arrives!
            if (isDisguised === 'none') {
              setPoints(prevPoints => {
                if (prevPoints > 0) {
                  setBossCaughtAlert({ amount: prevPoints });
                }
                return 0; // Confiscate all gold
              });
              setStress(s => s + 50); // Massive stress increase
            }
            return 0;
          }
          return p + 1;
        });
      }, 500);
      return () => clearInterval(int);
    }
  }, [level, isDisguised]);

  // Koi Survival Timer
  useEffect(() => {
    if (koiHatched && level === 3) {
      const int = setInterval(() => {
        setKoiTimer(prev => {
          const next = prev + 1;
          const mins = Math.floor(next / 60);
          setTasks(ts => ts.map(t => t.id === 'survive' ? { ...t, current: mins, label: `锦鲤存活 20 分钟 (当前: ${mins}/20)`, completed: mins >= 20 } : t));
          return next;
        });
      }, 1000);
      return () => clearInterval(int);
    }
  }, [koiHatched, level]);

  // --- Logic ---
  const updateTask = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id && !t.completed) {
        const next = t.current + 1;
        return { ...t, current: next, completed: next >= t.target };
      }
      return t;
    }));
  };

  const addFloating = (text: string, x: number, y: number, color: string = 'text-[#FF6321]') => {
    const id = Date.now() + Math.random();
    setFloatingText(prev => [...prev, { id, x, y, text, color }]);
    setTimeout(() => setFloatingText(prev => prev.filter(f => f.id !== id)), 2500);
  };

  const handleForwardKoi = () => {
    if (!koiHatched || isLuckyBuffActive) return;
    setIsLuckyBuffActive(true);
    addFloating("转发成功！好运加持 10 分钟", 400, 300, 'text-yellow-500');
    setTimeout(() => setIsLuckyBuffActive(false), 600000); 
  };

  const handleInteraction = (e: React.MouseEvent, target: 'fish' | 'desk' | 'koi') => {
    if (isInitialPopupOpen) return;
    const { clientX: x, clientY: y } = e;

    if (target === 'koi') {
      handleForwardKoi();
      return;
    }

    if (target === 'fish') {
      const sickPenalty = waterQuality < 50 ? 0.5 : 1;
      const hyperBonus = isHyper ? 2 : 1;
      const koiBonus = koiHatched ? 1.2 : 1;
      const gain = Math.ceil(10 * sickPenalty * hyperBonus * koiBonus);
      
      setPoints(prev => {
        const next = prev + gain;
        if (level === 3) updateTaskValue('wealth', gain);
        return next;
      });
      if (level === 10 && isChaosTime) updateTask('exam_chaos');
      setStress(prev => prev + 1);
      setFishGrowth(prev => Math.min(100, prev + 5.0));
      addFloating(`+${gain} 金币`, x, y);
      addFloating(`+1 压力`, x, y + 20, 'text-red-500');
    } else {
      setEnergy(prev => {
        if (level === 1) updateTask('energy');
        return Math.min(100, prev + 1);
      });
      addFloating(`+1 精力`, x, y, 'text-green-600');
    }
  };

  const updateTaskValue = (id: string, amount: number) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id && !t.completed) {
        const next = t.current + amount;
        return { ...t, current: next, completed: next >= t.target };
      }
      return t;
    }));
  };

  const collectPoo = (p: typeof poos[0], e: React.MouseEvent, tank: number = 1) => {
    e.stopPropagation();
    const multiplier = koiHatched ? 1.5 : 1; 
    const finalVal = Math.floor(p.val * multiplier);
    
    setPoints(prev => {
      const next = prev + finalVal;
      if (level === 3) updateTaskValue('wealth', finalVal);
      return next;
    });

    if (tank === 1) {
      setPoos(prev => prev.filter(item => item.id !== p.id));
      if (level === 1) updateTask('poo');
      if (level === 10 && isDisguised === 'excel') updateTask('exam_disguise');
    } else {
      setPoos2(prev => prev.filter(item => item.id !== p.id));
      if (level === 4) updateTask('double_poo');
    }

    if (level === 10 && isChaosTime) updateTask('exam_chaos');
    
    addFloating(`+${finalVal} 金币`, e.clientX, e.clientY, koiHatched ? 'text-yellow-600' : 'text-[#FF6321]');
  };

  const buyItem = (item: Item) => {
    if (item.id === 'lucky_draw') {
      if (energy >= 50) {
        setEnergy(prev => prev - 50);
        const win = Math.random() < 0.05;
        if (win) {
          setHasKoi(true);
          updateTask('hatch');
          setTimeout(() => setKoiHatched(true), 5000); // 5s to hatch
          addFloating("获得锦鲤鱼卵！正在孵化...", 400, 300, 'text-yellow-500');
        } else {
          addFloating("谢谢参与，下次加油", 400, 300, 'text-gray-400');
        }
      } else {
        addFloating("精力不足 50 点", 400, 300, 'text-red-400');
      }
      return;
    }

    if (item.id === 'tank_expansion') {
      if (points >= item.price) {
        setPoints(p => p - item.price);
        setIsSecondTankUnlocked(true);
        updateTask('two_tanks');
        addFloating("解锁第二个鱼缸！", 400, 300, 'text-blue-500');
      }
      return;
    }

    if (item.id === 'ribbon_fish') {
      if (points >= item.price) {
        setPoints(p => p - item.price);
        setHasRibbonFish(true);
        addFloating("猎头推荐成功！带鱼入缸", 400, 300, 'text-slate-500');
      }
      return;
    }

    if (item.id === 'shield') {
      if (points >= item.price) {
        setPoints(p => p - item.price);
        setShieldActive(true);
        addFloating("免死金牌已挂载", 400, 300, 'text-yellow-600');
      }
      return;
    }

    if (points >= item.price) {
      setPoints(prev => prev - item.price);
      if (item.id === 'clean_water') {
        setWaterQuality(100);
        updateTask('clean');
      } else if (item.id === 'coffee_grounds') {
        setIsHyper(true);
        setWaterQuality(prev => Math.max(0, prev - 20));
        setTimeout(() => setIsHyper(false), 10000);
        updateTask('coffee');
      } else if (item.id === 'basic_food') {
        setWaterQuality(prev => Math.max(0, prev - 5));
        updateTask('feed');
      }
      setFishGrowth(prev => Math.min(100, prev + 10));
    }
  };

  const handleSellFish = () => {
    if (fishGrowth >= 100) {
      setPoints(prev => prev + 50);
      setExp(prev => prev + 100);
      setFishGrowth(0);
      updateTask('sell');
      addFloating(`+100 EXP`, 400, 400, 'text-blue-500');
    }
  };

  const handleRibbonDash = () => {
    if (isRibbonDashing) return;
    setIsRibbonDashing(true);
    addFloating("带鱼横跳！", 400, 300, 'text-slate-400');
    
    // Simulate drop gold rain
    const drops = setInterval(() => {
      setPoints(p => p + 5);
      if (level === 6) updateTaskValue('dash', 1);
    }, 200);

    setTimeout(() => {
      setIsRibbonDashing(false);
      clearInterval(drops);
    }, 5000);
  };

  const handleSteal = (colleagueId: string) => {
    setFakeColleagues(cols => cols.map(c => {
      if (c.id === colleagueId && c.hasFragments && !c.isAtToilet) {
        setTeaFragments(prev => {
          const next = prev + 1;
          updateTaskValue('steal', 1);
          if (isChaosTime) {
            if (level === 9) updateTask('chaos');
            if (level === 10) updateTask('exam_chaos');
          }
          return next;
        });
        addFloating("偷到了一块碎片！", 400, 300, 'text-green-500');
        return { ...c, hasFragments: false };
      }
      if (c.isAtToilet) {
        addFloating("对方在厕所，工位已锁定", 400, 300, 'text-red-500');
      }
      return c;
    }));
  };

  const toggleDisguise = () => {
    if (level < 5) return;
    if (isDisguised === 'none') {
      setIsDisguised('excel');
      if (level === 5) updateTaskValue('excel_time', 1);
    } else if (isDisguised === 'excel' && level >= 10) {
      setIsDisguised('wps');
    } else {
      setIsDisguised('none');
    }
  };

  const handleLevelUp = useCallback(() => {
    if (level === 1 && tasks.every(t => t.completed)) {
      setLevel(2); setExp(0); setStress(0);
    } else if (level === 2 && tasks.every(t => t.completed)) {
      setLevel(3);
    } else if (level === 3 && tasks.every(t => t.completed)) {
      setLevel(4);
    } else if (level === 4 && tasks.every(t => t.completed)) {
      setLevel(5);
    } else if (level === 5 && tasks.every(t => t.completed)) {
      setLevel(6);
    } else if (level === 6 && tasks.every(t => t.completed)) {
       setLevel(7);
    } else if (level === 7 && tasks.every(t => t.completed)) {
       setLevel(8);
    } else if (level === 8 && tasks.every(t => t.completed)) {
       setLevel(9);
    } else if (level === 9 && tasks.every(t => t.completed)) {
       setLevel(10);
    } else if (level === 10 && tasks.every(t => t.completed)) {
       setHasGraduated(true);
    }
  }, [tasks, level]);

  useEffect(() => { handleLevelUp(); }, [tasks, handleLevelUp]);
  
  // Passive Energy Recovery
  useEffect(() => {
    const int = setInterval(() => {
      setEnergy(prev => Math.min(100, prev + 1));
    }, 10000);
    return () => clearInterval(int);
  }, []);

  // Bot Stealing Logic (Lv.8)
  useEffect(() => {
    if (level < 8) return;
    const interval = setInterval(() => {
      // Faster trigger for Level 8/10 tasks
      const chance = (level === 8 || level === 10) ? 0.6 : 0.2;
      if (Math.random() < chance) {
        if (shieldActive) {
          setShieldActive(false); 
          if (level === 8) updateTask('shield');
          if (level === 10) updateTask('exam_shield');
          setShieldSuccessAlert({ thief: '同事王不留行', item: '金币' });
          addFloating("🛡️ 免死金牌生效！击退窃贼", 400, 300, 'text-yellow-600 font-black');
        } else {
          // Penalize points if not shielded
          if (points > 100) {
            const lostAmount = 100;
            setPoints(p => p - lostAmount);
            setTheftAlert({ thief: '同事王不留行', item: '金币', amount: lostAmount });
          }
        }
      }
    }, level >= 8 ? 10000 : 20000); 
    return () => clearInterval(interval);
  }, [level, shieldActive, points]);

  // Level 10: Coexist check (1 point every 1s for 10s total)
  useEffect(() => {
    if (level === 10 && koiHatched && hasRibbonFish && waterQuality >= 80) {
      const int = setInterval(() => {
         updateTaskValue('exam_coexist', 1);
      }, 1000); 
      return () => clearInterval(int);
    }
  }, [level, koiHatched, hasRibbonFish, waterQuality]);

  // Chaos Time Yield (Fix: Add output during chaos time)
  useEffect(() => {
    if (isChaosTime) {
      const int = setInterval(() => {
        setPoints(p => p + 15);
        // Random position for variety
        const rx = 200 + Math.random() * 600;
        const ry = 200 + Math.random() * 400;
        addFloating("+15 乱斗产出", rx, ry, 'text-red-600 font-black');
      }, 800);
      return () => clearInterval(int);
    }
  }, [isChaosTime]);

  // Poo Generator Tank 1
  useEffect(() => {
    const int = setInterval(() => {
      if (isInitialPopupOpen) return;
      if (poos.length < 5) {
        let val = isHyper ? 5 : 2;
        if (koiHatched && Math.random() > 0.5) val *= 3; // Golden Poo

        setPoos(prev => [...prev, {
          id: Date.now(),
          x: 40 + Math.random() * 20,
          y: 60 + Math.random() * 15,
          val: val
        }]);
      }
    }, isHyper ? 5000 : 15000);
    return () => clearInterval(int);
  }, [poos.length, isInitialPopupOpen, isHyper, koiHatched]);

  // Poo Generator for Tank 2
  useEffect(() => {
    const int = setInterval(() => {
      if (!isSecondTankUnlocked || isInitialPopupOpen) return;
      if (poos2.length < 5) {
        setPoos2(prev => [...prev, {
          id: Date.now(),
          x: 20 + Math.random() * 60,
          y: 30 + Math.random() * 40,
          val: isHyper ? 8 : 4
        }]);
      }
    }, 12000);
    return () => clearInterval(int);
  }, [poos2.length, isSecondTankUnlocked, isInitialPopupOpen, isHyper]);

  return (
    <div className={`min-h-screen transition-all duration-1000 ${isGrayscale ? 'grayscale' : ''} bg-[#FDFCFB] text-[#141414] font-sans p-4 md:p-8 flex flex-col items-center overflow-hidden`}>
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 0)', backgroundSize: '40px 40px' }} />

      {/* --- Graduation Popup --- */}
      <AnimatePresence>
        {hasGraduated && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[200] bg-white flex items-center justify-center p-4">
             <motion.div initial={{ y: 50 }} animate={{ y: 0 }} className="bg-white border-8 border-[#141414] max-w-lg p-10 shadow-[20px_20px_0px_0px_#FF6321] text-center">
                <div className="mb-8">
                  <h1 className="text-4xl font-black italic tracking-tighter uppercase mb-2">摸鱼结业证书</h1>
                  <p className="text-xs font-mono font-bold">摸鱼办 · 资深老油条认证</p>
                </div>
                <div className="text-6xl mb-8">🐟🏆👔</div>
                <p className="text-lg font-bold mb-4">恭喜你，你已经掌握了职场生存的终极奥义。</p>
                <p className="text-sm opacity-70 mb-10">你不仅学会了如何优雅地养鱼，更学会了如何在老板眼皮底下保持内心的宁静。下一站：也许是真正的带薪休假？</p>
                <div className="flex gap-4">
                  <button onClick={() => setHasGraduated(false)} className="flex-1 bg-[#141414] text-white py-4 font-black font-mono hover:bg-[#FF6321] transition-all">留在办公室</button>
                  <button onClick={() => window.location.reload()} className="flex-1 border-4 border-[#141414] py-4 font-black font-mono hover:bg-gray-100 transition-all">光荣退休</button>
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- Theft Alert Popup --- */}
      <AnimatePresence>
        {theftAlert && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[300] bg-red-900/40 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 20 }} 
              animate={{ scale: 1, y: 0 }} 
              className="bg-white border-8 border-red-600 max-w-md w-full p-8 shadow-[16px_16px_0px_0px_#141414] text-center"
            >
              <div className="text-6xl mb-6">🕵️‍♂️💸🚨</div>
              <h2 className="text-3xl font-black text-red-600 mb-4 uppercase italic tracking-tighter">窃贼入侵！</h2>
              <p className="text-lg font-bold mb-6">
                就在刚才，你的同事 <span className="text-red-600 underline">{theftAlert.thief}</span> 乘你摸鱼不备，
                顺手牵羊拿走了你的 <span className="font-black">{theftAlert.amount} {theftAlert.item}</span>！
              </p>
              <div className="bg-gray-100 p-4 border-2 border-dashed border-gray-400 mb-8 font-mono text-sm">
                职场建议：购买【免死金牌】可以自动抵御此类无耻行径。
              </div>
              <button 
                onClick={() => setTheftAlert(null)} 
                className="w-full bg-[#141414] text-white py-4 font-black font-mono hover:bg-red-600 transition-all uppercase tracking-widest"
              >
                吞回这口恶气
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- Shield Success Popup --- */}
      <AnimatePresence>
        {shieldSuccessAlert && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[300] bg-yellow-900/40 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 20 }} 
              animate={{ scale: 1, y: 0 }} 
              className="bg-white border-8 border-yellow-500 max-w-md w-full p-8 shadow-[16px_16px_0px_0px_#141414] text-center"
            >
              <div className="text-6xl mb-6">🛡️✨👏</div>
              <h2 className="text-3xl font-black text-yellow-600 mb-4 uppercase italic tracking-tighter">拦截成功！</h2>
              <p className="text-lg font-bold mb-6">
                你的同事 <span className="text-red-600 underline">{shieldSuccessAlert.thief}</span> 试图偷走你的 <span className="font-black">{shieldSuccessAlert.item}</span>，
                但被你的 <span className="text-yellow-600 font-bold">免死金牌</span> 挡回去了！
              </p>
              <div className="bg-gray-100 p-4 border-2 border-dashed border-gray-400 mb-8 font-mono text-sm">
                金牌已消耗。职场中防人之心不可无，建议再次前往小卖部补货。
              </div>
              <button 
                onClick={() => setShieldSuccessAlert(null)} 
                className="w-full bg-[#141414] text-white py-4 font-black font-mono hover:bg-yellow-500 transition-all uppercase tracking-widest"
              >
                深藏功与名
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- Boss Caught Popup --- */}
      <AnimatePresence>
        {bossCaughtAlert && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[400] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.5, rotate: -10 }} 
              animate={{ scale: 1, rotate: 0 }} 
              className="bg-white border-[12px] border-red-700 max-w-lg w-full p-10 shadow-[20px_20px_0px_0px_#141414] text-center"
            >
              <div className="text-8xl mb-8">😡👔🔥</div>
              <h2 className="text-5xl font-black text-red-700 mb-6 uppercase italic tracking-tighter leading-none">当场抓获！</h2>
              <p className="text-xl font-bold mb-4 uppercase">老板：你要是在这儿养鱼，就去财务领工资吧！</p>
              <div className="bg-red-50 p-6 border-4 border-red-700 mb-8 font-mono">
                <p className="text-red-700 font-black text-2xl animate-pulse">处罚结果：</p>
                <p className="text-4xl font-black mt-2">没收全部金币</p>
                <p className="text-lg mt-1 opacity-70">(- P {bossCaughtAlert.amount.toLocaleString()})</p>
              </div>
              <p className="text-sm opacity-60 mb-8">职场法则：老板出现前务必按【Tab】（或主屏幕伪装键）进入Excel伪装模式。</p>
              <button 
                onClick={() => setBossCaughtAlert(null)} 
                className="w-full bg-red-700 text-white py-5 text-xl font-black font-mono hover:bg-black transition-all uppercase tracking-widest shadow-[8px_8px_0px_0px_#141414] active:translate-x-1 active:translate-y-1 active:shadow-none"
              >
                我知道错了...
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- HUD --- */}
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 relative z-10">
        <div className="bg-white border-2 border-[#141414] p-4 flex items-center gap-4 shadow-[4px_4px_0px_0px_#141414] relative">
          <div className="w-12 h-12 bg-[#FF6321] text-white flex items-center justify-center border-2 border-[#141414] shrink-0"><User /></div>
          
          {shieldActive && (
            <motion.div 
              initial={{ scale: 0 }} 
              animate={{ scale: 1 }} 
              className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 border-2 border-[#141414] rounded-full flex items-center justify-center shadow-[2px_2px_0px_0px_#141414] z-20"
              title="免死金牌生效中"
            >
              <CheckCircle2 className="w-4 h-4 text-[#141414]" />
            </motion.div>
          )}

          <div className="flex-1 min-w-0">
            <h2 className="text-[10px] font-mono tracking-widest opacity-50 uppercase truncate">Lv.{level} {LEVELS.find(l => l.level === level)?.name}</h2>
            <div className="flex flex-col gap-2 mt-2">
              {/* Exp Bar */}
              <div>
                <p className="text-[9px] font-mono mb-0.5 opacity-70">经验值 (EXP)</p>
                <div className="h-1.5 w-full bg-gray-100 border border-[#141414] overflow-hidden">
                  <motion.div 
                    className="h-full bg-blue-500" 
                    animate={{ width: `${Math.min(100, (exp / (LEVELS.find(l => l.level === level)?.nextExp || 100)) * 100)}%` }} 
                  />
                </div>
              </div>
              
              {/* Energy Bar */}
              <div>
                <div className="flex justify-between items-end mb-0.5">
                  <p className="text-[9px] font-mono opacity-70">精力 (ENERGY)</p>
                  <p className="text-[10px] font-mono font-bold leading-none">{energy}/100</p>
                </div>
                <div className="h-1.5 w-full bg-gray-100 border border-[#141414] overflow-hidden">
                  <motion.div 
                    className="h-full bg-green-500" 
                    animate={{ width: `${energy}%` }} 
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white border-2 border-[#141414] p-4 flex items-center gap-4 shadow-[4px_4px_0px_0px_#141414]">
          <div className="w-12 h-12 bg-[#141414] text-white flex items-center justify-center border-2 border-[#141414]"><Zap /></div>
          <div>
            <h2 className="text-[10px] font-mono tracking-widest opacity-50 uppercase">摸鱼金币</h2>
            <p className="text-xl font-bold font-mono">P {points.toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-white border-2 border-[#141414] p-4 flex items-center gap-4 shadow-[4px_4px_0px_0px_#141414]">
          <div className="w-12 h-12 bg-red-50 text-red-600 flex items-center justify-center border-2 border-[#141414]"><AlertTriangle /></div>
          <div>
            <h2 className="text-[10px] font-mono tracking-widest opacity-50 uppercase">职场压力</h2>
            <p className="text-xl font-bold font-mono">{stress}</p>
          </div>
        </div>
      </div>

      {/* --- Task Sidebar --- */}
      {!isInitialPopupOpen && (
        <motion.div initial={{ x: -100 }} animate={{ x: 0 }} className="fixed left-8 top-1/3 z-20 w-56 bg-white border-2 border-[#141414] p-4 shadow-[6px_6px_0px_0px_#141414]">
          <h3 className="text-[10px] font-black uppercase mb-3 flex items-center gap-2 underline">当前任务</h3>
          <div className="space-y-3">
            {tasks.map(t => (
              <div key={t.id} className="text-[9px] font-mono">
                <div className={`flex justify-between mb-1 ${t.completed ? 'opacity-30 line-through' : ''}`}>
                  <span>{t.label}</span>
                  <span>{t.current}/{t.target}</span>
                </div>
                <div className="h-1 bg-gray-100"><motion.div className="h-full bg-green-500" animate={{ width: `${(t.current/t.target)*100}%` }} /></div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* --- Boss Bar (Lv.5+) --- */}
      {level >= 5 && isDisguised === 'none' && (
        <div className="fixed top-0 left-0 w-full h-1 bg-gray-200 z-[60]">
           <motion.div className="h-full bg-red-600 shadow-[0_0_10px_red]" animate={{ width: `${bossProgress}%` }} />
           {bossProgress > 90 && <div className="absolute top-2 right-4 text-[10px] font-mono text-red-600 animate-pulse font-black">老板正在靠近... 伪装！</div>}
        </div>
      )}

      {/* --- Chaos Indicator (Lv.9) --- */}
      {isChaosTime && (
         <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-40 pointer-events-none bg-red-900/10 mix-blend-overlay">
            <div className="absolute top-20 w-full text-center text-4xl font-black text-red-600 uppercase italic opacity-20 transform -rotate-12">IT SYSTEM FAILURE - CHAOS MODE</div>
         </motion.div>
      )}

      {/* --- Social View Overlay --- */}
      {view === 'colleagues' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[80] bg-[#141414] p-8 flex items-center justify-center">
            <div className="bg-white border-4 border-[#141414] w-full max-w-2xl p-6 shadow-[16px_16px_0px_0px_#FF6321]">
               <div className="flex justify-between items-center mb-8 border-b-4 border-[#141414] pb-4">
                  <h2 className="text-2xl font-black italic">楼层电梯：同事工位</h2>
                  <button onClick={() => setView('desk')} className="bg-[#141414] text-white px-4 py-2 font-mono">返回我的工位</button>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {fakeColleagues.map(col => (
                    <div key={col.id} className="border-2 border-[#141414] p-4 flex flex-col gap-4">
                       <div className="flex justify-between items-center">
                          <span className="font-bold">{col.name}</span>
                          {col.isAtToilet ? <span className="bg-blue-100 text-[10px] p-1">🚽 蹲坑中</span> : <span className="bg-green-100 text-[10px] p-1">💻 忙碌中</span>}
                       </div>
                       <div className="h-24 bg-gray-50 border border-dotted border-gray-400 flex items-center justify-center opacity-40">鱼缸锁定</div>
                       <button 
                         onClick={() => handleSteal(col.id)}
                         disabled={col.isAtToilet || !col.hasFragments}
                         className={`py-2 text-xs font-mono font-black border-2 border-[#141414] ${col.isAtToilet || !col.hasFragments ? 'opacity-20' : 'bg-yellow-400 hover:bg-yellow-500'}`}
                       >
                         {col.hasFragments ? '偷取下午茶碎片' : '碎片已被掏空'}
                       </button>
                    </div>
                  ))}
               </div>
               <div className="mt-8 text-xs font-mono opacity-50 italic uppercase">提示：集齐10张碎片可换抽奖机会。</div>
            </div>
        </motion.div>
      )}

      {/* --- Game Stage --- */}
      <div className="w-full max-w-4xl min-h-[50vh] relative flex items-center justify-center gap-8 px-4 flex-wrap">
        <motion.div 
          onClick={(e) => handleInteraction(e, 'desk')}
          className="relative w-full max-w-xl aspect-[4/3] bg-white border-4 border-[#141414] shadow-[12px_12px_0px_0px_#141414] overflow-hidden"
        >
          {/* Water Quality Indicator */}
          {level >= 2 && (
            <div className="absolute top-4 left-4 z-40 bg-white/80 border-2 border-[#141414] p-2 flex items-center gap-2 shadow-[2px_2px_0px_0px_#141414]">
              <div className="text-[10px] font-mono font-bold">水质: {waterQuality}%</div>
              {waterQuality < 50 && <AlertTriangle className="w-3 h-3 text-red-500 animate-pulse" />}
            </div>
          )}

          {/* Sell Button */}
          {fishGrowth >= 100 && (
            <motion.button 
              whileHover={{ scale: 1.1 }} onClick={(e) => { e.stopPropagation(); handleSellFish(); }}
              className="absolute top-4 right-4 z-40 bg-green-500 text-white border-2 border-[#141414] px-4 py-2 font-mono font-bold shadow-[4px_4px_0px_0px_#141414]"
            >
              出售成熟期草鱼!
            </motion.button>
          )}

          {/* Fish Cup */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
            <div 
              className="relative w-48 h-64 border-x-4 border-b-4 border-[#141414] rounded-b-[4rem] transition-colors duration-1000 overflow-hidden"
              style={{ backgroundColor: `rgba(139, 69, 19, ${(100 - waterQuality) / 150})` }}
            >
              {/* Fish */}
              <motion.div 
                animate={{ x: [0, 40, -40, 0], y: [0, -10, 10, 0], rotate: [0, 5, -5, 0] }}
                transition={{ repeat: Infinity, duration: isHyper ? 3 : 6 }}
                onClick={(e) => { e.stopPropagation(); handleInteraction(e, 'fish'); }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-12 bg-gray-100 border-2 border-[#141414] rounded-full flex items-center justify-between px-3 cursor-pointer"
              >
                <div className="w-3 h-3 border-2 border-[#141414] rounded-full bg-white relative">
                  <div className="absolute inset-0.5 bg-black rounded-full" />
                </div>
                {waterQuality < 50 && <div className="absolute -top-5 right-1 text-lg">💀</div>}
                <div className="w-6 h-6 border-l-2 border-[#141414] border-t-2 rotate-45 bg-gray-100 -ml-8" />
              </motion.div>

              {/* Koi Fish (Level 3+) */}
              {hasKoi && (
                <motion.div 
                  animate={{ x: [30, -30, 10, -10, 30], y: [10, -10, -5, 10, 10], rotate: [0, -10, 10, 0] }}
                  transition={{ repeat: Infinity, duration: 8 }}
                  onClick={(e) => { e.stopPropagation(); handleInteraction(e, 'koi'); }}
                  className={`absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-8 border-2 border-[#141414] rounded-full flex items-center justify-between px-2 cursor-pointer transition-opacity ${koiHatched ? 'opacity-100 bg-red-400' : 'opacity-40 bg-gray-300'}`}
                >
                  {!koiHatched ? <div className="text-[8px] w-full text-center font-bold">孵化...</div> : (
                    <>
                      <div className="w-2 h-2 border border-[#141414] rounded-full bg-white relative">
                        <div className="absolute inset-0.5 bg-black rounded-full" />
                      </div>
                      <div className="w-5 h-5 border-l-2 border-[#141414] border-t-2 rotate-45 bg-red-400 -ml-7" />
                    </>
                  )}
                </motion.div>
              )}

              {/* Ribbon Fish (Lv.6+) */}
              {hasRibbonFish && (
                <motion.div 
                  animate={isRibbonDashing ? { x: [-100, 100, -100, 50], y: [-50, 50, -50, 30], rotate: [0, 90, 180, 360] } : { y: [0, -20, 0] }}
                  transition={isRibbonDashing ? { repeat: 1, duration: 2 } : { repeat: Infinity, duration: 4 }}
                  onClick={(e) => { e.stopPropagation(); handleRibbonDash(); }}
                  className="absolute bottom-10 left-10 w-2 h-20 bg-slate-400 border border-slate-600 rounded-full cursor-pointer"
                />
              )}

              {/* Poos */}
              <AnimatePresence>
                {poos.map(p => (
                  <motion.div 
                    key={p.id} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                    onClick={(e) => collectPoo(p, e)}
                    className="absolute w-4 h-3 bg-amber-900 rounded-full cursor-pointer shadow-sm"
                    style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  />
                ))}
              </AnimatePresence>
            </div>
            
            {/* Growth Bar */}
            <div className="w-40 h-2 bg-gray-100 border-2 border-[#141414] mt-4 overflow-hidden">
               <motion.div className="h-full bg-[#FF6321]" animate={{ width: `${fishGrowth}%` }} />
            </div>
          </div>

          {/* Floating Stuff */}
          <AnimatePresence>
            {floatingText.map(f => (
              <motion.div 
                key={f.id} 
                initial={{ y: f.y, opacity: 1 }} 
                animate={{ y: f.y - 150, opacity: 0 }} 
                transition={{ duration: 2.5, ease: "easeOut" }}
                className={`fixed z-[150] pointer-events-none font-mono font-black ${f.color}`}
              >
                {f.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Tank 2 (The Lunch Box - Lv.4+) */}
        {isSecondTankUnlocked && (
           <motion.div 
             initial={{ scale: 0 }} animate={{ scale: 1 }}
             className="relative w-64 h-80 bg-white border-4 border-[#141414] shadow-[8px_8px_0px_0px_#FF6321] overflow-hidden flex flex-col items-center p-4"
           >
              <div className="text-[10px] font-mono font-black mb-2 uppercase border-b-2 border-black w-full text-center">饭盒改装缸 (No.2)</div>
              <div className="w-full h-48 border-2 border-[#141414] rounded-lg bg-blue-50/30 flex items-center justify-center relative overflow-hidden">
                 <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-1 bg-gray-400 rounded-full opacity-20" />
                 
                 {/* Second Tank Fish */}
                 <motion.div 
                  animate={{ x: [-10, 10, -10], y: [-5, 5, -5] }} transition={{ repeat: Infinity, duration: 4 }} 
                  className="text-2xl cursor-pointer z-10" 
                  onClick={(e) => {
                    setPoints(p => p + 10);
                    if (level === 4) updateTaskValue('two_tanks', 1);
                    if (level === 10 && isChaosTime) updateTask('exam_chaos');
                    addFloating("+10 金币", e.clientX, e.clientY);
                  }}
                 >🐟</motion.div>

                 {/* Tank 2 Poos */}
                 <AnimatePresence>
                    {poos2.map(p => (
                      <motion.div 
                        key={p.id} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                        onClick={(e) => collectPoo(p, e, 2)}
                        className="absolute w-4 h-3 bg-amber-700 rounded-full cursor-pointer shadow-sm z-20"
                        style={{ left: `${p.x}%`, top: `${p.y}%` }}
                      />
                    ))}
                 </AnimatePresence>
              </div>
              <div className="mt-4 text-[8px] font-mono opacity-50">状态：运行中</div>
           </motion.div>
        )}
      </div>

      {/* --- Actions --- */}
      <div className="mt-8 flex flex-wrap gap-4 justify-center relative z-10">
        <button onClick={() => setShowShop(true)} className="bg-[#FF6321] text-white border-4 border-[#141414] px-8 py-3 font-black font-mono shadow-[6px_6px_0px_0px_#141414] active:translate-y-1 transition-all">小卖部</button>
        {level >= 7 && <button onClick={() => setView('colleagues')} className="bg-[#141414] text-white border-4 border-[#141414] px-8 py-3 font-black font-mono shadow-[6px_6px_0px_0px_#FF6321] active:translate-y-1 transition-all">串门摸鱼</button>}
        {level >= 5 && (
          <button 
            onClick={toggleDisguise} 
            className="bg-green-500 text-white border-4 border-[#141414] px-8 py-3 font-black font-mono shadow-[6px_6px_0px_0px_#141414] active:translate-y-1 transition-all"
          >
            老板来了！(伪装)
          </button>
        )}
      </div>

      {/* --- Offer Letter --- */}
      <AnimatePresence>
        {isInitialPopupOpen && (
          <motion.div exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-[#141414]/95 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-white border-8 border-[#141414] max-w-lg p-10 shadow-[20px_20px_0px_0px_#FF6321]">
              <div className="text-center mb-8 border-b-4 border-[#141414] pb-6">
                <h1 className="text-5xl font-black italic tracking-tighter uppercase mb-2">录用通知书</h1>
                <p className="text-xs font-mono opacity-50 font-bold tracking-widest uppercase">Letter of Acceptance</p>
              </div>
              <p className="text-2xl font-black mb-6">恭喜你被录用了！</p>
              <p className="text-lg mb-10 leading-relaxed">
                经审核，你已成功加入本司。请立即前往 <span className="underline decoration-wavy underline-offset-4 decoration-[#FF6321] font-black">B3-茶水间隔断</span> 报到入职。
                <br /><br />
                <span className="text-sm opacity-60 italic">— “在这里，你可以发挥无限可能（指带薪摸鱼）。”</span>
              </p>
              <button 
                onClick={() => { setIsInitialPopupOpen(false); setTimeout(() => setIsGrayscale(false), 500); }}
                className="w-full bg-[#141414] text-white py-6 font-black font-mono text-2xl hover:bg-[#FF6321] transition-all transform hover:-translate-y-1 active:translate-y-0"
              >
                接 受 录 取
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- Disguise Overlays --- */}
      {isDisguised === 'excel' && (
        <div className="fixed inset-0 z-[100] bg-white overflow-auto font-sans p-0">
          <div className="bg-[#217346] text-white p-1 flex items-center justify-between text-xs px-4">
            <div className="flex gap-4">
              <span className="font-bold underline cursor-pointer" onClick={() => setIsDisguised('none')}>文件</span>
              <span>开始</span><span>插入</span><span>公式</span><span>数据</span>
            </div>
            <div className="font-mono">2024年Q3各部门考勤异常汇总.xlsx - Excel</div>
          </div>
          <div className="p-4">
            <div className="border border-gray-300">
               <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border p-1 w-10">序号</th>
                    <th className="border p-1">销售部业绩占比 (%)</th>
                    <th className="border p-1">状态</th>
                    <th className="border p-1 text-right">增长</th>
                  </tr>
                </thead>
                <tbody>
                  {[...Array(20)].map((_, i) => (
                    <tr key={i}>
                      <td className="border p-1 text-center bg-gray-50 flex items-center gap-1">
                        {i+1} {i === 0 && <span className="text-green-600">▾</span>}
                        {/* Tank 1 Comments (Rows 5-9) */}
                        {level >= 5 && i >= 4 && i <= 8 && poos[i - 4] && (
                           <div 
                             onClick={(e) => collectPoo(poos[i - 4], e as any)}
                             className="w-2 h-2 bg-amber-900 rounded-full cursor-pointer ml-auto"
                             title="单元格异常批注"
                           />
                        )}
                        {/* Tank 2 Comments (Rows 11-15) */}
                        {level >= 5 && i >= 10 && i <= 14 && poos2[i - 10] && (
                           <div 
                             onClick={(e) => collectPoo(poos2[i - 10], e as any, 2)}
                             className="w-2 h-2 bg-amber-700 rounded-full cursor-pointer ml-auto"
                             title="单元格补充批注"
                           />
                        )}
                      </td>
                      <td className="border p-1 relative overflow-hidden" onClick={(e) => handleInteraction(e, 'fish')}>
                        {i === 0 ? (
                           <div className="w-full h-4 bg-blue-100 flex items-center">
                             <div className="h-full bg-blue-500" style={{ width: `${fishGrowth}%` }} />
                           </div>
                        ) : '85.4%'}
                      </td>
                      <td className="border p-1 text-blue-600 underline">正常</td>
                      <td className="border p-1 text-right">{(Math.random()*100).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
               </table>
            </div>
          </div>
          <div className="fixed bottom-0 w-full bg-gray-100 border-t p-1 text-[10px] flex gap-4 px-4 overflow-hidden">
             <span className="text-green-800 font-bold">Sheet1</span>
             <span>Sheet2</span>
             <span className="ml-auto opacity-50 italic">最后同步时间: 14:32</span>
          </div>
        </div>
      )}

      {isDisguised === 'wps' && (
        <div className="fixed inset-0 z-[100] bg-white overflow-auto p-8 font-serif leading-loose text-[#333]">
           <div className="max-w-3xl mx-auto border p-12 shadow-sm min-h-screen relative" onDoubleClick={() => setIsDisguised('none')}>
              <h1 className="text-3xl font-bold text-center mb-10">关于落实Q4降本增效的会议纪要（最终修订版）</h1>
              <p className="mb-6">会议时间：2024年11月10日</p>
              <p className="mb-6">会议地点：第16会议室</p>
              <p className="mb-6">主要内容：</p>
              <p className="mb-6 indent-8">
                1. 各部门应严格控制办公资产，拟成立跨部门 <span className="bg-yellow-200 cursor-pointer" onClick={(e) => handleInteraction(e, 'fish')}>鱼塘养殖专班</span> 负责维护。
                为加强内部协同，建议在工位附近部署必要的 <del className="text-red-500">天天</del> <ins className="text-blue-500">摸鱼</ins> 监测点。
              </p>
              <p className="mb-6 indent-8">
                2. 对于考勤异常人员，应由行政部统一安排“锦鲤转发”宣讲会。
                <span className="border-b border-dashed border-red-500 cursor-pointer" onClick={(e) => handleInteraction(e, 'koi')}>点击此处进行转发</span> 保佑本季度不加班。
              </p>
              <div className="absolute top-10 right-10 text-xs opacity-20 rotate-12 pointer-events-none">机密文件 请勿泄露</div>
           </div>
        </div>
      )}
      <AnimatePresence>
        {showShop && (
          <motion.div className="fixed inset-0 z-50 bg-[#141414]/80 flex items-center justify-center p-4">
            <motion.div className="bg-white border-4 border-[#141414] w-full max-w-md max-h-[85vh] flex flex-col shadow-[12px_12px_0px_0px_#141414] overflow-hidden">
              <div className="p-4 border-b-4 border-[#141414] flex justify-between items-center shrink-0">
                <h3 className="font-mono font-black italic">公司自助贩卖机</h3>
                <button onClick={() => setShowShop(false)} className="w-10 h-10 border-2 border-[#141414] flex items-center justify-center hover:bg-red-500 transition-colors"><XCircle /></button>
              </div>
              <div className="p-4 space-y-4 overflow-y-auto custom-scrollbar">
                {SHOP_ITEMS.filter(i => i.unlockedAtLevel <= level).map(item => (
                  <div key={item.id} className="border-2 border-[#141414] p-4 flex flex-col gap-3">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 border-2 border-[#141414] bg-gray-50 flex items-center justify-center">{item.icon}</div>
                        <div><h4 className="font-bold text-sm">{item.name}</h4><p className="text-[10px] opacity-60">{item.description}</p></div>
                      </div>
                      <div className="font-mono font-bold text-[#FF6321]">P {item.price}</div>
                    </div>
                    <button 
                      onClick={() => buyItem(item)} disabled={points < item.price}
                      className={`w-full py-2 font-mono font-black text-xs border-2 border-[#141414] transition-all ${points >= item.price ? 'bg-[#141414] text-white' : 'opacity-30'}`}
                    >
                      {item.id === 'lucky_draw' ? '消耗 50 精力抽奖' : '购买并投喂/使用'}
                    </button>
                    {item.id === 'lucky_draw' && (
                      <button 
                        onClick={() => {
                          addFloating("广告加载中...", 400, 300, 'text-blue-400');
                          setTimeout(() => {
                            setHasKoi(true);
                            updateTask('hatch');
                            setTimeout(() => setKoiHatched(true), 5000);
                            addFloating("广告看完了！获得锦鲤鱼卵", 400, 300, 'text-yellow-500');
                          }, 3000); // 3s mock ad instead of 60s for demo
                        }}
                        className="w-full py-1 font-mono font-bold text-[8px] border border-dashed border-[#141414] hover:bg-gray-100 transition-all mt-1"
                      >
                       🎥 观看 60s 广告直接领鱼卵 (Mock)
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <div className="p-4 bg-gray-50 border-t-4 border-[#141414] text-right font-mono font-black shrink-0">余额: P {points.toLocaleString()}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
