import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import header from "./header.json";
import footer from "./footer.json";
const pages = import.meta.glob("./pages/*.json", {
  eager: true,
  import: "default",
});
const route =
  location.pathname.replace(/^\/|\/$/g, "").replace(/\.php$/, "") || "index";
const page =
  pages[
    `./pages/${route === "app-development" ? "mobile-emi-locker-app-development" : route}.json`
  ];
const attrMap = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  readonly: "readOnly",
  maxlength: "maxLength",
  minlength: "minLength",
  autocomplete: "autoComplete",
  colspan: "colSpan",
  rowspan: "rowSpan",
  srcset: "srcSet",
  crossorigin: "crossOrigin",
  referrerpolicy: "referrerPolicy",
  frameborder: "frameBorder",
  allowfullscreen: "allowFullScreen",
  viewbox: "viewBox",
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "fill-rule": "fillRule",
  "clip-rule": "clipRule",
};
const bools = new Set([
  "disabled",
  "checked",
  "selected",
  "multiple",
  "required",
  "readOnly",
  "hidden",
  "autoFocus",
  "allowFullScreen",
  "controls",
  "loop",
  "muted",
  "autoPlay",
  "open",
  "noValidate",
]);
const voids = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "keygen",
  "param",
  "source",
  "track",
  "wbr",
]);
function styles(s) {
  const el = document.createElement("div");
  el.style.cssText = s;
  const obj = {};
  for (const k of el.style) {
    const key = k.startsWith("--")
      ? k
      : k
          .replace(/^-ms-/, "ms-")
          .replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    obj[key] = el.style.getPropertyValue(k).trim();
  }
  return obj;
}
function renderNode(node, key) {
  if (typeof node === "string") return node;
  const [tag, attrs, children] = node;
  if (tag === "react-header") return <Header key={key} />;
  if (tag === "react-footer") return <Footer key={key} />;
  const props = { key };
  for (const [k, v] of Object.entries(attrs)) {
    let name = attrMap[k] || k;
    if (k === "style") {
      props.ref = (el) => {
        if (el) el.style.cssText = v;
      };
      continue;
    }
    if (k === "value" && ["input", "textarea"].includes(tag))
      name = "defaultValue";
    if (k === "checked") name = "defaultChecked";
    if (k === "selected") continue;
    props[name] = bools.has(name) || name === "defaultChecked" ? true : v;
  }
  if (tag === "textarea" && children.length && !("defaultValue" in props)) {
    props.defaultValue = children.join("");
    return React.createElement(tag, props);
  }
  return voids.has(tag)
    ? React.createElement(tag, props)
    : React.createElement(tag, props, ...children.map(renderNode));
}
function Header() {
  return <>{header.nodes.map(renderNode)}</>;
}
function Footer() {
  return <>{footer.nodes.map(renderNode)}</>;
}
function Missing() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-24">
      <h1 className="text-3xl font-bold">
        {route === "blog-details" ? "Blog details" : "Page unavailable"}
      </h1>
      <p className="mt-4">
        This route requires original backend data or is not included in this
        migration.
      </p>
      <a
        className="mt-6 inline-block rounded bg-blue-700 px-5 py-3 text-white"
        href="/"
      >
        Return home
      </a>
    </main>
  );
}
function App() {
  return (
    <div className="min-h-screen w-full">
      {page ? (
        page.nodes.map(renderNode)
      ) : (
        <>
          <Header />
          <Missing />
          <Footer />
        </>
      )}
    </div>
  );
}
const records = [page || {}, header, footer];
document.title = page?.title || "Mobile EMI Locker";
const seen = new Set();
for (const record of records) {
  for (const attrs of record.links || []) {
    if (!attrs.href || seen.has(attrs.href)) continue;
    seen.add(attrs.href);
    const el = document.createElement("link");
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.head.append(el);
  }
}
for (const css of page?.styles || [
  ...(header.styles || []),
  ...(footer.styles || []),
]) {
  const el = document.createElement("style");
  el.dataset.originalPhpCss = "true";
  el.textContent = css;
  document.head.append(el);
}
for (const attrs of page?.meta || []) {
  if (attrs.charset || attrs.name === "viewport") continue;
  const el = document.createElement("meta");
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.head.append(el);
}
document.addEventListener(
  "submit",
  (e) => {
    e.preventDefault();
    e.stopImmediatePropagation();
    alert(
      "Enquiry not sent: connect the backend API before enabling form submission.",
    );
  },
  true,
);
createRoot(document.getElementById("root")).render(<App />);
// Legacy visual scripts are retained for compatibility, not a full React rewrite.
async function loadScripts() {
  const entries = [
    ...header.scripts,
    ...(page?.scripts || []),
    ...footer.scripts,
  ];
  const priority = [
    "modernizr",
    "jquery.min.js",
    "bootstrap.bundle",
    "plugin.min",
    "swiper",
    "slick.min",
    "preloader",
    "dark-mode",
    "main.js",
    "progress-bar",
  ];
  const urls = [...new Set(entries.filter((x) => x.src).map((x) => x.src))];
  const rank = (u) => {
    const i = priority.findIndex((x) => u.includes(x));
    return i < 0 ? 99 : i;
  };
  urls.sort((a, b) => rank(a) - rank(b));
  let jqueryLoaded = false;
  for (const src of urls) {
    if (/jquery(?:\/[^/]+\/jquery|\.min)\.?(?:min\.)?js/i.test(src)) {
      if (jqueryLoaded) continue;
      jqueryLoaded = true;
    }
    await new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = resolve;
      document.body.append(s);
    });
  }
  for (const entry of entries) {
    if (entry.schema) {
      const s = document.createElement("script");
      s.type = "application/ld+json";
      s.textContent = entry.schema;
      document.head.append(s);
    } else if (entry.code) {
      const s = document.createElement("script");
      s.textContent = entry.code;
      document.body.append(s);
    }
  }
}
requestAnimationFrame(() =>
  requestAnimationFrame(async () => {
    await loadScripts();
    if (document.readyState !== "loading")
      document.dispatchEvent(new Event("DOMContentLoaded", { bubbles: true }));
  }),
);
