import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { CountdownTimer } from "../components/CountdownTimer";

describe("CountdownTimer", () => {
  it("shows Expired for past deadlines", () => {
    const pastDate = new Date(Date.now() - 86400000).toISOString();
    render(<CountdownTimer deadline={pastDate} />);
    expect(screen.getByText("Expired")).toBeInTheDocument();
  });

  it("shows countdown for future deadlines", () => {
    const futureDate = new Date(Date.now() + 2 * 86400000).toISOString();
    render(<CountdownTimer deadline={futureDate} />);
    const timer = screen.getByTestId("countdown-timer");
    expect(timer.textContent).toMatch(/\d+d/);
  });
});
