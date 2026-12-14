import { render, screen } from "@testing-library/react";
import App from "./App";

beforeEach(() => {
  localStorage.clear();
  window.history.pushState({}, "", "/");
});

test("shows the login page when not logged in", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: /login/i })).toBeInTheDocument();
});

test("sends logged-out visitors from protected pages to login", () => {
  window.history.pushState({}, "", "/cart");
  render(<App />);
  expect(screen.getByRole("heading", { name: /login/i })).toBeInTheDocument();
  expect(window.location.pathname).toBe("/login");
});

test("shows the app to a logged-in user", () => {
  localStorage.setItem("token", "test-token");
  localStorage.setItem("user", JSON.stringify({ name: "Test User", email: "t@example.com" }));
  window.history.pushState({}, "", "/about");
  render(<App />);
  expect(screen.getByRole("heading", { name: /about us/i })).toBeInTheDocument();
  expect(screen.getByText(/hi, test user/i)).toBeInTheDocument();
});
