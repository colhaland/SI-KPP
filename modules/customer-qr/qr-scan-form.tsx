"use client";

import { useEffect, useRef, useState } from "react";
import { recordCustomerQrScanAction } from "./actions";
import type { CustomerQrScanActionResult } from "./actions";

export function QrScanForm() {
  const scannerContainer = useRef<HTMLDivElement>(null);
  const processing = useRef(false);
  const [state, setState] = useState<CustomerQrScanActionResult>({
    ok: false,
    error: { code: "", message: "" },
  });

  useEffect(() => {
    let scanner: import("html5-qrcode").Html5QrcodeScanner | null = null;
    let mounted = true;

    async function startScanner() {
      if (!scannerContainer.current) return;
      const { Html5QrcodeScanner } = await import("html5-qrcode");
      if (!mounted || !scannerContainer.current) return;
      scanner = new Html5QrcodeScanner(
        "customer-qr-scanner",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false,
      );
      scanner.render(
        async (token) => {
          if (processing.current) return;
          processing.current = true;
          const formData = new FormData();
          formData.set("token", token);
          setState(await recordCustomerQrScanAction(formData));
          processing.current = false;
        },
        () => undefined,
      );
    }

    void startScanner();
    return () => {
      mounted = false;
      void scanner?.clear();
    };
  }, []);

  async function submitManual(formData: FormData) {
    setState(await recordCustomerQrScanAction(formData));
  }

  return (
    <div className="qr-scan-panel">
      <h2>Pindai QR pelanggan</h2>
      <div id="customer-qr-scanner" ref={scannerContainer} />
      {state.ok ? (
        state.data.customerCode ? (
          <p className="form-success" role="status">
            Pelanggan {state.data.customerCode} ditemukan dan pemindaian dicatat.
          </p>
        ) : null
      ) : state.error.message ? (
        <p className="form-error" role="alert">{state.error.message}</p>
      ) : null}
      <form action={submitManual} className="sign-in-form">
        <label htmlFor="qr-token">Kode hasil pemindaian QR manual</label>
        <input
          id="qr-token"
          name="token"
          autoComplete="off"
          maxLength={128}
          required
        />
        <button className="secondary-action" type="submit">Catat pemindaian manual</button>
      </form>
    </div>
  );
}
