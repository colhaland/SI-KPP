"use client";

import { useState } from "react";
import QRCode from "qrcode";
import Image from "next/image";
import { reissueMemberQrAction } from "./actions";

export function MemberQrCard({ customerCode }: { customerCode: string }) {
  const [qrImage, setQrImage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function issueQr() {
    setPending(true);
    setError("");
    const result = await reissueMemberQrAction();
    if (!result.ok) {
      setError(result.error.message);
      setPending(false);
      return;
    }
    try {
      setQrImage(await QRCode.toDataURL(result.data.token, {
        width: 320,
        margin: 2,
        errorCorrectionLevel: "M",
      }));
    } catch {
      setError("QR Code gagal dibuat. Coba terbitkan ulang.");
    }
    setPending(false);
  }

  return (
    <section className="member-qr-card" aria-label="QR pelanggan">
      <p className="public-label">Identitas pelanggan</p>
      <h2>{customerCode}</h2>
      {qrImage ? (
        <Image
          src={qrImage}
          alt={`QR Code pelanggan ${customerCode}`}
          width={320}
          height={320}
          unoptimized
        />
      ) : (
        <p className="session-copy">Terbitkan QR untuk menampilkan identitas pelanggan.</p>
      )}
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <button className="secondary-action" type="button" onClick={issueQr} disabled={pending}>
        {pending ? "Menerbitkan..." : qrImage ? "Terbitkan QR baru" : "Terbitkan QR"}
      </button>
    </section>
  );
}
