/**
 * Pure, framework-agnostic football domain engines for MatchDay Ready.
 * Zero DOM or Firebase dependencies — shared by UI modules and automated unit tests.
 */

export const FORMAT_SIZES = {
  '5v5': 5,
  '6v6': 6,
  '7v7': 7,
  '9v9': 9,
  '11v11': 11
};

export const FORMATIONS_BY_FORMAT = {
  '5v5': {
    'GK-2-2': [
      { id: 'LF', label: 'LF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'RF', label: 'RF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LD', label: 'LD', group: 'DEF', color: 'bg-sky-600', row: 2 },
      { id: 'RD', label: 'RD', group: 'DEF', color: 'bg-sky-600', row: 2 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 3 }
    ],
    'GK-1-2-1': [
      { id: 'ATT', label: 'ATT', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LM', label: 'LM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RM', label: 'RM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'CB', label: 'CB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ],
    'GK-1-3': [
      { id: 'LM', label: 'LM', group: 'MID', color: 'bg-amber-600', row: 1 },
      { id: 'CM', label: 'CM', group: 'MID', color: 'bg-amber-600', row: 1 },
      { id: 'RM', label: 'RM', group: 'MID', color: 'bg-amber-600', row: 1 },
      { id: 'CB', label: 'CB', group: 'DEF', color: 'bg-sky-600', row: 2 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 3 }
    ],
    'GK-3-1': [
      { id: 'ATT', label: 'ATT', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LD', label: 'LD', group: 'DEF', color: 'bg-sky-600', row: 2 },
      { id: 'CB', label: 'CB', group: 'DEF', color: 'bg-sky-600', row: 2 },
      { id: 'RD', label: 'RD', group: 'DEF', color: 'bg-sky-600', row: 2 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 3 }
    ]
  },
  '6v6': {
    'GK-2-2-1': [
      { id: 'ATT', label: 'ATT', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'CM1', label: 'LCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'CM2', label: 'RCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LD', label: 'LD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RD', label: 'RD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ],
    'GK-3-1-1': [
      { id: 'ATT', label: 'ATT', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'CM', label: 'CM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LD', label: 'LD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'CB', label: 'CB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RD', label: 'RD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ],
    'GK-2-1-2': [
      { id: 'LF', label: 'LF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'RF', label: 'RF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'CM', label: 'CM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LD', label: 'LD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RD', label: 'RD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ],
    'GK-1-3-1': [
      { id: 'ATT', label: 'ATT', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LM', label: 'LM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'CM', label: 'CM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RM', label: 'RM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'CB', label: 'CB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ]
  },
  '7v7': {
    'GK-2-3-1': [
      { id: 'ATT', label: 'ATT', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LM', label: 'LM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'CM', label: 'CM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RM', label: 'RM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LD', label: 'LD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RD', label: 'RD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ],
    'GK-3-2-1': [
      { id: 'ATT', label: 'ATT', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LCM', label: 'LCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RCM', label: 'RCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LD', label: 'LD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'CB', label: 'CB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RD', label: 'RD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ],
    'GK-2-1-3': [
      { id: 'LW', label: 'LW', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'ST', label: 'ST', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'RW', label: 'RW', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'CM', label: 'CM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LD', label: 'LD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RD', label: 'RD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ],
    'GK-2-2-2': [
      { id: 'LF', label: 'LF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'RF', label: 'RF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LM', label: 'LM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RM', label: 'RM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LD', label: 'LD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RD', label: 'RD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ],
    'GK-3-1-2': [
      { id: 'LF', label: 'LF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'RF', label: 'RF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'CM', label: 'CM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LD', label: 'LD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'CB', label: 'CB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RD', label: 'RD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ]
  },
  '9v9': {
    'GK-3-3-2': [
      { id: 'LF', label: 'LF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'RF', label: 'RF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LM', label: 'LM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'CM', label: 'CM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RM', label: 'RM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LD', label: 'LD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'CB', label: 'CB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RD', label: 'RD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ],
    'GK-3-2-3': [
      { id: 'LW', label: 'LW', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'ST', label: 'ST', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'RW', label: 'RW', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LCM', label: 'LCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RCM', label: 'RCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LD', label: 'LD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'CB', label: 'CB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RD', label: 'RD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ],
    'GK-3-4-1': [
      { id: 'ST', label: 'ST', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LM', label: 'LM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LCM', label: 'LCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RCM', label: 'RCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RM', label: 'RM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LD', label: 'LD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'CB', label: 'CB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RD', label: 'RD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ],
    'GK-2-4-2': [
      { id: 'LF', label: 'LF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'RF', label: 'RF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LM', label: 'LM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LCM', label: 'LCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RCM', label: 'RCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RM', label: 'RM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LD', label: 'LD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RD', label: 'RD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ],
    'GK-4-3-1': [
      { id: 'ST', label: 'ST', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LM', label: 'LM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'CM', label: 'CM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RM', label: 'RM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LB', label: 'LB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'LCB', label: 'LCB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RCB', label: 'RCB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RB', label: 'RB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ],
    'GK-2-3-3': [
      { id: 'LW', label: 'LW', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'ST', label: 'ST', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'RW', label: 'RW', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LM', label: 'LM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'CM', label: 'CM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RM', label: 'RM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LD', label: 'LD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RD', label: 'RD', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ]
  },
  '11v11': {
    'GK-4-3-3': [
      { id: 'LW', label: 'LW', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'ST', label: 'ST', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'RW', label: 'RW', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LCM', label: 'LCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'CM', label: 'CM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RCM', label: 'RCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LB', label: 'LB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'LCB', label: 'LCB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RCB', label: 'RCB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RB', label: 'RB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ],
    'GK-4-4-2': [
      { id: 'LF', label: 'LF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'RF', label: 'RF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LM', label: 'LM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LCM', label: 'LCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RCM', label: 'RCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RM', label: 'RM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LB', label: 'LB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'LCB', label: 'LCB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RCB', label: 'RCB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RB', label: 'RB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ],
    'GK-4-2-3-1': [
      { id: 'ST', label: 'ST', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LAM', label: 'LAM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'CAM', label: 'CAM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RAM', label: 'RAM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LCDM', label: 'LCDM', group: 'MID', color: 'bg-amber-700', row: 3 },
      { id: 'RCDM', label: 'RCDM', group: 'MID', color: 'bg-amber-700', row: 3 },
      { id: 'LB', label: 'LB', group: 'DEF', color: 'bg-sky-600', row: 4 },
      { id: 'LCB', label: 'LCB', group: 'DEF', color: 'bg-sky-600', row: 4 },
      { id: 'RCB', label: 'RCB', group: 'DEF', color: 'bg-sky-600', row: 4 },
      { id: 'RB', label: 'RB', group: 'DEF', color: 'bg-sky-600', row: 4 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 5 }
    ],
    'GK-3-5-2': [
      { id: 'LF', label: 'LF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'RF', label: 'RF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LWB', label: 'LWB', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LCM', label: 'LCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'CM', label: 'CM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RCM', label: 'RCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RWB', label: 'RWB', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LCB', label: 'LCB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'CB', label: 'CB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RCB', label: 'RCB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ],
    'GK-3-4-3': [
      { id: 'LW', label: 'LW', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'ST', label: 'ST', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'RW', label: 'RW', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LM', label: 'LM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LCM', label: 'LCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RCM', label: 'RCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RM', label: 'RM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LCB', label: 'LCB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'CB', label: 'CB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RCB', label: 'RCB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ],
    'GK-5-3-2': [
      { id: 'LF', label: 'LF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'RF', label: 'RF', group: 'ATT', color: 'bg-rose-600', row: 1 },
      { id: 'LCM', label: 'LCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'CM', label: 'CM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'RCM', label: 'RCM', group: 'MID', color: 'bg-amber-600', row: 2 },
      { id: 'LWB', label: 'LWB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'LCB', label: 'LCB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'CB', label: 'CB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RCB', label: 'RCB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'RWB', label: 'RWB', group: 'DEF', color: 'bg-sky-600', row: 3 },
      { id: 'GK', label: 'GK', group: 'GK', color: 'bg-purple-600', row: 4 }
    ]
  }
};

export const FORMATIONS = {
  '5v5': FORMATIONS_BY_FORMAT['5v5']['GK-2-2'],
  '6v6': FORMATIONS_BY_FORMAT['6v6']['GK-2-2-1'],
  '7v7': FORMATIONS_BY_FORMAT['7v7']['GK-2-3-1'],
  '9v9': FORMATIONS_BY_FORMAT['9v9']['GK-3-3-2'],
  '11v11': FORMATIONS_BY_FORMAT['11v11']['GK-4-3-3']
};

export function getDefaultShapeForFormat(format = '7v7') {
  const shapes = FORMATIONS_BY_FORMAT[format] || FORMATIONS_BY_FORMAT['7v7'];
  return Object.keys(shapes)[0];
}

export function getAvailableShapesForFormat(format = '7v7') {
  const shapes = FORMATIONS_BY_FORMAT[format] || FORMATIONS_BY_FORMAT['7v7'];
  return Object.keys(shapes);
}

export function getPositionsForFormatAndShape(format = '7v7', shape = null) {
  const shapes = FORMATIONS_BY_FORMAT[format] || FORMATIONS_BY_FORMAT['7v7'];
  const resolvedShape = shape && shapes[shape] ? shape : Object.keys(shapes)[0];
  return shapes[resolvedShape];
}

export function getMatchPeriodsForCount(periodCount = 4) {
  const count = Number(periodCount) || 4;
  if (count === 2) return [1, 2];
  if (count === 3) return [1, 2, 3];
  return [1, 2, 3, 4];
}

export function getPeriodShortLabel(pNum, periodCount = 4) {
  const count = Number(periodCount) || 4;
  if (count === 2) return `H${pNum}`;
  if (count === 3) return `T${pNum}`;
  return `Q${pNum}`;
}

export function getPeriodLongLabel(pNum, periodCount = 4) {
  const count = Number(periodCount) || 4;
  if (count === 2) return `Half ${pNum}`;
  if (count === 3) return `Third ${pNum}`;
  return `Quarter ${pNum}`;
}

export function getPeriodUnitLabel(periodCount = 4) {
  const count = Number(periodCount) || 4;
  if (count === 2) return 'm/h';
  if (count === 3) return 'm/t';
  return 'm/q';
}

/**
 * Intelligently remaps an existing lineup object from a previous formation shape
 * into `newPositions` so switching formations mid-match never drops players off the pitch.
 */
export function remapLineupToNewPositions(oldLineup = {}, newPositions = []) {
  const newLineup = {};
  const usedPlayers = new Set();
  const remainingPlayers = [];

  newPositions.forEach(pos => {
    const existingPlayer = oldLineup[pos.id];
    if (existingPlayer && !usedPlayers.has(existingPlayer)) {
      newLineup[pos.id] = existingPlayer;
      usedPlayers.add(existingPlayer);
    }
  });

  Object.values(oldLineup).forEach(pName => {
    if (pName && !usedPlayers.has(pName)) {
      remainingPlayers.push(pName);
      usedPlayers.add(pName);
    }
  });

  newPositions.forEach(pos => {
    if (!newLineup[pos.id] && remainingPlayers.length > 0) {
      newLineup[pos.id] = remainingPlayers.shift();
    }
  });

  return newLineup;
}

function createEmptyStatRow(playerObj = null) {
  return {
    playerObj,
    TOTAL: 0,
    GK: 0,
    DEF: 0,
    MID: 0,
    ATT: 0,
    GOALS: 0,
    ASSISTS: 0,
    STARS: 0,
    YELLOWS: 0,
    REDS: 0
  };
}

function roundMinutes(val) {
  return Math.round((Number(val) || 0) * 100) / 100;
}

export function formatSubMinute(minute) {
  const num = Number(minute);
  if (!Number.isFinite(num) || num <= 0) return '';
  const rounded = Math.round(num * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}'` : `${rounded.toFixed(1)}'`;
}

/**
 * Parses a legacy text-only swap entry (pre-Milestone 21) into structured metadata.
 */
function parseLegacySwapText(text = '') {
  const str = String(text || '').trim();
  const subMatch = str.match(/^(.+?)\s+replaced\s+(.+?)\s+at\s+([A-Z0-9]+)/);
  if (subMatch) {
    return {
      kind: 'SUB',
      inPlayer: subMatch[1].trim(),
      outPlayer: subMatch[2].trim(),
      posId: subMatch[3].trim(),
      posBId: null
    };
  }
  const posSwapMatch = str.match(/Swapped positions:\s*(.+?)\s*\(([A-Z0-9]+)\)\s*⇄\s*(.+?)\s*\(([A-Z0-9]+)\)/);
  if (posSwapMatch) {
    return {
      kind: 'POS_SWAP',
      outPlayer: posSwapMatch[1].trim(),
      posId: posSwapMatch[2].trim(),
      inPlayer: posSwapMatch[3].trim(),
      posBId: posSwapMatch[4].trim()
    };
  }
  return null;
}

/**
 * Returns the effective within-period minute for a swap (`actualMinute` if confirmed live,
 * otherwise planned `minute`, falling back to 50% of the period).
 */
export function getEffectiveSwapMinute(swap = {}, periodMins = 12) {
  const dur = Math.max(1, parseFloat(periodMins) || 12);
  const candidate =
    swap.actualMinute !== null && swap.actualMinute !== undefined && swap.actualMinute !== ''
      ? parseFloat(swap.actualMinute)
      : swap.minute !== null && swap.minute !== undefined && swap.minute !== ''
      ? parseFloat(swap.minute)
      : dur / 2;
  if (!Number.isFinite(candidate) || candidate <= 0) return roundMinutes(dur / 2);
  if (candidate >= dur) return roundMinutes(Math.max(0.5, dur - 0.5));
  return roundMinutes(candidate);
}

/**
 * Formats a clean human-readable summary string for a timed swap entry.
 */
export function formatSwapSummaryText(swap = {}, periodMins = 12) {
  const effMin = getEffectiveSwapMinute(swap, periodMins);
  const minStr = formatSubMinute(effMin);
  const notePart = swap.note ? ` — ${swap.note}` : '';
  if (swap.kind === 'POS_SWAP') {
    return `Swapped ${swap.outPlayer || '?'} (${swap.posId || '?'}) ⇄ ${swap.inPlayer || '?'} (${
      swap.posBId || '?'
    }) @ ${minStr}${notePart}`;
  }
  const doneTag = swap.status === 'done' ? ' ✓' : '';
  return `${swap.inPlayer || '?'} ON for ${swap.outPlayer || '?'} at ${swap.posId || '?'} (${minStr}${doneTag})${notePart}`;
}

/**
 * Normalizes a swap entry (supporting both Milestone 21 timed subs and legacy 50/50 text swaps).
 */
export function normalizeSwapEntry(rawSwap = {}, { periodMins = 12, index = 0 } = {}) {
  const dur = Math.max(1, parseFloat(periodMins) || 12);
  const isStructured =
    rawSwap &&
    typeof rawSwap === 'object' &&
    (rawSwap.kind === 'SUB' || rawSwap.kind === 'POS_SWAP') &&
    Boolean(rawSwap.posId);

  if (isStructured) {
    const rawMin = parseFloat(rawSwap.minute);
    const minute = Number.isFinite(rawMin) && rawMin > 0 && rawMin < dur
      ? roundMinutes(rawMin)
      : roundMinutes(dur / 2);
    const rawActual =
      rawSwap.actualMinute !== null && rawSwap.actualMinute !== undefined && rawSwap.actualMinute !== ''
        ? parseFloat(rawSwap.actualMinute)
        : null;
    const actualMinute =
      rawActual !== null && Number.isFinite(rawActual) && rawActual > 0 && rawActual < dur
        ? roundMinutes(rawActual)
        : null;
    const status = rawSwap.status === 'done' ? 'done' : 'planned';
    const normalized = {
      id: rawSwap.id || `sub_${index}_${rawSwap.posId}_${minute}`,
      kind: rawSwap.kind,
      posId: String(rawSwap.posId),
      posBId: rawSwap.posBId ? String(rawSwap.posBId) : null,
      outPlayer: String(rawSwap.outPlayer || '').trim(),
      inPlayer: String(rawSwap.inPlayer || '').trim(),
      minute,
      actualMinute,
      status,
      note: String(rawSwap.note || '').trim(),
      isLegacy: false
    };
    const effMin = getEffectiveSwapMinute(normalized, dur);
    normalized.time = formatSubMinute(effMin);
    normalized.text = formatSwapSummaryText(normalized, dur);
    return normalized;
  }

  // Legacy text-only swap fallback
  const parsed = parseLegacySwapText(rawSwap?.text || '');
  const halfMin = roundMinutes(dur / 2);
  return {
    id: rawSwap?.id || `legacy_sub_${index}`,
    kind: parsed?.kind || 'SUB',
    posId: parsed?.posId || '',
    posBId: parsed?.posBId || null,
    outPlayer: parsed?.outPlayer || '',
    inPlayer: parsed?.inPlayer || '',
    minute: halfMin,
    actualMinute: halfMin,
    status: 'done',
    note: '',
    isLegacy: true,
    time: rawSwap?.time || 'Mid-Period',
    text: rawSwap?.text || ''
  };
}

/**
 * Returns normalized swaps sorted chronologically by effective minute within the period.
 */
export function getNormalizedPeriodSwaps(swaps = [], periodMins = 12) {
  return (swaps || [])
    .map((sw, index) => ({
      ...normalizeSwapEntry(sw, { periodMins, index }),
      _origIndex: index
    }))
    .sort((a, b) => {
      const mDiff = getEffectiveSwapMinute(a, periodMins) - getEffectiveSwapMinute(b, periodMins);
      if (mDiff !== 0) return mDiff;
      return a._origIndex - b._origIndex;
    })
    .map(({ _origIndex, ...rest }) => rest);
}

/**
 * Builds a structured Milestone 21 timed swap object ready to store in `lineupDoc.swaps`.
 */
export function createTimedSwap({
  kind = 'SUB',
  posId = '',
  posBId = null,
  outPlayer = '',
  inPlayer = '',
  minute = 15,
  actualMinute = null,
  status = 'planned',
  note = '',
  periodMins = 25,
  id = null
}) {
  const dur = Math.max(1, parseFloat(periodMins) || 25);
  const clampedMin = Math.min(Math.max(0.5, parseFloat(minute) || dur / 2), Math.max(0.5, dur - 0.5));
  const cleanMin = roundMinutes(clampedMin);
  const cleanActual =
    actualMinute !== null && actualMinute !== undefined && actualMinute !== ''
      ? roundMinutes(Math.min(Math.max(0.5, parseFloat(actualMinute)), Math.max(0.5, dur - 0.5)))
      : null;

  const entry = {
    id: id || `sub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    kind: kind === 'POS_SWAP' ? 'POS_SWAP' : 'SUB',
    posId: String(posId || ''),
    posBId: posBId ? String(posBId) : null,
    outPlayer: String(outPlayer || '').trim(),
    inPlayer: String(inPlayer || '').trim(),
    minute: cleanMin,
    actualMinute: cleanActual,
    status: status === 'done' ? 'done' : 'planned',
    note: String(note || '').trim()
  };
  const effMin = getEffectiveSwapMinute(entry, dur);
  entry.time = formatSubMinute(effMin);
  entry.text = formatSwapSummaryText(entry, dur);
  return entry;
}

/**
 * Computes exact per-slot sub annotations for the Pitch Tactics Board & Share Sheet PNG.
 * Returns `{ byPosId, bracketTextByPosId, byIncomingPlayer }`.
 */
export function getSlotSubPlanAnnotations(swaps = [], periodMins = 12) {
  const normalized = getNormalizedPeriodSwaps(swaps, periodMins);
  const byPosId = {};
  const byIncomingPlayer = {};

  normalized.forEach(sw => {
    if (sw.kind === 'SUB' && sw.posId && sw.inPlayer) {
      if (!byPosId[sw.posId]) byPosId[sw.posId] = [];
      byPosId[sw.posId].push(sw);

      if (!byIncomingPlayer[sw.inPlayer]) byIncomingPlayer[sw.inPlayer] = [];
      byIncomingPlayer[sw.inPlayer].push(sw);
    }
  });

  const bracketTextByPosId = {};
  Object.entries(byPosId).forEach(([posId, list]) => {
    const parts = list.map(sw => {
      const effMin = formatSubMinute(getEffectiveSwapMinute(sw, periodMins));
      const check = sw.status === 'done' ? '✓ ' : '';
      return `${check}${sw.inPlayer} ${effMin}`;
    });
    bracketTextByPosId[posId] = `(${parts.join(' → ')})`;
  });

  return { byPosId, bracketTextByPosId, byIncomingPlayer, normalized };
}

/**
 * Computes exact chronological playing-time minutes for a single period using the
 * starting `lineup` and timed `swaps` timeline `[0, ..., periodMins]`.
 * Preserves 100% backward compatibility with legacy text-only 50/50 swaps.
 */
export function computePeriodMinutesTimeline({
  lineup = {},
  swaps = [],
  activePositions = [],
  periodMins = 12
}) {
  const dur = Math.max(0, parseFloat(periodMins) || 12);
  const posGroupMap = {};
  activePositions.forEach(pos => {
    posGroupMap[pos.id] = pos.group;
  });

  const minutesByPlayer = {};
  const addMins = (pName, group, mins) => {
    if (!pName || mins <= 0) return;
    if (!minutesByPlayer[pName]) {
      minutesByPlayer[pName] = { TOTAL: 0, GK: 0, DEF: 0, MID: 0, ATT: 0 };
    }
    const g = group || 'MID';
    minutesByPlayer[pName][g] = roundMinutes((minutesByPlayer[pName][g] || 0) + mins);
    minutesByPlayer[pName].TOTAL = roundMinutes((minutesByPlayer[pName].TOTAL || 0) + mins);
  };

  const normalized = getNormalizedPeriodSwaps(swaps, dur);
  const hasStructuredSwaps = normalized.some(sw => !sw.isLegacy);

  // Legacy path (pre-Milestone 21): `lineup[posId]` stored the FINISHER and swaps had text-only 50/50 entries
  if (normalized.length > 0 && !hasStructuredSwaps) {
    activePositions.forEach(pos => {
      const pName = lineup[pos.id];
      if (!pName) return;
      const involvedSwap = (swaps || []).find(
        s => s.text && (s.text.includes(`at ${pos.id}`) || s.text.includes(`(${pos.id})`))
      );
      const mins = involvedSwap ? dur / 2 : dur;
      addMins(pName, pos.group, mins);
    });

    normalized.forEach(sw => {
      if (sw.kind === 'SUB' && sw.outPlayer && sw.posId) {
        const group = posGroupMap[sw.posId] || 'MID';
        if (lineup[sw.posId] !== sw.outPlayer) {
          addMins(sw.outPlayer, group, dur / 2);
        }
      }
    });

    return { minutesByPlayer, finishingLineup: { ...lineup } };
  }

  // Structured Milestone 21 Timeline: `lineup` holds Starting XI/7 at t = 0
  const currentSlots = { ...lineup };
  let prevTime = 0;

  // Group swaps by exact effective minute so simultaneous changes execute atomically
  const timelineBuckets = [];
  normalized.forEach(sw => {
    if (sw.isLegacy) return;
    const effMin = getEffectiveSwapMinute(sw, dur);
    if (effMin <= 0 || effMin >= dur) return;
    const last = timelineBuckets[timelineBuckets.length - 1];
    if (last && last.minute === effMin) {
      last.swaps.push(sw);
    } else {
      timelineBuckets.push({ minute: effMin, swaps: [sw] });
    }
  });

  const creditInterval = delta => {
    if (delta <= 0) return;
    activePositions.forEach(pos => {
      const pName = currentSlots[pos.id];
      if (pName) {
        addMins(pName, pos.group, delta);
      }
    });
  };

  timelineBuckets.forEach(bucket => {
    const delta = roundMinutes(bucket.minute - prevTime);
    creditInterval(delta);

    bucket.swaps.forEach(sw => {
      if (sw.kind === 'SUB' && sw.posId && sw.inPlayer) {
        // If incoming player was somehow occupying another slot not being swapped simultaneously, keep slots consistent
        Object.keys(currentSlots).forEach(k => {
          if (k !== sw.posId && currentSlots[k] === sw.inPlayer) {
            delete currentSlots[k];
          }
        });
        currentSlots[sw.posId] = sw.inPlayer;
      } else if (sw.kind === 'POS_SWAP' && sw.posId && sw.posBId) {
        const tmp = currentSlots[sw.posId];
        currentSlots[sw.posId] = currentSlots[sw.posBId];
        currentSlots[sw.posBId] = tmp;
      }
    });

    prevTime = bucket.minute;
  });

  creditInterval(roundMinutes(dur - prevTime));
  return { minutesByPlayer, finishingLineup: currentSlots };
}

/**
 * Computes total minutes, positional minutes (with exact chronological timed-sub
 * timeline accounting + legacy 50/50 compatibility), and match event tallies.
 */
export function computePlayerStats({
  roster = [],
  matchIds = [],
  matchesMap = {},
  lineupsByMatch = {},
  fallbackMatch = { formation: '7v7', qtrMins: 12, periodCount: 4 },
  defaultQtrMins = 12
}) {
  const stats = {};
  roster.forEach(entry => {
    const name = typeof entry === 'string' ? entry : entry.name;
    const playerObj = typeof entry === 'string' ? null : entry.playerObj || null;
    if (name) {
      stats[name] = createEmptyStatRow(playerObj);
    }
  });

  matchIds.forEach(mId => {
    const matchDoc = matchesMap[mId] || fallbackMatch;
    const qtrMins = parseFloat(matchDoc.qtrMins) || defaultQtrMins || 12;
    const format = matchDoc.formation || '7v7';
    const periods = getMatchPeriodsForCount(matchDoc.periodCount || 4);
    const quartersMap = lineupsByMatch[mId] || {};

    periods.forEach(q => {
      const qObj = quartersMap[q];
      if (!qObj) return;
      const qData = qObj.lineup || {};
      const swaps = qObj.swaps || [];

      const activePositions = getPositionsForFormatAndShape(
        format,
        qObj.tacticalShape || matchDoc.tacticalShape
      );

      // 1. Exact chronological minute calculation (timed subs + legacy 50/50 support)
      const { minutesByPlayer } = computePeriodMinutesTimeline({
        lineup: qData,
        swaps,
        activePositions,
        periodMins: qtrMins
      });

      Object.entries(minutesByPlayer).forEach(([pName, row]) => {
        if (!stats[pName]) stats[pName] = createEmptyStatRow(null);
        stats[pName].GK = roundMinutes(stats[pName].GK + (row.GK || 0));
        stats[pName].DEF = roundMinutes(stats[pName].DEF + (row.DEF || 0));
        stats[pName].MID = roundMinutes(stats[pName].MID + (row.MID || 0));
        stats[pName].ATT = roundMinutes(stats[pName].ATT + (row.ATT || 0));
        stats[pName].TOTAL = roundMinutes(stats[pName].TOTAL + (row.TOTAL || 0));
      });

      // 2. Tally Match Events (Goals, Assists, Saves, Effort Stars, Yellow/Red Cards)
      (qObj.events || []).forEach(ev => {
        if (ev.player) {
          if (!stats[ev.player]) stats[ev.player] = createEmptyStatRow(null);
          if (ev.type === 'GOAL') stats[ev.player].GOALS++;
          else if (ev.type === 'SAVE' || ev.type === 'STAR') stats[ev.player].STARS++;
          else if (ev.type === 'YELLOW') stats[ev.player].YELLOWS++;
          else if (ev.type === 'RED') stats[ev.player].REDS++;
        }
        if (ev.assist) {
          if (!stats[ev.assist]) stats[ev.assist] = createEmptyStatRow(null);
          stats[ev.assist].ASSISTS++;
        }
      });
    });
  });

  return stats;
}

/**
 * Computes season-to-date fairness seed offsets from prior matches so players who received
 * fewer minutes (or played GK) in prior weeks are prioritized in today's Auto-Fair rotation.
 */
export function computeHistoricalSeasonFairnessSeed({
  playerNames = [],
  priorMatches = [],
  lineupsByMatch = {},
  baseUnitMins = 12
}) {
  const matchesMap = {};
  const matchIds = [];
  priorMatches.forEach(m => {
    if (m && m.matchId) {
      matchesMap[m.matchId] = m;
      matchIds.push(m.matchId);
    }
  });

  const rawStats = computePlayerStats({
    roster: playerNames,
    matchIds,
    matchesMap,
    lineupsByMatch,
    defaultQtrMins: baseUnitMins
  });

  const activeHistPlayers = Object.values(rawStats).filter(s => s.TOTAL > 0);
  const avgHistTotal =
    activeHistPlayers.length > 0
      ? activeHistPlayers.reduce((sum, s) => sum + s.TOTAL, 0) / activeHistPlayers.length
      : 0;

  const seed = {};
  playerNames.forEach(pName => {
    const s = rawStats[pName] || createEmptyStatRow(null);
    let offsetPeriods = 0;
    if (s.TOTAL > 0 && avgHistTotal > 0) {
      offsetPeriods = Math.max(-1.5, Math.min(1.5, (s.TOTAL - avgHistTotal) / baseUnitMins));
    }
    seed[pName] = {
      totalQtrs: Number(offsetPeriods.toFixed(2)),
      GK: Number((s.GK / baseUnitMins).toFixed(2)),
      DEF: Number((s.DEF / baseUnitMins).toFixed(2)),
      MID: Number((s.MID / baseUnitMins).toFixed(2)),
      ATT: Number((s.ATT / baseUnitMins).toFixed(2)),
      rawTotalMins: s.TOTAL
    };
  });

  return seed;
}

/**
 * Marks all remaining `planned` timed subs as `done` at their planned minute
 * ("Subs Completed as Planned" one-tap confirmation at end of period/match).
 */
export function markSwapsCompletedAsPlanned(swaps = [], periodMins = 12) {
  const dur = Math.max(1, parseFloat(periodMins) || 12);
  let changedCount = 0;
  const updated = (swaps || []).map((raw, idx) => {
    const norm = normalizeSwapEntry(raw, { periodMins: dur, index: idx });
    if (norm.isLegacy || norm.status === 'done') {
      return raw;
    }
    changedCount++;
    const next = {
      ...raw,
      id: norm.id,
      kind: norm.kind,
      posId: norm.posId,
      posBId: norm.posBId,
      outPlayer: norm.outPlayer,
      inPlayer: norm.inPlayer,
      minute: norm.minute,
      actualMinute: norm.actualMinute ?? norm.minute,
      status: 'done',
      note: norm.note
    };
    const effMin = getEffectiveSwapMinute(next, dur);
    next.time = formatSubMinute(effMin);
    next.text = formatSwapSummaryText(next, dur);
    return next;
  });
  return { swaps: updated, changedCount };
}

/**
 * Generates clean, evenly staggered within-period sub minute checkpoints.
 */
export function computeStaggeredSubMinutes(periodMins = 25, waveCount = 2) {
  const dur = Math.max(4, parseFloat(periodMins) || 25);
  const count = Math.max(1, Math.min(Math.floor(waveCount), Math.max(1, Math.floor(dur / 3))));
  const mins = [];
  for (let i = 1; i <= count; i++) {
    const raw = (dur * i) / (count + 1);
    let rounded = dur >= 10 ? Math.round(raw) : Math.round(raw * 2) / 2;
    rounded = Math.max(1, Math.min(dur - 1, rounded));
    if (mins.length > 0 && rounded <= mins[mins.length - 1]) {
      rounded = Math.min(dur - 0.5, mins[mins.length - 1] + (dur >= 10 ? 1 : 0.5));
    }
    if (rounded < dur) {
      mins.push(roundMinutes(rounded));
    }
  }
  return mins;
}

/**
 * Pure Auto-Fair Lineup Rotation Engine (Milestones 4, 7, 11 & 21).
 * When `planInPeriodSubs: true`, automatically plans staggered timed in-period subs
 * (e.g., for 2-half 7v7 matches) so substitutes achieve balanced total match minutes.
 * Returns `{ lineupsByPeriod, skippedPeriods, tracking }`.
 */
export function generateFairPeriodLineups({
  playerNames = [],
  preferredMap = {},
  periods = [1, 2, 3, 4],
  format = '7v7',
  shapeByPeriod = {},
  defaultShape = null,
  unavailableByPeriod = {},
  seasonSeed = {},
  planInPeriodSubs = false,
  periodMins = 12,
  rng = Math.random
}) {
  const teamSize = FORMAT_SIZES[format] || 7;
  const dur = Math.max(2, parseFloat(periodMins) || 12);
  const tracking = {};
  playerNames.forEach(p => {
    const hist = seasonSeed[p] || { totalQtrs: 0, GK: 0, DEF: 0, MID: 0, ATT: 0 };
    tracking[p] = {
      totalQtrs: hist.totalQtrs || 0,
      GK: hist.GK || 0,
      DEF: hist.DEF || 0,
      MID: hist.MID || 0,
      ATT: hist.ATT || 0
    };
  });

  const lineupsByPeriod = {};
  const skippedPeriods = [];

  for (const q of periods) {
    const shape = shapeByPeriod[q] || defaultShape || getDefaultShapeForFormat(format);
    const activePositions = getPositionsForFormatAndShape(format, shape);
    const unavailSet = new Set(unavailableByPeriod[q] || []);
    const availablePlayers = playerNames.filter(p => !unavailSet.has(p));

    if (availablePlayers.length < teamSize) {
      skippedPeriods.push(q);
      continue;
    }

    availablePlayers.sort((a, b) => {
      if (tracking[a].totalQtrs !== tracking[b].totalQtrs) {
        return tracking[a].totalQtrs - tracking[b].totalQtrs;
      }
      return rng() - 0.5;
    });

    const startingPlayers = availablePlayers.slice(0, teamSize);
    const newLineup = {};

    const availableSpecGKs = availablePlayers
      .filter(p => preferredMap[p] === 'GK')
      .sort((a, b) => tracking[a].GK - tracking[b].GK || tracking[a].totalQtrs - tracking[b].totalQtrs);

    if (availableSpecGKs.length > 0) {
      const chosenGK = availableSpecGKs[0];
      if (!startingPlayers.includes(chosenGK)) {
        for (let i = startingPlayers.length - 1; i >= 0; i--) {
          if (preferredMap[startingPlayers[i]] !== 'GK') {
            startingPlayers[i] = chosenGK;
            break;
          }
        }
      }
      newLineup.GK = chosenGK;
      if (!planInPeriodSubs) tracking[chosenGK].GK++;
    } else {
      startingPlayers.sort((a, b) => tracking[a].GK - tracking[b].GK);
      newLineup.GK = startingPlayers[0];
      if (!planInPeriodSubs) tracking[startingPlayers[0]].GK++;
    }

    let remaining = startingPlayers.filter(p => p !== newLineup.GK);

    const zonePriority = (pName, targetZone) => {
      const pref = preferredMap[pName] || 'ANY';
      if (pref === targetZone) return 0;
      if (pref === 'ANY') return 1;
      return 2;
    };

    ['ATT', 'DEF', 'MID'].forEach(groupName => {
      const slots = activePositions.filter(p => p.group === groupName);
      if (slots.length > 0) {
        remaining.sort((a, b) => {
          const prioDiff = zonePriority(a, groupName) - zonePriority(b, groupName);
          if (prioDiff !== 0) return prioDiff;
          return tracking[a][groupName] - tracking[b][groupName];
        });
        slots.forEach((slot, idx) => {
          if (remaining[idx]) {
            newLineup[slot.id] = remaining[idx];
            if (!planInPeriodSubs) tracking[remaining[idx]][groupName]++;
          }
        });
        remaining = remaining.slice(slots.length);
      }
    });

    const generatedSwaps = [];

    if (planInPeriodSubs) {
      const initialBench = availablePlayers.filter(p => !startingPlayers.includes(p));
      const outfieldSlots = activePositions.filter(p => p.group !== 'GK');

      if (initialBench.length > 0 && outfieldSlots.length > 0 && dur >= 6) {
        // Compute whether bench players are behind or ahead in cumulative minutes so wave timing
        // gives behind players more minutes and already-played players (e.g. Half 2 bench) fair time.
        const outfieldStarters = startingPlayers.filter(p => p !== newLineup.GK);
        const avgStarterPrior =
          outfieldStarters.length > 0
            ? outfieldStarters.reduce((s, p) => s + tracking[p].totalQtrs * dur, 0) /
              outfieldStarters.length
            : 0;
        const avgBenchPrior =
          initialBench.reduce((s, p) => s + tracking[p].totalQtrs * dur, 0) / initialBench.length;
        const benchLeadsStarters = avgBenchPrior > avgStarterPrior + dur * 0.12;

        // Every bench player gets a staggered sub slot; for longer halves (2 halves, >=18m)
        // with 1–3 subs, allow 1 extra relief wave so early subbed-off players can rotate back on.
        const allowReliefWave =
          periods.length <= 2 &&
          dur >= 18 &&
          initialBench.length <= 3 &&
          initialBench.length < outfieldSlots.length;
        const desiredWaves = Math.min(
          outfieldSlots.length,
          allowReliefWave ? initialBench.length + 1 : initialBench.length
        );

        let waveMinutes;
        if (benchLeadsStarters) {
          // Half 2+ when bench players already played a full earlier half: anchor waves around midpoint -> late half
          const startMin = Math.max(2, Math.round(dur * 0.48));
          const endMin = Math.max(startMin + 1, Math.round(dur * 0.8));
          waveMinutes = [];
          for (let i = 0; i < desiredWaves; i++) {
            const frac = desiredWaves === 1 ? 0 : i / (desiredWaves - 1);
            let m = Math.round(startMin + (endMin - startMin) * frac);
            m = Math.max(1, Math.min(dur - 1, m));
            if (waveMinutes.length > 0 && m <= waveMinutes[waveMinutes.length - 1]) {
              m = Math.min(dur - 1, waveMinutes[waveMinutes.length - 1] + 1);
            }
            waveMinutes.push(roundMinutes(m));
          }
        } else {
          waveMinutes = computeStaggeredSubMinutes(dur, desiredWaves);
        }

        const currentSlots = { ...newLineup };
        const periodPlayed = Object.fromEntries(availablePlayers.map(p => [p, 0]));
        const enteredThisPeriod = new Set();
        const subbedSlots = new Set();
        let prevTime = 0;

        waveMinutes.forEach((waveMin, wIdx) => {
          const delta = roundMinutes(waveMin - prevTime);
          if (delta > 0) {
            activePositions.forEach(pos => {
              const p = currentSlots[pos.id];
              if (p) periodPlayed[p] = roundMinutes((periodPlayed[p] || 0) + delta);
            });
          }

          const onPitchSet = new Set(Object.values(currentSlots).filter(Boolean));
          const benchNow = availablePlayers.filter(p => !onPitchSet.has(p));
          if (benchNow.length === 0) {
            prevTime = waveMin;
            return;
          }

          // Pick bench player who hasn't played yet this period, else lowest cumulative minutes
          benchNow.sort((a, b) => {
            const aZero = (periodPlayed[a] || 0) === 0 ? 0 : 1;
            const bZero = (periodPlayed[b] || 0) === 0 ? 0 : 1;
            if (aZero !== bZero) return aZero - bZero;
            const aCum = tracking[a].totalQtrs * dur + (periodPlayed[a] || 0);
            const bCum = tracking[b].totalQtrs * dur + (periodPlayed[b] || 0);
            if (aCum !== bCum) return aCum - bCum;
            return rng() - 0.5;
          });
          const inPlayer = benchNow[0];
          const remainingAfterWave = roundMinutes(dur - waveMin);

          // Candidate outfield slots to replace (prefer clean slots + players who haven't just entered)
          const candidates = outfieldSlots
            .filter(slot => Boolean(currentSlots[slot.id]))
            .map(slot => {
              const outPlayer = currentSlots[slot.id];
              const projectedOutTotal =
                tracking[outPlayer].totalQtrs * dur +
                (periodPlayed[outPlayer] || 0) +
                remainingAfterWave;
              return {
                slot,
                outPlayer,
                projectedOutTotal,
                justEntered: enteredThisPeriod.has(outPlayer) ? 1 : 0,
                slotAlreadySubbed: subbedSlots.has(slot.id) ? 1 : 0,
                zoneFit: zonePriority(inPlayer, slot.group)
              };
            });

          candidates.sort((a, b) => {
            if (a.slotAlreadySubbed !== b.slotAlreadySubbed) {
              return a.slotAlreadySubbed - b.slotAlreadySubbed;
            }
            if (a.justEntered !== b.justEntered) {
              return a.justEntered - b.justEntered;
            }
            if (Math.abs(b.projectedOutTotal - a.projectedOutTotal) > 0.5) {
              return b.projectedOutTotal - a.projectedOutTotal;
            }
            return a.zoneFit - b.zoneFit;
          });

          const best = candidates[0];
          if (best) {
            const inProjectedIfSits = tracking[inPlayer].totalQtrs * dur + (periodPlayed[inPlayer] || 0);
            const mustBringOn = (periodPlayed[inPlayer] || 0) === 0;
            const fairnessGain = best.projectedOutTotal - inProjectedIfSits;

            if (mustBringOn || fairnessGain >= Math.max(4, dur * 0.2)) {
              const swapObj = createTimedSwap({
                id: `auto_sub_p${q}_${wIdx + 1}_${best.slot.id}`,
                kind: 'SUB',
                posId: best.slot.id,
                outPlayer: best.outPlayer,
                inPlayer,
                minute: waveMin,
                status: 'planned',
                periodMins: dur
              });
              generatedSwaps.push(swapObj);
              currentSlots[best.slot.id] = inPlayer;
              enteredThisPeriod.add(inPlayer);
              subbedSlots.add(best.slot.id);
            }
          }

          prevTime = waveMin;
        });
      }

      // Credit exact minutes from the period timeline back into tracking for the next period
      const { minutesByPlayer } = computePeriodMinutesTimeline({
        lineup: newLineup,
        swaps: generatedSwaps,
        activePositions,
        periodMins: dur
      });
      Object.entries(minutesByPlayer).forEach(([pName, row]) => {
        if (!tracking[pName]) {
          tracking[pName] = { totalQtrs: 0, GK: 0, DEF: 0, MID: 0, ATT: 0 };
        }
        tracking[pName].totalQtrs = roundMinutes(tracking[pName].totalQtrs + row.TOTAL / dur);
        tracking[pName].GK = roundMinutes(tracking[pName].GK + row.GK / dur);
        tracking[pName].DEF = roundMinutes(tracking[pName].DEF + row.DEF / dur);
        tracking[pName].MID = roundMinutes(tracking[pName].MID + row.MID / dur);
        tracking[pName].ATT = roundMinutes(tracking[pName].ATT + row.ATT / dur);
      });
    } else {
      startingPlayers.forEach(p => {
        tracking[p].totalQtrs++;
      });
    }

    lineupsByPeriod[q] = {
      tacticalShape: shape,
      lineup: newLineup,
      swaps: generatedSwaps
    };
  }

  return { lineupsByPeriod, skippedPeriods, tracking };
}

/**
 * Pure Age-Group Matchday Squad Splitter Engine (Milestone 8).
 * Balances specialist roles (GK, DEF, MID, ATT) first, then distributes evenly across teams.
 */
export function computeAutoSplitAssignments({
  teams = [],
  players = [],
  currentAssignments = {},
  rng = Math.random
}) {
  const nextAssignments = { ...currentAssignments };
  if (teams.length === 0) return nextAssignments;

  const availablePlayers = players.filter(p => nextAssignments[p.playerId] !== 'OFF');
  if (availablePlayers.length === 0) return nextAssignments;

  const roleOrder = ['GK', 'DEF', 'MID', 'ATT', 'ANY'];
  const sortedForDeal = [...availablePlayers].sort((a, b) => {
    const rA = roleOrder.indexOf(a.preferredGroup || 'ANY');
    const rB = roleOrder.indexOf(b.preferredGroup || 'ANY');
    if (rA !== rB) return rA - rB;
    return rng() - 0.5;
  });

  const teamCounts = {};
  teams.forEach(t => {
    teamCounts[t.teamId] = 0;
  });

  sortedForDeal.forEach(player => {
    const sortedTeams = [...teams].sort((tA, tB) => {
      const diff = teamCounts[tA.teamId] - teamCounts[tB.teamId];
      if (diff !== 0) return diff;
      if (player.primaryTeamId === tA.teamId) return -1;
      if (player.primaryTeamId === tB.teamId) return 1;
      return 0;
    });

    const chosenTeamId = sortedTeams[0].teamId;
    nextAssignments[player.playerId] = chosenTeamId;
    teamCounts[chosenTeamId]++;
  });

  return nextAssignments;
}

/**
 * Pure Shared Age-Group Player Conflict Detector (Milestone 3).
 */
export function detectSharedPlayerConflicts({
  currentTeamId,
  currentLineup = {},
  dateStr,
  quarter,
  sameDateLineupsAllTeams = [],
  allClubTeams = []
}) {
  const currentAssignedPlayers = new Set(Object.values(currentLineup || {}).filter(Boolean));
  if (currentAssignedPlayers.size === 0) return [];

  const conflicts = [];
  sameDateLineupsAllTeams.forEach(otherLineup => {
    if (
      otherLineup.quarter === quarter &&
      otherLineup.date === dateStr &&
      otherLineup.teamId &&
      otherLineup.teamId !== currentTeamId
    ) {
      const otherTeam = allClubTeams.find(t => t.teamId === otherLineup.teamId);
      const otherTeamName = otherTeam ? otherTeam.name : otherLineup.teamId;
      Object.entries(otherLineup.lineup || {}).forEach(([posId, playerName]) => {
        if (playerName && currentAssignedPlayers.has(playerName)) {
          conflicts.push({
            playerName,
            otherTeamName,
            otherPosId: posId,
            quarter
          });
        }
      });
    }
  });
  return conflicts;
}

export function normalizeJoinCode(raw = '') {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
}

export function generateClubJoinCode(clubShortName = 'CLUB', rng = Math.random) {
  const prefix =
    String(clubShortName || 'CLUB')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 8) || 'CLUB';
  const suffix = Math.floor(1000 + rng() * 9000);
  return `${prefix}-${suffix}`;
}

export function generateClubSlug(clubName = 'club', rng = Math.random) {
  const base =
    String(clubName || 'club')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 28) || 'club';
  const suffix = Math.floor(1000 + rng() * 9000);
  return `${base}_${suffix}`;
}

export function extractUFootballVersionRank(name = '') {
  const match = String(name).match(/uFootballApp[_\-\s]*v?(\d+)/i);
  if (match && match[1]) {
    return parseInt(match[1], 10);
  }
  if (/uFootballApp/i.test(name)) {
    return 0;
  }
  return -1;
}

export function parseUFootballPayloadFromString(rawText = '') {
  const trimmed = (rawText || '').trim();
  if (!trimmed) return null;

  try {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].data) {
      const inner = typeof parsed[0].data === 'string' ? JSON.parse(parsed[0].data) : parsed[0].data;
      if (inner && Array.isArray(inner.players)) return inner;
    }
    if (parsed && typeof parsed.data === 'string') {
      const inner = JSON.parse(parsed.data);
      if (inner && Array.isArray(inner.players)) return inner;
    }
    if (parsed && (Array.isArray(parsed.players) || typeof parsed.matches === 'object')) {
      return parsed;
    }
  } catch (_) {}

  const playersMatch = trimmed.match(/players\s*:\s*\[([^\]]+)\]/);
  if (playersMatch) {
    const names = playersMatch[1]
      .split(',')
      .map(s => s.replace(/['"`]/g, '').trim())
      .filter(Boolean);
    if (names.length > 0) {
      return { players: names, matches: {} };
    }
  }

  return null;
}

// ============================================================================
// Milestone 18: Season & Fixture Calendar Domain Engine (Pure / Framework-Free)
// ============================================================================

export const VENUE_TYPES = ['HOME', 'AWAY', 'NEUTRAL'];
export const FIXTURE_COMPETITIONS = ['League', 'Cup', 'Friendly', 'Blitz', 'Tournament'];
export const FIXTURE_STATUSES = ['scheduled', 'completed', 'postponed', 'cancelled'];

/**
 * Normalizes a season label or ID into a clean canonical slug (e.g. "2026/27" -> "2026-27").
 */
export function normalizeSeasonId(raw = '') {
  const cleaned = String(raw || '').trim();
  if (!cleaned) return '';
  const twoPartYear = cleaned.match(/^(\d{4})\s*[/\-]\s*(\d{2}|\d{4})$/);
  if (twoPartYear) {
    const startYear = twoPartYear[1];
    const endShort = twoPartYear[2].slice(-2);
    return `${startYear}-${endShort}`;
  }
  return cleaned
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32);
}

/**
 * Infers the football season (Aug–Jul) for a given YYYY-MM-DD date string.
 * Example: "2026-11-14" -> { seasonId: "2026-27", label: "2026/27", startDate: "2026-08-01", endDate: "2027-06-30" }
 */
export function inferSeasonFromDate(dateStr = '') {
  const iso =
    typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dateStr.trim())
      ? dateStr.trim().slice(0, 10)
      : new Date().toISOString().slice(0, 10);
  const year = parseInt(iso.slice(0, 4), 10);
  const month = parseInt(iso.slice(5, 7), 10);
  const startYear = month >= 8 ? year : year - 1;
  const endYear = startYear + 1;
  const endShort = String(endYear).slice(-2);
  return {
    seasonId: `${startYear}-${endShort}`,
    label: `${startYear}/${endShort}`,
    startDate: `${startYear}-08-01`,
    endDate: `${endYear}-06-30`,
    archived: false
  };
}

/**
 * Suggests the next football season following the newest existing season.
 */
export function suggestNextSeason(seasons = [], referenceDateStr = '') {
  const list = Array.isArray(seasons) ? seasons.filter(Boolean) : [];
  if (list.length === 0) {
    return inferSeasonFromDate(referenceDateStr);
  }
  let maxStartYear = 0;
  list.forEach(s => {
    const m = String(s.seasonId || s.label || '').match(/(\d{4})/);
    if (m) {
      const y = parseInt(m[1], 10);
      if (y > maxStartYear) maxStartYear = y;
    }
  });
  if (!maxStartYear) {
    const base = inferSeasonFromDate(referenceDateStr);
    maxStartYear = parseInt(base.seasonId.slice(0, 4), 10);
  }
  const nextStart = maxStartYear + 1;
  const nextEnd = nextStart + 1;
  const endShort = String(nextEnd).slice(-2);
  return {
    seasonId: `${nextStart}-${endShort}`,
    label: `${nextStart}/${endShort}`,
    startDate: `${nextStart}-08-01`,
    endDate: `${nextEnd}-06-30`,
    archived: false
  };
}

/**
 * Resolves which seasonId a match belongs to:
 * 1. Explicit `match.seasonId`
 * 2. Matching season whose [startDate, endDate] range covers `match.date`
 * 3. Inferred football season from `match.date` if present in `seasons`
 * 4. Club's `activeSeasonId`
 */
export function resolveMatchSeasonId(match, seasons = [], activeSeasonId = '') {
  if (match && typeof match.seasonId === 'string' && match.seasonId.trim()) {
    return normalizeSeasonId(match.seasonId);
  }
  const dateStr = match?.date && /^\d{4}-\d{2}-\d{2}/.test(match.date) ? match.date.slice(0, 10) : '';
  if (dateStr && Array.isArray(seasons)) {
    const inRange = seasons.find(
      s => s && s.startDate && s.endDate && dateStr >= s.startDate && dateStr <= s.endDate
    );
    if (inRange) return inRange.seasonId;

    const inferred = inferSeasonFromDate(dateStr);
    const matchingInferred = seasons.find(s => s && s.seasonId === inferred.seasonId);
    if (matchingInferred) return matchingInferred.seasonId;
  }
  return activeSeasonId || inferSeasonFromDate(dateStr).seasonId;
}

/**
 * Returns the normalized list of club seasons (sorted newest-first) and the activeSeasonId.
 * Gracefully handles clubs created prior to Milestone 18 that do not yet have `club.seasons`.
 */
export function getNormalizedClubSeasons(club = null, allMatches = {}, referenceDateStr = '') {
  const defaultSeason = inferSeasonFromDate(referenceDateStr);
  const byId = new Map();

  const rawSeasons = Array.isArray(club?.seasons) ? club.seasons : [];
  rawSeasons.forEach(s => {
    if (!s) return;
    const id = normalizeSeasonId(s.seasonId || s.label);
    if (!id) return;
    byId.set(id, {
      seasonId: id,
      label: (s.label || id).trim(),
      startDate: s.startDate || '',
      endDate: s.endDate || '',
      archived: Boolean(s.archived),
      createdAt: s.createdAt || ''
    });
  });

  // Ensure any explicitly tagged match season appears in the selector
  Object.values(allMatches || {}).forEach(m => {
    if (m && m.seasonId) {
      const id = normalizeSeasonId(m.seasonId);
      if (id && !byId.has(id)) {
        const inferred = inferSeasonFromDate(m.date || referenceDateStr);
        byId.set(id, {
          seasonId: id,
          label: id.includes('-') && /^\d{4}-\d{2}$/.test(id) ? id.replace('-', '/') : id,
          startDate: inferred.seasonId === id ? inferred.startDate : '',
          endDate: inferred.seasonId === id ? inferred.endDate : '',
          archived: false
        });
      }
    }
  });

  if (byId.size === 0) {
    byId.set(defaultSeason.seasonId, defaultSeason);
  }

  const seasons = Array.from(byId.values()).sort((a, b) => {
    const keyA = a.startDate || a.seasonId || a.label;
    const keyB = b.startDate || b.seasonId || b.label;
    return keyB.localeCompare(keyA);
  });

  let activeSeasonId = club?.activeSeasonId ? normalizeSeasonId(club.activeSeasonId) : '';
  if (!activeSeasonId || !byId.has(activeSeasonId)) {
    const firstOpen = seasons.find(s => !s.archived);
    activeSeasonId = (firstOpen || seasons[0]).seasonId;
  }

  return { seasons, activeSeasonId };
}

/**
 * Parses a score input into a non-negative integer or null when blank.
 */
export function normalizeScoreValue(val) {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.floor(num);
}

/**
 * Counts GOAL events logged across all periods for a given match.
 */
export function countLoggedTeamGoals(matchId, lineupsByMatch = {}) {
  const byQ = lineupsByMatch[matchId];
  if (!byQ) return 0;
  let count = 0;
  Object.values(byQ).forEach(qDoc => {
    (qDoc?.events || []).forEach(ev => {
      if (ev && ev.type === 'GOAL') count++;
    });
  });
  return count;
}

/**
 * Returns 'W', 'D', 'L', or null when a match does not yet have a full scoreline.
 */
export function computeFixtureOutcome(match) {
  if (!match) return null;
  if (match.fixtureStatus === 'postponed' || match.fixtureStatus === 'cancelled') return null;
  const teamScore = normalizeScoreValue(match.teamScore);
  const oppScore = normalizeScoreValue(match.oppScore);
  if (teamScore === null || oppScore === null) return null;
  if (teamScore > oppScore) return 'W';
  if (teamScore < oppScore) return 'L';
  return 'D';
}

/**
 * Resolves normalized fixture status ('scheduled' | 'completed' | 'postponed' | 'cancelled').
 */
export function resolveFixtureStatus(match) {
  if (!match) return 'scheduled';
  if (match.fixtureStatus === 'postponed' || match.fixtureStatus === 'cancelled') {
    return match.fixtureStatus;
  }
  const hasScore =
    normalizeScoreValue(match.teamScore) !== null &&
    normalizeScoreValue(match.oppScore) !== null;
  if (hasScore || match.fixtureStatus === 'completed') {
    return 'completed';
  }
  return 'scheduled';
}

/**
 * Filters, enriches, and sorts fixtures into `upcoming`, `results`, and `all`.
 */
export function classifyAndSortFixtures({
  matches = {},
  lineupsByMatch = {},
  teamId = 'ALL',
  accessibleTeamIds = null,
  seasonId = 'ALL',
  seasons = [],
  activeSeasonId = '',
  todayStr = new Date().toISOString().slice(0, 10)
} = {}) {
  const allowedSet = Array.isArray(accessibleTeamIds) ? new Set(accessibleTeamIds) : null;
  const normalizedTargetSeason =
    seasonId && seasonId !== 'ALL' ? normalizeSeasonId(seasonId) : 'ALL';

  const enriched = Object.values(matches || {})
    .filter(m => {
      if (!m || !m.date) return false;
      if (teamId && teamId !== 'ALL') {
        if (m.teamId !== teamId) return false;
      } else if (allowedSet && !allowedSet.has(m.teamId)) {
        return false;
      }
      const mSeason = resolveMatchSeasonId(m, seasons, activeSeasonId);
      if (normalizedTargetSeason !== 'ALL' && mSeason !== normalizedTargetSeason) {
        return false;
      }
      return true;
    })
    .map(m => {
      const resolvedSeasonId = resolveMatchSeasonId(m, seasons, activeSeasonId);
      const status = resolveFixtureStatus(m);
      const teamScore = normalizeScoreValue(m.teamScore);
      const oppScore = normalizeScoreValue(m.oppScore);
      const outcome = computeFixtureOutcome({ ...m, teamScore, oppScore, fixtureStatus: status });
      const loggedGoals = countLoggedTeamGoals(m.matchId, lineupsByMatch);
      const hasLineups = Boolean(
        lineupsByMatch[m.matchId] &&
          Object.values(lineupsByMatch[m.matchId]).some(
            q => q && Object.keys(q.lineup || {}).length > 0
          )
      );
      const venueType = VENUE_TYPES.includes(m.venueType) ? m.venueType : 'HOME';
      const isUpcoming = status !== 'completed' && status !== 'cancelled' && m.date >= todayStr;

      return {
        ...m,
        venueType,
        competition: m.competition || 'League',
        kickoffTime: m.kickoffTime || '',
        venue: m.venue || '',
        teamScore,
        oppScore,
        resolvedSeasonId,
        status,
        outcome,
        loggedGoals,
        hasLineups,
        isUpcoming
      };
    });

  const upcoming = enriched
    .filter(f => f.isUpcoming)
    .sort((a, b) => {
      const dateCmp = (a.date || '').localeCompare(b.date || '');
      if (dateCmp !== 0) return dateCmp;
      return (a.kickoffTime || '99:99').localeCompare(b.kickoffTime || '99:99');
    });

  const results = enriched
    .filter(f => !f.isUpcoming)
    .sort((a, b) => {
      const dateCmp = (b.date || '').localeCompare(a.date || '');
      if (dateCmp !== 0) return dateCmp;
      return (b.kickoffTime || '00:00').localeCompare(a.kickoffTime || '00:00');
    });

  return {
    upcoming,
    results,
    all: [...upcoming, ...results]
  };
}

/**
 * Computes season W-D-L and goal summary metrics from an array of enriched fixtures.
 */
export function computeSeasonSummary(fixtures = []) {
  const summary = {
    totalFixtures: 0,
    upcomingCount: 0,
    played: 0,
    scoredMatches: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDiff: 0,
    points: 0
  };

  (fixtures || []).forEach(f => {
    if (!f) return;
    summary.totalFixtures++;
    if (f.isUpcoming) {
      summary.upcomingCount++;
      return;
    }
    if (f.status === 'cancelled' || f.status === 'postponed') return;

    const hasScore = f.teamScore !== null && f.teamScore !== undefined && f.oppScore !== null && f.oppScore !== undefined;
    if (hasScore || f.status === 'completed' || f.hasLineups) {
      summary.played++;
    }
    if (hasScore) {
      summary.scoredMatches++;
      summary.goalsFor += f.teamScore;
      summary.goalsAgainst += f.oppScore;
      if (f.teamScore > f.oppScore) {
        summary.wins++;
        summary.points += 3;
      } else if (f.teamScore < f.oppScore) {
        summary.losses++;
      } else {
        summary.draws++;
        summary.points += 1;
      }
    }
  });

  summary.goalDiff = summary.goalsFor - summary.goalsAgainst;
  return summary;
}

/**
 * Formats a short readable date label (e.g. "Sat 12 Dec") safely in UTC to avoid TZ drift.
 */
export function formatFixtureDateShort(dateStr = '') {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}/.test(dateStr)) return dateStr || 'TBC';
  const [y, m, d] = dateStr.slice(0, 10).split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[dt.getUTCDay()]} ${d} ${months[dt.getUTCMonth()]}`;
}

/**
 * Builds a clean WhatsApp-ready fixture schedule message.
 */
export function formatFixtureWhatsAppText({
  clubName = 'Club',
  teamName = 'All Teams',
  seasonLabel = '',
  fixtures = [],
  allClubTeams = []
} = {}) {
  const header = `📅 *${clubName} — ${teamName} Fixtures${seasonLabel ? ` (${seasonLabel})` : ''}*`;
  if (!fixtures || fixtures.length === 0) {
    return `${header}\n\nNo upcoming fixtures scheduled yet.`;
  }
  const lines = fixtures.map(f => {
    const dateLabel = formatFixtureDateShort(f.date);
    const ko = f.kickoffTime ? ` @ ${f.kickoffTime}` : '';
    const venueIcon = f.venueType === 'AWAY' ? '✈️ Away' : f.venueType === 'NEUTRAL' ? '⚖️ Neutral' : '🏠 Home';
    const opp = f.opposition ? `vs *${f.opposition}*` : 'vs *TBC*';
    const teamTag =
      teamName === 'All Teams'
        ? `[${allClubTeams.find(t => t.teamId === f.teamId)?.name || f.teamId}] `
        : '';
    const venueLoc = f.venue ? ` — 📍 ${f.venue}` : '';
    const comp = f.competition ? ` (${f.competition})` : '';
    const postponed = f.status === 'postponed' ? ' ⚠️ POSTPONED' : '';
    return `• ${dateLabel}${ko} • ${teamTag}${venueIcon} ${opp}${comp}${venueLoc}${postponed}`;
  });
  return `${header}\n\n${lines.join('\n')}`;
}

// ============================================================================
// Milestone 19: Season Analytics, Club Development Officer View & CSV Exports
// ============================================================================

/**
 * Computes a 0–100 Playing-Time Fairness Index from an array of active player minutes.
 * 100 = perfectly equal playing time across active players.
 */
export function computeFairnessIndex(minutesList = []) {
  const active = (minutesList || []).filter(m => Number.isFinite(m) && m > 0);
  if (active.length < 2) return 100;
  const avg = active.reduce((sum, m) => sum + m, 0) / active.length;
  if (avg <= 0) return 100;
  const mad = active.reduce((sum, m) => sum + Math.abs(m - avg), 0) / active.length;
  return Math.max(0, Math.min(100, Math.round(100 * (1 - mad / avg))));
}

function resolvePlayerName(player) {
  if (!player) return '';
  if (typeof player === 'string') return player;
  if (player.displayName) return player.displayName;
  const last = player.lastName ? ` ${player.lastName.trim()}` : '';
  return `${player.firstName || ''}${last}`.trim();
}

/**
 * Computes comprehensive Season Analytics for a single team:
 * - Player season cards (minutes, fairness %, position breakdown, events)
 * - Playing-time fairness score & under-played player flags
 * - Top Scorers, Top Assists, Top Effort/POTM Stars, and Most Minutes leaderboards
 */
export function computeTeamAnalytics({
  team = {},
  players = [],
  matches = {},
  lineupsByMatch = {},
  seasons = [],
  activeSeasonId = '',
  seasonId = 'ALL',
  todayStr = new Date().toISOString().slice(0, 10)
} = {}) {
  const teamId = team.teamId || '';
  const teamPlayers = (players || []).filter(
    p =>
      p &&
      (p.primaryTeamId === teamId ||
        (Array.isArray(p.allowedTeamIds) && p.allowedTeamIds.includes(teamId)))
  );

  const classified = classifyAndSortFixtures({
    matches,
    lineupsByMatch,
    teamId,
    seasonId,
    seasons,
    activeSeasonId,
    todayStr
  });

  const seasonRecord = computeSeasonSummary(classified.all);
  const seasonMatchesMap = {};
  const matchIds = [];
  classified.all.forEach(m => {
    if (m.status === 'cancelled' || m.status === 'postponed') return;
    seasonMatchesMap[m.matchId] = m;
    matchIds.push(m.matchId);
  });

  const rawStats = computePlayerStats({
    roster: teamPlayers.map(p => ({ name: resolvePlayerName(p), playerObj: p })),
    matchIds,
    matchesMap: seasonMatchesMap,
    lineupsByMatch,
    fallbackMatch: {
      formation: team.defaultFormation || '7v7',
      qtrMins: team.defaultQtrMins || 12,
      periodCount: team.defaultPeriods || 4
    },
    defaultQtrMins: team.defaultQtrMins || 12
  });

  // Count distinct match appearances per player
  const appearancesByName = {};
  matchIds.forEach(mId => {
    const singleStats = computePlayerStats({
      roster: [],
      matchIds: [mId],
      matchesMap: seasonMatchesMap,
      lineupsByMatch,
      defaultQtrMins: team.defaultQtrMins || 12
    });
    Object.entries(singleStats).forEach(([pName, s]) => {
      if (s.TOTAL > 0) {
        appearancesByName[pName] = (appearancesByName[pName] || 0) + 1;
      }
    });
  });

  const entries = Object.entries(rawStats);
  const activeMinutes = entries.map(([, s]) => s.TOTAL).filter(m => m > 0);
  const totalTeamMins = activeMinutes.reduce((sum, m) => sum + m, 0);
  const avgMinsPerPlayer =
    activeMinutes.length > 0 ? Number((totalTeamMins / activeMinutes.length).toFixed(1)) : 0;
  const minMins = activeMinutes.length > 0 ? Math.min(...activeMinutes) : 0;
  const maxMins = activeMinutes.length > 0 ? Math.max(...activeMinutes) : 0;
  const fairnessScore = computeFairnessIndex(activeMinutes);

  const playerCards = entries
    .map(([name, s]) => {
      const pObj = s.playerObj || null;
      const totalMins = Number((s.TOTAL || 0).toFixed(1));
      const matchesAppeared = appearancesByName[name] || 0;
      const avgMinsPerMatch =
        matchesAppeared > 0 ? Number((totalMins / matchesAppeared).toFixed(1)) : 0;
      const posDiversityCount = ['GK', 'DEF', 'MID', 'ATT'].filter(z => (s[z] || 0) > 0).length;
      const fairnessPct =
        totalMins > 0 && avgMinsPerPlayer > 0
          ? Math.round((totalMins / avgMinsPerPlayer) * 100)
          : 0;
      const fairnessDeltaMins =
        totalMins > 0 && avgMinsPerPlayer > 0
          ? Number((totalMins - avgMinsPerPlayer).toFixed(1))
          : 0;
      const fairnessTier =
        totalMins <= 0
          ? 'unplayed'
          : fairnessPct < 80
          ? 'under'
          : fairnessPct > 120
          ? 'high'
          : 'balanced';

      return {
        playerId: pObj?.playerId || `anon_${name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
        name,
        teamId,
        teamName: team.name || teamId,
        ageGroup: pObj?.ageGroup || team.ageGroup || '',
        primaryTeamId: pObj?.primaryTeamId || teamId,
        preferredGroup: pObj?.preferredGroup || 'ANY',
        isShared: Boolean(pObj && Array.isArray(pObj.allowedTeamIds) && pObj.allowedTeamIds.length > 1),
        matchesAppeared,
        totalMins,
        avgMinsPerMatch,
        GK: Number((s.GK || 0).toFixed(1)),
        DEF: Number((s.DEF || 0).toFixed(1)),
        MID: Number((s.MID || 0).toFixed(1)),
        ATT: Number((s.ATT || 0).toFixed(1)),
        posDiversityCount,
        GOALS: s.GOALS || 0,
        ASSISTS: s.ASSISTS || 0,
        STARS: s.STARS || 0,
        YELLOWS: s.YELLOWS || 0,
        REDS: s.REDS || 0,
        goalContributions: (s.GOALS || 0) + (s.ASSISTS || 0),
        fairnessPct,
        fairnessDeltaMins,
        fairnessTier
      };
    })
    .sort((a, b) => b.totalMins - a.totalMins || a.name.localeCompare(b.name));

  const activeCards = playerCards.filter(p => p.totalMins > 0);
  const underPlayedPlayers = activeCards
    .filter(p => p.fairnessTier === 'under')
    .sort((a, b) => a.fairnessPct - b.fairnessPct);
  const multiPosCount = activeCards.filter(p => p.posDiversityCount >= 2).length;
  const multiPosPct =
    activeCards.length > 0 ? Math.round((multiPosCount / activeCards.length) * 100) : 0;
  const gkCoverageCount = playerCards.filter(p => p.preferredGroup === 'GK' || p.GK > 0).length;

  const totalGoals = playerCards.reduce((sum, p) => sum + p.GOALS, 0);
  const totalAssists = playerCards.reduce((sum, p) => sum + p.ASSISTS, 0);
  const totalStars = playerCards.reduce((sum, p) => sum + p.STARS, 0);

  const squadSize = teamPlayers.length || playerCards.length;
  const activePlayersCount = activeCards.length;
  const participationRatePct =
    squadSize > 0 ? Math.min(100, Math.round((activePlayersCount / squadSize) * 100)) : 0;

  const leaderboards = {
    topScorers: [...playerCards]
      .filter(p => p.GOALS > 0)
      .sort((a, b) => b.GOALS - a.GOALS || b.ASSISTS - a.ASSISTS || a.name.localeCompare(b.name)),
    topAssists: [...playerCards]
      .filter(p => p.ASSISTS > 0)
      .sort((a, b) => b.ASSISTS - a.ASSISTS || b.GOALS - a.GOALS || a.name.localeCompare(b.name)),
    topStars: [...playerCards]
      .filter(p => p.STARS > 0)
      .sort((a, b) => b.STARS - a.STARS || b.totalMins - a.totalMins || a.name.localeCompare(b.name)),
    mostMinutes: [...activeCards].sort((a, b) => b.totalMins - a.totalMins || a.name.localeCompare(b.name))
  };

  return {
    team,
    playerCards,
    underPlayedPlayers,
    leaderboards,
    summary: {
      squadSize,
      activePlayersCount,
      participationRatePct,
      matchesPlayed: seasonRecord.played,
      upcomingCount: seasonRecord.upcomingCount,
      totalTeamMins: Number(totalTeamMins.toFixed(1)),
      avgMinsPerPlayer,
      minMins: Number(minMins.toFixed(1)),
      maxMins: Number(maxMins.toFixed(1)),
      fairnessScore,
      multiPosPct,
      gkCoverageCount,
      underPlayedCount: underPlayedPlayers.length,
      totalGoals,
      totalAssists,
      totalStars,
      seasonRecord
    }
  };
}

/**
 * Milestone 19: Club Development Officer Consolidated Analytics.
 * Aggregates ALL age groups and ALL teams within the club for the selected season.
 */
export function computeClubDevOfficerAnalytics({
  teams = [],
  players = [],
  matches = {},
  lineupsByMatch = {},
  seasons = [],
  activeSeasonId = '',
  seasonId = 'ALL',
  todayStr = new Date().toISOString().slice(0, 10)
} = {}) {
  const sortedTeams = [...(teams || [])].sort((a, b) => {
    const agCmp = (a.ageGroup || '').localeCompare(b.ageGroup || '', undefined, { numeric: true });
    if (agCmp !== 0) return agCmp;
    return (a.name || '').localeCompare(b.name || '');
  });

  const teamAnalyticsMap = {};
  sortedTeams.forEach(t => {
    teamAnalyticsMap[t.teamId] = computeTeamAnalytics({
      team: t,
      players,
      matches,
      lineupsByMatch,
      seasons,
      activeSeasonId,
      seasonId,
      todayStr
    });
  });

  // Group teams by natural age group (U7, U8, U9, U10, U12...)
  const ageGroupSet = new Set();
  sortedTeams.forEach(t => ageGroupSet.add((t.ageGroup || 'Unassigned').trim() || 'Unassigned'));
  (players || []).forEach(p => {
    if (p && p.ageGroup) ageGroupSet.add(p.ageGroup.trim());
  });
  const sortedAgeGroups = Array.from(ageGroupSet).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true })
  );

  const clubActivePlayerKeyMap = new Map();
  const clubLeaderboardRows = new Map();
  const attentionAlerts = [];

  const ageGroups = sortedAgeGroups.map(ag => {
    const agTeams = sortedTeams.filter(t => ((t.ageGroup || 'Unassigned').trim() || 'Unassigned') === ag);
    const agRegisteredPlayers = (players || []).filter(p => p && (p.ageGroup || '').trim() === ag);
    const sharedPlayersCount = agRegisteredPlayers.filter(
      p => Array.isArray(p.allowedTeamIds) && p.allowedTeamIds.length > 1
    ).length;

    // Deduplicate players across sibling teams in this age group (shared players may play for 2 teams)
    const agPlayerAgg = new Map();
    const teamSummaries = [];
    let matchesPlayed = 0;
    let upcomingCount = 0;
    let wins = 0;
    let draws = 0;
    let losses = 0;
    let goalsFor = 0;
    let goalsAgainst = 0;
    let totalGoals = 0;
    let totalAssists = 0;
    let totalStars = 0;
    let underPlayedCount = 0;
    const teamFairnessScores = [];

    agTeams.forEach(t => {
      const ta = teamAnalyticsMap[t.teamId];
      const s = ta.summary;
      const rec = s.seasonRecord;
      matchesPlayed += s.matchesPlayed;
      upcomingCount += s.upcomingCount;
      wins += rec.wins;
      draws += rec.draws;
      losses += rec.losses;
      goalsFor += rec.goalsFor;
      goalsAgainst += rec.goalsAgainst;
      totalGoals += s.totalGoals;
      totalAssists += s.totalAssists;
      totalStars += s.totalStars;
      underPlayedCount += s.underPlayedCount;

      if (s.activePlayersCount >= 2 && s.matchesPlayed > 0) {
        teamFairnessScores.push(s.fairnessScore);
      }

      if (s.matchesPlayed > 0 && s.fairnessScore < 75) {
        attentionAlerts.push({
          severity: 'high',
          ageGroup: ag,
          teamId: t.teamId,
          teamName: t.name,
          title: `${t.name} fairness index is ${s.fairnessScore}%`,
          detail: `${s.underPlayedCount} player(s) below 80% of squad avg (${s.avgMinsPerPlayer}m).`
        });
      } else if (s.matchesPlayed > 0 && s.underPlayedCount > 0) {
        const names = ta.underPlayedPlayers
          .slice(0, 3)
          .map(p => `${p.name} (${p.fairnessPct}%)`)
          .join(', ');
        attentionAlerts.push({
          severity: 'medium',
          ageGroup: ag,
          teamId: t.teamId,
          teamName: t.name,
          title: `${t.name}: ${s.underPlayedCount} under-played player(s)`,
          detail: names
        });
      }

      teamSummaries.push({
        teamId: t.teamId,
        teamName: t.name,
        ageGroup: ag,
        format: t.defaultFormation || '7v7',
        squadSize: s.squadSize,
        activePlayersCount: s.activePlayersCount,
        participationRatePct: s.participationRatePct,
        matchesPlayed: s.matchesPlayed,
        upcomingCount: s.upcomingCount,
        wins: rec.wins,
        draws: rec.draws,
        losses: rec.losses,
        goalsFor: rec.goalsFor,
        goalsAgainst: rec.goalsAgainst,
        avgMinsPerPlayer: s.avgMinsPerPlayer,
        fairnessScore: s.fairnessScore,
        underPlayedCount: s.underPlayedCount,
        multiPosPct: s.multiPosPct
      });

      ta.playerCards.forEach(card => {
        const key = card.playerId || card.name;
        const prev = agPlayerAgg.get(key) || {
          playerId: key,
          name: card.name,
          ageGroup: ag,
          teamNames: new Set(),
          preferredGroup: card.preferredGroup,
          totalMins: 0,
          GK: 0,
          DEF: 0,
          MID: 0,
          ATT: 0,
          GOALS: 0,
          ASSISTS: 0,
          STARS: 0
        };
        if (card.totalMins > 0 || card.primaryTeamId === t.teamId) {
          prev.teamNames.add(t.name);
        }
        prev.totalMins += card.totalMins;
        prev.GK += card.GK;
        prev.DEF += card.DEF;
        prev.MID += card.MID;
        prev.ATT += card.ATT;
        prev.GOALS += card.GOALS;
        prev.ASSISTS += card.ASSISTS;
        prev.STARS += card.STARS;
        agPlayerAgg.set(key, prev);

        // Also aggregate at club level
        const cPrev = clubLeaderboardRows.get(key) || {
          playerId: key,
          name: card.name,
          ageGroup: ag,
          teamNames: new Set(),
          totalMins: 0,
          GOALS: 0,
          ASSISTS: 0,
          STARS: 0
        };
        if (card.totalMins > 0 || card.primaryTeamId === t.teamId) {
          cPrev.teamNames.add(t.name);
        }
        cPrev.totalMins += card.totalMins;
        cPrev.GOALS += card.GOALS;
        cPrev.ASSISTS += card.ASSISTS;
        cPrev.STARS += card.STARS;
        clubLeaderboardRows.set(key, cPrev);
      });
    });

    const agPlayersAll = Array.from(agPlayerAgg.values());
    const agActivePlayers = agPlayersAll.filter(p => p.totalMins > 0);
    agActivePlayers.forEach(p => {
      clubActivePlayerKeyMap.set(p.playerId, p);
    });

    const registeredCount = agRegisteredPlayers.length || agPlayersAll.length;
    const activeCount = agActivePlayers.length;
    const participationRatePct =
      registeredCount > 0 ? Math.min(100, Math.round((activeCount / registeredCount) * 100)) : 0;

    if (registeredCount > 0 && matchesPlayed > 0 && participationRatePct < 70) {
      attentionAlerts.push({
        severity: 'medium',
        ageGroup: ag,
        teamId: '',
        teamName: ag,
        title: `${ag} participation rate is ${participationRatePct}%`,
        detail: `${activeCount} of ${registeredCount} registered players have logged match minutes.`
      });
    }

    const totalAgMins = agActivePlayers.reduce((sum, p) => sum + p.totalMins, 0);
    const avgMinsPerPlayer =
      activeCount > 0 ? Number((totalAgMins / activeCount).toFixed(1)) : 0;
    const fairnessScore =
      teamFairnessScores.length > 0
        ? Math.round(teamFairnessScores.reduce((a, b) => a + b, 0) / teamFairnessScores.length)
        : computeFairnessIndex(agActivePlayers.map(p => p.totalMins));
    const multiPosCount = agActivePlayers.filter(
      p => ['GK', 'DEF', 'MID', 'ATT'].filter(z => p[z] > 0).length >= 2
    ).length;
    const multiPosPct = activeCount > 0 ? Math.round((multiPosCount / activeCount) * 100) : 0;
    const gkCoverageCount = agPlayersAll.filter(p => p.preferredGroup === 'GK' || p.GK > 0).length;

    return {
      ageGroup: ag,
      teamsCount: agTeams.length,
      teamNames: agTeams.map(t => t.name),
      registeredPlayers: registeredCount,
      activePlayers: activeCount,
      participationRatePct,
      sharedPlayersCount,
      matchesPlayed,
      upcomingCount,
      wins,
      draws,
      losses,
      goalsFor,
      goalsAgainst,
      goalDiff: goalsFor - goalsAgainst,
      totalPlayerMins: Number(totalAgMins.toFixed(1)),
      avgMinsPerPlayer,
      fairnessScore,
      multiPosPct,
      gkCoverageCount,
      underPlayedCount,
      totalGoals,
      totalAssists,
      totalStars,
      teamSummaries
    };
  });

  const allClubActive = Array.from(clubActivePlayerKeyMap.values());
  const registeredPlayers = (players || []).length || clubLeaderboardRows.size;
  const activePlayers = allClubActive.length;
  const participationRatePct =
    registeredPlayers > 0 ? Math.min(100, Math.round((activePlayers / registeredPlayers) * 100)) : 0;
  const sharedPlayersCount = (players || []).filter(
    p => p && Array.isArray(p.allowedTeamIds) && p.allowedTeamIds.length > 1
  ).length;
  const totalPlayerMins = Number(
    allClubActive.reduce((sum, p) => sum + p.totalMins, 0).toFixed(1)
  );
  const avgMinsPerPlayer =
    activePlayers > 0 ? Number((totalPlayerMins / activePlayers).toFixed(1)) : 0;

  const activeTeamScores = ageGroups
    .flatMap(g => g.teamSummaries)
    .filter(t => t.matchesPlayed > 0 && t.activePlayersCount >= 2)
    .map(t => t.fairnessScore);
  const clubFairnessScore =
    activeTeamScores.length > 0
      ? Math.round(activeTeamScores.reduce((a, b) => a + b, 0) / activeTeamScores.length)
      : 100;

  const multiPosTotal = allClubActive.filter(
    p => ['GK', 'DEF', 'MID', 'ATT'].filter(z => p[z] > 0).length >= 2
  ).length;
  const multiPosPct = activePlayers > 0 ? Math.round((multiPosTotal / activePlayers) * 100) : 0;

  const matchesPlayed = ageGroups.reduce((s, g) => s + g.matchesPlayed, 0);
  const upcomingCount = ageGroups.reduce((s, g) => s + g.upcomingCount, 0);
  const wins = ageGroups.reduce((s, g) => s + g.wins, 0);
  const draws = ageGroups.reduce((s, g) => s + g.draws, 0);
  const losses = ageGroups.reduce((s, g) => s + g.losses, 0);
  const goalsFor = ageGroups.reduce((s, g) => s + g.goalsFor, 0);
  const goalsAgainst = ageGroups.reduce((s, g) => s + g.goalsAgainst, 0);
  const totalGoals = ageGroups.reduce((s, g) => s + g.totalGoals, 0);
  const totalAssists = ageGroups.reduce((s, g) => s + g.totalAssists, 0);
  const totalStars = ageGroups.reduce((s, g) => s + g.totalStars, 0);
  const underPlayedTotal = ageGroups.reduce((s, g) => s + g.underPlayedCount, 0);

  const leaderboardArr = Array.from(clubLeaderboardRows.values()).map(p => ({
    ...p,
    totalMins: Number(p.totalMins.toFixed(1)),
    teamLabel: Array.from(p.teamNames).join(' / ')
  }));

  const clubLeaderboards = {
    topScorers: [...leaderboardArr]
      .filter(p => p.GOALS > 0)
      .sort((a, b) => b.GOALS - a.GOALS || b.ASSISTS - a.ASSISTS || a.name.localeCompare(b.name)),
    topAssists: [...leaderboardArr]
      .filter(p => p.ASSISTS > 0)
      .sort((a, b) => b.ASSISTS - a.ASSISTS || b.GOALS - a.GOALS || a.name.localeCompare(b.name)),
    topStars: [...leaderboardArr]
      .filter(p => p.STARS > 0)
      .sort((a, b) => b.STARS - a.STARS || b.totalMins - a.totalMins || a.name.localeCompare(b.name))
  };

  return {
    ageGroups,
    teamAnalyticsMap,
    attentionAlerts: attentionAlerts.sort((a, b) => (a.severity === 'high' ? -1 : 1) - (b.severity === 'high' ? -1 : 1)),
    clubLeaderboards,
    clubTotals: {
      ageGroupsCount: ageGroups.length,
      teamsCount: sortedTeams.length,
      registeredPlayers,
      activePlayers,
      participationRatePct,
      sharedPlayersCount,
      matchesPlayed,
      upcomingCount,
      wins,
      draws,
      losses,
      goalsFor,
      goalsAgainst,
      goalDiff: goalsFor - goalsAgainst,
      totalPlayerMins,
      avgMinsPerPlayer,
      clubFairnessScore,
      multiPosPct,
      totalGoals,
      totalAssists,
      totalStars,
      underPlayedTotal
    }
  };
}

export function escapeCsvCell(val) {
  const str = val === null || val === undefined ? '' : String(val);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateTeamAnalyticsCsv(teamAnalytics, { clubName = 'Club', seasonLabel = 'All Seasons' } = {}) {
  const teamName = teamAnalytics?.team?.name || 'Team';
  const headers = [
    'Club',
    'Season',
    'Team',
    'Player',
    'Preferred Role',
    'Matches',
    'Total Mins',
    'Avg Mins/Match',
    'Fairness %',
    'GK Mins',
    'DEF Mins',
    'MID Mins',
    'ATT Mins',
    'Zones Played',
    'Goals',
    'Assists',
    'Effort/Saves Stars',
    'Yellow Cards',
    'Red Cards'
  ];

  const rows = (teamAnalytics?.playerCards || []).map(p => [
    clubName,
    seasonLabel,
    teamName,
    p.name,
    p.preferredGroup,
    p.matchesAppeared,
    p.totalMins,
    p.avgMinsPerMatch,
    `${p.fairnessPct}%`,
    p.GK,
    p.DEF,
    p.MID,
    p.ATT,
    p.posDiversityCount,
    p.GOALS,
    p.ASSISTS,
    p.STARS,
    p.YELLOWS,
    p.REDS
  ]);

  return [headers, ...rows].map(row => row.map(escapeCsvCell).join(',')).join('\n');
}

export function generateClubDevOfficerCsv(clubAnalytics, { clubName = 'Club', seasonLabel = 'All Seasons' } = {}) {
  const headers = [
    'Club',
    'Season',
    'Age Group',
    'Teams',
    'Registered Players',
    'Active Players',
    'Participation %',
    'Shared Pool Players',
    'Matches Played',
    'Wins',
    'Draws',
    'Losses',
    'Goals For',
    'Goals Against',
    'Avg Mins/Player',
    'Fairness Index %',
    'Multi-Position %',
    'Under-Played Players',
    'Logged Goals',
    'Logged Assists',
    'Effort/POTM Stars'
  ];

  const rows = (clubAnalytics?.ageGroups || []).map(g => [
    clubName,
    seasonLabel,
    g.ageGroup,
    g.teamNames.join(' | '),
    g.registeredPlayers,
    g.activePlayers,
    `${g.participationRatePct}%`,
    g.sharedPlayersCount,
    g.matchesPlayed,
    g.wins,
    g.draws,
    g.losses,
    g.goalsFor,
    g.goalsAgainst,
    g.avgMinsPerPlayer,
    `${g.fairnessScore}%`,
    `${g.multiPosPct}%`,
    g.underPlayedCount,
    g.totalGoals,
    g.totalAssists,
    g.totalStars
  ]);

  return [headers, ...rows].map(row => row.map(escapeCsvCell).join(',')).join('\n');
}

// ============================================================================
// Milestone 20: Matchday Parent RSVP / Availability Check-In Engine (Pure)
// ============================================================================

export const RSVP_STATUSES = ['IN', 'OUT', 'MAYBE'];

export function generateRsvpToken(rng = Math.random) {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let out = 'rsvp_';
  for (let i = 0; i < 14; i++) {
    out += chars[Math.floor(rng() * chars.length)];
  }
  return out;
}

export function normalizeRsvpStatus(status) {
  const up = String(status || '').trim().toUpperCase();
  return RSVP_STATUSES.includes(up) ? up : null;
}

/**
 * Summarizes an RSVP poll's responses into counts and categorized player lists.
 */
export function summarizeRsvpResponses(rsvpDoc = null) {
  const players = Array.isArray(rsvpDoc?.players) ? rsvpDoc.players : [];
  const responses = rsvpDoc?.responses && typeof rsvpDoc.responses === 'object' ? rsvpDoc.responses : {};

  const inPlayers = [];
  const outPlayers = [];
  const maybePlayers = [];
  const pendingPlayers = [];

  players.forEach(p => {
    if (!p || !p.playerId) return;
    const resp = responses[p.playerId];
    const st = normalizeRsvpStatus(resp?.status);
    const enriched = {
      playerId: p.playerId,
      name: p.name || p.playerId,
      status: st,
      note: resp?.note || '',
      parentName: resp?.parentName || '',
      updatedAt: resp?.updatedAt || ''
    };
    if (st === 'IN') inPlayers.push(enriched);
    else if (st === 'OUT') outPlayers.push(enriched);
    else if (st === 'MAYBE') maybePlayers.push(enriched);
    else pendingPlayers.push(enriched);
  });

  const total = players.length;
  const respondedCount = inPlayers.length + outPlayers.length + maybePlayers.length;
  const responseRatePct = total > 0 ? Math.round((respondedCount / total) * 100) : 0;

  return {
    total,
    respondedCount,
    responseRatePct,
    inCount: inPlayers.length,
    outCount: outPlayers.length,
    maybeCount: maybePlayers.length,
    pendingCount: pendingPlayers.length,
    inPlayers,
    outPlayers,
    maybePlayers,
    pendingPlayers
  };
}

/**
 * Merges RSVP responses into a match's `unavailablePlayers` name list:
 * - OUT (and MAYBE if requested) -> added to unavailable list
 * - IN -> removed from unavailable list
 * - Pending (no reply) -> preserves existing coach selection
 */
export function mergeRsvpIntoUnavailableList({
  currentUnavailable = [],
  rsvpDoc = null,
  treatMaybeAsUnavailable = false
} = {}) {
  const set = new Set(currentUnavailable || []);
  const summary = summarizeRsvpResponses(rsvpDoc);

  summary.outPlayers.forEach(p => set.add(p.name));
  if (treatMaybeAsUnavailable) {
    summary.maybePlayers.forEach(p => set.add(p.name));
  }
  summary.inPlayers.forEach(p => set.delete(p.name));

  return Array.from(set);
}

/**
 * Merges RSVP responses directly into Squad Splitter assignments (`{ [playerId]: teamId | 'OFF' }`):
 * - OUT (and MAYBE if requested) -> marked 'OFF'
 * - IN -> restored to primaryTeamId (or first team) if currently 'OFF'
 * - Pending -> unchanged
 */
export function mergeRsvpIntoSplitterAssignments({
  currentAssignments = {},
  rsvpDoc = null,
  players = [],
  teams = [],
  treatMaybeAsOff = false
} = {}) {
  const next = { ...currentAssignments };
  const responses = rsvpDoc?.responses && typeof rsvpDoc.responses === 'object' ? rsvpDoc.responses : {};
  const validTeamIds = new Set((teams || []).map(t => t.teamId));
  const fallbackTeamId = teams[0]?.teamId || '';

  (players || []).forEach(p => {
    if (!p || !p.playerId) return;
    const st = normalizeRsvpStatus(responses[p.playerId]?.status);
    if (st === 'OUT' || (treatMaybeAsOff && st === 'MAYBE')) {
      next[p.playerId] = 'OFF';
    } else if (st === 'IN' && (!next[p.playerId] || next[p.playerId] === 'OFF')) {
      next[p.playerId] = validTeamIds.has(p.primaryTeamId) ? p.primaryTeamId : fallbackTeamId;
    }
  });

  return next;
}

/**
 * Formats a WhatsApp-ready Parent RSVP Check-In message with the 1-tap link.
 */
export function formatRsvpWhatsAppInvite({ rsvpDoc = {}, rsvpUrl = '' } = {}) {
  const club = rsvpDoc.clubName || 'Club';
  const groupLabel = rsvpDoc.scope === 'ageGroup' ? `${rsvpDoc.ageGroup} Squads` : rsvpDoc.teamName || 'Squad';
  const dateShort = formatFixtureDateShort(rsvpDoc.date || '');
  const ko = rsvpDoc.kickoffTime ? ` @ ${rsvpDoc.kickoffTime}` : '';
  const opp = rsvpDoc.opposition ? ` vs *${rsvpDoc.opposition}*` : '';
  const venueIcon =
    rsvpDoc.venueType === 'AWAY' ? '✈️ Away' : rsvpDoc.venueType === 'NEUTRAL' ? '⚖️ Neutral' : '🏠 Home';
  const venueLoc = rsvpDoc.venue ? ` — 📍 ${rsvpDoc.venue}` : '';

  const lines = [
    `⚽ *${club} (${groupLabel}) — Matchday Availability Check-In*`,
    `📅 ${dateShort}${ko}${opp}`,
    `${venueIcon}${venueLoc}`,
    '',
    'Please tap the link below (no login needed) to mark your player *In / Out / Maybe*:',
    rsvpUrl
  ];
  return lines.join('\n');
}
