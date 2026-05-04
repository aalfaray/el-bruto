// @ts-nocheck
import Phaser from "phaser";

interface CombatLog {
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

interface Fighter {
  name: string;
  maxHp: number;
  finalHp: number;
}

export class CombatScene extends Phaser.Scene {
  fighter1!: { name: string; hp: number; maxHp: number };
  fighter2!: { name: string; hp: number; maxHp: number };
  combatLog!: CombatLog[];
  winnerId!: string;
  onComplete?: () => void;

  constructor() {
    super({ key: "CombatScene" });
  }

  init(data: {
    f1: Fighter;
    f2: Fighter;
    log: CombatLog[];
    winner: string;
    onComplete?: () => void;
  }) {
    this.fighter1 = { name: data.f1.name, hp: data.f1.maxHp, maxHp: data.f1.maxHp };
    this.fighter2 = { name: data.f2.name, hp: data.f2.maxHp, maxHp: data.f2.maxHp };
    this.combatLog = data.log;
    this.winnerId = data.winner;
    this.onComplete = data.onComplete;
  }

  private getTimeBackground(): { top: number; bottom: number; sky: string; ground: string } {
    const hour = new Date().getHours();

    // Noche: 22-5
    if (hour >= 22 || hour < 5) {
      return { top: 0x0a0a1a, bottom: 0x1a1a3e, sky: "#0a0a1a", ground: "#1a1a3e" };
    }
    // Amanecer: 5-8
    if (hour >= 5 && hour < 8) {
      return { top: 0xff7b54, bottom: 0xffd93d, sky: "#ff7b54", ground: "#ffd93d" };
    }
    // Mañana: 8-12
    if (hour >= 8 && hour < 12) {
      return { top: 0x87ceeb, bottom: 0xf0e68c, sky: "#87ceeb", ground: "#f0e68c" };
    }
    // Tarde: 12-18
    if (hour >= 12 && hour < 18) {
      return { top: 0x4a90d9, bottom: 0x90ee90, sky: "#4a90d9", ground: "#90ee90" };
    }
    // Atardecer: 18-22
    return { top: 0xff6b6b, bottom: 0x4a1c6b, sky: "#ff6b6b", ground: "#4a1c6b" };
  }

