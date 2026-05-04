# El Bruto - Documento de Diseño de Juego (GDD)

## 1. Visión General

Juego de peleas por turnos basado en navegador, inspirado en "El Bruto Muxxu" de Motion Twin.
Los jugadores crean un "bruto" (personaje luchador), suben de nivel peleando contra otros brutos,
y adquieren habilidades, armas y mascotas aleatorias al subir de nivel. El combate es automatizado.

---

## 2. Sistema de Estadísticas

### 2.1 Estadísticas Principales (Visibles)

| Stat | Descripción | Efecto Principal |
|------|-------------|-----------------|
| **Fuerza (Strength)** | Poder físico del bruto | Aumenta el daño base de todos los ataques |
| **Agilidad (Agility)** | Reflejos y destreza | Aumenta probabilidad de esquivar ataques |
| **Velocidad (Speed)** | Rapidez de acción | Determina cantidad de ataques por turno e intervalo entre asaltos |
| **Resistencia (Resistance)** | Durabilidad física | Determina los Puntos de Vida (PV) complementarios |

### 2.2 Estadísticas Ocultas (10)

| Stat Oculto | Descripción |
|-------------|-------------|
| **Iniciativa** | Determina quién ataca primero en el combate |
| **Multigolpe** | Probabilidad de golpear múltiples veces en un solo ataque |
| **Contraataque** | Probabilidad de contraatacar al recibir un golpe |
| **Evasión** | Probabilidad de esquivar ataques (complementa agilidad) |
| **Anticipo** | Probabilidad de anticipar y evitar un ataque |
| **Bloqueo** | Probabilidad de bloquear ataques (reduce daño recibido) |
| **Blindaje** | Reduce el daño recibido de forma pasiva (armadura) |
| **Desarme** | Probabilidad de desarmar el arma del oponente |
| **Precisión** | Probabilidad de acertar los ataques |
| **Exactitud** | Probabilidad de golpes críticos |

### 2.3 Fórmula de Puntos de Vida

```
PV_Base = (Nivel - 1) * 1.5 + 50        (redondeado hacia abajo)
PV_Complementario = Resistencia * 6
PV_Total = PV_Base + PV_Complementario
```

---

## 3. Sistema de Combate

### 3.1 Mecánica General
- **Combate automatizado**: El jugador NO controla las acciones durante la pelea
- **Por turnos**: Cada "asalto" (assault round) se ejecuta en intervalos
- **La velocidad determina** cuántos ataques realiza un bruto por asalto
- **La iniciativa determina** el orden de ataque en cada asalto
- **El combate termina** cuando los PV de un bruto llegan a 0

### 3.2 Flujo de Combate

```
1. Calcular iniciativa de ambos brutos → determinar orden
2. Iniciar asalto (assault round):
   a. El bruto con mayor iniciativa ataca primero
   b. Calcular daño basado en: arma + fuerza + modificadores
   c. Aplicar defensas: bloqueo, blindaje, evasión, anticipo
   d. Verificar contraataques, multigolpes, desarmes
   e. El segundo bruto ataca (si sigue vivo)
3. Repetir asaltos hasta que un bruto caiga a 0 PV
```

### 3.3 Cálculo de Daño

```
Daño_Base = (Fuerza × multiplicador) + Daño_Arma
Daño_Final = Daño_Base - Blindaje_enemigo
              × (1 - Bloqueo_reduction) [si bloquea]
              × modificador_crítico [si Exactitud activa]
```

### 3.4 Posturas de Combate
- **Agresiva**: Más daño, menos defensa
- **Equilibrada**: Balance entre ataque y defensa
- **Defensiva**: Menos daño, más defensa
- Las posturas se asignan automáticamente según stats y habilidades

---

## 4. Sistema de Habilidades

### 4.1 Habilidades Pasivas (Sin activación)

