/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum AbilityType {
  QUICK_ATTACK = 'quick_attack',
  DOUBLE_JUMP = 'double_jump',
  SHADOW_CLONE = 'shadow_clone',
  TIME_SLOW = 'time_slow',
  INVISIBILITY = 'invisibility',
  ENERGY_BURST = 'energy_burst',
  SHURIKEN = 'shuriken',
  ENERGY_WAVE = 'energy_wave',
  DASH = 'dash',
  WALL_RUN = 'wall_run'
}

export enum CharacterForm {
  HUMAN = 'human',
  SHADOW = 'shadow',
  SPIRIT = 'spirit',
  GOD = 'god'
}

export interface PlayerStats {
  level: number;
  xp: number;
  maxXp: number;
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  unlockedAbilities: AbilityType[];
  form: CharacterForm;
}

export enum GameState {
  MENU = 'menu',
  PLAYING = 'playing',
  PAUSED = 'paused',
  LEVEL_UP = 'level_up',
  GAMEOVER = 'gameover',
  STORY = 'story'
}

export enum CameraMode {
  THIRD_PERSON = 'third_person',
  FIRST_PERSON = 'first_person'
}

export enum MapType {
  RUINED_DOJO = 'ruined_dojo',
  NEON_ROOFTOPS = 'neon_rooftops',
  UNDERGROUND_TEMPLE = 'underground_temple'
}

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD'
}

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;
