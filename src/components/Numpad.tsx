'use client';

interface NumpadProps {
  onKey: (key: string) => void;
}

/**
 * Reusable numpad grid component.
 * Pure presentational — parent manages state via applyNumpadKey.
 *
 * Layout (4 columns, thumb-friendly):
 * [1][2][3][←]
 * [4][5][6][0]
 * [7][8][9][.]
 */
export function Numpad({ onKey }: NumpadProps) {
  const btnClass =
    'min-h-16 text-2xl font-medium rounded-xl bg-white border border-stone-200 select-none touch-manipulation transition-transform duration-100 active:scale-95 active:bg-stone-100';

  return (
    <div className="grid grid-cols-4 gap-2">
      {['1', '2', '3'].map((d) => (
        <button key={d} className={btnClass} onClick={() => onKey(d)}>
          {d}
        </button>
      ))}
      <button className={btnClass} onClick={() => onKey('backspace')}>
        ←
      </button>

      {['4', '5', '6'].map((d) => (
        <button key={d} className={btnClass} onClick={() => onKey(d)}>
          {d}
        </button>
      ))}
      <button className={btnClass} onClick={() => onKey('0')}>
        0
      </button>

      {['7', '8', '9'].map((d) => (
        <button key={d} className={btnClass} onClick={() => onKey(d)}>
          {d}
        </button>
      ))}
      <button className={btnClass} onClick={() => onKey('.')}>
        .
      </button>
    </div>
  );
}
