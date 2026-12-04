// client/src/components/__tests__/PostEditor.test.jsx
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { AuthProvider } from "../AuthProvider";
import { PostEditor } from "../PostEditor";

function renderEditor() {
  localStorage.setItem("inkwell_access_token", "fake-jwt-token");
  localStorage.setItem(
    "inkwell_user",
    JSON.stringify({ id: "user-1", displayName: "Ada" }),
  );

  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={["/write"]}>
        <Routes>
          <Route path="/write" element={<PostEditor />} />
          <Route path="/login" element={<p>Login page</p>} />
          <Route path="/" element={<p>Feed page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe("PostEditor", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  test("publishes without sending authorId in the request body", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: "post-1", title: "Hello", body: "World" }),
    });

    renderEditor();

    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "Hello" },
    });
    fireEvent.change(screen.getByLabelText("Body"), {
      target: { value: "World" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));

    await waitFor(() => {
      expect(screen.getByText("Feed page")).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/posts");
    expect(options.headers.Authorization).toBe("Bearer fake-jwt-token");
    const sentBody = JSON.parse(options.body);
    expect(sentBody).toEqual({ title: "Hello", body: "World" });
    expect(sentBody).not.toHaveProperty("authorId");
  });

  test("shows server error message in an alert on 400 failure", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        error: { code: "POST_TITLE_REQUIRED", message: "Title is required." },
      }),
    });

    renderEditor();

    fireEvent.click(screen.getByRole("button", { name: "Publish" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Title is required.");
  });

  test("signs out and redirects to /login on 401 expired token", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({
        error: { code: "TOKEN_EXPIRED", message: "Token expired." },
      }),
    });

    renderEditor();

    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "Draft" },
    });
    fireEvent.change(screen.getByLabelText("Body"), {
      target: { value: "Draft body" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));

    await waitFor(() => {
      expect(screen.getByText("Login page")).toBeInTheDocument();
    });
    expect(localStorage.getItem("inkwell_access_token")).toBeNull();
    expect(localStorage.getItem("inkwell_user")).toBeNull();
  });
});
