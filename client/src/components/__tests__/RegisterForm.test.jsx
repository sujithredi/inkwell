// client/src/components/__tests__/RegisterForm.test.jsx
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { AuthProvider } from "../AuthProvider";
import { RegisterForm } from "../RegisterForm";

function renderRegister() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={["/register"]}>
        <Routes>
          <Route path="/register" element={<RegisterForm />} />
          <Route path="/login" element={<p>Login page</p>} />
          <Route path="/" element={<p>Feed page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe("RegisterForm", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  test("registers a new account, signs the user in, and navigates to /", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        accessToken: "new-access-token",
        user: { id: "u-42", displayName: "Ada Lovelace" },
      }),
    });

    renderRegister();

    fireEvent.change(screen.getByLabelText("Display name"), {
      target: { value: "Ada Lovelace" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "correcthorse" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Register" }));

    await waitFor(() => {
      expect(screen.getByText("Feed page")).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/register",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          email: "ada@example.com",
          displayName: "Ada Lovelace",
          password: "correcthorse",
        }),
      }),
    );
    expect(localStorage.getItem("inkwell_access_token")).toBe(
      "new-access-token",
    );
    expect(JSON.parse(localStorage.getItem("inkwell_user"))).toEqual({
      id: "u-42",
      displayName: "Ada Lovelace",
    });
  });

  test("shows server error alert when email is already registered and does not save token", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        error: {
          code: "EMAIL_ALREADY_REGISTERED",
          message: "An account with this email already exists.",
        },
      }),
    });

    renderRegister();

    fireEvent.change(screen.getByLabelText("Display name"), {
      target: { value: "Ada Lovelace" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "correcthorse" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Register" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(
      "An account with this email already exists.",
    );
    expect(localStorage.getItem("inkwell_access_token")).toBeNull();
  });
});
