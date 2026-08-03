/** 玩家档案：名字 + 时间戳（用于校验与排序） */
export interface PlayerProfile {
  name: string;
  createdAt: number;
  updatedAt: number;
}

/** 单次解题成绩（按题目分桶存储，name 冗余便于改名时批量同步） */
export interface ScoreEntry {
  name: string;
  /** 有效放/撤帐篷的点击次数 */
  clicks: number;
  /** 首次有效点击 → isSolved 的毫秒数 */
  durationMs: number;
  /** 完成时间戳：并列排序与列表日期展示 */
  completedAt: number;
}

/** 一局进行中的采集状态（换题/切难度时重建） */
export interface RoundStats {
  clicks: number;
  /** 首次有效点击时间戳；未开始为 null */
  startedAt: number | null;
  /** 完成时刻（isSolved 首帧）；未完成为 null */
  endedAt: number | null;
  /** 使用「生成答案」后为 false，该局不上榜 */
  eligible: boolean;
  /** 该局是否已结算入榜（锁存，防止重复渲染重复记录） */
  recorded: boolean;
}

export function createRoundStats(): RoundStats {
  return { clicks: 0, startedAt: null, endedAt: null, eligible: true, recorded: false };
}
