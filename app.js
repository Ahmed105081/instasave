const input = document.getElementById("mediaUrl");
const button = document.getElementById("downloadBtn");
const buttonText = document.getElementById("buttonText");
const statusBox = document.getElementById("status");

document.getElementById("year").textContent = new Date().getFullYear();

function showStatus(message, kind = "") {
  statusBox.textContent = message;
  statusBox.className = `status ${kind}`;
}

document.getElementById("pasteBtn").addEventListener("click", async () => {
  try {
    input.value = await navigator.clipboard.readText();
    showStatus("Link pasted. Check it before downloading.");
  } catch {
    showStatus("Clipboard access is unavailable. Paste the link manually.");
  }
});

button.addEventListener("click", async () => {
  const url = input.value.trim();
  if (!url) return showStatus("Paste a direct media URL first.");
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") throw new Error("Only secure HTTPS links are accepted.");
  } catch (e) {
    return showStatus(e.message || "Enter a valid URL.");
  }

  button.disabled = true;
  buttonText.textContent = "Preparing…";
  showStatus("Checking the media link…");
  try {
    const response = await fetch("/api/download", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({url})
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || "Download failed. Check the URL and try again.");
    }
    const blob = await response.blob();
    const disposition = response.headers.get("Content-Disposition") || "";
    const match = disposition.match(/filename="?([^";]+)"?/i);
    const filename = match ? match[1] : "instasave-media";
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objectUrl; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(objectUrl);
    showStatus("Your file is ready.", "success");
  } catch (e) {
    showStatus(e.message);
  } finally {
    button.disabled = false;
    buttonText.textContent = "Download media";
  }
});
