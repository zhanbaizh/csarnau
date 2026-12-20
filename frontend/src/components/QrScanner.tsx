import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";

const READER_ID = "qr-reader";

/**
 * Register-side QR capture. Defaults to the phone/tablet camera (works with
 * zero extra hardware), with a manual paste fallback for testing or if the
 * shop ends up using a dedicated barcode scanner instead — see
 * docs/ARCHITECTURE.md open questions, this hasn't been decided yet so both
 * paths stay available.
 */
export function QrScanner({ onScan }: { onScan: (token: string) => void }) {
  const [mode, setMode] = useState<"camera" | "manual">("camera");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualValue, setManualValue] = useState("");
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    if (mode !== "camera") return;

    const scanner = new Html5Qrcode(READER_ID);
    scannerRef.current = scanner;
    let cancelled = false;
    // html5-qrcode throws (rather than rejecting cleanly) if stop() is
    // called before start() has actually resolved — reachable any time the
    // component unmounts while the camera is still initializing (e.g. the
    // user navigates away quickly). Only ever stop a scanner we know is running.
    let running = false;

    const stopAndClear = () => scanner.stop().then(() => scanner.clear()).catch(() => {});

    scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: 240 },
        (decodedText) => {
          if (!cancelled) onScan(decodedText);
        },
        () => {
          // Per-frame "no QR found" callback — expected constantly, ignore.
        },
      )
      .then(() => {
        running = true;
        // Unmounted while start() was still in flight — it's running now, so stop it.
        if (cancelled) stopAndClear();
      })
      .catch((err) => {
        if (!cancelled) setCameraError(err instanceof Error ? err.message : String(err));
      });

    return () => {
      cancelled = true;
      if (running) stopAndClear();
    };
  }, [mode, onScan]);

  return (
    <div>
      <div className="tabs">
        <button className={mode === "camera" ? "active" : ""} onClick={() => setMode("camera")}>
          Scan camera
        </button>
        <button className={mode === "manual" ? "active" : ""} onClick={() => setMode("manual")}>
          Enter code
        </button>
      </div>

      {mode === "camera" ? (
        <>
          <div id={READER_ID} />
          {cameraError && (
            <p className="error-banner">
              Camera unavailable ({cameraError}). Use "Enter code" instead, or check the browser
              granted camera permission.
            </p>
          )}
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (manualValue.trim()) onScan(manualValue.trim());
            setManualValue("");
          }}
        >
          <label htmlFor="manual-token">Customer's code</label>
          <input
            id="manual-token"
            value={manualValue}
            onChange={(e) => setManualValue(e.target.value)}
            placeholder="Paste or type the token"
          />
          <button type="submit">Use this code</button>
        </form>
      )}
    </div>
  );
}
