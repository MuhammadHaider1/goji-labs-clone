"use client";

import { useSyncExternalStore } from "react";
import styles from "./About.module.css";

const cities = [
  { name: "Los Angeles", timeZone: "America/Los_Angeles" },
  { name: "New York", timeZone: "America/New_York" },
  { name: "Kyiv", timeZone: "Europe/Kyiv" },
].map(({ name, timeZone }) => ({
  name,
  clock: new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }),
}));

const minuteMs = 60_000;
const currentMinute = () => Math.floor(Date.now() / minuteMs);
const serverMinute = () => null;

function subscribeToClock(notify: () => void) {
  let timer: number;
  function tick() {
    window.clearTimeout(timer);
    notify();
    timer = window.setTimeout(tick, minuteMs - Date.now() % minuteMs);
  }
  tick();
  document.addEventListener("visibilitychange", tick);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", tick);
  };
}

export default function LocalTimes() {
  const minute = useSyncExternalStore(subscribeToClock, currentMinute, serverMinute);

  return (
    <div className={styles.clocks}>
      <p className={styles.clockLabel}>Live · local time</p>
      <dl aria-label="Local time across the team">
        {cities.map(({ name, clock }) => {
          const time = minute === null ? null : clock.format(minute * minuteMs);
          const offHours = time !== null && (time < "09:00" || time >= "18:00");
          return (
            <div key={name}>
              <dt>{name}</dt>
              <dd className={offHours ? styles.offHours : undefined}>
                {time ? <time dateTime={time}>{time}</time> : "–:–"}
              </dd>
            </div>
          );
        })}
        <div className={styles.online} title="Published team snapshot">
          <dt>online now</dt><dd>23</dd>
        </div>
      </dl>
    </div>
  );
}
