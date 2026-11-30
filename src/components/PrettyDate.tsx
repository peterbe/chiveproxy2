const UNITS: { seconds: number; singular: string }[] = [
  { seconds: 31536000, singular: "year" },
  { seconds: 2592000, singular: "month" },
  { seconds: 86400, singular: "day" },
  { seconds: 3600, singular: "hour" },
  { seconds: 60, singular: "minute" },
  { seconds: 1, singular: "second" },
];

function humanizeSeconds(totalSeconds: number) {
  const seconds = Math.abs(Math.round(totalSeconds));

  for (const { seconds: unitSeconds, singular } of UNITS) {
    if (seconds >= unitSeconds) {
      const value = Math.floor(seconds / unitSeconds);
      return `${value} ${singular}${value === 1 ? "" : "s"}`;
    }
  }

  return "0 seconds";
}

export function PrettyPrintDate({
  date,
  withDate = true,
}: {
  date: string | Date;
  withDate?: boolean;
}) {
  const parsedDate = date instanceof Date ? date : new Date(date);
  const ageSeconds = getAgeSeconds(parsedDate);
  return (
    <>{`${withDate ? `${parsedDate.toLocaleDateString()} - ` : ""}${humanizeSeconds(ageSeconds)} ago`}</>
  );
}
function getAgeSeconds(date: Date) {
  return (Date.now() - date.getTime()) / 1000;
}
