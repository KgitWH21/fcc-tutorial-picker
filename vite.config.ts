import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

function resolveGitHubPagesBase() {
  const repositorySlug = process.env.GITHUB_REPOSITORY;

  if (!process.env.GITHUB_ACTIONS || !repositorySlug) {
    return "/";
  }

  const repositoryName = repositorySlug.split("/")[1];

  if (!repositoryName || repositoryName.endsWith(".github.io")) {
    return "/";
  }

  return `/${repositoryName}/`;
}

export default defineConfig({
  base: resolveGitHubPagesBase(),
  plugins: [react(), tailwindcss()],
});
