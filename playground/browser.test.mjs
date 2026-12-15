import {test} from "node:test";
import assert from "node:assert/strict";
import {chromium} from "playwright";
import AxeBuilder from "@axe-core/playwright";

const url = process.env.FRT_BROWSER_URL ?? "http://127.0.0.1:4174/playground/";
const executablePath = process.env.FRT_BROWSER_BIN;

test("all experiments, keyboard, and mobile layout in a browser", async () => {
  const browser = await chromium.launch({executablePath});
  try {
    const context = await browser.newContext({viewport: {width: 1280, height: 820},
      reducedMotion: "reduce"});
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    assert.equal((await page.goto(url + (url.includes('?') ? '&' : '?') + 'view=all')).status(), 200);
    assert.equal(await page.getByRole("navigation", {name: "Experiments"}).getByRole("link").count(), 11);
    await page.getByRole("button", {name: "Send input Y"}).click();
    assert.match(await page.locator("#mechanism-result").innerText(), /histories agree/);
    await page.locator("#anchor").check();
    assert.match(await page.locator("#mechanism-result").innerText(), /distinguishes/);
    assert.match(await page.locator("#bounds").innerText(), /35% – 65%/);
    assert.match(await page.locator("#paired-result").innerText(), /50 of 100/);
    await page.locator("#share-a").check();
    await page.locator("#share-b").check();
    assert.match(await page.locator("#coord-result").innerText(), /policy pair exists/);
    assert.equal(await page.locator("#order-belief-0").innerText(), await page.locator("#order-belief-1").innerText());
    assert.match(await page.locator("#mix-result").innerText(), /Population mean/);
    await page.locator("#joint-accept-b").uncheck();
    await page.getByRole("button", {name: "Next offer"}).click();
    assert.match(await page.locator("#joint-rounds").innerText(), /0 jointly accepted/);
    await page.locator("#selection-offer-a").uncheck();
    assert.match(await page.locator("#selection-result").innerText(), /undefined/);

    await page.setViewportSize({width: 375, height: 812});
    const step = page.getByRole("button", {name: "Apply the change"});
    await step.focus();
    await page.keyboard.press("Enter");
    assert.equal(await step.getAttribute("aria-pressed"), "true");
    assert.match(await page.locator("#attributes-result").innerText(), /Both worlds choose Bundle A/);
    await page.keyboard.press("Tab");
    const guarantee = page.getByLabel("Guarantee the stated amounts");
    assert.equal(await guarantee.evaluate(el => el === document.activeElement), true);
    await page.keyboard.press("Space");
    assert.match(await page.locator("#attributes-result").innerText(), /separates/);
    const extra = page.getByLabel("Extra comparison");
    assert.match(await page.locator("#attributes-weights").innerText(), /6, 7, 8/);
    await extra.selectOption("point");
    assert.match(await page.locator("#attributes-weights").innerText(), /8 out of 12/);
    await extra.selectOption("empty");
    assert.match(await page.locator("#attributes-weights").innerText(), /No weight/);
    const playTurn = page.getByRole("button", {name: "Play turn"});
    await playTurn.click();
    assert.match(await page.locator("#comm-history").innerText(), /Delayed reply/);
    await page.getByLabel("Link to previous reply").selectOption("0");
    await page.getByLabel("Rafi chooses to share a detail").check();
    await page.getByLabel("That detail is within Rafi's boundary").uncheck();
    await playTurn.click();
    assert.match(await page.locator("#comm-history").innerText(), /Follow-up to turn 1/);
    assert.doesNotMatch(await page.locator("#comm-history").innerText(), /volunteers/);
    const perspective = page.getByLabel("Perspective", {exact: true});
    await perspective.selectOption("private");
    assert.equal(await page.locator("#comm-private-a").isVisible(), true);
    assert.equal(await page.locator("#comm-rival-card").isVisible(), false);
    await perspective.selectOption("researcher");
    assert.equal(await page.locator("#comm-hidden").isVisible(), true);
    const historySlider = page.getByLabel("Review or branch the history");
    await historySlider.focus();
    await page.keyboard.press("Home");
    await playTurn.click();
    assert.match(await page.locator("#comm-cursor-text").innerText(), /Turn 1 of 1/);
    await page.getByRole("button", {name: "Rafi leaves"}).click();
    assert.equal(await playTurn.isDisabled(), true);

    assert.equal(await page.locator("#release-link-count").innerText(), "2 visible links");
    await page.getByLabel("Turn 2 is outside this audience").check();
    assert.equal(await page.locator("#release-link-count").innerText(), "1 visible link");
    assert.doesNotMatch(await page.locator("#release-graph").innerText(), /courtyard is open/);
    const origin = page.getByLabel("Origin of the two reports");
    assert.match(await page.locator("#release-mass").innerText(), /3\/4/);
    await origin.selectOption("distinct");
    assert.match(await page.locator("#release-mass").innerText(), /9\/10/);
    await origin.selectOption("conflict");
    assert.match(await page.locator("#release-mass").innerText(), /Abstain/);
    await page.getByLabel("Offer order").selectOption("alternative");
    assert.equal(await page.locator("#release-plan").innerText(), "Ren and Jo · Anika and Kit");
    await page.getByLabel("Jo withdraws the grant for Ren–Jo").check();
    assert.equal(await page.locator("#release-plan").innerText(), "Anika and Kit");
    await page.getByLabel("Ren leaves before allocation").check();
    assert.equal(await page.locator("#release-plan").innerText(), "Anika and Kit");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    const report = await new AxeBuilder({page})
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    assert.deepEqual(report.violations.map(v => [v.id, v.nodes.map(n => n.target)]), []);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test("question-first navigation, anchor lab and focused accessibility", async () => {
  const browser = await chromium.launch({executablePath});
  try {
    const context = await browser.newContext({viewport:{width:1280,height:820},reducedMotion:"reduce"});
    const page = await context.newPage();
    const errors=[];page.on("pageerror",e=>errors.push(e.message));
    await page.goto(url);
    assert.equal(await page.locator("#home").isVisible(),true);
    assert.equal(await page.locator("#mechanisms").isVisible(),false);
    const axe = () => new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
    assert.deepEqual((await axe()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),[]);
    const seeRoute = async id => {
      await page.waitForURL(current => current.hash === "#" + id);
      await page.locator("#" + id).waitFor({state:"visible"});
      const visibleSections = await page.locator("main > section:visible").evaluateAll(
        sections => sections.filter(section => section.id).map(section => section.id));
      assert.deepEqual(visibleSections, [id]);
    };
    await page.getByRole("link",{name:"Start with an experiment"}).click();
    await seeRoute("mechanisms");
    assert.equal(await page.locator("#measurement").isVisible(),false);
    await page.getByRole("button",{name:"Send input Y"}).click();
    await page.locator("#anchor").check();
    assert.match(await page.locator("#mechanism-result").innerText(),/distinguishes/);
    await page.locator('nav a[href="#anchor-lab"]').click();
    await seeRoute("anchor-lab");
    assert.equal(await page.locator("#anchor-error").innerText(),"15.63%");
    assert.equal(await page.locator("#anchor-fraction").innerText(),"Exact: 5/32");
    await page.locator("#anchor-enabled").uncheck();
    assert.equal(await page.locator("#anchor-error").innerText(),"50%");
    await page.getByRole("button",{name:"Reset experiment"}).click();
    assert.equal(await page.locator("#anchor-fraction").innerText(),"Exact: 5/32");
    assert.deepEqual((await axe()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),[]);
    await page.goBack();
    await seeRoute("mechanisms");
    assert.match(await page.locator("#mechanism-result").innerText(),/distinguishes/);
    await page.setViewportSize({width:375,height:812});
    await page.getByLabel("Explore a question").selectOption("anchor-lab");
    await seeRoute("anchor-lab");
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    assert.deepEqual((await axe()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),[]);
    await page.reload();
    assert.equal(await page.locator("#anchor-lab").isVisible(),true);
    await page.locator(".skip-link").focus();
    await page.keyboard.press("Enter");
    assert.equal(await page.locator("#workspace").evaluate(el=>el===document.activeElement),true);
    assert.equal(await page.locator("#anchor-lab").isVisible(),true);
    assert.deepEqual(errors,[]);
  } finally {await browser.close();}
});

test("the encyclopedia searches the shared registries and retains evidence limits", async () => {
  const browser = await chromium.launch({executablePath});
  try {
    const context = await browser.newContext({viewport: {width: 375, height: 812}});
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(url);
    await page.getByRole("link", {name: "Encyclopedia", exact: true}).click();
    const search = page.getByLabel("Search terms, questions or IDs");
    const category = page.getByLabel("Browse by category");
    const status = page.getByRole("status");
    await page.getByText(/Showing 1–24 of \d+ entries/).waitFor();
    await page.getByRole("button", {name: "Next"}).click();
    assert.match(await status.innerText(), /Showing 25–48/);
    assert.equal(await page.locator("#entry-list h2").first().evaluate(node => node === document.activeElement), true);

    await search.fill("Attraction-aversion ambivalence");
    assert.equal(await page.getByRole("heading", {name: "Ambivalence", exact: true}).count(), 1);
    await page.getByText("Evidence and scope", {exact: true}).click();
    assert.match(await page.locator("#entry-list").innerText(), /Empirical validation\s+No/);

    await category.selectOption("questions");
    assert.match(await status.innerText(), /No entries match/);
    await search.fill("rb53");
    await page.getByRole("heading", {name: /selective offer and universal access/}).waitFor();
    await page.getByText("Evidence and scope", {exact: true}).click();
    assert.match(await page.locator("#entry-list").innerText(), /restricted executable benchmark/);
    const source = page.getByRole("link", {name: "Open repository source"});
    assert.match(await source.getAttribute("href"), /ATTRACTION-COMMITMENT-AND-CHOICE\.md#a-selective-housing-offer$/);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    const report = await new AxeBuilder({page})
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    assert.deepEqual(report.violations.map(v => [v.id, v.nodes.map(n => n.target)]), []);
    assert.deepEqual(errors, []);

    await source.click();
    const housing = page.getByRole("heading", {name: "A selective housing offer"});
    await housing.waitFor();
    assert.equal(await housing.evaluate(node => node === document.activeElement), true);
    assert.equal(await page.getByRole("link", {name: "View Markdown source"}).isVisible(), true);
    await page.getByRole("link", {name: "Book", exact: true}).click();
    await page.getByRole("heading", {name: "Reading Formal Relationship Theory"}).waitFor();
    await page.getByRole("link", {name: "Staying, leaving and getting back together"}).click();
    await page.getByRole("heading", {name: "Staying, leaving and getting back together"}).waitFor();
    const readerReport = await new AxeBuilder({page})
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    assert.deepEqual(readerReport.violations.map(v => [v.id, v.nodes.map(n => n.target)]), []);
    assert.deepEqual(errors, []);

    await page.goto(new URL("read.html?path=README.md", url).href);
    await page.getByText(/Could not load this document/).waitFor();
    assert.equal(await page.getByRole("link", {name: "View Markdown source"}).isVisible(), false);

    await page.getByRole("link", {name: "Encyclopedia", exact: true}).click();
    await page.route("**/research/PHENOMENA-REGISTRY.json", route => route.abort());
    await page.reload();
    await page.getByText(/Could not load the research registries/).waitFor();
    assert.equal(await search.isDisabled(), true);
    assert.equal(await page.getByRole("link", {name: "question register"}).isVisible(), true);
  } finally {
    await browser.close();
  }
});
