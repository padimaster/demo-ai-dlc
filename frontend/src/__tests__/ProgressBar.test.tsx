import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { ProgressBar } from "../components/ProgressBar";

describe("ProgressBar", () => {
  it("renders percentage correctly", () => {
    render(<ProgressBar currentCents={5000} goalCents={10000} />);
    expect(screen.getByText("50%")).toBeInTheDocument();
  });

  it("renders dollar amounts", () => {
    render(<ProgressBar currentCents={5000} goalCents={10000} />);
    expect(screen.getByText("$50 raised")).toBeInTheDocument();
    expect(screen.getByText("of $100 goal")).toBeInTheDocument();
  });

  it("caps visual bar at 100% for overfunded campaigns", () => {
    render(<ProgressBar currentCents={15000} goalCents={10000} />);
    expect(screen.getByText("150%")).toBeInTheDocument();
    const fill = screen.getByTestId("progress-bar-fill");
    expect(fill.style.width).toBe("100%");
  });

  it("shows 0% when no contributions", () => {
    render(<ProgressBar currentCents={0} goalCents={10000} />);
    expect(screen.getByText("0%")).toBeInTheDocument();
  });
});
