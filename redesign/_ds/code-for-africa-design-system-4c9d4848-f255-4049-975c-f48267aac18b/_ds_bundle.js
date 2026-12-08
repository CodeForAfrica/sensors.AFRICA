/* @ds-bundle: {"format":3,"namespace":"CodeForAfricaDesignSystem_4c9d48","components":[],"sourceHashes":{"ui_kits/marketing-site/Footer.jsx":"37c6731d15d6","ui_kits/marketing-site/Header.jsx":"a138756c61d0","ui_kits/marketing-site/Hero.jsx":"c9cad3c7d069","ui_kits/marketing-site/InvestigationFeed.jsx":"32e91f39d106","ui_kits/marketing-site/Modal.jsx":"3ee2c4cec904","ui_kits/marketing-site/Newsletter.jsx":"7bf3fc82cec8","ui_kits/marketing-site/ProductGrid.jsx":"0f6180d09309","ui_kits/marketing-site/StatsBand.jsx":"7a3dacf52117"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.CodeForAfricaDesignSystem_4c9d48 = window.CodeForAfricaDesignSystem_4c9d48 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// ui_kits/marketing-site/Footer.jsx
try { (() => {
// Footer.jsx — light, hairline-divided
const Footer = () => /*#__PURE__*/React.createElement("footer", {
  className: "cfa-footer"
}, /*#__PURE__*/React.createElement("div", {
  className: "cfa-wrap"
}, /*#__PURE__*/React.createElement("div", {
  className: "cfa-footer-inner"
}, /*#__PURE__*/React.createElement("div", {
  className: "cfa-footer-brand"
}, /*#__PURE__*/React.createElement("img", {
  src: "../../assets/logos/code-for-africa.svg",
  alt: "Code for Africa",
  height: "26"
}), /*#__PURE__*/React.createElement("p", null, "Africa's largest network of civic technology and data journalism labs, with teams in 27 countries."), /*#__PURE__*/React.createElement("div", {
  className: "cfa-footer-social"
}, /*#__PURE__*/React.createElement("a", {
  href: "#",
  "aria-label": "Twitter"
}, /*#__PURE__*/React.createElement("img", {
  src: "../../assets/icons/twitter.svg",
  width: "18",
  height: "18"
})), /*#__PURE__*/React.createElement("a", {
  href: "#",
  "aria-label": "LinkedIn"
}, /*#__PURE__*/React.createElement("img", {
  src: "../../assets/icons/linkedin.svg",
  width: "18",
  height: "18"
})), /*#__PURE__*/React.createElement("a", {
  href: "#",
  "aria-label": "GitHub"
}, /*#__PURE__*/React.createElement("img", {
  src: "../../assets/icons/github.svg",
  width: "18",
  height: "18"
})))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", null, "Products"), /*#__PURE__*/React.createElement("a", {
  href: "#"
}, "PesaCheck"), /*#__PURE__*/React.createElement("a", {
  href: "#"
}, "ANCIR"), /*#__PURE__*/React.createElement("a", {
  href: "#"
}, "CivicSignal"), /*#__PURE__*/React.createElement("a", {
  href: "#"
}, "HURUmap"), /*#__PURE__*/React.createElement("a", {
  href: "#"
}, "sensors.AFRICA"), /*#__PURE__*/React.createElement("a", {
  href: "#"
}, "sourceAFRICA")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", null, "Work with us"), /*#__PURE__*/React.createElement("a", {
  href: "#"
}, "Partnerships"), /*#__PURE__*/React.createElement("a", {
  href: "#"
}, "Fellowships"), /*#__PURE__*/React.createElement("a", {
  href: "#"
}, "Newsroom support"), /*#__PURE__*/React.createElement("a", {
  href: "#"
}, "Donate")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", null, "About"), /*#__PURE__*/React.createElement("a", {
  href: "#"
}, "Our team"), /*#__PURE__*/React.createElement("a", {
  href: "#"
}, "Methodology"), /*#__PURE__*/React.createElement("a", {
  href: "#"
}, "Funders"), /*#__PURE__*/React.createElement("a", {
  href: "#"
}, "Press kit"))), /*#__PURE__*/React.createElement("div", {
  className: "cfa-footer-bottom"
}, /*#__PURE__*/React.createElement("span", null, "\xA9 2026 Code for Africa \xB7 NPO 168-092 (South Africa)"), /*#__PURE__*/React.createElement("span", null, "Content released under CC-BY 4.0"))));
window.Footer = Footer;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketing-site/Footer.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketing-site/Header.jsx
try { (() => {
// Header.jsx — Stripe-like minimal sticky nav
const Header = () => {
  const [open, setOpen] = React.useState(false);
  return /*#__PURE__*/React.createElement("header", {
    className: "cfa-header"
  }, /*#__PURE__*/React.createElement("div", {
    className: "cfa-wrap cfa-header-inner"
  }, /*#__PURE__*/React.createElement("a", {
    href: "#",
    className: "cfa-brand"
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/logos/code-for-africa.svg",
    alt: "Code for Africa",
    height: "26"
  })), /*#__PURE__*/React.createElement("nav", {
    className: "cfa-nav"
  }, /*#__PURE__*/React.createElement("a", {
    href: "#products"
  }, "Products"), /*#__PURE__*/React.createElement("a", {
    href: "#stories"
  }, "Stories"), /*#__PURE__*/React.createElement("a", {
    href: "#about"
  }, "About"), /*#__PURE__*/React.createElement("a", {
    href: "#partners"
  }, "Partners"), /*#__PURE__*/React.createElement("a", {
    href: "#contact"
  }, "Contact")), /*#__PURE__*/React.createElement("div", {
    className: "cfa-header-cta"
  }, /*#__PURE__*/React.createElement("a", {
    href: "#",
    className: "cfa-link-sm"
  }, "Sign in"), /*#__PURE__*/React.createElement("button", {
    className: "btn primary sm"
  }, "Partner with us", /*#__PURE__*/React.createElement("span", {
    className: "arr"
  }, "\u2192"))), /*#__PURE__*/React.createElement("button", {
    className: "cfa-burger",
    onClick: () => setOpen(!open),
    "aria-label": "Menu"
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/icons/menu.svg",
    width: "22",
    height: "22"
  }))), open && /*#__PURE__*/React.createElement("div", {
    className: "cfa-wrap cfa-mobile-nav"
  }, /*#__PURE__*/React.createElement("a", {
    href: "#products",
    onClick: () => setOpen(false)
  }, "Products"), /*#__PURE__*/React.createElement("a", {
    href: "#stories",
    onClick: () => setOpen(false)
  }, "Stories"), /*#__PURE__*/React.createElement("a", {
    href: "#about",
    onClick: () => setOpen(false)
  }, "About"), /*#__PURE__*/React.createElement("a", {
    href: "#partners",
    onClick: () => setOpen(false)
  }, "Partners"), /*#__PURE__*/React.createElement("a", {
    href: "#contact",
    onClick: () => setOpen(false)
  }, "Contact")));
};
window.Header = Header;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketing-site/Header.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketing-site/Hero.jsx
try { (() => {
// Hero.jsx — editorial, oversized, restrained
const Hero = () => /*#__PURE__*/React.createElement("section", {
  className: "cfa-hero"
}, /*#__PURE__*/React.createElement("div", {
  className: "cfa-wrap cfa-hero-inner"
}, /*#__PURE__*/React.createElement("div", {
  className: "cfa-hero-eyebrow"
}, "Civic technology, built in Africa"), /*#__PURE__*/React.createElement("h1", {
  className: "cfa-hero-title"
}, "Facts for Africa.", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("em", null, "Infrastructure"), " for its newsrooms."), /*#__PURE__*/React.createElement("p", {
  className: "cfa-hero-lead"
}, "Code for Africa is the continent's largest network of civic technology and data journalism labs. We build the tools, train the newsrooms, and verify the claims that shape citizens' lives \u2014 across 27 countries."), /*#__PURE__*/React.createElement("div", {
  className: "cfa-hero-cta"
}, /*#__PURE__*/React.createElement("button", {
  className: "btn primary"
}, "Explore our work", /*#__PURE__*/React.createElement("span", {
  className: "arr"
}, "\u2192")), /*#__PURE__*/React.createElement("button", {
  className: "btn ghost"
}, "Read the 2025 report", /*#__PURE__*/React.createElement("span", {
  className: "arr"
}, "\u2192")))));
window.Hero = Hero;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketing-site/Hero.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketing-site/InvestigationFeed.jsx
try { (() => {
// InvestigationFeed.jsx — editorial two-column feed, no cards
const stories = [{
  kind: "PesaCheck fact-check",
  brand: "pesacheck",
  title: "Kenya's health budget: did public hospital beds really double?",
  dek: "The Ministry of Health's own data tells a different story than the minister's speech.",
  date: "14 Apr 2026",
  read: "6 min"
}, {
  kind: "ANCIR investigation",
  brand: "ancir",
  title: "The money did not reach the clinics.",
  dek: "A cross-border forensic trace through four shell companies in three jurisdictions.",
  date: "03 Apr 2026",
  read: "18 min"
}, {
  kind: "sensors.AFRICA",
  brand: "sensors",
  title: "Lagos air quality: the week PM2.5 tripled.",
  dek: "Twelve citizen-science sensors picked up what regulators missed.",
  date: "28 Mar 2026",
  read: "4 min"
}, {
  kind: "CivicSignal report",
  brand: "civic",
  title: "Mapping a coordinated disinformation campaign ahead of Ghana's election.",
  dek: "112 inauthentic accounts, one media cluster, a familiar playbook.",
  date: "19 Mar 2026",
  read: "9 min"
}];
const InvestigationFeed = ({
  onOpen
}) => /*#__PURE__*/React.createElement("section", {
  className: "cfa-section",
  id: "stories"
}, /*#__PURE__*/React.createElement("div", {
  className: "cfa-wrap"
}, /*#__PURE__*/React.createElement("div", {
  className: "cfa-section-head"
}, /*#__PURE__*/React.createElement("div", {
  className: "cfa-section-eyebrow"
}, "Latest work"), /*#__PURE__*/React.createElement("h2", {
  className: "cfa-section-title"
}, "Reporting that holds power to account."), /*#__PURE__*/React.createElement("p", {
  className: "cfa-section-lead"
}, "A selection of recent investigations, fact-checks and data releases from across the network.")), /*#__PURE__*/React.createElement("div", {
  className: "cfa-stories-feed"
}, stories.map((s, i) => /*#__PURE__*/React.createElement("article", {
  key: i,
  className: "cfa-story",
  onClick: () => onOpen && onOpen(s)
}, /*#__PURE__*/React.createElement("span", {
  className: "cfa-kind",
  "data-brand": s.brand
}, s.kind), /*#__PURE__*/React.createElement("h3", {
  className: "cfa-story-title"
}, s.title), /*#__PURE__*/React.createElement("p", {
  className: "cfa-story-dek"
}, s.dek), /*#__PURE__*/React.createElement("div", {
  className: "cfa-story-meta"
}, s.date, " \xB7 ", s.read, " read"))))));
window.InvestigationFeed = InvestigationFeed;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketing-site/InvestigationFeed.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketing-site/Modal.jsx
try { (() => {
// Modal.jsx — simple story / product detail
const Modal = ({
  open,
  onClose,
  children
}) => {
  if (!open) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: "cfa-modal-backdrop",
    onClick: onClose
  }, /*#__PURE__*/React.createElement("div", {
    className: "cfa-modal",
    onClick: e => e.stopPropagation()
  }, /*#__PURE__*/React.createElement("button", {
    className: "cfa-modal-close",
    onClick: onClose,
    "aria-label": "Close"
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/icons/x.svg",
    width: "18",
    height: "18"
  })), children));
};
window.Modal = Modal;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketing-site/Modal.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketing-site/Newsletter.jsx
try { (() => {
// Newsletter.jsx — Stripe-style inline underline input
const Newsletter = () => {
  const [email, setEmail] = React.useState("");
  const [sent, setSent] = React.useState(false);
  const submit = e => {
    e.preventDefault();
    if (email.includes("@")) setSent(true);
  };
  return /*#__PURE__*/React.createElement("section", {
    className: "cfa-newsletter"
  }, /*#__PURE__*/React.createElement("div", {
    className: "cfa-wrap cfa-newsletter-inner"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "cfa-newsletter-eyebrow"
  }, "The weekly digest"), /*#__PURE__*/React.createElement("h2", {
    className: "cfa-newsletter-title"
  }, "Africa's civic-tech digest, every Friday."), /*#__PURE__*/React.createElement("p", {
    className: "cfa-newsletter-lead"
  }, "Investigations, fact-checks, open data releases and grant opportunities from across the network. No spam. Ever.")), sent ? /*#__PURE__*/React.createElement("div", {
    className: "cfa-news-ok"
  }, "Thanks \u2014 we'll be in touch from ", /*#__PURE__*/React.createElement("code", null, "news@codeforafrica.org"), ".") : /*#__PURE__*/React.createElement("form", {
    className: "cfa-news-form",
    onSubmit: submit
  }, /*#__PURE__*/React.createElement("label", {
    className: "cfa-news-input"
  }, /*#__PURE__*/React.createElement("input", {
    value: email,
    onChange: e => setEmail(e.target.value),
    placeholder: "you@newsroom.org",
    type: "email",
    required: true,
    "aria-label": "Email address"
  })), /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    type: "submit"
  }, "Subscribe", /*#__PURE__*/React.createElement("span", {
    className: "arr"
  }, "\u2192")), /*#__PURE__*/React.createElement("p", {
    className: "cfa-news-note"
  }, "By subscribing you agree to receive weekly emails from Code for Africa. Unsubscribe anytime."))));
};
window.Newsletter = Newsletter;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketing-site/Newsletter.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketing-site/ProductGrid.jsx
try { (() => {
// ProductGrid.jsx — hairline-topped columns, no card chrome
const products = [{
  logo: "pesacheck.svg",
  name: "PesaCheck",
  desc: "Africa's largest indigenous fact-checking network. Full-time researchers in 18 countries verify claims during elections, conflict and climate crises."
}, {
  logo: "ancir.svg",
  name: "ANCIR",
  desc: "The African Network of Centres for Investigative Reporting — forensic newsrooms, cross-border investigations, and digital security for journalists at risk."
}, {
  logo: "civicsignal.svg",
  name: "CivicSignal",
  desc: "Media monitoring and open-source intelligence to track disinformation, hate speech, and coordinated influence operations across the continent."
}, {
  logo: "hurumap.svg",
  name: "HURUmap",
  desc: "Interactive census and demographic data for journalists and civic watchdogs. Shareable, downloadable, embeddable into any story."
}, {
  logo: "sensors-africa.svg",
  name: "sensors.AFRICA",
  desc: "A network of low-cost citizen-science sensors for air quality, water, and acoustic monitoring — in five countries and counting."
}, {
  logo: "source-africa.svg",
  name: "sourceAFRICA",
  desc: "The continent's largest open document portal — leaked records, court filings, budgets and contracts made searchable and reusable."
}];
const ProductGrid = ({
  onOpen
}) => /*#__PURE__*/React.createElement("section", {
  className: "cfa-section",
  id: "products"
}, /*#__PURE__*/React.createElement("div", {
  className: "cfa-wrap"
}, /*#__PURE__*/React.createElement("div", {
  className: "cfa-section-head"
}, /*#__PURE__*/React.createElement("div", {
  className: "cfa-section-eyebrow"
}, "Our initiatives"), /*#__PURE__*/React.createElement("h2", {
  className: "cfa-section-title"
}, "Six initiatives. One shared infrastructure."), /*#__PURE__*/React.createElement("p", {
  className: "cfa-section-lead"
}, "Each runs as an independent network with its own editors and engineers. All share the same open-source stack, security protocols and training curriculum.")), /*#__PURE__*/React.createElement("div", {
  className: "cfa-products-grid"
}, products.map((p, i) => /*#__PURE__*/React.createElement("article", {
  className: "cfa-product",
  key: i,
  onClick: () => onOpen && onOpen(p)
}, /*#__PURE__*/React.createElement("img", {
  className: "cfa-product-logo",
  src: `../../assets/logos/${p.logo}`,
  alt: p.name
}), /*#__PURE__*/React.createElement("h3", {
  className: "cfa-product-name"
}, p.name), /*#__PURE__*/React.createElement("p", {
  className: "cfa-product-desc"
}, p.desc), /*#__PURE__*/React.createElement("span", {
  className: "cfa-product-go"
}, "Learn more ", /*#__PURE__*/React.createElement("span", {
  className: "arr"
}, "\u2192")))))));
window.ProductGrid = ProductGrid;
window.cfaProducts = products;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketing-site/ProductGrid.jsx", error: String((e && e.message) || e) }); }

// ui_kits/marketing-site/StatsBand.jsx
try { (() => {
// StatsBand.jsx — Stripe-style: big numbers, quiet labels, lots of air
const StatsBand = () => {
  const stats = [{
    n: "27",
    label: "African countries with active labs or fellows"
  }, {
    n: "349",
    label: "Partner newsrooms using our infrastructure"
  }, {
    n: "11M+",
    label: "Readers reached each month"
  }, {
    n: "170+",
    label: "Fact-checks published monthly"
  }];
  return /*#__PURE__*/React.createElement("section", {
    className: "cfa-stats"
  }, /*#__PURE__*/React.createElement("div", {
    className: "cfa-wrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "cfa-stats-eyebrow"
  }, "By the numbers, 2025"), /*#__PURE__*/React.createElement("div", {
    className: "cfa-stats-grid"
  }, stats.map((s, i) => /*#__PURE__*/React.createElement("div", {
    className: "cfa-stat",
    key: i
  }, /*#__PURE__*/React.createElement("div", {
    className: "cfa-stat-n"
  }, s.n), /*#__PURE__*/React.createElement("div", {
    className: "cfa-stat-l"
  }, s.label))))));
};
window.StatsBand = StatsBand;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/marketing-site/StatsBand.jsx", error: String((e && e.message) || e) }); }

})();
