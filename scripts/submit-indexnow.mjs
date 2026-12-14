const host = "promplify.com";
const key = "93b8b04cf03e55e27079390831f77fff";
const keyLocation = `https://${host}/${key}.txt`;
const sitemapUrl = `https://${host}/sitemap.xml`;
const batchSize = 10000;

const keyResponse = await fetch(keyLocation, {
  headers: { "user-agent": "Promplify-IndexNow/1.0" },
});

if (!keyResponse.ok) {
  throw new Error(`IndexNow key URL check failed: ${keyResponse.status}`);
}

const remoteKey = (await keyResponse.text()).trim();
if (remoteKey !== key) {
  throw new Error("IndexNow key file content does not match expected key.");
}

const sitemapResponse = await fetch(sitemapUrl, {
  headers: { "user-agent": "Promplify-IndexNow/1.0" },
});

if (!sitemapResponse.ok) {
  throw new Error(`Unable to fetch sitemap: ${sitemapResponse.status}`);
}

const sitemap = await sitemapResponse.text();
const urlList = Array.from(
  new Set(
    Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1].trim()).filter((url) => {
      try {
        return new URL(url).hostname === host;
      } catch {
        return false;
      }
    })
  )
);

if (urlList.length === 0) {
  throw new Error("Sitemap does not contain any same-host URLs.");
}

for (let i = 0; i < urlList.length; i += batchSize) {
  const batch = urlList.slice(i, i + batchSize);
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host,
      key,
      keyLocation,
      urlList: batch,
    }),
  });

  if (![200, 202].includes(response.status)) {
    const body = await response.text().catch(() => "");
    throw new Error(`IndexNow submission failed (${response.status}): ${body}`);
  }
}

console.log(`Submitted ${urlList.length} Promplify URLs to IndexNow.`);
