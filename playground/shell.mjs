const routes = [{"id":"mechanisms","title":"Same behavior, different worlds"},{"id":"communication","title":"Read the conversation"},{"id":"measurement","title":"What is missing?"},{"id":"anchor-lab","title":"Distinguishing worlds"},{"id":"order","title":"Does order matter?"},{"id":"attributes","title":"Changing priorities"},{"id":"paired","title":"Hidden transformation"},{"id":"mixtures","title":"Different rates of change"},{"id":"reciprocal","title":"Mutual influence"},{"id":"coordination","title":"Separate perspectives"},{"id":"workbench","title":"Evidence and decisions"}];
const overview = document.getElementById("home");
const select = document.getElementById("lab-select");
const allView = new URLSearchParams(location.search).get("view") === "all";
const top = document.getElementById("experiment-top");
const skip = document.querySelector(".skip-link");
skip.addEventListener("click",event=>{event.preventDefault();document.getElementById("workspace").focus();});
if(allView){document.querySelectorAll('a[href="#home"]').forEach(a=>a.href="./#home");}
const bottom = document.getElementById("experiment-bottom");
let renderedRoute;
function render(focus=false) {
  const id = location.hash.slice(1);
  if (allView) {
    overview.hidden = true;
    routes.forEach(r => document.getElementById(r.id).hidden = false);
    top.hidden = bottom.hidden = true;
    document.body.classList.add("all-view");
    select.value = routes.some(r=>r.id===id) ? id : "mechanisms";
    return;
  }
  const index = routes.findIndex(r => r.id === id);
  const active = index < 0 ? "home" : id;
  if (active === renderedRoute && focus) return;
  renderedRoute = active;
  overview.hidden = active !== "home";
  routes.forEach(r => document.getElementById(r.id).hidden = active !== r.id);
  select.value = active;
  document.querySelectorAll("[data-route]").forEach(a => {
    if (a.dataset.route === active) a.setAttribute("aria-current","page");
    else a.removeAttribute("aria-current");
  });
  top.hidden = bottom.hidden = index < 0;
  if (index >= 0) {
    document.getElementById("experiment-location").textContent = "Experiment "+(index+1)+" of "+routes.length;
    for (const [key, adjacent, fallback] of [["previous",routes[index-1],"Overview"],["next",routes[index+1],"All questions"]]) {
      const link = document.getElementById(key+"-experiment");
      link.href = "#"+(adjacent?.id??"home");
      link.textContent = key==="previous" ? "← "+(adjacent?.title??fallback) : (adjacent?.title??fallback)+" →";
    }
  }
  document.title = index<0 ? "FRT Playground · Explore relationships under uncertainty" : routes[index].title+" · FRT Playground";
  if (focus) {
    window.scrollTo(0,0);
    const heading = document.getElementById(active).querySelector("h2");
    heading.setAttribute("tabindex","-1");
    heading.focus({preventScroll:true});
  }
}
function navigate(route) {
  const hash = "#" + route;
  if (location.hash === hash) return;
  history.pushState(null, "", hash);
  render(true);
}
select.addEventListener("change", () => {
  if (allView) location.href = select.value === "home" ? "./#home" : "#" + select.value;
  else navigate(select.value);
});
if (!allView) {
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey) return;
    const target = event.target.closest?.('a[href^="#"]');
    if (!target || target.target || target.hasAttribute("download")) return;
    const route = target.getAttribute("href").slice(1);
    if (route !== "home" && !routes.some(entry => entry.id === route)) return;
    event.preventDefault();
    navigate(route);
  });
}
window.addEventListener("hashchange", () => render(true));
window.addEventListener("popstate", () => render(true));
render();
