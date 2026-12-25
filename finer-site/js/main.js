// image viewer: steps through the gallery that was clicked
const viewer = document.querySelector("#viewer");
const big = viewer.querySelector("img");
let group = [], at = 0;

function show(i) {
  at = (i + group.length) % group.length;
  big.src = group[at].src;
  big.alt = group[at].alt;
}

document.querySelectorAll(".gallery button").forEach(button => {
  button.addEventListener("click", () => {
    group = [...button.parentElement.querySelectorAll("img")];
    show(group.indexOf(button.querySelector("img")));
    viewer.showModal();
  });
});

viewer.addEventListener("click", e => {
  if (e.target === viewer || e.target.hasAttribute("data-close")) viewer.close();
  else if (e.target.dataset.step) show(at + Number(e.target.dataset.step));
});
viewer.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") show(at - 1);
  if (e.key === "ArrowRight") show(at + 1);
});

// contact form: FormSubmit, with an email fallback
const form = document.querySelector("#form");
const note = document.querySelector("#note");
const to = "nofilhafeez1@gmail.com";

form.addEventListener("submit", async e => {
  e.preventDefault();
  const button = form.querySelector("button");
  const data = Object.fromEntries(new FormData(form));
  button.disabled = true;
  note.textContent = "Sending…";
  try {
    const res = await fetch("https://formsubmit.co/ajax/" + to, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...data, _subject: "New FINER enquiry from " + data.name })
    });
    const reply = await res.json();
    if (!res.ok || String(reply.success) !== "true") throw new Error("Not sent");
    form.reset();
    note.textContent = "Message sent. Thank you.";
  } catch {
    note.textContent = "The message wasn’t sent. Please email " + to + " instead.";
  }
  button.disabled = false;
});

// fade sections in once as they scroll into view
const watcher = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("in");
    watcher.unobserve(entry.target);
  });
}, { rootMargin: "0px 0px -40px" });

document.querySelectorAll("h2, .group, .services a, .steps li, .project, .gallery button, .contact form")
  .forEach(el => { el.style.setProperty("--d", ([...el.parentNode.children].indexOf(el) % 3) * 0.1 + "s"); el.classList.add("reveal"); watcher.observe(el); });