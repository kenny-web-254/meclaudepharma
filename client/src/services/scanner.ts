export interface ScannerResult {
  text: string;
  format: string;
  provider: "zxing" | "html5-qrcode" | "manual";
}

export async function scanWithZXing(videoElement: HTMLVideoElement): Promise<ScannerResult> {
  const { BrowserMultiFormatReader } = await import("@zxing/browser");
  const reader = new BrowserMultiFormatReader();
  const result = await reader.decodeOnceFromVideoDevice(undefined, videoElement);
  return {
    text: result.getText(),
    format: result.getBarcodeFormat().toString(),
    provider: "zxing"
  };
}

export async function createHtml5QrScanner(elementId: string) {
  const { Html5Qrcode } = await import("html5-qrcode");
  return new Html5Qrcode(elementId);
}

export function createManualScanResult(text: string): ScannerResult {
  return {
    text,
    format: text.startsWith("http") ? "QR_CODE" : "EAN_13",
    provider: "manual"
  };
}
