import { Red_Hat_Display, Red_Hat_Text } from "next/font/google";

/** Red Hat Display for the error pages, which sit outside the page shells. */
export const errorDisplay = Red_Hat_Display({
  variable: "--font-red-hat-display",
  subsets: ["latin"],
});

/** Red Hat Text for the error pages. */
export const errorText = Red_Hat_Text({
  variable: "--font-red-hat-text",
  subsets: ["latin"],
});
