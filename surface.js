const viewer = document.querySelector("dialog");
const preview = viewer.querySelector("img");
const caption = viewer.querySelector("b");
let opener;

document.querySelectorAll("[data-zoom]").forEach(link => {
  link.addEventListener("click", event => {
    if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    caption.textContent = link.querySelector("img")?.alt || link.textContent.replace("↗", "").trim();
    preview.alt = caption.textContent;
    preview.src = link.href;
    viewer.showModal();
    document.body.classList.add("zoomed");
  });
});

viewer.querySelector("button").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", event => {
  const box = viewer.getBoundingClientRect();
  if (event.target === viewer && (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom)) viewer.close();
});
viewer.addEventListener("close", () => {
  document.body.classList.remove("zoomed");
  opener?.focus({preventScroll:true});
});
