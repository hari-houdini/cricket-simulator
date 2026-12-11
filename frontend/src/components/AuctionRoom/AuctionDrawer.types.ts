/** What an open drawer shows. One drawer is open at a time. */
export type DrawerTarget =
  | { readonly kind: "log" }
  | { readonly kind: "sold" }
  | { readonly kind: "unsold" }
  | { readonly kind: "left" }
  | { readonly kind: "owner"; readonly guestId: string };
