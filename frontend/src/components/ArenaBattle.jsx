import { useEffect, useRef, useState } from 'react';
import { Shield, Trophy, Zap } from 'lucide-react';
import { getPetSpritePath } from '../lib/storage.js';
import {
  DEFAULT_EQUIPPED_MOVES,
  getMoveById,
  getOpponentMoves,
} from '../data/moves.js';

// Distinct glow style per move so ALL 3 equipped moves glow cleanly according to identity
function getMoveGlowStyle(moveId, disabled) {
  if (disabled) {
    return {
      background: '#111813',
      border: '1px solid rgba(255,255,255,0.08)',
      color: '#A4AEA5',
      boxShadow: 'none',
    };
  }

  switch (moveId) {
    case 'power_strike':
      return {
        background: 'linear-gradient(135deg, #B7FF00 0%, #92DB00 100%)',
        border: '1px solid #C8FF3A',
        color: '#101800',
        boxShadow: '0 0 18px rgba(183, 255, 0, 0.38)',
      };
    case 'swift_dash':
      return {
        background: 'linear-gradient(135deg, #163038 0%, #0E1F26 100%)',
        border: '1px solid rgba(90, 232, 255, 0.65)',
        color: '#E9FCFF',
        boxShadow: '0 0 16px rgba(90, 232, 255, 0.28)',
      };
    case 'guard':
      return {
        background: 'linear-gradient(135deg, #163322 0%, #0E2216 100%)',
        border: '1px solid rgba(74, 222, 128, 0.65)',
        color: '#E8FFF0',
        boxShadow: '0 0 16px rgba(74, 222, 128, 0.28)',
      };
    case 'deadlift_slam':
      return {
        background: 'linear-gradient(135deg, #3A2212 0%, #24140B 100%)',
        border: '1px solid rgba(255, 149, 64, 0.72)',
        color: '#FFF1E3',
        boxShadow: '0 0 18px rgba(255, 149, 64, 0.32)',
      };
    case 'preworkout_surge':
      return {
        background: 'linear-gradient(135deg, #B7FF00 0%, #7DE600 100%)',
        border: '1px solid #D3FF66',
        color: '#101800',
        boxShadow: '0 0 20px rgba(183, 255, 0, 0.42)',
      };
    case 'cardio_flurry':
      return {
        background: 'linear-gradient(135deg, #162E3D 0%, #0F1E2A 100%)',
        border: '1px solid rgba(96, 195, 255, 0.7)',
        color: '#EAF6FF',
        boxShadow: '0 0 16px rgba(96, 195, 255, 0.3)',
      };
    case 'iron_spotter':
      return {
        background: 'linear-gradient(135deg, #2D2C16 0%, #1C1C0E 100%)',
        border: '1px solid rgba(250, 204, 21, 0.65)',
        color: '#FFFBEB',
        boxShadow: '0 0 16px rgba(250, 204, 21, 0.28)',
      };
    case 'protein_drain':
      return {
        background: 'linear-gradient(135deg, #153425 0%, #0E2118 100%)',
        border: '1px solid rgba(52, 211, 153, 0.7)',
        color: '#E6FFF5',
        boxShadow: '0 0 16px rgba(52, 211, 153, 0.3)',
      };
    case 'pr_roar':
      return {
        background: 'linear-gradient(135deg, #331B2E 0%, #20111D 100%)',
        border: '1px solid rgba(244, 114, 182, 0.65)',
        color: '#FFF0F7',
        boxShadow: '0 0 16px rgba(244, 114, 182, 0.28)',
      };
    default:
      return {
        background: 'linear-gradient(135deg, #1B291D 0%, #121C14 100%)',
        border: '1px solid rgba(183, 255, 0, 0.55)',
        color: '#F4F7F2',
        boxShadow: '0 0 14px rgba(183, 255, 0, 0.24)',
      };
  }
}

