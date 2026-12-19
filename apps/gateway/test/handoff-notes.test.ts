import { describe, expect, it } from 'vitest';
import { handoffToldNote } from '../src/runtime/handoff-notes.js';

/** What staff read about the words a customer was shown after asking for a person (W10, R12). */

describe('what the customer was shown when they asked for a person', () => {
  it("quotes the message as the customer read it, in the brand's own words", () => {
    expect(handoffToldNote("We're closed, email us")).toBe(
      "Shown to the customer: “We're closed, email us”",
    );
  });

  it('adds no time or channel the message did not give', () => {
    expect(handoffToldNote('Your request is with the support team.')).not.toMatch(/UTC|this chat/);
  });
});
