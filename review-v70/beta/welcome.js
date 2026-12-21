(() => {
  const tutorial = $("brief"),
    notes = $("feedback"),
    note = $("note");
  function showIntro() {
    if (W < H || !ready || !docked() || document.querySelector("dialog[open]"))
      return;
    try {
      if (localStorage.getItem(SAVE_KEY + ".guide")) return;
    } catch {}
    tutorial.showModal();
  }
  tutorial.onclose = () => {
    try {
      localStorage.setItem(SAVE_KEY + ".guide", "1");
    } catch {}
    window.removeEventListener("resize", showIntro);
  };
  $("toPort").onclick = () => tutorial.close();
  $("how").onclick = () => tutorial.showModal();
  $("notes").onclick = () => notes.showModal();
  $("backNotes").onclick = () => {
    note.value = "";
    $("confirmCopy").textContent = "";
    notes.close();
  };
  $("share").hidden = typeof navigator.share !== "function";
  const content = () =>
    "Starship Evolution V7.0 · Public Beta\n" + note.value.trim();
  const missing = () => {
    if (note.value.trim()) return false;
    $("confirmCopy").textContent = "Write a note first, or go back.";
    note.focus();
    return true;
  };
  $("copy").onclick = async () => {
    if (missing()) return;
    try {
      await navigator.clipboard.writeText(content());
      $("confirmCopy").textContent = "Copied. Paste it in your chat.";
    } catch {
      note.focus();
      note.select();
      $("confirmCopy").textContent = "Select Copy on your device.";
    }
  };
  $("share").onclick = async () => {
    if (missing()) return;
    try {
      await navigator.share({ text: content() });
    } catch (e) {
      if (e.name !== "AbortError")
        $("confirmCopy").textContent = "Use Copy to share manually.";
    }
  };
  window.addEventListener("resize", showIntro);
  window.addEventListener("load", showIntro);
})();
