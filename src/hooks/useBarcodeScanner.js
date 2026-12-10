import { useEffect } from "react";

const useBarcodeScanner = ({
  onScan,
  enabled = true,
  maxDelay = 80,
  minLength = 4,
}) => {
  useEffect(() => {
    if (!enabled) return;

    let buffer = "";
    let lastKeyTime = 0;

    const resetBuffer = () => {
      buffer = "";
      lastKeyTime = 0;
    };

    const handleKeyDown = (event) => {
      const target = event.target;

      const isEditable =
        target instanceof HTMLElement &&
        (
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
          target.isContentEditable
        );

      // ไม่รบกวนการกรอกข้อมูลใน Form
      if (
        isEditable ||
        event.defaultPrevented ||
        event.isComposing ||
        event.repeat ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey
      ) {
        resetBuffer();
        return;
      }

      const currentTime = performance.now();

      const elapsed = currentTime - lastKeyTime;

      // ถ้าพิมพ์ช้าเกินไป ให้เริ่ม Buffer ใหม่
      if (lastKeyTime && elapsed > maxDelay) {
        buffer = "";
      }

      if (event.key === "Enter") {
        const barcode = buffer.trim();

        resetBuffer();

        if (barcode.length >= minLength) {
          event.preventDefault();

          onScan(barcode);
        }

        return;
      }

      // รองรับ Barcode ที่มีตัวอักษรและตัวเลข
      if (event.key.length === 1) {
        buffer += event.key;

        lastKeyTime = currentTime;
      } else {
        resetBuffer();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("blur", resetBuffer);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("blur", resetBuffer);
    };
  }, [enabled, onScan, maxDelay, minLength]);
};

export default useBarcodeScanner;