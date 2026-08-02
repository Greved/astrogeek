import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { SampleInsight } from "../components/sample-insight";

describe("sample insight", () => {
  test("shows complete value and evidence before requesting personal data", () => {
    render(<SampleInsight />);

    expect(screen.getByRole("heading", { name: /a steadier way to act/i })).toBeTruthy();
    expect(screen.getByText(/mars trine natal saturn/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: /why this insight/i })).toBeTruthy();
    expect(screen.queryByLabelText(/birth date/i)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /why this insight/i }));
    expect(screen.getByText(/example uses a current mars–saturn aspect/i)).toBeTruthy();
  });
});
