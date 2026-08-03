/**
 * CellValue 序列化约定：
 * 0 = 树桩 (Tree)
 * 1 = 帐篷 (Tent)
 * 2 = 空地 (Empty)
 */
export type CellValue = 0 | 1 | 2;

export const Cell = {
  Tree: 0 as CellValue,
  Tent: 1 as CellValue,
  Empty: 2 as CellValue,
} as const;

/** 棋盘序列化表示：二维数字数组 */
export type Board = CellValue[][];

/** 内部布尔掩码：true 表示该位置存在对应元素 */
export type Mask = boolean[][];

/** 行/列坐标位置 */
export interface Position {
  row: number;
  col: number;
}

/** 行列帐篷目标数 */
export interface Targets {
  rowTargets: number[];
  colTargets: number[];
}

/** 完整谜题对象，同时包含谜面与谜底 */
export interface Puzzle extends Targets {
  size: number;
  trees: Position[];
  solution: Position[];
}

/** 运行时游戏状态 */
export interface GameState {
  size: number;
  trees: Mask;
  tents: Mask;
}

/** 违规类型 */
export type ViolationKind =
  | "adjacent-tents"     // 两个帐篷处于八邻域
  | "isolated-tent"      // 帐篷未邻接任何树桩
  | "over-matched-tree"  // 一个树桩邻接超过一个帐篷
  | "row-overflow"       // 某行帐篷数超过目标
  | "col-overflow";      // 某列帐篷数超过目标

/** 违规描述 */
export interface Violation {
  kind: ViolationKind;
  positions: Position[];
  row?: number;
  col?: number;
}
