const ALLOWED_HOSTS = [
  "cdninstagram.com",
  "fbcdn.net"
];

function hostAllowed(hostname) {
  const host = hostname.toLowerCase();
  return ALLOWED_HOSTS.some(root => host === root || host.endsWith("." + root));
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({error: "Method not allowed"});
  }

  try {
    const {url} = req.body || {};
    if (typeof url !== "string" || url.length > 5000) {
      return res.status(400).json({error: "A valid direct media URL is required."});
    }

    let parsed;
    try { parsed = new URL(url); } catch {
      return res.status(400).json({error: "Invalid URL."});
    }
    if (parsed.protocol !== "https:" || !hostAllowed(parsed.hostname)) {
      return res.status(400).json({
        error: "For safety, only HTTPS media links hosted on approved Instagram/Meta CDN domains are accepted."
      });
    }

    const upstream = await fetch(parsed.toString(), {
      redirect: "manual",
      headers: {"User-Agent": "InstaSave/1.0"}
    });

    if (upstream.status >= 300 && upstream.status < 400) {
      return res.status(400).json({error: "Redirected media links are not supported. Use the final direct media URL."});
    }
    if (!upstream.ok) {
      return res.status(502).json({error: "The media host did not provide this file. The link may be expired or inaccessible."});
    }

    const type = upstream.headers.get("content-type") || "application/octet-stream";
    if (!type.startsWith("image/") && !type.startsWith("video/")) {
      return res.status(415).json({error: "The URL did not return an image or video file."});
    }

    const length = Number(upstream.headers.get("content-length") || 0);
    const MAX_BYTES = 50 * 1024 * 1024;
    if (length > MAX_BYTES) {
      return res.status(413).json({error: "Files larger than 50 MB are not supported."});
    }

    const buffer = Buffer.from(await upstream.arrayBuffer());
    if (buffer.length > MAX_BYTES) {
      return res.status(413).json({error: "Files larger than 50 MB are not supported."});
    }

    const ext = type.includes("mp4") ? "mp4" :
                type.includes("webp") ? "webp" :
                type.includes("png") ? "png" :
                type.includes("gif") ? "gif" : "jpg";
    res.setHeader("Content-Type", type);
    res.setHeader("Content-Length", buffer.length);
    res.setHeader("Content-Disposition", `attachment; filename="instasave-${Date.now()}.${ext}"`);
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(buffer);
  } catch (error) {
    return res.status(500).json({error: "Unexpected server error. Please try again."});
  }
};
