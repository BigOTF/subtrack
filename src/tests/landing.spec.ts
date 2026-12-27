import {test,expect} from "@playwright/test"
test("landing opens demo",async({page})=>{
await page.goto("/")
await page.getByRole("link",{name:"Explore demo"}).click()
await expect(page.getByText("Monthly spend")).toBeVisible()
})
