import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export function resolveImageUrl(imageUrl: string) {
  const githubBlobUrl = /^https?:\/\/github\.com\/([^/?#]+)\/([^/?#]+)\/blob\/([^/?#]+)\/(.+)$/i.exec(imageUrl);
  if (!githubBlobUrl) return imageUrl;

  const [, owner, repository, branch, path] = githubBlobUrl;
  return `https://raw.githubusercontent.com/${owner}/${repository}/${branch}/${path}`;
}

export function resolveGithubPdfUrl(fileUrl: string): string | null {
  let url: URL;
  try {
    url = new URL(fileUrl.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;

  const path = url.pathname.split("/").filter(Boolean);
  if (url.hostname === "github.com" && path.length >= 5 && path[2].toLowerCase() === "blob") {
    const [owner, repository, , branch, ...filePath] = path;
    url = new URL(`https://raw.githubusercontent.com/${owner}/${repository}/${branch}/${filePath.join("/")}`);
  } else if (url.hostname !== "raw.githubusercontent.com") {
    return null;
  }

  if (!url.pathname.toLowerCase().endsWith(".pdf")) return null;
  url.search = "";
  url.hash = "";
  return url.toString();
}