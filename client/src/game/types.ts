export interface CombatLog {
  round: number;
  attacker: string;
  weapon: string | null;
  damage: number;
  targetHp: number;
  dodged: boolean;
  blocked: boolean;
  critical: boolean;
  counterAttack: boolean;
}

export interface Fighter {
  name: string;
  maxHp: number;
  finalHp: number;
}

export interface Stats {
  fuerza: number;
  agilidad: number;
  velocidad: number;
  resistencia: number;
}
