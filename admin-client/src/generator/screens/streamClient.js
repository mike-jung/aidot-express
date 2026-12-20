// Shared by preview and both export targets. The token is read afresh on
// reconnect. Never put credentials in the event URL or persist a preview token.
export const streamClient=String.raw`function watchChanges(url, getToken) {
  const events = new EventTarget();
  const stop = new AbortController();
  let timer, retry = 1000;
  events.close = () => { clearTimeout(timer); stop.abort(); };
  async function connect() {
    let reader;
    try {
      const token = getToken();
      const response = await fetch(url, {
        signal: stop.signal, redirect: 'error', cache: 'no-store', credentials: 'same-origin',
        headers: { Accept: 'text/event-stream', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      });
      if (response.status !== 200 || !/^text\/event-stream\b/i.test(response.headers.get('content-type') || '')) {
        await response.body?.cancel();
        throw Error('Stream unavailable');
      }
      reader = response.body.getReader();
      events.onopen?.();
      const decoder = new TextDecoder();
      let partial = '';
      while (!stop.signal.aborted) {
        const { done, value } = await reader.read();
        if (done) throw Error('Stream closed');
        partial += decoder.decode(value, { stream: true });
        const frames = partial.split(/\r?\n\r?\n/);
        partial = frames.pop();
        if (partial.length > 65536) throw Error('Event too large');
        for (const frame of frames) {
          if (/^event: *change\r?$/m.test(frame) && /^data:/m.test(frame)) events.dispatchEvent(new Event('change'));
          retry = 1000;
        }
      }
    } catch {
      if (!stop.signal.aborted) {
        events.onerror?.();
        timer = setTimeout(connect, retry);
        retry = Math.min(30000, retry * 2);
      }
    } finally {
      await reader?.cancel().catch(() => {});
    }
  }
  connect();
  return events;
}`;
