import { describe, expect, test } from "bun:test";
import { app } from "../index";

function postVitals(path: string) {
  return app.request("/api/vitals", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      metrics: [
        { name: "LCP", value: 1200, rating: "good", path },
      ],
    }),
  });
}

describe("/api/vitals input safety", () => {
  test("menerima path halaman yang valid", async () => {
    const res = await postVitals("/resep");
    expect(res.status).toBe(200);
    expect((await res.json()).received).toBe(1);
  });

  test("menolak path dengan newline (log forging)", async () => {
    const res = await postVitals("/x\n[rum] OK LCP=1ms (good) path=forged user=admin");
    expect(res.status).toBe(400);
  });

  test("menolak path dengan karakter kontrol ANSI", async () => {
    const res = await postVitals("/x\u001b[31m");
    expect(res.status).toBe(400);
  });
});