export function ArenaBattle({
  playerPet,
  equippedMoves = DEFAULT_EQUIPPED_MOVES,
  opponent,
  onFinish,
  onExit,
}) {
  const playerMaxHp = playerPet.stats.hp;
  const oppMaxHp = opponent.hp;

  const [playerHp, setPlayerHp] = useState(playerMaxHp);
  const [oppHp, setOppHp] = useState(oppMaxHp);

  const [playerGuard, setPlayerGuard] = useState(false);
  const [oppGuard, setOppGuard] = useState(false);
  const [playerReflect, setPlayerReflect] = useState(false);
  const [oppReflect, setOppReflect] = useState(false);

  const [playerPwrBuffTurns, setPlayerPwrBuffTurns] = useState(0);
  const [playerAgiBuffTurns, setPlayerAgiBuffTurns] = useState(0);
  const [playerPwrDebuffTurns, setPlayerPwrDebuffTurns] = useState(0);

  const [oppPwrBuffTurns, setOppPwrBuffTurns] = useState(0);
  const [oppAgiBuffTurns, setOppAgiBuffTurns] = useState(0);
  const [oppPwrDebuffTurns, setOppPwrDebuffTurns] = useState(0);

  const [cooldowns, setCooldowns] = useState({});

  const [stageShake, setStageShake] = useState(false);
  const [playerAnim, setPlayerAnim] = useState('');
  const [oppAnim, setOppAnim] = useState('');
  // Dedicated visual effect state: { moveId, side: 'player' | 'opp', key }
  const [activeFx, setActiveFx] = useState(null);
  const [playerFloats, setPlayerFloats] = useState([]);
  const [oppFloats, setOppFloats] = useState([]);

  function getEffectivePlayerStats(
    pBuff = playerPwrBuffTurns,
    aBuff = playerAgiBuffTurns,
    pDebuff = playerPwrDebuffTurns,
  ) {
    let pwr = playerPet.stats.power;
    let agi = playerPet.stats.agility ?? playerPet.stats.speed ?? 15;
    if (pBuff > 0) pwr *= 1.35;
    if (pDebuff > 0) pwr *= 0.75;
    if (aBuff > 0) agi *= 1.35;
    return { power: Math.round(pwr), agility: Math.round(agi) };
  }

  function getEffectiveOppStats(
    pBuff = oppPwrBuffTurns,
    aBuff = oppAgiBuffTurns,
    pDebuff = oppPwrDebuffTurns,
  ) {
    let pwr = opponent.power;
    let agi = opponent.agility;
    if (pBuff > 0) pwr *= 1.35;
    if (pDebuff > 0) pwr *= 0.75;
    if (aBuff > 0) agi *= 1.35;
    return { power: Math.round(pwr), agility: Math.round(agi) };
  }

  const playerGoesFirst =
    (playerPet.stats.agility ?? playerPet.stats.speed ?? 15) >= opponent.agility;

  const [turn, setTurn] = useState(playerGoesFirst ? 'player' : 'opponent');
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState(`What will ${playerPet.name} do?`);
  const [outcome, setOutcome] = useState(null);
  const timerRef = useRef([]);

  useEffect(() => {
    return () => {
      timerRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  function schedule(fn, ms) {
    const id = window.setTimeout(fn, ms);
    timerRef.current.push(id);
  }

  function triggerFx(moveId, side, duration = 620) {
    const key = Date.now() + Math.random();
    setActiveFx({ moveId, side, key });
    schedule(() => {
      setActiveFx((curr) => (curr?.key === key ? null : curr));
    }, duration);
  }

  function pushFloat(side, text, tone = 'damage', offsetY = 0) {
    const payload = { id: Date.now() + Math.random(), text, tone, offsetY };
    const setter = side === 'player' ? setPlayerFloats : setOppFloats;
    setter((prev) => [...prev.slice(-3), payload]);
    schedule(() => {
      setter((prev) => prev.filter((item) => item.id !== payload.id));
    }, 980);
  }

  function triggerShake() {
    setStageShake(false);
    window.requestAnimationFrame(() => {
      setStageShake(true);
      schedule(() => setStageShake(false), 360);
    });
  }

  function beginPlayerTurn() {
    setCooldowns((prev) => {
      const next = {};
      for (const [k, v] of Object.entries(prev)) {
        if (v > 1) next[k] = v - 1;
      }
      return next;
    });
    setPlayerPwrBuffTurns((v) => Math.max(0, v - 1));
    setPlayerAgiBuffTurns((v) => Math.max(0, v - 1));
    setPlayerPwrDebuffTurns((v) => Math.max(0, v - 1));
    setTurn('player');
    setLog(`What will ${playerPet.name} do?`);
    setBusy(false);
  }

  function applyIncomingDamage({
    attackerSide,
    defenderSide,
    rawDamage,
    currentDefHp,
    defGuard,
    defReflect,
    currentAtkHp,
    crit = false,
    moveName,
    attackerName,
    defenderName,
    onDone,
  }) {
    let finalDmg = Math.max(2, Math.round(rawDamage));
    let reflected = 0;

    if (defReflect) {
      reflected = Math.max(3, Math.round(finalDmg * 0.4));
      finalDmg = Math.max(2, Math.round(finalDmg * 0.4));
    } else if (defGuard) {
      finalDmg = Math.max(2, Math.round(finalDmg * 0.5));
    }

    const nextDefHp = Math.max(0, currentDefHp - finalDmg);
    if (defenderSide === 'player') {
      setPlayerHp(nextDefHp);
      setPlayerGuard(false);
      setPlayerReflect(false);
      setPlayerAnim('anim-battle-hit');
    } else {
      setOppHp(nextDefHp);
      setOppGuard(false);
      setOppReflect(false);
      setOppAnim('anim-battle-hit');
    }

    pushFloat(
      defenderSide,
      crit ? `-${finalDmg} CRIT!` : `-${finalDmg} HP`,
      crit ? 'crit' : 'damage',
    );

    let nextAtkHp = currentAtkHp;
    if (reflected > 0) {
      nextAtkHp = Math.max(0, currentAtkHp - reflected);
      if (attackerSide === 'player') setPlayerHp(nextAtkHp);
      else setOppHp(nextAtkHp);
      pushFloat(attackerSide, `-${reflected} REFLECT`, 'crit', 18);
      setLog(`${defenderName}'s Spotter cut ${moveName} & reflected ${reflected} HP!`);
    } else {
      setLog(
        `${attackerName} used ${moveName} for ${finalDmg}${crit ? ' — CRIT!' : ' HP.'}`,
      );
    }

    schedule(() => {
      onDone({ nextDefHp, nextAtkHp, finalDmg, reflected });
    }, 520);
  }

  function runMove({
    moveId,
    attackerSide,
    currentAtkHp,
    currentDefHp,
    atkMaxHp,
    defGuard,
    defReflect,
    atkStats,
    defStats,
    attackerName,
    defenderName,
    onAfterMove,
  }) {
    const defenderSide = attackerSide === 'player' ? 'opp' : 'player';
    const isPlayer = attackerSide === 'player';
    const lungeClass = isPlayer ? 'anim-lunge-right' : 'anim-lunge-left';
    const slamClass = isPlayer ? 'anim-slam-right' : 'anim-slam-left';
    const flurryClass = isPlayer ? 'anim-flurry-right' : 'anim-flurry-left';
    const setAtkAnim = isPlayer ? setPlayerAnim : setOppAnim;
    const setDefAnim = isPlayer ? setOppAnim : setPlayerAnim;
    const setAtkHp = isPlayer ? setPlayerHp : setOppHp;

    // 1. Guard & Recover — Emerald dome shield + heal ring
    if (moveId === 'guard') {
      const heal = Math.round(atkMaxHp * 0.18);
      const nextAtkHp = Math.min(atkMaxHp, currentAtkHp + heal);
      setAtkHp(nextAtkHp);
      if (isPlayer) setPlayerGuard(true);
      else setOppGuard(true);
      setAtkAnim('anim-guard-aura');
      triggerFx('guard', attackerSide, 680);
      pushFloat(attackerSide, `+${heal} HP`, 'heal');
      setLog(`${attackerName} raised Guard & recovered +${heal} HP.`);
      schedule(() => {
        setAtkAnim('');
        onAfterMove({ nextAtkHp, nextDefHp: currentDefHp });
      }, 700);
      return;
    }

    // 2. Iron Spotter — Golden metallic shield flash
    if (moveId === 'iron_spotter') {
      if (isPlayer) setPlayerReflect(true);
      else setOppReflect(true);
      setAtkAnim('anim-spotter-shield');
      triggerFx('iron_spotter', attackerSide, 660);
      pushFloat(attackerSide, 'SPOTTER READY', 'gold');
      setLog(`${attackerName} called Iron Spotter (-60% dmg, 40% reflect).`);
      schedule(() => {
        setAtkAnim('');
        onAfterMove({ nextAtkHp: currentAtkHp, nextDefHp: currentDefHp });
      }, 700);
      return;
    }

    // 3. Pre-Workout Surge — Electric lime energy pillar
    if (moveId === 'preworkout_surge') {
      if (isPlayer) {
        setPlayerPwrBuffTurns(3);
        setPlayerAgiBuffTurns(3);
      } else {
        setOppPwrBuffTurns(2);
        setOppAgiBuffTurns(2);
      }
      setAtkAnim('anim-surge-aura');
      triggerFx('preworkout_surge', attackerSide, 680);
      pushFloat(attackerSide, '+35% PWR/AGI', 'heal');
      setLog(`${attackerName} surged! +35% PWR & AGI for 2 turns.`);
      schedule(() => {
        setAtkAnim('');
        onAfterMove({ nextAtkHp: currentAtkHp, nextDefHp: currentDefHp });
      }, 740);
      return;
    }

    // 4. Cardio Flurry — 3 rapid micro-lunges + 3 burst rings + stacked numbers
    if (moveId === 'cardio_flurry') {
      let runningDefHp = currentDefHp;
      let totalDmg = 0;

      const doHit = (hitIndex) => {
        setAtkAnim(flurryClass);
        triggerFx('cardio_flurry', defenderSide, 280);
        const crit = Math.random() < 0.25;
        let hitDmg = Math.max(
          2,
          Math.round(atkStats.power * 0.1 + atkStats.agility * 0.45 * (0.9 + Math.random() * 0.2)),
        );
        if (crit) hitDmg = Math.round(hitDmg * 1.3);
        if (defGuard && hitIndex === 0) hitDmg = Math.max(1, Math.round(hitDmg * 0.5));
        if (defReflect && hitIndex === 0) hitDmg = Math.max(1, Math.round(hitDmg * 0.4));

        totalDmg += hitDmg;
        runningDefHp = Math.max(0, runningDefHp - hitDmg);

        schedule(() => {
          setAtkAnim('');
          setDefAnim('anim-battle-hit');
          if (defenderSide === 'player') {
            setPlayerHp(runningDefHp);
            setPlayerGuard(false);
            setPlayerReflect(false);
          } else {
            setOppHp(runningDefHp);
            setOppGuard(false);
            setOppReflect(false);
          }
          pushFloat(
            defenderSide,
            crit ? `-${hitDmg}!` : `-${hitDmg}`,
            crit ? 'cyan' : 'damage',
            hitIndex * 18,
          );

          schedule(() => {
            setDefAnim('');
            if (hitIndex < 2 && runningDefHp > 0) {
              doHit(hitIndex + 1);
            } else {
              setLog(`${attackerName}'s Cardio Flurry landed 3 hits (${totalDmg} HP)!`);
              onAfterMove({ nextAtkHp: currentAtkHp, nextDefHp: runningDefHp });
            }
          }, 190);
        }, 120);
      };

      doHit(0);
      return;
    }

    // 5. Deadlift Slam — High jump + orange shockwave impact ring + screen shake + recoil
    if (moveId === 'deadlift_slam') {
      setAtkAnim(slamClass);
      schedule(() => {
        triggerShake();
        triggerFx('deadlift_slam', defenderSide, 500);
        const crit = Math.random() < Math.min(0.24, 0.08 + atkStats.agility * 0.002);
        const raw = atkStats.power * 1.8 * (0.94 + Math.random() * 0.14) * (crit ? 1.3 : 1);
        const recoil = Math.max(4, Math.round(atkMaxHp * 0.1));

        applyIncomingDamage({
          attackerSide,
          defenderSide,
          rawDamage: raw,
          currentDefHp,
          defGuard,
          defReflect,
          currentAtkHp,
          crit,
          moveName: 'Deadlift Slam',
          attackerName,
          defenderName,
          onDone: ({ nextDefHp, nextAtkHp: postReflectHp }) => {
            const afterRecoil = Math.max(1, postReflectHp - recoil);
            setAtkHp(afterRecoil);
            pushFloat(attackerSide, `-${recoil} RECOIL`, 'orange', 22);
            setAtkAnim('');
            setDefAnim('');
            onAfterMove({ nextAtkHp: afterRecoil, nextDefHp });
          },
        });
      }, 280);
      return;
    }

    // 6. Protein Drain — Damage hit + emerald siphoning orb + floating heal
    if (moveId === 'protein_drain') {
      setAtkAnim(lungeClass);
      triggerFx('protein_drain', attackerSide, 540);
      schedule(() => {
        const raw = atkStats.power * 1.0 * (0.92 + Math.random() * 0.16);
        applyIncomingDamage({
          attackerSide,
          defenderSide,
          rawDamage: raw,
          currentDefHp,
          defGuard,
          defReflect,
          currentAtkHp,
          moveName: 'Protein Drain',
          attackerName,
          defenderName,
          onDone: ({ nextDefHp, nextAtkHp: postReflectHp, finalDmg }) => {
            const heal = Math.max(3, Math.round(finalDmg * 0.5));
            const healedHp = Math.min(atkMaxHp, postReflectHp + heal);
            setAtkHp(healedHp);
            pushFloat(attackerSide, `+${heal} HP`, 'heal', 18);
            setLog(`${attackerName} drained ${finalDmg} HP & healed +${heal}!`);
            setAtkAnim('');
            setDefAnim('');
            onAfterMove({ nextAtkHp: healedHp, nextDefHp });
          },
        });
      }, 220);
      return;
    }

    // 7. PR Roar — Expanding pink-rose shockwave rings + -25% PWR debuff
    if (moveId === 'pr_roar') {
      triggerFx('pr_roar', attackerSide, 680);
      triggerShake();
      const raw = atkStats.power * 0.5 * (0.92 + Math.random() * 0.16);
      applyIncomingDamage({
        attackerSide,
        defenderSide,
        rawDamage: raw,
        currentDefHp,
        defGuard,
        defReflect,
        currentAtkHp,
        moveName: 'PR Roar',
        attackerName,
        defenderName,
        onDone: ({ nextDefHp, nextAtkHp }) => {
          if (isPlayer) setOppPwrDebuffTurns(2);
          else setPlayerPwrDebuffTurns(2);
          pushFloat(defenderSide, '-25% PWR', 'rose', 20);
          setLog(`${attackerName}'s PR Roar cut ${defenderName}'s PWR by 25%!`);
          setAtkAnim('');
          setDefAnim('');
          onAfterMove({ nextAtkHp, nextDefHp });
        },
      });
      return;
    }

    // 8. Swift Dash — Fast cyan dash streak slicing across target
    if (moveId === 'swift_dash') {
      setAtkAnim(lungeClass);
      triggerFx('swift_dash', defenderSide, 420);
      schedule(() => {
        const critChance = Math.min(0.36, 0.14 + atkStats.agility * 0.004);
        const crit = Math.random() < critChance;
        const raw =
          (atkStats.agility * 0.65 + atkStats.power * 0.6) *
          (0.92 + Math.random() * 0.16) *
          (crit ? 1.3 : 1);

        applyIncomingDamage({
          attackerSide,
          defenderSide,
          rawDamage: raw,
          currentDefHp,
          defGuard,
          defReflect,
          currentAtkHp,
          crit,
          moveName: 'Swift Dash',
          attackerName,
          defenderName,
          onDone: ({ nextDefHp, nextAtkHp }) => {
            setAtkAnim('');
            setDefAnim('');
            onAfterMove({ nextAtkHp, nextDefHp });
          },
        });
      }, 220);
      return;
    }

    // 9. Power Strike — Diagonal lime slash arc + heavy impact
    setAtkAnim(lungeClass);
    schedule(() => {
      const dodgeChance = Math.min(
        0.28,
        Math.max(0.06, (defStats.agility - atkStats.agility) * 0.008 + 0.08),
      );
      if (Math.random() < dodgeChance) {
        pushFloat(defenderSide, 'DODGED!', 'cyan');
        setLog(`${defenderName} dodged ${attackerName}'s Power Strike!`);
        schedule(() => {
          setAtkAnim('');
          onAfterMove({ nextAtkHp: currentAtkHp, nextDefHp: currentDefHp });
        }, 560);
        return;
      }

      triggerFx('power_strike', defenderSide, 420);
      const crit = Math.random() < Math.min(0.22, 0.06 + atkStats.agility * 0.002);
      const raw = atkStats.power * 1.3 * (0.9 + Math.random() * 0.2) * (crit ? 1.35 : 1);

      applyIncomingDamage({
        attackerSide,
        defenderSide,
        rawDamage: raw,
        currentDefHp,
        defGuard,
        defReflect,
        currentAtkHp,
        crit,
        moveName: 'Power Strike',
        attackerName,
        defenderName,
        onDone: ({ nextDefHp, nextAtkHp }) => {
          setAtkAnim('');
          setDefAnim('');
          onAfterMove({ nextAtkHp, nextDefHp });
        },
      });
    }, 220);
  }

  function runOpponentTurn(currPlayerHp, currOppHp, currPlayerGuard, currPlayerReflect) {
    setBusy(true);
    setOppPwrBuffTurns((v) => Math.max(0, v - 1));
    setOppAgiBuffTurns((v) => Math.max(0, v - 1));
    setOppPwrDebuffTurns((v) => Math.max(0, v - 1));

    schedule(() => {
      const oppPool = getOpponentMoves(opponent.level);
      let chosen = oppPool[Math.floor(Math.random() * oppPool.length)];
      if (currOppHp < oppMaxHp * 0.42 && Math.random() < 0.35) {
        chosen = 'guard';
      }

      runMove({
        moveId: chosen,
        attackerSide: 'opp',
        currentAtkHp: currOppHp,
        currentDefHp: currPlayerHp,
        atkMaxHp: oppMaxHp,
        defGuard: currPlayerGuard,
        defReflect: currPlayerReflect,
        atkStats: getEffectiveOppStats(),
        defStats: getEffectivePlayerStats(),
        attackerName: opponent.cat_name,
        defenderName: playerPet.name,
        onAfterMove: ({ nextAtkHp, nextDefHp }) => {
          if (nextDefHp <= 0) {
            setOutcome('loss');
            setBusy(false);
            return;
          }
          if (nextAtkHp <= 0) {
            setOutcome('win');
            setBusy(false);
            return;
          }
          schedule(() => {
            beginPlayerTurn();
          }, 560);
        },
      });
    }, 480);
  }

  useEffect(() => {
    if (!playerGoesFirst && !outcome) {
      setLog(`${opponent.cat_name} has higher Agility — strikes first!`);
      runOpponentTurn(playerMaxHp, oppMaxHp, false, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handlePlayerMove(move) {
    if (busy || turn !== 'player' || outcome) return;
    if ((cooldowns[move.id] || 0) > 0) return;

    setBusy(true);
    if (move.cooldown > 0) {
      setCooldowns((prev) => ({ ...prev, [move.id]: move.cooldown + 1 }));
    }

    runMove({
      moveId: move.id,
      attackerSide: 'player',
      currentAtkHp: playerHp,
      currentDefHp: oppHp,
      atkMaxHp: playerMaxHp,
      defGuard: oppGuard,
      defReflect: oppReflect,
      atkStats: getEffectivePlayerStats(),
      defStats: getEffectiveOppStats(),
      attackerName: playerPet.name,
      defenderName: opponent.cat_name,
      onAfterMove: ({ nextAtkHp, nextDefHp }) => {
        if (nextDefHp <= 0) {
          setOutcome('win');
          setBusy(false);
          return;
        }
        if (nextAtkHp <= 0) {
          setOutcome('loss');
          setBusy(false);
          return;
        }
        const nextGuard = move.id === 'guard';
        const nextReflect = move.id === 'iron_spotter';
        setTurn('opponent');
        schedule(() => {
          runOpponentTurn(nextAtkHp, nextDefHp, nextGuard, nextReflect);
        }, 420);
      },
    });
  }

  function renderSideFx(side) {
    if (!activeFx || activeFx.side !== side) return null;
    switch (activeFx.moveId) {
      case 'power_strike':
        return (
          <div
            key={activeFx.key}
            className="anim-slash-arc pointer-events-none absolute inset-x-0 top-12 z-20 mx-auto h-2 w-28 rounded-full bg-[#B7FF00] shadow-[0_0_18px_#B7FF00]"
          />
        );
      case 'swift_dash':
        return (
          <div
            key={activeFx.key}
            className="anim-dash-streak pointer-events-none absolute inset-x-0 top-14 z-20 mx-auto flex flex-col gap-2"
          >
            <span className="h-1 w-24 rounded-full bg-[#5AE8FF] shadow-[0_0_14px_#5AE8FF]" />
            <span className="ml-6 h-0.5 w-20 rounded-full bg-[#B7FF00] shadow-[0_0_10px_#B7FF00]" />
          </div>
        );
      case 'guard':
        return (
          <div
            key={activeFx.key}
            className="anim-guard-dome pointer-events-none absolute inset-2 z-20 rounded-full border-2 border-[#4ADE80] bg-[#4ADE80]/12 shadow-[0_0_24px_rgba(74,222,128,0.45)]"
          />
        );
      case 'iron_spotter':
        return (
          <div
            key={activeFx.key}
            className="anim-guard-dome pointer-events-none absolute inset-1 z-20 rounded-full border-[3px] border-[#FACC15] bg-[#FACC15]/10 shadow-[0_0_24px_rgba(250,204,21,0.45)]"
          />
        );
      case 'deadlift_slam':
        return (
          <div
            key={activeFx.key}
            className="anim-slam-ring pointer-events-none absolute bottom-4 left-1/2 z-20 h-16 w-28 -translate-x-1/2 rounded-[50%] border border-[#FF9540] shadow-[0_0_20px_rgba(255,149,64,0.65)]"
          />
        );
      case 'preworkout_surge':
        return (
          <div
            key={activeFx.key}
            className="anim-surge-pillar pointer-events-none absolute inset-x-6 bottom-6 z-0 h-32 rounded-t-full bg-gradient-to-t from-[#B7FF00]/45 via-[#B7FF00]/18 to-transparent blur-[4px]"
          />
        );
      case 'cardio_flurry':
        return (
          <div
            key={activeFx.key}
            className="anim-flurry-burst pointer-events-none absolute top-8 left-1/2 z-20 h-16 w-16 -translate-x-1/2 rounded-full border-2 border-[#60C3FF] shadow-[0_0_16px_rgba(96,195,255,0.6)]"
          />
        );
      case 'protein_drain':
        return (
          <div
            key={activeFx.key}
            className={`pointer-events-none absolute top-14 left-1/2 z-20 h-5 w-5 -translate-x-1/2 rounded-full bg-[#34D399] shadow-[0_0_18px_#34D399] ${
              side === 'player' ? 'anim-drain-to-player' : 'anim-drain-to-opp'
            }`}
          />
        );
      case 'pr_roar':
        return (
          <div
            key={activeFx.key}
            className="pointer-events-none absolute top-10 left-1/2 z-20 -translate-x-1/2"
          >
            <div className="anim-roar-wave h-24 w-24 rounded-full border-2 border-[#F472B6] shadow-[0_0_18px_rgba(244,114,182,0.55)]" />
          </div>
        );
      default:
        return null;
    }
  }

  function getFloatColor(tone) {
    if (tone === 'heal') return '#4ADE80';
    if (tone === 'cyan') return '#5AE8FF';
    if (tone === 'gold') return '#FACC15';
    if (tone === 'orange') return '#FF9540';
    if (tone === 'rose') return '#F472B6';
    if (tone === 'crit') return '#B7FF00';
    return '#F4F7F2';
  }

  const playerHpPct = Math.max(0, Math.min(100, (playerHp / Math.max(1, playerMaxHp)) * 100));
  const oppHpPct = Math.max(0, Math.min(100, (oppHp / Math.max(1, oppMaxHp)) * 100));
  const activeMoves = equippedMoves.slice(0, 3).map((id) => getMoveById(id));

  const pStats = getEffectivePlayerStats();
  const oStats = getEffectiveOppStats();

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center bg-[#050706] min-[520px]:absolute min-[520px]:rounded-[36px]"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`flex h-full w-full max-w-[420px] flex-col justify-between overflow-hidden bg-[#050706] min-[520px]:rounded-[36px] select-none ${
          stageShake ? 'anim-stage-shake' : ''
        }`}
      >
        {/* 1. ATMOSPHERIC DIAGONAL ARENA STAGE (~65% height) */}
        <section
          className="relative flex h-[65%] w-full flex-col justify-between overflow-hidden px-4 pt-4 pb-2"
          style={{
            background:
              'radial-gradient(ellipse 75% 42% at 50% 12%, rgba(16, 26, 16, 0.9) 0%, transparent 70%), linear-gradient(180deg, #050706 0%, #0C150E 52%, #142216 100%)',
          }}
        >
          {/* Top-Right FIRST STRIKE Pill */}
          <div className="z-20 flex items-center justify-end">
            {playerGoesFirst ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#B7FF00] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#B7FF00] leading-none">
                <Zap size={10} strokeWidth={2.2} />
                <span>First Strike</span>
              </span>
            ) : (
              <span className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#A4AEA5] leading-none">
                Opponent First
              </span>
            )}
          </div>

          {/* UPPER ROW: Opponent HUD (Left) + Opponent Cat on Disc (Right) */}
          <div className="relative z-10 mt-1 flex items-start justify-between">
            <div className="hud-notch-right relative w-[180px] shrink-0 rounded-[14px] border border-white/[0.14] bg-gradient-to-b from-[#0E1410] to-[#151F16] px-3 py-2.5">
              <div className="mb-1.5 flex items-baseline justify-between gap-1">
                <span className="truncate text-[13px] font-bold uppercase tracking-wide text-[#F4F7F2]">
                  {opponent.cat_name}
                </span>
                <span className="tabular shrink-0 text-[12px] font-medium text-[#A4AEA5]">
                  Lv {opponent.level}
                </span>
              </div>
              <div className="mb-1.5 h-[10px] w-full overflow-hidden rounded-full border border-white/10 bg-[#050706]/90">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${oppHpPct}%`,
                    backgroundColor: oppHpPct > 28 ? '#B7FF00' : '#ff8c7a',
                  }}
                />
              </div>
              <div className="tabular flex items-center justify-between text-[11px] text-[#A4AEA5]">
                <span>
                  AGI {oStats.agility} · PWR {oStats.power}
                </span>
                <span className="font-medium text-[#F4F7F2]">
                  {oppHp}/{oppMaxHp}
                </span>
              </div>
              {(oppPwrDebuffTurns > 0 || oppGuard || oppReflect) && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {oppPwrDebuffTurns > 0 && (
                    <span className="rounded bg-[#ff8c7a]/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-[#ffb4ab]">
                      -25% PWR
                    </span>
                  )}
                  {(oppGuard || oppReflect) && (
                    <span className="rounded bg-[#B7FF00]/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-[#B7FF00]">
                      {oppReflect ? 'SPOTTER' : 'GUARD'}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="relative -mt-3 mr-0.5 flex h-[168px] w-[168px] flex-col items-center justify-end">
              {oppFloats.map((f) => (
                <div
                  key={f.id}
                  style={{
                    top: `${-4 + f.offsetY}px`,
                    color: getFloatColor(f.tone),
                    borderColor: `${getFloatColor(f.tone)}66`,
                  }}
                  className="anim-float-up pointer-events-none absolute right-1 z-30 whitespace-nowrap rounded-full border bg-[#0E1410]/95 px-2.5 py-0.5 text-[11px] font-bold tabular"
                >
                  {f.text}
                </div>
              ))}

              {renderSideFx('opp')}

              <div className={`relative z-10 -mb-6 h-[132px] w-[132px] ${oppAnim}`}>
                <img
                  src={getPetSpritePath(opponent.level)}
                  alt={opponent.cat_name}
                  className="arena-cat-blend h-full w-full object-cover"
                  style={{ transform: 'scale(-1.42, 1.42)' }}
                />
              </div>

              <div className="relative flex h-[44px] w-[156px] items-center justify-center">
                <div className="absolute inset-0 translate-y-1.5 rounded-[50%] bg-[#050706]/75 blur-[2px]" />
                <div className="relative flex h-full w-full items-center justify-center rounded-[50%] border border-white/15 bg-gradient-to-b from-[#1E2B20]/80 to-[#090F0A]/95">
                  <div className="h-[72%] w-[82%] rounded-[50%] border border-[#B7FF00]/25 bg-[#0E1410]/50" />
                </div>
              </div>
            </div>
          </div>

          {/* LOWER ROW: Player Cat BIG on Wider Disc (Left) + Player HUD (Right) */}
          <div className="relative z-10 mt-auto flex items-end justify-between pb-1">
            <div className="relative -ml-2 flex h-[212px] w-[192px] flex-col items-center justify-end">
              {playerFloats.map((f) => (
                <div
                  key={f.id}
                  style={{
                    top: `${f.offsetY}px`,
                    color: getFloatColor(f.tone),
                    borderColor: `${getFloatColor(f.tone)}66`,
                  }}
                  className="anim-float-up pointer-events-none absolute left-3 z-30 whitespace-nowrap rounded-full border bg-[#0E1410]/95 px-2.5 py-0.5 text-[11px] font-bold tabular"
                >
                  {f.text}
                </div>
              ))}

              {renderSideFx('player')}

              <div className={`relative z-10 -mb-8 h-[172px] w-[172px] ${playerAnim}`}>
                <img
                  src={getPetSpritePath(playerPet.level)}
                  alt={playerPet.name}
                  className="arena-cat-blend h-full w-full scale-[1.45] object-cover"
                />
              </div>

              <div className="relative flex h-[52px] w-[184px] items-center justify-center">
                <div className="absolute inset-0 translate-y-2 rounded-[50%] bg-[#050706]/85 blur-[3px]" />
                <div className="relative flex h-full w-full items-center justify-center rounded-[50%] border border-white/18 bg-gradient-to-b from-[#213023]/85 to-[#090E0A]/95">
                  <div className="h-[72%] w-[84%] rounded-[50%] border border-[#B7FF00]/30 bg-[#0E1410]/55" />
                </div>
              </div>
            </div>

            <div className="hud-notch-left relative mb-4 w-[176px] shrink-0 rounded-[14px] border border-white/[0.14] bg-gradient-to-b from-[#0E1410] to-[#151F16] px-3 py-2.5">
              <div className="mb-1.5 flex items-baseline justify-between gap-1">
                <span className="truncate text-[13px] font-bold uppercase tracking-wide text-[#F4F7F2]">
                  {playerPet.name}
                </span>
                <span className="tabular shrink-0 text-[12px] font-medium text-[#A4AEA5]">
                  Lv {playerPet.level}
                </span>
              </div>
              <div className="mb-1.5 h-[10px] w-full overflow-hidden rounded-full border border-white/10 bg-[#050706]/90">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${playerHpPct}%`,
                    backgroundColor: playerHpPct > 28 ? '#B7FF00' : '#ff8c7a',
                  }}
                />
              </div>
              <div className="tabular flex items-center justify-between text-[11px] text-[#A4AEA5]">
                <span>
                  AGI {pStats.agility} · PWR {pStats.power}
                </span>
                <span className="font-medium text-[#F4F7F2]">
                  {playerHp}/{playerMaxHp}
                </span>
              </div>
              {(playerPwrBuffTurns > 0 ||
                playerPwrDebuffTurns > 0 ||
                playerGuard ||
                playerReflect) && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {playerPwrBuffTurns > 0 && (
                    <span className="rounded bg-[#B7FF00]/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-[#B7FF00]">
                      +35% BUFF
                    </span>
                  )}
                  {playerPwrDebuffTurns > 0 && (
                    <span className="rounded bg-[#ff8c7a]/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-[#ffb4ab]">
                      -25% PWR
                    </span>
                  )}
                  {(playerGuard || playerReflect) && (
                    <span className="rounded bg-[#B7FF00]/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-[#B7FF00]">
                      {playerReflect ? 'SPOTTER' : 'GUARD'}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 2. CLASSIC SPLIT COMMAND CONSOLE (~35% height) */}
        <section className="z-20 flex h-[35%] w-full flex-col justify-between rounded-t-[24px] border-t border-x border-white/[0.12] bg-[#0C120E] px-4 pt-3.5 pb-5">
          {outcome ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center anim-evolve-pulse">
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-[#B7FF00]/15 text-[#B7FF00]">
                {outcome === 'win' ? (
                  <Trophy size={20} strokeWidth={1.9} />
                ) : (
                  <Shield size={20} strokeWidth={1.9} />
                )}
              </div>
              <h2 className="text-[22px] font-bold text-[#F4F7F2]">
                {outcome === 'win' ? `${playerPet.name} won!` : `${playerPet.name} fainted`}
              </h2>
              <p className="tabular mt-1 text-[13px] text-[#A4AEA5]">
                {outcome === 'win'
                  ? '+60 XP · +35 coins · +1 win'
                  : '+15 XP · +10 coins'}
              </p>
              <button
                type="button"
                onClick={() => onFinish(outcome === 'win')}
                className="btn-lime mt-4"
              >
                Claim & Return to Arena
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center rounded-[14px] border border-white/[0.08] bg-[#111A13] px-3.5 py-3">
                <p className="text-[14px] font-semibold leading-snug text-[#F4F7F2]">{log}</p>
              </div>

              {/* ALL 3 Equipped Moves Glow + Distinct Identity Color; Run stays quiet */}
              <div className="mt-3 grid flex-1 grid-cols-2 gap-[10px]">
                {activeMoves.map((move) => {
                  const cdLeft = cooldowns[move.id] || 0;
                  const disabled = busy || turn !== 'player' || cdLeft > 0;
                  const glowStyle = getMoveGlowStyle(move.id, disabled);
                  return (
                    <button
                      key={move.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => handlePlayerMove(move)}
                      style={glowStyle}
                      className={`flex flex-col items-start justify-center rounded-[14px] px-3.5 py-2.5 text-left transition-transform active:scale-[0.97] disabled:opacity-45 cursor-pointer ${
                        !disabled ? 'anim-move-glow' : ''
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <span className="truncate text-[13.5px] font-bold leading-tight">
                          {move.name}
                        </span>
                        {cdLeft > 0 && (
                          <span className="tabular shrink-0 rounded bg-[#050706]/65 px-1.5 py-0.5 text-[10px] font-semibold text-[#A4AEA5]">
                            CD: {cdLeft}
                          </span>
                        )}
                      </div>
                      <span className="tabular mt-0.5 text-[11px] font-medium opacity-80">
                        {move.shortDesc}
                      </span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={onExit}
                  className="flex flex-col items-start justify-center rounded-[14px] border border-white/[0.1] bg-white/[0.02] px-3.5 py-2.5 text-left text-[#A4AEA5] transition-all hover:bg-white/[0.05] active:scale-[0.98] cursor-pointer"
                >
                  <span className="text-[13.5px] font-semibold leading-tight">Run</span>
                  <span className="mt-0.5 text-[11px] opacity-75">Exit arena</span>
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
