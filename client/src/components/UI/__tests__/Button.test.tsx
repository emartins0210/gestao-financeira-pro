import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "../Button";

describe("Button Component", () => {
  it("should render a button with text", () => {
    render(<Button>Click me</Button>);
    const button = screen.getByRole("button", { name: /click me/i });
    expect(button).toBeDefined();
  });

  it("should apply variant styles", () => {
    render(<Button variant="success">Success Button</Button>);
    const button = screen.getByRole("button");
    expect(button.className).toContain("bg-green-500");
  });

  it("should apply size styles", () => {
    render(<Button size="lg">Large Button</Button>);
    const button = screen.getByRole("button");
    expect(button.className).toContain("h-12");
  });

  it("should be disabled when isLoading is true", () => {
    render(<Button isLoading={true}>Loading</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("disabled");
  });

  it("should apply fullWidth class", () => {
    render(<Button fullWidth={true}>Full Width</Button>);
    const button = screen.getByRole("button");
    expect(button.className).toContain("w-full");
  });

  it("should handle click events", () => {
    let clicked = false;
    render(<Button onClick={() => (clicked = true)}>Click</Button>);
    const button = screen.getByRole("button");
    button.click();
    expect(clicked).toBe(true);
  });
});
