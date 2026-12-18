import { fireEvent, render, screen } from "@testing-library/react";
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

test("login password can be shown and hidden", () => {
  render(<App />);
  const box = screen.getByLabelText("Password");
  expect(box).toHaveAttribute("type", "password");
  fireEvent.click(screen.getByRole("button", { name: "Show password" }));
  expect(box).toHaveAttribute("type", "text");
  fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
  expect(box).toHaveAttribute("type", "password");
});

test("signup refuses weak and mismatched passwords", () => {
  window.history.pushState({}, "", "/signup");
  render(<App />);
  const type = (el, value) => fireEvent.change(el, { target: { value } });
  const submit = () => fireEvent.click(screen.getByRole("button", { name: "Signup" }));
  type(screen.getByPlaceholderText("Enter Name"), "Test");
  type(screen.getByPlaceholderText("Enter Email"), "t@example.com");

  for (const weak of ["ab1", "abcdef", "123456"]) {
    type(screen.getByLabelText("Password"), weak);
    type(screen.getByLabelText("Confirm Password"), weak);
    submit();
    expect(screen.getByRole("alert")).toHaveTextContent(/letter and a number/i);
  }

  type(screen.getByLabelText("Password"), "abc123");
  type(screen.getByLabelText("Confirm Password"), "abc124");
  submit();
  expect(screen.getByRole("alert")).toHaveTextContent("Passwords do not match");
});
