// Last known fine-pointer position shared by the page cursor and the cursor
// rendered inside top-layer dialogs. Seeding a newly mounted dialog cursor with
// these coordinates avoids restarting from the top-left corner on every open.

export type PointerPosition = { x: number; y: number };

let last: PointerPosition | null = null;

export function rememberPointer(x: number, y: number): void {
  last = { x, y };
}

export function forgetPointer(): void {
  last = null;
}

export function lastPointerPosition(): PointerPosition | null {
  return last;
}
