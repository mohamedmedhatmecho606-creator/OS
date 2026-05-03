function runPriority(processes) {

  const procs = processes.map(p => ({
    ...p,
    remaining:    p.burst,
    finishTime:   null,
    firstRunTime: null,
  }));

  const n       = procs.length;
  let time      = Math.min(...procs.map(p => p.arrival));
  let done      = 0;
  const ganttRaw = [];

  while (done < n) {

    // All processes that have arrived and still have work
    const available = procs.filter(p => p.arrival <= time && p.remaining > 0);

    if (available.length === 0) {
      // CPU idle — jump to next arrival
      const upcoming = procs.filter(p => p.remaining > 0 && p.arrival > time);
      if (upcoming.length === 0) break;
      time = Math.min(...upcoming.map(p => p.arrival));
      continue;
    }


    available.sort((a, b) =>
      a.priority - b.priority ||
      a.arrival  - b.arrival  ||
      a.id.localeCompare(b.id)
    );

    const current = available[0];


    if (current.firstRunTime === null) {
      current.firstRunTime = time;
    }

 
    const nextArrivals = procs
      .filter(p => p.arrival > time && p.remaining > 0)
      .map(p => p.arrival);

    const nextEvent   = nextArrivals.length > 0 ? Math.min(...nextArrivals) : Infinity;
    const canRunUntil = time + current.remaining;
    const runUntil    = Math.min(canRunUntil, nextEvent);
    const duration    = runUntil - time;

    ganttRaw.push({ pid: current.id, start: time, end: runUntil });

    current.remaining -= duration;
    time               = runUntil;

    if (current.remaining <= 0) {
      current.finishTime = time;
      done++;
    }

  }

  return { gantt: mergeGantt(ganttRaw), procs };
}

function mergeGantt(raw) {
  if (raw.length === 0) return [];
  const merged = [{ ...raw[0] }];
  for (let i = 1; i < raw.length; i++) {
    const last = merged[merged.length - 1];
    if (raw[i].pid === last.pid && raw[i].start === last.end) {
      last.end = raw[i].end;
    } else {
      merged.push({ ...raw[i] });
    }
  }
  return merged;
}