| Habilidad | Efecto |
|-----------|--------|
| **Artes Marciales** | Bonus significativo al combate sin armas (desarmado) |
| **Maestro de Armas** | Bonus de daño y precisión con TODAS las armas |
| **6º Sentido** | Permite detectar y contraatacar ataques enemigos |
| **Belicoso** | El bruto es más agresivo, ataca con más frecuencia |
| **Escudo** | Genera un escudo que absorbe daño (PV extra temporal) |
| **Armadura** | Reduce el daño físico recibido |
| **Piel Reforzada** | Reduce daño recibido (capa adicional de defensa) |
| **Coraza** | Reducción de daño similar a armadura pero con diferente mecánica |
| **Alma de Berserk** | Aumenta daño cuando los PV están bajos |
| **Bailarín** | Esquiva ataques con movimientos de baile (bonus evasión) |
| **Cabeza de Acero** | Inmune a aturdimientos, resistencia a golpes en cabeza |
| **Cazador** | Bonus de daño contra mascotas enemigas |
| **Hipnosis** | Probabilidad de confundir al oponente (ataca menos) |
| **Implacable** | Los golpes no pueden ser bloqueados |
| **Intocable** | Alta probabilidad de no ser golpeado |
| **Ninja** | Bonus de velocidad y evasión |
| **Padawan** | Aprende más rápido (bonus de XP) |
| **Perseverante** | Sigue luchando con 1 PV en vez de caer (una vez por combate) |
| **Sangre Caliente** | Aumenta stats temporalmente al recibir daño |
| **Supervivencia** | Recupera PV gradualmente durante el combate |
| **Brazo Fuerte** | Aumenta fuerza para armas pesadas y lanzamiento |
| **Puño de Acero** | Aumenta daño de puñetazos |
| **Arrancador de Tiritas** | Bonus al desarmar oponentes |

### 4.2 Habilidades Súper (Activables con cooldown)

| Habilidad | Efecto |
|-----------|--------|
| **Tornado de Golpes** | Serie rápida de múltiples golpes al oponente |
| **Puñetazo Ciego** | Puñetazo muy poderoso pero con menor precisión |
| **Furia** | Entra en modo furia: mucho más daño pero recibe más |
| **Bomba** | Ataque explosivo que causa daño masivo |
| **Golpe del Héroe** | Un solo golpe devastador |
| **Cabezazo** | Golpe con la cabeza, alto daño, puede aturdir |
| **Golpe de Gracia** | Remate poderoso contra oponentes con PV bajos |

### 4.3 Habilidades Aumentadoras (Boosters)

Cada booster otorga **+3 al stat base** y **+50% a futuras ganancias** del stat.

| Habilidad | Stat Aumentado | Efecto Especial |
|-----------|---------------|-----------------|
| **Fuerza+** | Fuerza | +3 base, +50% ganancias futuras |
| **Agilidad+** | Agilidad | +3 base, +50% ganancias futuras |
| **Velocidad+** | Velocidad | +3 base, +50% ganancias futuras |
| **Resistencia+** | Resistencia | +3 base, +50% ganancias futuras |
| **Meditación** | Fuerza | +5 base, **+150%** ganancias futuras (mejor booster) |
| **Inmortal** | Resistencia | **+250%** resistencia pero **-25%** agilidad y velocidad |

### 4.4 Talentos

| Talento | Efecto |
|---------|--------|
| **Leyenda Brutal** | Habilidad legendaria que mejora varias stats |
| **Bofetada de Norris** | Ataque especial de alto daño |
| **Diluvio** | Lluvia de golpes rápidos |
| **Choque** | Ataque de impacto que empuja al oponente |
| **Llama Vengadora** | Contraataque con daño de fuego |

### 4.5 Otras Habilidades Especiales

