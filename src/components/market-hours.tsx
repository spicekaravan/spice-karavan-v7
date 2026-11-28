const schedule = [
  { date: "2026-11-28", title: "Saturday, November 28", hours: "11:00 AM – 5:00 PM" },
  { date: "2026-11-29", title: "Sunday, November 29", hours: "10:00 AM – 3:00 PM" },
];

export function MarketHours() {
  return (
    <ul className="market-hours" aria-label="Market hours">
      {schedule.map(({ date, title, hours }) => (
        <li key={date}>
          <strong><time dateTime={date}>{title}</time></strong>
          <span>{hours}</span>
        </li>
      ))}
    </ul>
  );
}
