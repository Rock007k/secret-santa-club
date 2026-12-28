import { test, expect, type BrowserContext } from "@playwright/test";

const TINY_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

test.describe("The Secret Santa Club — Streamlined Festive Flow", () => {
  test("name check-in, 5-10 wish editing, single Dashboard button, Wish Cloud, and Santa draw", async ({
    browser,
    page,
  }) => {
    const slug = "friends-christmas-2026";

    // 1. Opening Christmas Tree Intro transitions cleanly to Landing Page
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "The Secret Santa Club", level: 1 })
    ).toBeVisible({ timeout: 8000 });
    await expect(page.getByRole("heading", { name: /Who's Making a Wish\?/i })).toBeVisible();
    await expect(
      page.locator('img[alt*="Giant glowing magical Christmas tree"]:visible')
    ).toHaveCount(1);
    await expect(page.getByRole("heading", { name: /Santa & His Reindeer Crew/i })).toBeVisible();

    // Verify ONLY ONE Dashboard button in header & Jingle Bells music player works cleanly
    await expect(page.getByRole("link", { name: "Dashboard" })).toBeVisible();
    const playBtn = page.getByRole("button", { name: "Play holiday music" });
    if (await playBtn.isVisible()) {
      await playBtn.click();
    }
    await expect(page.getByRole("button", { name: "Pause holiday music" })).toBeVisible();
    await page.getByRole("button", { name: "Pause holiday music" }).click();
    await expect(page.getByRole("button", { name: "Play holiday music" })).toBeVisible();
    await page.getByRole("button", { name: "Play holiday music" }).click();
    await expect(page.getByRole("button", { name: "Pause holiday music" })).toBeVisible();

    // 2. Host unlocks Host Controls (/host) with PIN 2512
    await page.goto("/host");
    await page.getByLabel(/Host PIN/i).fill("2512");
    await page.getByRole("button", { name: /Unlock Host Controls/i }).click();
    await expect(page.getByRole("button", { name: /Copy Party Link/i })).toBeVisible();

    // 3. Three people check in directly on `/` with their name & avatar
    const checkInPerson = async (name: string, avatar: string) => {
      const ctx = await browser.newContext();
      const pPage = await ctx.newPage();
      await pPage.goto("/");
      await expect(pPage.getByLabel(/enter your name/i)).toBeVisible({ timeout: 8000 });
      await pPage.getByLabel(/enter your name/i).fill(name);
      await pPage.getByRole("button", { name: `Select avatar ${avatar}` }).click();
      await pPage.getByRole("button", { name: /Continue to My Wishlist/i }).click();
      await expect(
        pPage.getByRole("heading", { name: new RegExp(`${name}'s Wishlist`, "i") })
      ).toBeVisible();
      return { ctx, page: pPage };
    };

    const rahul = await checkInPerson("Rahul Sharma", "🎅");
    const maya = await checkInPerson("Maya Lin", "🦌");
    const liam = await checkInPerson("Liam Vance", "❄️");

    // 4. Rahul adds a wish with crazy animated popup modal + photo upload, then edits it
    await rahul.page.getByRole("button", { name: "Add item with photo or details" }).click();
    await expect(rahul.page.getByRole("dialog")).toBeVisible();
    await rahul.page.getByLabel(/Your Wish/i).fill("Wireless Headphones");
    await rahul.page.getByLabel(/Est\. Price/i).fill("750");
    await rahul.page.locator('input[type="file"]').setInputFiles({
      name: "headphones.png",
      mimeType: "image/png",
      buffer: Buffer.from(TINY_PNG_BASE64, "base64"),
    });
    await expect(rahul.page.locator('img[alt="Gift preview"]')).toBeVisible();
    await rahul.page.getByRole("button", { name: /Add to My Wishlist/i }).click();

    await expect(
      rahul.page.getByRole("heading", { name: "Wireless Headphones" })
    ).toBeVisible();

    // Edit wish via animated popup
    await rahul.page.getByRole("button", { name: "Edit Wireless Headphones" }).click();
    await rahul.page.getByLabel(/Your Wish/i).fill("Studio Wireless Headphones");
    await rahul.page.getByRole("button", { name: /Save Changes/i }).click();
    await expect(
      rahul.page.getByRole("heading", { name: "Studio Wireless Headphones" })
    ).toBeVisible();

    // Maya quick-adds items directly on `/`
    await maya.page.getByLabel("Quick add gift item").fill("Ceramic Matcha Set");
    await maya.page.getByRole("button", { name: "Add Item", exact: true }).click();
    await expect(
      maya.page.getByRole("heading", { name: "Ceramic Matcha Set" })
    ).toBeVisible();

    // Verify cross-user edit protection (Maya cannot edit Rahul's wish)
    const wishesJson = await (await rahul.page.request.get(`/api/events/${slug}/wishes`)).json();
    const rahulWish = wishesJson.wishes.find(
      (w: { title: string }) => w.title === "Studio Wireless Headphones"
    );
    expect(rahulWish).toBeTruthy();

    const unauthorizedEdit = await maya.page.request.patch(
      `/api/events/${slug}/wishes/${rahulWish.id}`,
      { data: { title: "Hacked Wish" } }
    );
    expect(unauthorizedEdit.status()).toBe(403);

    // 5. Click the ONE Dashboard button to see everyone's wishes (Grid, List, Search)
    await liam.page.getByRole("link", { name: /Open All Wishes Dashboard/i }).click();
    await expect(liam.page).toHaveURL(/\/dashboard/);
    await expect(
      liam.page.getByRole("heading", { name: /Everyone's Christmas Wishes/i })
    ).toBeVisible();

    await liam.page.getByRole("button", { name: "List", exact: true }).click();
    await expect(liam.page.getByRole("table").getByText("Studio Wireless Headphones")).toBeVisible();
    await liam.page.getByLabel("Search participants or gifts").fill("Matcha");
    await expect(liam.page.getByRole("table").getByText("Ceramic Matcha Set")).toBeVisible();
    await expect(
      liam.page.getByRole("table").getByText("Studio Wireless Headphones")
    ).not.toBeVisible();

    // 6. Existing colleague can click/select their name on `/` via Switch Name & appears on Santa's Sleigh
    await liam.page.goto("/");
    await expect(
      liam.page.getByLabel("Santa's Sleigh and Reindeer Roster").getByText("Maya Lin")
    ).toBeVisible({ timeout: 8000 });
    await liam.page.getByRole("button", { name: /Switch Name/i }).click();
    await expect(liam.page.getByRole("button", { name: /Maya Lin/i })).toBeVisible();

    // 7. Wish Cloud & Secret Santa Draw still work cleanly
    await liam.page.goto("/wish-cloud");
    const cloudBtn = liam.page.getByRole("button", {
      name: /Wish: Studio Wireless Headphones by Rahul Sharma/i,
    });
    await expect(cloudBtn).toBeVisible();
    await cloudBtn.hover({ force: true });
    await expect(liam.page.getByText("Wish by Rahul Sharma")).toBeVisible();

    await page.goto("/host");
    await page.getByRole("button", { name: /Start Secret Santa Draw/i }).click();
    await expect(page.getByText(/Secret Santa Draw complete for 3 friends/i)).toBeVisible();

    const getAssignedRecipient = async (
      ctxObj: { ctx: BrowserContext; page: typeof page },
      selfName: string
    ) => {
      await ctxObj.page.goto("/santa");
      await ctxObj.page
        .getByRole("button", { name: /Reveal My Secret Santa Assignment/i })
        .click();
      await expect(ctxObj.page.getByText(/You Are Secret Santa For/i)).toBeVisible();
      const heading = ctxObj.page.locator("h1");
      await expect(heading).toBeVisible();
      const recipientName = (await heading.textContent())?.trim() || "";
      expect(recipientName).not.toBe(selfName);
      return recipientName;
    };

    const r1 = await getAssignedRecipient(rahul, "Rahul Sharma");
    const r2 = await getAssignedRecipient(maya, "Maya Lin");
    const r3 = await getAssignedRecipient(liam, "Liam Vance");
    expect(new Set([r1, r2, r3]).size).toBe(3);

    // 8. Mobile Viewport Check (no horizontal overflow)
    await rahul.page.setViewportSize({ width: 390, height: 844 });
    await rahul.page.goto("/");
    await expect(
      rahul.page.getByRole("heading", { name: "The Secret Santa Club", level: 1 })
    ).toBeVisible({ timeout: 8000 });
    const overflow = await rahul.page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2
    );
    expect(overflow).toBe(false);

    await rahul.ctx.close();
    await maya.ctx.close();
    await liam.ctx.close();
  });
});
