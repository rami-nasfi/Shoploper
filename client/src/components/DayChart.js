import React from "react";

const shortDay = (day) => new Date(day).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

// A small bar chart, one bar for each day
function DayChart({ title, days, field }) {
  const max = Math.max(...days.map((day) => day[field]));
  const total = days.reduce((sum, day) => sum + day[field], 0);

  return (
    <figure className="mb-0">
      <figcaption className="d-flex justify-content-between mb-2">
        {title}
        <small className="text-body-secondary">most in one day: {max}</small>
      </figcaption>
      <div className="day-chart border-bottom" role="img" aria-label={`${title}: ${total} in ${days.length} days, at most ${max} in one day`}>
        {days.map((item) => (
          <div key={item.day} className="day-chart-column" title={`${shortDay(item.day)}: ${item[field]}`}>
            <div className="day-chart-bar" style={{ height: `${max ? (item[field] / max) * 100 : 0}%` }} />
          </div>
        ))}
      </div>
      <div className="d-flex justify-content-between text-body-secondary">
        <small>{shortDay(days[0].day)}</small>
        <small>{shortDay(days[days.length - 1].day)}</small>
      </div>
    </figure>
  );
}

export default DayChart;