  create() {
    const w = this.scale.width;
    const h = this.scale.height;

    const bg = this.getTimeBackground();

    const sky = this.add.rectangle(w / 2, h * 0.4, w, h * 0.8, bg.top).setOrigin(0.5);
    const ground = this.add.rectangle(w / 2, h * 0.9, w, h * 0.2, bg.bottom).setOrigin(0.5);

    // Estrellas para la noche
    if (bg.sky === "#0a0a1a") {
      for (let i = 0; i < 50; i++) {
        const star = this.add.circle(
          Phaser.Math.Between(0, w),
          Phaser.Math.Between(0, h * 0.6),
          Phaser.Math.Between(1, 2),
          0xffffff,
          Phaser.Math.FloatBetween(0.3, 0.8)
        );
      }
      const moon = this.add.circle(w - 80, 60, 25, 0xf5f5dc).setOrigin(0.5);
    }

    // Sol para el día
    if (bg.sky !== "#0a0a1a") {
      const sun = this.add.circle(w - 80, 60, 30, 0xffd700).setOrigin(0.5);
    }

    const barW = 200;
    const barH = 20;
    const barY = 30;

    const name1 = this.add.text(20, 10, this.fighter1.name, {
      fontSize: "18px",
      color: "#ef4444",
      fontFamily: "Arial",
      fontStyle: "bold",
    });
    const name2 = this.add.text(w - 20, 10, this.fighter2.name, {
      fontSize: "18px",
      color: "#3b82f6",
      fontFamily: "Arial",
      fontStyle: "bold",
    }).setOrigin(1, 0);

    const hp1Bg = this.add.rectangle(20 + barW / 2, barY + barH / 2, barW, barH, 0x333333).setOrigin(0.5);
    const hp1Bar = this.add.rectangle(20, barY, barW, barH, 0xef4444).setOrigin(0);
    const hp1Text = this.add.text(20 + barW / 2, barY + barH / 2, `${this.fighter1.hp}/${this.fighter1.maxHp}`, {
      fontSize: "12px",
      color: "#ffffff",
      fontFamily: "Arial",
    }).setOrigin(0.5);

    const hp2Bg = this.add.rectangle(w - 20 - barW / 2, barY + barH / 2, barW, barH, 0x333333).setOrigin(0.5);
    const hp2Bar = this.add.rectangle(w - 20 - barW, barY, barW, barH, 0x3b82f6).setOrigin(0);
    const hp2Text = this.add.text(w - 20 - barW / 2, barY + barH / 2, `${this.fighter2.hp}/${this.fighter2.maxHp}`, {
      fontSize: "12px",
      color: "#ffffff",
      fontFamily: "Arial",
    }).setOrigin(0.5);

    const body1 = this.add.rectangle(w * 0.25, h * 0.55, 60, 80, 0xef4444).setOrigin(0.5);
    const head1 = this.add.circle(w * 0.25, h * 0.55 - 55, 20, 0xfca5a5);
    const label1 = this.add.text(w * 0.25, h * 0.55 + 55, this.fighter1.name[0], {
      fontSize: "24px",
      color: "#fff",
      fontFamily: "Arial",
      fontStyle: "bold",
    }).setOrigin(0.5);

    const body2 = this.add.rectangle(w * 0.75, h * 0.55, 60, 80, 0x3b82f6).setOrigin(0.5);
    const head2 = this.add.circle(w * 0.75, h * 0.55 - 55, 20, 0x93c5fd);
    const label2 = this.add.text(w * 0.75, h * 0.55 + 55, this.fighter2.name[0], {
      fontSize: "24px",
      color: "#fff",
      fontFamily: "Arial",
      fontStyle: "bold",
    }).setOrigin(0.5);

    const logText = this.add.text(w / 2, h - 20, "", {
      fontSize: "14px",
      color: "#d1d5db",
      fontFamily: "Arial",
      align: "center",
    }).setOrigin(0.5, 1);

    const roundText = this.add.text(w / 2, h * 0.15, "", {
      fontSize: "28px",
      color: "#fbbf24",
      fontFamily: "Arial",
      fontStyle: "bold",
    }).setOrigin(0.5);

    type BarRef = Phaser.GameObjects.Rectangle;
    type TextRef = Phaser.GameObjects.Text;

    const updateHpBar = (bar: BarRef, text: TextRef, current: number, max: number) => {
      const pct = Math.max(0, current / max);
      bar.setScale(pct, 1);
      text.setText(`${Math.max(0, current)}/${max}`);
    };

    let logIndex = 0;
    const timeliner = this.time.addEvent({
      delay: 800,
      loop: true,
      callback: () => {
        if (logIndex >= this.combatLog.length) {
          timeliner.destroy();
          const isF1Winner = this.winnerId === "bruto1";
          const winnerName = isF1Winner ? this.fighter1.name : this.fighter2.name;
          roundText.setText(`GANADOR: ${winnerName}!`);
          roundText.setColor(isF1Winner ? "#ef4444" : "#3b82f6");
          this.tweens.add({
            targets: roundText,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 500,
            yoyo: true,
            loop: 2,
            onComplete: () => {
              this.onComplete?.();
            },
          });
          return;
        }

        const entry = this.combatLog[logIndex];
        const isF1Attacking = entry.attacker === this.fighter1.name;
        const attackerBody = isF1Attacking ? body1 : body2;
        const defenderBody = isF1Attacking ? body2 : body1;
        const origX = attackerBody.x;

        roundText.setText(`Ronda ${entry.round}`);
        logText.setText(
          `${entry.attacker}${entry.weapon ? ` [${entry.weapon}]` : ""} -> ` +
            (entry.dodged
              ? "Esquivado!"
              : entry.blocked
              ? `Bloqueado (${entry.damage})`
              : `${entry.damage} daño${entry.critical ? " CRITICO!" : ""}`) +
            (entry.counterAttack ? " CONTRAATAQUE!" : "")
        );

        this.tweens.add({
          targets: attackerBody,
          x: origX + (isF1Attacking ? 80 : -80),
          duration: 200,
          yoyo: true,
          ease: "Power2",
          onComplete: () => {
            if (!entry.dodged && !entry.blocked) {
              this.tweens.add({
                targets: defenderBody,
                alpha: 0.3,
                duration: 100,
                yoyo: true,
              });
              this.cameras.main.shake(100, entry.critical ? 0.01 : 0.005);
            }
          },
        });

        if (isF1Attacking) {
          this.fighter2.hp = entry.targetHp;
          updateHpBar(hp2Bar, hp2Text, this.fighter2.hp, this.fighter2.maxHp);
        } else {
          this.fighter1.hp = entry.targetHp;
          updateHpBar(hp1Bar, hp1Text, this.fighter1.hp, this.fighter1.maxHp);
        }

        logIndex++;
      },
    });
  }

  static create(
    container: HTMLDivElement,
    f1: Fighter,
    f2: Fighter,
    log: CombatLog[],
    winner: string,
    onComplete?: () => void
  ) {
    return new Phaser.Game({
      parent: container,
      width: 800,
      height: 400,
      transparent: false,
      scene: [class extends CombatScene {
        init() {
          super.init({ f1, f2, log, winner, onComplete });
        }
      }],
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    });
  }
}

export type { Fighter, CombatLog };
