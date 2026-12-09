import { useEffect, useState } from "react";

export function useCornerColor(src: string) {
  const [color, setColor] = useState<string | null>(null);

  useEffect(() => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = src;

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, 1, 1, 0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;

      setColor(a >= 250 ? `rgb(${r}, ${g}, ${b})` : null);
    };
  }, [src]);

  return color;
}
