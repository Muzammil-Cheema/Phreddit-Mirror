export function validateHyperlinks(text) {
  const regex = /\[([^\]]*)\]\(([^)]*)\)/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    const linkText = match[1].trim();
    const linkUrl  = match[2].trim();

    if (!linkText) {
      return "The hyperlink text cannot be empty.";
    }
    if (!linkUrl) {
      return "The hyperlink URL cannot be empty.";
    }
    if (!/^https?:\/\//.test(linkUrl)) {
      return "The hyperlink URL must start with http:// or https://.";
    }
  }
  return "";
}

export function parseMarkdownLinks(text) {
  // This regex matches [link text](URL)
  const regex = /\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g;
  return text.replace(regex, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
}