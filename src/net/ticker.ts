// Browsers all but stop a hidden page's own timers. A worker's keep going, so a host can look away without freezing everyone.
setInterval(() => postMessage(0), 33);
