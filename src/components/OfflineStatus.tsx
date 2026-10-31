"use client";

import { useEffect, useState } from "react";

export function OfflineStatus() {
  const [status, setStatus] = useState("");
  useEffect(() => {
    let mounted = true;
    let ready = false;
    const update = () => {
      if (mounted) setStatus(!navigator.onLine ? "You’re offline. Reading changes still save on this device." : ready ? "Ready to use offline" : "");
    };
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    const timer = setTimeout(update, 0);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" })
        .then(() => navigator.serviceWorker.ready)
        .then(() => { ready = true; update(); })
        .catch(() => { if (mounted) setStatus("Offline setup is unavailable. Reopen online to try again."); });
    }
    return () => { mounted = false; clearTimeout(timer); window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  return status ? <p role="status" className="text-center text-xs text-stone-500 dark:text-stone-400">{status}</p> : null;
}
