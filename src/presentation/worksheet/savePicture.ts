import { SHEET } from './paper';

/** 2000 pixels across: sharp on an A4 page at 240 dots per inch. */
const SCALE = 2.5;

/** Saves the sheet as a PNG file. Rejects when the browser cannot draw it. */
export async function savePicture(sheet: SVGSVGElement, fileName: string): Promise<void> {
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = SHEET.width * SCALE;
  canvas.height = SHEET.height * SCALE;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('no 2d canvas');
  paint(sheet, context);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('no PNG');
  download(blob, fileName);
}

/**
 * Copies the sheet from the page, shape by shape. Loading the SVG as an image is
 * shorter, but its fonts may arrive after it is drawn, and then ň or ş silently
 * comes out in another font. Here the letters are the ones already on the page.
 */
function paint(sheet: SVGSVGElement, context: CanvasRenderingContext2D): void {
  context.textRendering = 'geometricPrecision';
  const toSheet = sheet.getScreenCTM()?.inverse();
  if (!toSheet) throw new Error('the sheet is not on the page');
  for (const element of sheet.querySelectorAll<SVGGraphicsElement>('rect, polygon, line, circle, path, text')) {
    const place = element.getScreenCTM();
    if (!place) continue;
    const { a, b, c, d, e, f } = toSheet.multiply(place);
    context.setTransform(SCALE * a, SCALE * b, SCALE * c, SCALE * d, SCALE * e, SCALE * f);
    const style = getComputedStyle(element);
    context.lineWidth = parseFloat(style.strokeWidth);
    context.lineCap = style.strokeLinecap as CanvasLineCap;
    context.lineJoin = style.strokeLinejoin as CanvasLineJoin;
    context.setLineDash(style.strokeDasharray === 'none' ? [] : style.strokeDasharray.split(',').map(parseFloat));
    context.strokeStyle = style.stroke;
    context.fillStyle = style.fill;
    if (element instanceof SVGTextElement) paintText(element, context, style.stroke !== 'none');
    else {
      const path = outlineOf(element);
      if (style.fill !== 'none') context.fill(path);
      if (style.stroke !== 'none') context.stroke(path);
    }
  }
}

function outlineOf(element: SVGGraphicsElement): Path2D {
  if (element instanceof SVGPathElement) return new Path2D(element.getAttribute('d') ?? '');
  const number = (name: string) => Number(element.getAttribute(name));
  const path = new Path2D();
  if (element instanceof SVGRectElement) path.rect(0, 0, number('width'), number('height'));
  else if (element instanceof SVGCircleElement) path.arc(number('cx'), number('cy'), number('r'), 0, 2 * Math.PI);
  else if (element instanceof SVGLineElement) {
    path.moveTo(number('x1'), number('y1'));
    path.lineTo(number('x2'), number('y2'));
  } else if (element instanceof SVGPolygonElement) {
    for (const { x, y } of element.points) path.lineTo(x, y);
    path.closePath();
  }
  return path;
}

/** Letter by letter, each where the page has it: this keeps the kerning and the lowered ₁. */
function paintText(element: SVGTextElement, context: CanvasRenderingContext2D, hasHalo: boolean): void {
  const letters: { letter: string; font: string; x: number; y: number }[] = [];
  const nodes = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let index = 0;
  while (nodes.nextNode()) {
    const { data, parentElement } = nodes.currentNode as Text;
    if (!parentElement) continue;
    const { fontWeight, fontSize, fontFamily } = getComputedStyle(parentElement);
    for (const letter of data) {
      const { x, y } = element.getStartPositionOfChar(index++);
      letters.push({ letter, font: `${fontWeight} ${fontSize} ${fontFamily}`, x, y });
    }
  }
  if (hasHalo) {
    for (const { letter, font, x, y } of letters) {
      context.font = font;
      context.strokeText(letter, x, y);
    }
  }
  for (const { letter, font, x, y } of letters) {
    context.font = font;
    context.fillText(letter, x, y);
  }
}

function download(blob: Blob, fileName: string): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  // Not at once: the browser may still be reading it.
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
