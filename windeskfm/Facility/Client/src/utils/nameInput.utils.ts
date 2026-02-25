import React from "react";

// Allow only letter characters (including Turkish), space, apostrophe and hyphen
export const allowedNameCharRegex = /^[A-Za-zÇçĞğİıÖöŞşÜü\s'-]+$/;

export function handleNameKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
  // Allow control keys (Backspace, Tab, Arrow keys, etc.)
  if (event.key.length !== 1) return;

  if (!allowedNameCharRegex.test(event.key)) {
    event.preventDefault();
  }
}

export function handleNamePaste(event: React.ClipboardEvent<HTMLInputElement>) {
  const text = event.clipboardData.getData("text");
  if (!allowedNameCharRegex.test(text)) {
    event.preventDefault();
  }
}