| Habilidad | Efecto |
|-----------|--------|
| **Anticipación** | Bonus al stat oculto Anticipo |
| **Bofetada de Norris** | Ataque icónico de daño masivo |
| **Dentista del Caos** | Ataque que reduce stats del oponente |
| **Hemogoblin** | Roba PV del oponente al atacar |
| **Inagotable** | No se cansa (velocidad no decrece) |
| **Llama Vengadora** | Daño adicional de tipo fuego al contraatacar |
| **Tragón de Sables** | Bonus especial con armas blancas |
| **Trombón** | Ataque sonoro que puede aturdir |

---

## 5. Sistema de Armas

### 5.1 Categorías de Armas

#### Armas Rápidas (7 armas)
Velocidad alta, daño bajo. Golpean primero y múltiples veces.

| Arma | Daño | Velocidad | Notas |
|------|------|-----------|-------|
| Abanico (Fan) | Bajo | Muy rápida | Rango corto |
| Puerro (Leek) | Bajo | Muy rápida | Rango corto |
| Cuchillo (Knife) | Bajo | Rápida | Puede desarmar |
| Látigo (Whip) | Medio-Bajo | Rápida | Largo alcance |
| Plato (Plate) | Bajo | Rápida | Proyectil |
| Cóctel Molotov | Medio | Rápida | Daño por fuego |
| Cubo (Bucket) | Bajo | Rápida | Ataque especial |

#### Armas Largas (5 armas)
Balance entre velocidad y daño.

| Arma | Daño | Velocidad | Notas |
|------|------|-----------|-------|
| Garrote (Baton) | Medio | Media | Arma básica |
| Bum-Bum (Bumps) | Medio | Media | Golpe doble |
| Raqueta (Racket) | Medio | Media | Buen alcance |
| Lanza (Spear) | Medio-Alto | Media-Lenta | Largo alcance |
| Palanca (Crowbar) | Medio | Media | Rompe guardia |

#### Armas Pesadas (7 armas)
Daño alto, velocidad baja. Requieren fuerza.

| Arma | Daño | Velocidad | Notas |
|------|------|-----------|-------|
| Martillo (Hammer) | Alto | Lenta | Apaliza |
| Hueso de Mamut | Muy alto | Muy lenta | Daño masivo |
| Tridente (Trident) | Alto | Lenta | Perfora armadura |
| Lana (Lan) | Alto | Lenta | Arma pesada |
| Mugre (Mug) | Medio-Alto | Lenta | Arma contundente |
| Conque (Shell) | Alto | Lenta | Defensa + ataque |
| Mandíbula (Jaw) | Alto | Lenta | Arma brutal |

#### Armas Arrojadizas (3 armas)
Ataque a distancia.

| Arma | Daño | Velocidad | Notas |
|------|------|-----------|-------|
| Shuriken | Bajo-Medio | Rápida | Múltiples proyectiles |
| Boomerang | Medio | Media | Regresa |
| Bumerán | Medio | Media | Arma arrojadiza |

#### Armas Blancas (5 armas)
Filosas, daño medio-alto.

| Arma | Daño | Velocidad | Notas |
|------|------|-----------|-------|
| Espada (Sword) | Medio-Alto | Media | Clásica |
| Hacha (Axe) | Alto | Lenta | Potente |
| Sable (Sabre) | Medio | Media-Rápida | Elegantemente letal |
| Machete | Medio-Alto | Media | Corta bien |
| Daga (Dagger) | Medio | Rápida | Precisa |

---

## 6. Sistema de Mascotas

Las mascotas pelean junto al bruto pero **reducen la Resistencia** (y por tanto los PV).

### 6.1 Mascotas

| Mascota | Daño Base | Penalización Resistencia |
|---------|-----------|--------------------------|
| **Perro (Dog)** | Bajo-Medio | -2 res (-3 con Vitalidad, -7 con Inmortal, -8 con ambos) |
| **Pantera (Panther)** | Medio-Alto | -6 res (-9 con Vitalidad, -15 con Inmortal, -22 con ambos) |
| **Oso (Bear)** | Alto | -8 res (-12 con Vitalidad, -28 con Inmortal, -42 con ambos) |

