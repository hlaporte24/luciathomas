const id = new URLSearchParams(location.search).get("id");
const index = works.findIndex(w => w.id === id);
const container = document.getElementById("work");

if (index === -1) {
  container.textContent = "Sorry, that work couldn't be found.";
} else {
  const work = works[index];
  document.title = `${work.title} - Lucia Thomas`;

  // back link goes to the section this work belongs to
  const sectionPages = {
    illustration: { url: "index.html",     label: "Illustration" },
    editorial:    { url: "editorial.html", label: "Editorial" },
    personal:     { url: "personal.html",  label: "Personal" }
  };
  const section = sectionPages[work.section] || sectionPages.illustration;
  const back = document.querySelector(".back");
  back.href = section.url;
  back.textContent = `← Back to ${section.label}`;

  const h2 = document.createElement("h2");
  h2.textContent = work.title;

  const source = document.createElement("p");
  source.className = "work-source";
  source.textContent = work.source;

  const desc = document.createElement("p");
  desc.innerHTML = work.description;

  // every image becomes an object, so strings and objects both work
  const items = work.images.map(i => typeof i === "string" ? { src: i } : i);

  // ---- lightbox (shows whichever list of slides it is given) ----
  const lightbox = document.getElementById("lightbox");
  const lbImg = lightbox.querySelector(".lb-img");
  const lbCount = lightbox.querySelector(".lb-count");

  let slides = [];
  let slideLabel = "";
  let current = 0;

  function show(i) {
    current = (i + slides.length) % slides.length;   // wraps around at both ends
    lbImg.src = slides[current].src;
    lbImg.alt = slides[current].alt || work.title;
    lbCount.textContent =
      (slideLabel ? slideLabel + " · " : "") + `${current + 1} / ${slides.length}`;
  }

  function openLightbox(list, start, label = "") {
    slides = list;
    slideLabel = label;
    show(start);
    lightbox.showModal();
  }

  lightbox.querySelector(".lb-prev").addEventListener("click", () => show(current - 1));
  lightbox.querySelector(".lb-next").addEventListener("click", () => show(current + 1));
  lightbox.querySelector(".lb-close").addEventListener("click", () => lightbox.close());

  // click the dark area around the image to close
  lightbox.addEventListener("click", e => {
    if (e.target === lightbox) lightbox.close();
  });

  // arrow keys to flip through (Esc is handled by <dialog> itself)
  lightbox.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });

  // ---- gallery ----
  // the regular images (everything that is not a book) flip through together
  const normalSlides = items.filter(i => !i.pages && !i.video);
  function makeGallery(list) {
    const g = document.createElement("div");
    g.className = "work-images";

    list.forEach(data => {
        if (data.video) {
        const vid = document.createElement("video");
        vid.src = data.video;
        vid.controls = true;
        vid.playsInline = true;
        vid.preload = "metadata";
        if (data.poster) vid.poster = data.poster;
        vid.className = "size-" + (data.size || "full");
        g.append(vid);
        return;                      // skip the image code below
      }
      const img = document.createElement("img");
      img.src = data.src;                       // for a book, this is the cover
      img.alt = data.alt || work.title;
      img.className = "size-" + (data.size || "full");

      if (data.pages) {
        // a book: clicking opens the lightbox with only the book's pages
        const label = data.label || "Process book";
        const bookSlides = data.pages.map(p => typeof p === "string" ? { src: p, alt: label } : p);
        img.classList.add("book");
        img.title = label;
        img.addEventListener("click", () => openLightbox(bookSlides, 0, label));
      } else {
        // a regular image: clicking opens the lightbox with all the regular images
        const n = normalSlides.indexOf(data);
        img.addEventListener("click", () => openLightbox(normalSlides, n));
      }

      g.append(img);
    });

    return g;
  }

  // first few images sit beside the text, the rest go full width below
  const split = work.besideText ?? items.length;
  const topGallery = makeGallery(items.slice(0, split));
  const restGallery = makeGallery(items.slice(split));

  const body = document.createElement("div");
  body.className = "work-body";
  desc.className = "work-desc";
  body.append(topGallery, desc);

  container.append(h2, source, body);
  if (items.length > split) container.append(restGallery);

  // previous / next links, wrapping around at the ends
  const prev = works[(index - 1 + works.length) % works.length];
  const next = works[(index + 1) % works.length];
  document.getElementById("work-nav").innerHTML =
    `<a href="project.html?id=${prev.id}">← Previous</a>
     <a href="project.html?id=${next.id}">Next →</a>`;
}