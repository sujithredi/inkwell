// client/src/components/__tests__/NavBar.test.jsx
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { AuthProvider } from "../AuthProvider";
import { NavBar } from "../NavBar";

function renderNav() {
  return render(
    <AuthProvider>
      <MemoryRouter>
        <NavBar />
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe("NavBar", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  test("shows Feed, Log in, and Register when signed out, and hides Write", () => {
    renderNav();

    expect(screen.getByRole("link", { name: "Feed" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log in" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Register" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Write" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Log out" })).toBeNull();
  });

  test("shows signed-in user and Write link, and clears session on Log out", () => {
    localStorage.setItem("inkwell_access_token", "fake-jwt-token");
    localStorage.setItem(
      "inkwell_user",
      JSON.stringify({ id: "u-1", displayName: "Ada" }),
    );

    renderNav();

    expect(screen.getByText("Signed in as Ada")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Write" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Log in" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Log out" }));

    expect(localStorage.getItem("inkwell_access_token")).toBeNull();
    expect(localStorage.getItem("inkwell_user")).toBeNull();
    expect(screen.getByRole("link", { name: "Log in" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Write" })).toBeNull();
  });
});