### 6.2 Comportamiento en Combate
- Las mascotas atacan de forma independiente con sus propios turnos
- Tienen sus propios PV
- Pueden ser atacadas por el oponente
- Si la mascota muere, no vuelve hasta el siguiente combate
- El daño de la mascota depende del tipo: Perro (bites), Pantera (claws), Oso (maul)

---

## 7. Sistema de Progresión

### 7.1 Niveles y Experiencia
- Se gana XP al ganar combates
- Cada nivel otorga **1 recompensa aleatoria**: stat, habilidad, arma, o mascota
- No hay elección del jugador en qué recibe (todo es aleatorio)
- Nivel máximo: sin límite definido (el juego original llegaba a cientos)

### 7.2 Recompensas por Nivel
Al subir de nivel, se recibe aleatoriamente uno de:
- **+1 o +2 a un stat principal** (probabilidad alta)
- **Una nueva habilidad** (probabilidad media)
- **Un arma nueva** (probabilidad media)
- **Una mascota** (probabilidad baja)

### 7.3 Sistema de Alumnos (Pupils)
- Cada jugador puede tener alumnos que se registren bajo su bruto
- El maestro gana XP cuando sus alumnos suben de nivel
- Motivación social y viral del juego

---

## 8. Sistema de Torneos

### 8.1 Torneos Diarios
- Todos los brutos pueden inscribirse automáticamente
- Combates elimination (eliminación directa)
- brackets de 16, 32, 64, 128 participantes
- Premios: XP extra, objetos raros

### 8.2 Rankings
- Clasificación por nivel y ratio de victorias
- Ligas: Bronce, Plata, Oro, Diamante
- Temporadas con reinicio periódico

---

## 9. Interfaz de Usuario

### 9.1 Pantallas Principales
1. **Pantalla de Creación**: Crear bruto, elegir nombre, colores
2. **Pantalla del Bruto (Dojo)**: Ver stats, armas, habilidades, mascotas
3. **Arena de Combate**: Visualización animada del combate
4. **Torneos**: Inscripción y seguimiento
5. **Ranking**: Clasificación global
6. **Perfil**: Historial de combates, logros

### 10. Modelo de Datos (Entidades Principales)

```
Bruto
├── id: UUID
├── nombre: string
├── nivel: int
├── xp: int
├── stats_principales: {fuerza, agilidad, velocidad, resistencia}
├── stats_ocultos: {iniciativa, multigolpe, contraataque, evasion,
│                   anticipo, bloqueo, blindaje, desarme, precision, exactitud}
├── pv_base: int
├── habilidades: [Habilidad]
├── armas: [Arma]
├── mascota: Mascota? (0 o 1)
├── victorias: int
├── derrotas: int
├── alumno_de: UUID?
└── creado_en: datetime

Combate
├── id: UUID
├── bruto1: Bruto
├── bruto2: Bruto
├── ganador: UUID
├── turnos: [Turno]
├── xp_ganada: int
└── fecha: datetime

Turno
├── atacante: UUID
├── arma_usada: Arma?
├── habilidad_usada: Habilidad?
├── daño_causado: int
├── esquivo: bool
├── bloqueado: bool
├── critico: bool
├── contraataque: bool
└── pv_restantes_atacante: int
    pv_restantes_defensor: int
```

---

## 11. Mecánicas de Rareza

### 11.1 Rareza de Habilidades
- **Común**: Stats boost (+1), armas básicas
- **Poco Común**: Habilidades pasivas comunes, armas medias
- **Raro**: Habilidades súper, armas pesadas
- **Épico**: Boosters, mascotas
- **Legendario**: Talentos, Meditación, Inmortal

### 11.2 Probabilidades por Nivel
- A mayor nivel, mayor probabilidad de items raros
- Los boosters son más raros que las pasivas
- Las mascotas son las recompensas más raras
