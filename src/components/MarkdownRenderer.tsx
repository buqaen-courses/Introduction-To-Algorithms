import { useEffect, useMemo, useRef } from 'react';
import { Marked } from 'marked';
import hljs from 'highlight.js';
import mermaid from 'mermaid';

interface MarkdownRendererProps {
  markdown: string;
  docKey: string;
}

let mermaidInitialized = false;
function ensureMermaid() {
  if (!mermaidInitialized) {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'base',
      securityLevel: 'loose',
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      themeVariables: {
        primaryColor: '#EFF6FF',
        primaryTextColor: '#0F172A',
        primaryBorderColor: '#0284C7',
        lineColor: '#64748B',
        secondaryColor: '#ECFDF5',
        tertiaryColor: '#FFFBEB',
        clusterBkg: '#F8FAFC',
        clusterBorder: '#CBD5E1',
      },
    });
    mermaidInitialized = true;
  }
}

function formatMathExpression(raw: string): string {
  return raw
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\mathbf\{([^}]*)\}/g, '<strong>$1</strong>')
    .replace(/\\Theta/g, 'Θ')
    .replace(/\\Omega/g, 'Ω')
    .replace(/\\alpha/g, 'α')
    .replace(/\\phi/g, 'φ')
    .replace(/\\infty/g, '∞')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\approx/g, '≈')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\pm/g, '±')
    .replace(/\\in/g, '∈')
    .replace(/\\setminus/g, '∖')
    .replace(/\\cup/g, '∪')
    .replace(/\\leadsto/g, '⇝')
    .replace(/\\implies/g, '⇒')
    .replace(/\\to/g, '→')
    .replace(/\\lfloor/g, '⌊')
    .replace(/\\rfloor/g, '⌋')
    .replace(/\\lceil/g, '⌈')
    .replace(/\\rceil/g, '⌉')
    .replace(/\\sum_\{([^}]*)\}\^\{([^}]*)\}/g, '∑<sub>$1</sub><sup>$2</sup>')
    .replace(/\\sum/g, '∑')
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1) / ($2)')
    .replace(/\\log_\{([^}]*)\}/g, 'log<sub>$1</sub>')
    .replace(/\\log_([a-zA-Z0-9])/g, 'log<sub>$1</sub>')
    .replace(/\\log/g, 'log')
    .replace(/\\ln/g, 'ln')
    .replace(/\\min/g, 'min')
    .replace(/\\deg/g, 'deg')
    .replace(/\\big\(/g, '(')
    .replace(/\\big\)/g, ')')
    .replace(/\\,/g, ' ')
    .replace(/\\ /g, ' ')
    .replace(/\{,\}/g, ',')
    .replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>')
    .replace(/\^([a-zA-Z0-9])/g, '<sup>$1</sup>')
    .replace(/_\{([^}]*)\}/g, '<sub>$1</sub>')
    .replace(/_([a-zA-Z0-9])/g, '<sub>$1</sub>')
    .replace(/\\\{/g, '{')
    .replace(/\\\}/g, '}');
}

function preprocessMath(md: string): string {
  // Protect fenced code blocks and inline code + inline SVG blocks from math substitution
  const tokens: string[] = [];
  const stash = (match: string) => {
    const idx = tokens.length;
    tokens.push(match);
    return `@@TOKEN_${idx}@@`;
  };

  let safe = md
    .replace(/```[\s\S]*?```/g, stash)
    .replace(/<svg[\s\S]*?<\/svg>/gi, stash)
    .replace(/`[^`\n]+`/g, stash);

  // Display math $$...$$
  safe = safe.replace(/\$\$([\s\S]+?)\$\$/g, (_m, expr: string) => {
    return `\n<div class="math-block">${formatMathExpression(expr.trim())}</div>\n`;
  });

  // Inline math $...$
  safe = safe.replace(/\$([^\n$]+?)\$/g, (_m, expr: string) => {
    return `<span class="math-inline">${formatMathExpression(expr.trim())}</span>`;
  });

  // Restore protected blocks
  return safe.replace(/@@TOKEN_(\d+)@@/g, (_m, idx) => tokens[Number(idx)] ?? '');
}

const markedInstance = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    code({ text, lang }) {
      const language = (lang || '').trim().toLowerCase();
      if (language === 'mermaid') {
        const encoded = encodeURIComponent(text);
        return `<div class="mermaid-wrapper" data-mermaid="${encoded}"><pre class="text-xs text-slate-500">Rendering diagram...</pre></div>`;
      }
      if (language && hljs.getLanguage(language)) {
        const highlighted = hljs.highlight(text, { language }).value;
        return `<pre><code class="hljs language-${language}">${highlighted}</code></pre>`;
      }
      const escaped = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      return `<pre><code class="hljs">${escaped}</code></pre>`;
    },
  },
});

export function MarkdownRenderer({ markdown, docKey }: MarkdownRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const html = useMemo(() => {
    const withMath = preprocessMath(markdown);
    const parsed = markedInstance.parse(withMath);
    return typeof parsed === 'string' ? parsed : '';
  }, [markdown]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    ensureMermaid();

    let cancelled = false;
    const wrappers = Array.from(root.querySelectorAll<HTMLElement>('.mermaid-wrapper'));

    async function renderDiagrams() {
      for (let i = 0; i < wrappers.length; i++) {
        if (cancelled) return;
        const el = wrappers[i];
        const raw = el.getAttribute('data-mermaid');
        if (!raw) continue;
        const graphCode = decodeURIComponent(raw);
        const renderId = `mmd-${docKey.replace(/[^a-zA-Z0-9]/g, '')}-${i}-${Date.now()}`;
        try {
          const { svg } = await mermaid.render(renderId, graphCode);
          if (!cancelled) {
            el.innerHTML = svg;
          }
        } catch {
          if (!cancelled) {
            el.innerHTML = `<pre class="text-xs text-slate-600 p-3">${graphCode.replace(/</g, '&lt;')}</pre>`;
          }
        }
      }
    }

    renderDiagrams();
    return () => {
      cancelled = true;
    };
  }, [html, docKey]);

  return (
    <div
      ref={containerRef}
      className="course-prose"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
