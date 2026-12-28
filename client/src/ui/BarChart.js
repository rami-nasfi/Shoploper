import React, { useState } from "react";
import { formatDay } from "../utils/format";

const WIDTH = 640;
const LEFT = 44;
const TOP = 12;
const BOTTOM = 170;

// A round number above the biggest value, so that the lines are 0, 2, 4 and not 0, 1.7, 3.4
const roundUp = (value) => {
  const steps = [2, 4, 8, 10, 20, 40, 60, 80, 100];
  const power = 10 ** Math.max(Math.floor(Math.log10(value || 1)) - 1, 0);
  return steps.map((step) => step * power).find((step) => step >= value) || value;
};

// One bar for each day. columns are also used for the table: [{ key, label, format }], the first one is drawn.
function BarChart({ days, columns }) {
  const [active, setActive] = useState(null);
  const { key, label } = columns[0];
  const max = roundUp(Math.max(...days.map((day) => day[key])));
  const step = (WIDTH - LEFT) / days.length;
  const toY = (value) => BOTTOM - (value / max) * (BOTTOM - TOP);
  // Not more than six dates, or they would be on top of each other
  const every = Math.ceil(days.length / 6);
  const show = (day, { key: name, format = String }) => format(day[name]);

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${WIDTH} 200`} role="group" aria-label={label}>
        {[0, max / 2, max].map((value) => (
          <g key={value}>
            <line x1={LEFT} x2={WIDTH} y1={toY(value)} y2={toY(value)} stroke="#dfe3ee" />
            <text x={LEFT - 8} y={toY(value) + 4} textAnchor="end">
              {value}
            </text>
          </g>
        ))}
        {days.map((day, index) => {
          const x = LEFT + index * step;
          return (
            <g
              key={day.day}
              tabIndex={0}
              aria-label={`${formatDay(day.day)}: ${columns.map((column) => `${column.label} ${show(day, column)}`).join(", ")}`}
              onMouseEnter={() => setActive(index)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
            >
              <rect x={x} y={TOP} width={step} height={BOTTOM - TOP} fill="transparent" />
              {day[key] > 0 && (
                <rect className="bar" x={x + step * 0.22} y={toY(day[key])} width={step * 0.56} height={BOTTOM - toY(day[key])} rx={Math.min(4, step * 0.2)} />
              )}
              {(days.length - 1 - index) % every === 0 && (
                <text x={x + step / 2} y={190} textAnchor="middle">
                  {formatDay(day.day)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {active !== null && (
        <div
          className="tip"
          style={{ left: `${((LEFT + (active + 0.5) * step) / WIDTH) * 100}%`, top: `${(toY(days[active][key]) / 200) * 100}%` }}
          aria-hidden="true"
        >
          {formatDay(days[active].day)}: {show(days[active], columns[0])}
        </div>
      )}
      <details>
        <summary>Show as a table</summary>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Day</th>
                {columns.map((column) => (
                  <th key={column.key} className="num">
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map((day) => (
                <tr key={day.day}>
                  <td>{formatDay(day.day)}</td>
                  {columns.map((column) => (
                    <td key={column.key} className="num">
                      {show(day, column)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

export default BarChart;
