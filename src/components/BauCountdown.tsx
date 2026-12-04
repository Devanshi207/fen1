"use client";

import { useSyncExternalStore } from "react";

// BAU 2027 opens on 11 January at 9:00 in Munich (UTC+1 in winter), which is 13:30 in India.
// Written with its offset, so it is the same real moment whatever the visitor's time zone.
const OPENS = Date.parse("2027-01-11T09:00:00+01:00");
// The countdown block disappears once the last day, 15 January, is over in Munich
const ENDS = Date.parse("2027-01-16T00:00:00+01:00");
// The numbers count to 9:00 on 11 January on the visitor's own clock, so they differ from region to region.
// East of Munich they reach zero before the doors open; west of Munich the doors open before they reach zero.
const localNine = () => new Date(2027, 0, 11, 9, 0, 0).getTime();

const two = (n: number) => String(n).padStart(2, "0");

// The opening moment written in a time zone, for example "January 11, 2027 at 1:30 PM".
// With no zone given it uses the visitor's own, taken from their device.
const openingIn = (timeZone?: string) =>
  new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).format(OPENS);
// The visitor's region by name, for example "India Standard Time"
const regionName = () => new Intl.DateTimeFormat("en-US", { timeZoneName: "long" }).formatToParts(OPENS).find((p) => p.type === "timeZoneName")?.value;

// The clock, to the whole second. The server has no visitor's clock, so it says 0 and the page is sent with dashes.
const subscribe = (tick: () => void) => {
  const timer = window.setInterval(tick, 1000);
  return () => window.clearInterval(timer);
};
const now = () => Math.floor(Date.now() / 1000) * 1000;
const onServer = () => 0;

/** Home, under the BAU 2027 video: the time left until the fair opens, the same countdown as on the Kyozon website. */
export default function BauCountdown() {
  const time = useSyncExternalStore(subscribe, now, onServer);
  const running = time > 0;

  if (time >= ENDS) return null;

  if (time >= OPENS) return <p className="bau-count bau-count-on">BAU 2027 is on now. Meet us at Hall B4, Stand 527.</p>;

  // Stays at zero until BAU has really opened, which is when the message above takes over
  const left = running ? Math.max(0, Math.floor((localNine() - time) / 1000)) : 0;
  const parts = [
    { label: "Days", value: String(Math.floor(left / 86400)) },
    { label: "Hours", value: two(Math.floor(left / 3600) % 24) },
    { label: "Minutes", value: two(Math.floor(left / 60) % 60) },
    { label: "Seconds", value: two(left % 60) },
  ];
  const local = running ? openingIn() : "";
  const munich = running ? openingIn("Europe/Berlin") : "";

  return (
    <div className="bau-count">
      <p className="bau-count-title">BAU 2027 starts in</p>
      <div role="timer" className="bau-count-grid">
        {parts.map((p) => (
          <div key={p.label}>
            <span className="bau-count-n">{running ? p.value : "–"}</span>
            <span className="bau-count-l">{p.label}</span>
          </div>
        ))}
      </div>
      <p className="bau-count-when">{running ? `${local} (${regionName()})` : " "}</p>
      {/* Visitors on Munich's clock already see this time above */}
      {local !== munich && <p className="bau-count-munich">Munich time: {munich}</p>}
    </div>
  );
}
