export function escapeHtml(value: unknown) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function page(title: string, body: string) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { margin: 0; font-family: "Noto Sans", sans-serif; background: #f4f7f8; color: #0d2538; }
    main { max-width: 720px; margin: 32px auto; background: white; padding: 28px; border-radius: 12px; }
    h1 { font-size: 22px; margin: 0 0 8px; }
    p, li { line-height: 1.5; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; }
    th, td { text-align: left; padding: 8px 0; border-bottom: 1px solid #e4ebf0; }
    button { background: #c8490f; color: white; border: 0; border-radius: 8px; padding: 10px 16px; margin-right: 8px; }
    .muted { color: #4e6d84; }
  </style>
</head>
<body><main>${body}</main></body>
</html>`;
}
