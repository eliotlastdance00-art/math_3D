/**
 * When a menu link took the student to another page, the keyboard focus goes to the same link on
 * the new page. The new page's menu takes it when it appears, since a tool's code may still be on
 * its way when the address changes.
 */
let pending = false;

export const focusMenuOnNextPage = (yes: boolean) => {
  pending = yes;
};

/** True once, for the menu of the page the link led to. */
export function takeMenuFocus(): boolean {
  const take = pending;
  pending = false;
  return take;
}
