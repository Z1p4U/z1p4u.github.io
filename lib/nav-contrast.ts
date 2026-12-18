type RgbaColor = { red: number; green: number; blue: number; alpha: number };

function parseComputedColor(value: string): RgbaColor | null {
  const match = value.match(/rgba?\(([^)]+)\)/i);
  if (!match) return null;

  const channels = match[1]
    .replace("/", " ")
    .trim()
    .split(/[\s,]+/);
  if (channels.length < 3) return null;

  const channel = (part: string) =>
    part.endsWith("%")
      ? (Number.parseFloat(part) / 100) * 255
      : Number.parseFloat(part);
  const alpha = channels[3]
    ? channels[3].endsWith("%")
      ? Number.parseFloat(channels[3]) / 100
      : Number.parseFloat(channels[3])
    : 1;

  return {
    red: channel(channels[0]),
    green: channel(channels[1]),
    blue: channel(channels[2]),
    alpha,
  };
}

function compositeColor(
  foreground: RgbaColor,
  background: RgbaColor,
): RgbaColor {
  const alpha = foreground.alpha + background.alpha * (1 - foreground.alpha);
  if (!alpha) return { red: 0, green: 0, blue: 0, alpha: 0 };

  return {
    red:
      (foreground.red * foreground.alpha +
        background.red * background.alpha * (1 - foreground.alpha)) /
      alpha,
    green:
      (foreground.green * foreground.alpha +
        background.green * background.alpha * (1 - foreground.alpha)) /
      alpha,
    blue:
      (foreground.blue * foreground.alpha +
        background.blue * background.alpha * (1 - foreground.alpha)) /
      alpha,
    alpha,
  };
}

function sampleImageColor(
  image: HTMLImageElement,
  x: number,
  y: number,
  context: CanvasRenderingContext2D,
): RgbaColor | null {
  if (!image.complete || !image.naturalWidth || !image.naturalHeight)
    return null;

  try {
    const imageUrl = new URL(image.currentSrc || image.src, document.baseURI);
    if (imageUrl.origin !== window.location.origin) return null;
  } catch {
    return null;
  }

  const rect = image.getBoundingClientRect();
  if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
    return null;
  }

  const style = window.getComputedStyle(image);
  const fit = style.objectFit;
  let renderedWidth = rect.width;
  let renderedHeight = rect.height;

  if (fit === "cover" || fit === "contain" || fit === "scale-down") {
    const scaleX = rect.width / image.naturalWidth;
    const scaleY = rect.height / image.naturalHeight;
    const scale =
      fit === "cover"
        ? Math.max(scaleX, scaleY)
        : fit === "scale-down"
          ? Math.min(1, scaleX, scaleY)
          : Math.min(scaleX, scaleY);
    renderedWidth = image.naturalWidth * scale;
    renderedHeight = image.naturalHeight * scale;
  }

  const [positionX = "50%", positionY = "50%"] =
    style.objectPosition.split(" ");
  const positionOffset = (position: string, freeSpace: number) => {
    if (position.endsWith("%")) {
      return (Number.parseFloat(position) / 100) * freeSpace;
    }
    if (position === "center") return freeSpace / 2;
    if (position === "right" || position === "bottom") return freeSpace;
    return Number.parseFloat(position) || 0;
  };
  const offsetX = positionOffset(positionX, rect.width - renderedWidth);
  const offsetY = positionOffset(positionY, rect.height - renderedHeight);
  const sourceX = Math.floor(
    ((x - rect.left - offsetX) / renderedWidth) * image.naturalWidth,
  );
  const sourceY = Math.floor(
    ((y - rect.top - offsetY) / renderedHeight) * image.naturalHeight,
  );
  if (
    sourceX < 0 ||
    sourceX >= image.naturalWidth ||
    sourceY < 0 ||
    sourceY >= image.naturalHeight
  ) {
    return null;
  }

  try {
    context.clearRect(0, 0, 1, 1);
    context.drawImage(image, sourceX, sourceY, 1, 1, 0, 0, 1, 1);
    const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
    return { red, green, blue, alpha: alpha / 255 };
  } catch {
    context.canvas.width = 1;
    return null;
  }
}

export function getTextColorAtPoint(
  nav: HTMLElement,
  x: number,
  y: number,
  context: CanvasRenderingContext2D,
): string {
  const pageBackground = parseComputedColor(
    window.getComputedStyle(document.body).backgroundColor,
  ) ??
    parseComputedColor(
      window.getComputedStyle(document.documentElement).backgroundColor,
    ) ?? { red: 6, green: 6, blue: 14, alpha: 1 };
  let background = pageBackground;
  const elements = document
    .elementsFromPoint(x, y)
    .filter((element) => !nav.contains(element));

  for (const element of elements.reverse()) {
    const style = window.getComputedStyle(element);
    const opacity = Number.parseFloat(style.opacity) || 0;
    const color = parseComputedColor(style.backgroundColor);

    if (color && color.alpha > 0 && opacity > 0) {
      background = compositeColor(
        { ...color, alpha: color.alpha * opacity },
        background,
      );
    }

    if (element instanceof HTMLImageElement) {
      const imageColor = sampleImageColor(element, x, y, context);
      if (imageColor && opacity > 0) {
        background = compositeColor(
          { ...imageColor, alpha: imageColor.alpha * opacity },
          background,
        );
      }
    }
  }

  const luminance = [background.red, background.green, background.blue]
    .map((channel) => {
      const normalized = channel / 255;
      return normalized <= 0.04045
        ? normalized / 12.92
        : ((normalized + 0.055) / 1.055) ** 2.4;
    })
    .reduce(
      (sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index],
      0,
    );

  return luminance > 0.179 ? "#000" : "#fff";
}
