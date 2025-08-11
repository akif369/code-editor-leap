let internalClipboard = "";

require.config({ paths: { vs: "node_modules/monaco-editor/min/vs" } });
require(["vs/editor/editor.main"], function () {
  const editor = monaco.editor.create(document.getElementById("container"), {
    // value: "// One-way clipboard: Copy to host works, Paste from host blocked",
    placeholder:"hello",
    language: "c",
    theme: "vs-dark"
  });

  function copyInternal(alsoToHost = true) {
    internalClipboard = editor.getModel().getValueInRange(editor.getSelection());
    console.log("Copied internally:", internalClipboard);
    if (alsoToHost && internalClipboard) {
      window.menuAPI.writeHostClipboard(internalClipboard);
      console.log("Copied to host clipboard too.");
    }
  }

  function cutInternal() {
    copyInternal(true);
    editor.executeEdits("", [{ range: editor.getSelection(), text: "" }]);
  }

  function pasteInternal() {
    // No OS clipboard read — paste only from our internalClipboard
    if (internalClipboard) {
      editor.executeEdits("", [{ range: editor.getSelection(), text: internalClipboard }]);
      console.log("Pasted internally:", internalClipboard);
    }
  }

  // Keyboard handling
  editor.onKeyDown((e) => {
    if ((e.ctrlKey || e.metaKey) && e.code === "KeyC") { e.preventDefault(); copyInternal(true); }
    if ((e.ctrlKey || e.metaKey) && e.code === "KeyX") { e.preventDefault(); cutInternal(); }
    if ((e.ctrlKey || e.metaKey) && e.code === "KeyV") { e.preventDefault(); pasteInternal(); }
  });

  // Menu handling
  window.menuAPI.onCopy(() => copyInternal(true));
  window.menuAPI.onPaste(() => pasteInternal());

  // Block context menu
  window.addEventListener("contextmenu", (e) => e.preventDefault());
});
