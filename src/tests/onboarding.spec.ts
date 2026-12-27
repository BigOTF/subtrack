import {test,expect} from "@playwright/test"
test("budget setup and first subscription",async({page})=>{
await page.goto("/onboarding")
await page.getByLabel("Display name").fill("Kai")
await page.getByLabel("Monthly budget (USD)").fill("180")
await page.getByText("Continue").click()
await expect(page.getByText(/budget is/)).toContainText("$180.00")
await page.getByText("Add first service").click()
await page.getByLabel("Service",{exact:true}).fill("Gym")
await page.getByLabel("Price (USD)").fill("28")
await page.getByText("Save subscription").click()
await expect(page).toHaveURL(/dashboard$/)
expect(await page.evaluate(()=>localStorage.getItem("subtrack.personal"))).toContain("Gym")
})
