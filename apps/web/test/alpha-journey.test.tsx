import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { AlphaJourney } from "../components/alpha-journey";

describe("alpha journey", () => {
  test("requires adult consent and explains unknown-time omissions", async () => {
    render(<AlphaJourney />);
    fireEvent.click(screen.getByRole("button", { name: /see my chart/i }));

    expect(screen.getByLabelText(/i confirm i am 18/i).hasAttribute("required")).toBe(true);
    fireEvent.click(screen.getByLabelText(/i confirm i am 18/i));
    fireEvent.change(screen.getByLabelText(/birth date/i), {
      target: { value: "1990-07-01" },
    });
    fireEvent.change(screen.getByLabelText(/birth place/i), {
      target: { value: "London, United Kingdom" },
    });
    fireEvent.click(screen.getByLabelText(/i don.t know my birth time/i));
    fireEvent.click(screen.getByRole("button", { name: /confirm place and continue/i }));

    expect(await screen.findByText(/houses and rising sign are omitted/i)).toBeTruthy();
    expect(screen.getByText(/europe\/london/i)).toBeTruthy();
  });

  test("collects a local time for exact and approximate inputs", () => {
    render(<AlphaJourney />);
    fireEvent.click(screen.getByRole("button", { name: /see my chart/i }));

    expect(screen.queryByLabelText(/^birth time$/i)).toBeNull();
    fireEvent.click(screen.getByLabelText(/i know my exact birth time/i));
    expect(screen.getByLabelText(/^birth time$/i)).toBeTruthy();
    expect(screen.getByLabelText(/current focus/i)).toBeTruthy();
  });

  test("reveals evidence, bounded follow-up, save, reaction, and reflection", async () => {
    render(<AlphaJourney initialStep="reading" />);

    fireEvent.click(screen.getByRole("button", { name: /why this insight/i }));
    expect(screen.getByText(/chart facts hash/i)).toBeTruthy();
    expect(screen.getByText(/generated explanation/i)).toBeTruthy();
    expect(screen.queryByRole("textbox", { name: /ask anything/i })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /explain simply/i }));
    expect(await screen.findByText(/in simpler words/i)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /save this reading/i }));
    expect(await screen.findByLabelText(/email for your magic link/i)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /^helpful$/i }));
    fireEvent.change(screen.getByLabelText(/your reflection/i), {
      target: { value: "Pause before committing." },
    });
    fireEvent.click(screen.getByRole("button", { name: /save reflection/i }));
    expect(await screen.findByText(/reflection saved/i)).toBeTruthy();
  });
});
