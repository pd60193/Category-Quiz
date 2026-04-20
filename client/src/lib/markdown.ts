import MarkdownIt from "markdown-it";
import katex from "katex";

const md = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: true,
  breaks: false,
});

// Simple inline + block KaTeX extensions. Tokens: $...$ inline, $$...$$ block.

function renderMath(src: string, displayMode: boolean): string {
  try {
    return katex.renderToString(src, {
      displayMode,
      throwOnError: false,
      strict: "ignore",
      output: "htmlAndMathml",
    });
  } catch (err) {
    return `<span class="math-error">${String(err)}</span>`;
  }
}

md.inline.ruler.after("escape", "math_inline", (state, silent) => {
  if (state.src.charCodeAt(state.pos) !== 0x24 /* $ */) return false;
  if (state.src.charCodeAt(state.pos + 1) === 0x24) return false; // block
  const start = state.pos + 1;
  const end = state.src.indexOf("$", start);
  if (end < 0) return false;
  const content = state.src.slice(start, end);
  if (!content.length) return false;
  if (!silent) {
    const token = state.push("math_inline", "", 0);
    token.content = content;
    token.markup = "$";
  }
  state.pos = end + 1;
  return true;
});

md.block.ruler.before("fence", "math_block", (state, startLine, endLine, silent) => {
  const startPos = state.bMarks[startLine] + state.tShift[startLine];
  const maxPos = state.eMarks[startLine];
  if (state.src.slice(startPos, startPos + 2) !== "$$") return false;
  let nextLine = startLine;
  let found = false;
  let content = state.src.slice(startPos + 2, maxPos);
  if (content.trim().endsWith("$$")) {
    found = true;
    content = content.trim().replace(/\$\$$/, "");
  } else {
    for (nextLine = startLine + 1; nextLine < endLine; nextLine++) {
      const linePos = state.bMarks[nextLine] + state.tShift[nextLine];
      const lineEnd = state.eMarks[nextLine];
      const lineStr = state.src.slice(linePos, lineEnd);
      if (lineStr.trim().endsWith("$$")) {
        content += "\n" + lineStr.replace(/\$\$\s*$/, "");
        found = true;
        break;
      }
      content += "\n" + lineStr;
    }
  }
  if (!found) return false;
  if (!silent) {
    const token = state.push("math_block", "math", 0);
    token.block = true;
    token.content = content.trim();
    token.markup = "$$";
    token.map = [startLine, nextLine + 1];
  }
  state.line = nextLine + 1;
  return true;
});

md.renderer.rules.math_inline = (tokens, idx) => renderMath(tokens[idx].content, false);
md.renderer.rules.math_block = (tokens, idx) => renderMath(tokens[idx].content, true);

export function renderMarkdown(source: string): string {
  return md.render(source);
}
