<?xml version="1.0" encoding="utf-8"?>
<xsl:stylesheet version="3.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:atom="http://www.w3.org/2005/Atom"
  xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html lang="zh-Hant">
      <head>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <meta name="color-scheme" content="light dark"/>
        <title><xsl:value-of select="/rss/channel/title"/> · RSS</title>
        <style>
          :root {
            --bg: #faf9f5;
            --surface: #f3f1ea;
            --text: #2a2a28;
            --muted: #78756e;
            --border: #e6e2d8;
            --accent: #3f5b4f;
          }
          @media (prefers-color-scheme: dark) {
            :root {
              --bg: #191918;
              --surface: #222220;
              --text: #dcdad3;
              --muted: #9b978e;
              --border: #2e2d2a;
              --accent: #8fb8a6;
            }
          }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            background: var(--bg);
            color: var(--text);
            font-family: "Noto Serif TC", "Songti TC", "Source Han Serif TC", PMingLiU, Georgia, serif;
            font-size: 17px;
            line-height: 1.9;
            letter-spacing: 0.03em;
          }
          .shell {
            max-width: 66ch;
            margin: 0 auto;
            padding: 3.5rem 1.5rem 4.5rem;
          }
          .back {
            display: inline-block;
            font-size: 0.86rem;
            color: var(--muted);
            text-decoration: none;
            margin-bottom: 2.5rem;
          }
          .back:hover { color: var(--accent); }
          h1 {
            margin: 0 0 0.5rem;
            font-size: 1.45rem;
            font-weight: 600;
          }
          .desc {
            margin: 0 0 1.75rem;
            color: var(--muted);
            font-size: 0.94rem;
          }
          .notice {
            padding: 1rem 1.25rem;
            background: var(--surface);
            border-left: 2px solid var(--border);
            border-radius: 4px;
            font-size: 0.88rem;
            color: var(--muted);
            margin-bottom: 3rem;
          }
          .notice code {
            font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
            font-size: 0.84em;
            color: var(--text);
            word-break: break-all;
          }
          .list {
            list-style: none;
            margin: 0;
            padding: 0;
          }
          .item {
            padding: 1.4rem 0;
            border-bottom: 1px dashed var(--border);
          }
          .meta {
            font-size: 0.8rem;
            color: var(--muted);
            margin-bottom: 0.35rem;
          }
          .title {
            margin: 0 0 0.4rem;
            font-size: 1.15rem;
            font-weight: 600;
          }
          .title a {
            color: inherit;
            text-decoration: none;
          }
          .title a:hover { color: var(--accent); }
          .summary {
            margin: 0;
            font-size: 0.92rem;
            color: var(--muted);
            line-height: 1.8;
          }
        </style>
      </head>
      <body>
        <main class="shell">
          <a class="back" href="/">← 回到首頁</a>
          <h1><xsl:value-of select="/rss/channel/title"/></h1>
          <p class="desc"><xsl:value-of select="/rss/channel/description"/></p>
          <div class="notice">
            這是 RSS 訂閱連結，不是一般網頁。把下方網址複製貼進你的 RSS 閱讀器（例如 NetNewsWire、Reeder、Inoreader、Feedly）即可訂閱更新：
            <br/>
            <code><xsl:value-of select="/rss/channel/atom:link/@href"/></code>
          </div>
          <ul class="list">
            <xsl:for-each select="/rss/channel/item">
              <li class="item">
                <div class="meta">
                  <xsl:value-of select="substring(pubDate, 1, 16)"/>
                  <xsl:if test="category">
                    <xsl:text> · </xsl:text>
                    <xsl:value-of select="category"/>
                  </xsl:if>
                </div>
                <h2 class="title">
                  <a>
                    <xsl:attribute name="href"><xsl:value-of select="link"/></xsl:attribute>
                    <xsl:value-of select="title"/>
                  </a>
                </h2>
                <p class="summary"><xsl:value-of select="description"/></p>
              </li>
            </xsl:for-each>
          </ul>
        </main>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
