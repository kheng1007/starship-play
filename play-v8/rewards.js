// A portal wrapper supplies an initialized SDK only after approval and consent.
// Standalone Pages never loads a third-party script. The simulator has a separate save.
const sandboxAds = new URLSearchParams(location.search).get("ads") === "test";
const demoLevel =
  sandboxAds &&
  [1, 10, 20].includes(Number(new URLSearchParams(location.search).get("demo")))
    ? Number(new URLSearchParams(location.search).get("demo"))
    : 0;
const forceOpening=sandboxAds&&new URLSearchParams(location.search).has("opening");
const portal = window.starshipPortal;
let pendingAd = false,
  nextOffer = 0;
const canOffer = () =>
  sandboxAds ||
  !!(
    portal?.enabled &&
    navigator.onLine &&
    Date.now() >= nextOffer &&
    ((portal.name === "crazy" && portal.sdk?.ad?.requestAd) ||
      (portal.name === "y8" && portal.sdk?.showAd) ||
      (portal.name === "gamepix" && portal.sdk?.ads?.reward))
  );
function requestReward(placement) {
  if (
    pendingAd ||
    !canOffer() ||
    (inSortie && (!paused || hp > 0 || placement !== "revive"))
  )
    return Promise.resolve(false);
  pendingAd = true;
  return new Promise((resolve) => {
    let done = false,
      started = false,
      cleanup;
    const timer = setTimeout(() => finish(false), 90000);
    const mute = () => {
      if (!done) {
        started = true;
        if (masterGain) {
          masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
          masterGain.gain.setValueAtTime(0, audioCtx.currentTime);
        }
      }
    };
    function finish(ok) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try {
        cleanup?.();
      } catch {}

      if ($("testAd").open) $("testAd").close();
      if (!sandboxAds) nextOffer = Date.now() + (ok ? 90000 : 20000);
      queueMicrotask(() => {
        pendingAd = false;
        if (started) syncGain();
        resolve(ok === true);
      });
    }
    const fail = () => finish(false);
    try {
      if (sandboxAds) {
        mute();
        const dlg = $("testAd");
        dlg.oncancel = fail;
        $("simulate").onclick = () => finish(true);
        $("skip").onclick = fail;
        dlg.showModal();
      } else {
        const sdk = portal.sdk;
        if (portal.name === "crazy") {
          const result = sdk.ad.requestAd("rewarded", {
            adStarted: mute,
            adError: fail,
            adFinished: () => finish(true),
          });
          result?.catch?.(fail);
        } else if (portal.name === "y8") {
          let viewed = false;
          sdk
            .showAd({
              type: "reward",
              name: placement,
              beforeAd: mute,
              beforeReward: (show) => {
                if (!done) show();
              },
              adViewed: () => (viewed = true),
              adDismissed: fail,
              adBreakDone: () => finish(viewed),
            })
            ?.catch?.(fail);
        } else {
          if (sdk.events?.on && sdk.events?.off) {
            cleanup = () => sdk.events.off("pause", mute);
            sdk.events.on("pause", mute);
          } else mute();
          sdk.ads.reward().then((r) => finish(r?.success === true), fail);
        }
      }
    } catch {
      fail();
    }
  });
}
function rewardButton(id, offer, enabled) {
  const b = $(id);
  b.hidden = !enabled || !canOffer();
  b.textContent = (sandboxAds ? "TEST · " : "WATCH AD · ") + offer;
}
