export function normalize(states) {
  return states.filter(s=>Number.isFinite(s[5]) && Number.isFinite(s[6])).map(s=>({
    id:s[0], callsign:(s[1]||'').trim() || s[0].toUpperCase(),
    country:s[2], lon:s[5], lat:s[6], altitude:s[7] ?? s[13],
    onGround:s[8], speed:s[9], heading:s[10], verticalRate:s[11]
  }));
}