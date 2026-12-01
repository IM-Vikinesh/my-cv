import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export function resolveImageUrl(imageUrl: string) {
  const githubBlobUrl = /^https?:\/\/github\.com\/([^/?#]+)\/([^/?#]+)\/blob\/([^/?#]+)\/(.+)$/i.exec(imageUrl);
  if (!githubBlobUrl) return imageUrl;

  const [, owner, repository, branch, path] = githubBlobUrl;
  return `https://raw.githubusercontent.com/${owner}/${repository}/${branch}/${path}`;
}