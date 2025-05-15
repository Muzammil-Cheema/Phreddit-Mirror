import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { UserContext }   from "./src/components/userContext.js";
import { PageProvider }   from "./src/components/pageContext.js";
import { DataProvider }   from "./src/components/dataContext.js";
import CreatePostPage     from "./src/components/createPostPage.js";

function renderWithContexts(user) {
  render(
    <UserContext.Provider value={{ user }}>
      <PageProvider>
        <DataProvider>
          <CreatePostPage />
        </DataProvider>
      </PageProvider>
    </UserContext.Provider>
  );
}

test("Create Post button is disabled for guest", () => {
  renderWithContexts({ guest: true });
  const btn = screen.getByRole("button", { name: /create post/i });
  expect(btn).toBeDisabled();
});

test("Create Post button is enabled for registered user", () => {
  renderWithContexts({ _id: "1", guest: false, reputation: 100 });
  const btn = screen.getByRole("button", { name: /create post/i });
  expect(btn).toBeEnabled();
});