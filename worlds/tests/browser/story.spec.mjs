import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const act=(p,n)=>p.getByRole('button',{name:n});
const next=p=>act(p,/Continue the story/).click();
test('default story teaches stale observations, rival explanations, mutual choice and exit',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('./#story');
 await expect(page.getByRole('heading',{name:'A Saturday in the neighborhood'})).toBeVisible();
 await act(page,/Meet Sol now/).click();await expect(page.getByText('You met, and both chose to exchange information.')).toBeVisible();await next(page);
 await act(page,/Develop my health/).click();await expect(page.getByText('You changed. Sol’s last observation did not.')).toBeVisible();await next(page);
 await act(page,/Meet again and exchange profiles/).click();await expect(page.getByText('The new observation changes what Sol knows.')).toBeVisible();await next(page);
 await act(page,/Either explanation could fit/).click();await expect(page.getByRole('table')).toContainText('Free time');await next(page);
 await act(page,/Offer a relationship/).click();await expect(page.getByText('You both chose to form a relationship.')).toBeVisible();
 await act(page,/Try an alternative world/).click();await expect(page.getByText('Declined',{exact:true})).toBeVisible();await next(page);
 await act(page,/Discuss our life priorities/).click();await expect(page.getByText('Different priorities become visible.')).toBeVisible();await next(page);
 await act(page,/End the relationship/).click();await expect(page.getByText('The relationship ends, but the story does not.')).toBeVisible();
 await act(page,/Finish my story/).click();await expect(page.getByRole('heading',{name:'Every relationship is a history.'})).toBeVisible();
 await expect(page.locator('.story-notes article')).toHaveCount(7);
 await act(page,/Other people may still evaluate the old information/).click();await expect(page.getByText('Actual qualities and remembered observations are different states.',{exact:false})).toBeVisible();
 await act(page,/Play a different life/).click();await expect(page.getByRole('heading',{name:'A Saturday in the neighborhood'})).toBeVisible();
 expect(errors).toEqual([]);
});
test('story supports retry, keyboard, accessible reflow and research navigation',async({page})=>{
 await page.goto('./#story');
 for(const width of [320,375,768,1440]){
   await page.setViewportSize({width,height:850});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 const axe=()=>new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
 expect((await axe()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([]);
 await act(page,/Work first, then meet Sol/).focus();await page.keyboard.press('Enter');
 await expect(page.getByText(/Working added money/)).toBeVisible();
 await act(page,/Try another choice/).click();await act(page,/Meet Sol now/).click();
 expect((await axe()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([]);
 await page.getByRole('link',{name:'Explore models',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Same signal, different worlds'})).toBeVisible();
});
