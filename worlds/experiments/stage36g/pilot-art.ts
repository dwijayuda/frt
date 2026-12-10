import type { Rect } from '../town-presenter/contract.ts';

/** Draw the same enamel pin on Rina’s jacket and in the notebook detail. */
export function enamelPin(ink: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ink.save();
  ink.translate(x, y);
  ink.scale(size, size);
  ink.rotate(-.23);
  ink.beginPath();
  ink.roundRect(-.41, -.47, .82, .94, .15);
  ink.fillStyle = '#287d79';
  ink.fill();
  ink.strokeStyle = '#e6bf76';
  ink.lineWidth = .09;
  ink.stroke();
  ink.beginPath();
  ink.ellipse(0, 0, .20, .28, .46, 0, 2 * Math.PI);
  ink.fillStyle = '#d2e4bc';
  ink.fill();
  ink.beginPath();
  ink.moveTo(-.1, .23);
  ink.lineTo(.09, -.19);
  ink.strokeStyle = '#287d79';
  ink.lineWidth = .05;
  ink.stroke();
  ink.restore();
}

export function portraitPin(ink: CanvasRenderingContext2D, portrait: Rect) {
  enamelPin(ink, portrait.x + portrait.w * .75, portrait.y + portrait.h * .75, portrait.w * .14);
}

/** Static objects for the workshop proof and the finished independent print. */
export function printIllustration(ink: CanvasRenderingContext2D, box: Rect, finished: boolean) {
  ink.save();
  const scale = Math.min(box.w / 96, box.h / 104);
  ink.translate(box.x + (box.w - 96 * scale) / 2, box.y + (box.h - 104 * scale) / 2);
  ink.scale(scale, scale);
  ink.fillStyle = '#c3ab8c';
  ink.fillRect(17, 9, 67, 90);
  ink.fillStyle = '#fffae8';
  ink.fillRect(13, 5, 67, 90);
  ink.strokeStyle = '#8b6b51';
  ink.strokeRect(13, 5, 67, 90);
  if (finished) {
    ink.fillStyle = '#2f7976';
    ink.fillRect(21, 13, 51, 17);
    ink.fillRect(21, 36, 51, 32);
    ink.beginPath();
    ink.moveTo(21, 66);
    ink.quadraticCurveTo(32, 36, 46, 63);
    ink.quadraticCurveTo(56, 47, 72, 65);
    ink.lineTo(72, 68);
    ink.lineTo(21, 68);
    ink.fillStyle = '#d4d98e';
    ink.fill();
    ink.beginPath();
    ink.arc(58, 47, 5, 0, 2 * Math.PI);
    ink.fillStyle = '#f0c678';
    ink.fill();
    ink.fillStyle = '#836956';
    ink.fillRect(21, 75, 50, 2);
    ink.fillRect(21, 81, 34, 2);
  } else {
    ink.strokeStyle = '#8b7867';
    ink.strokeRect(21, 13, 51, 17);
    ink.strokeRect(21, 36, 51, 32);
    ink.beginPath();
    ink.moveTo(21, 68);
    ink.lineTo(72, 36);
    ink.moveTo(21, 36);
    ink.lineTo(72, 68);
    ink.moveTo(21, 77);
    ink.lineTo(71, 77);
    ink.moveTo(21, 83);
    ink.lineTo(55, 83);
    ink.stroke();
    ink.translate(73, 72);
    ink.rotate(.34);
    ink.fillStyle = '#cb844e';
    ink.fillRect(0, -27, 6, 48);
    ink.beginPath();
    ink.moveTo(0, 21);
    ink.lineTo(6, 21);
    ink.lineTo(3, 30);
    ink.fillStyle = '#745441';
    ink.fill();
  }
  ink.restore();
}
