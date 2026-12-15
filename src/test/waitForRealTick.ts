/**
 * Resolves on a later turn of the real event loop. A test that fakes `setTimeout` uses it to
 * let an aborted request settle, since `waitFor` polls on the faked timer and would hang.
 */
function waitForRealTick(): Promise<void> {
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();

    port1.onmessage = () => {
      port1.close();
      resolve();
    };
    port2.postMessage(null);
  });
}

export { waitForRealTick };
