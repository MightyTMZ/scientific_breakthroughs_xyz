"use client";

import { useEffect, useMemo, useState } from "react";
import type { Breakthrough } from "./page";
import styles from "./page.module.css";
import Link from "next/link";

const PAGE_SIZE = 18;

const accents = [
  "#ff5c35",
  "#ffd34e",
  "#7dd3fc",
  "#a3e635",
  "#c4b5fd",
  "#fb7185",
];

const displayCategory = (value: string) =>
  (value?.trim() || "Uncategorized")
    .toLowerCase()
    .replace(/\b\w/g, (l) => l.toUpperCase());

const categoryKey = (value: string) => displayCategory(value).toLowerCase();

const getDates = (text: string) =>
  Array.from(
    new Set(
      text.match(
        /\b(?:[12]\d{3}|\d{1,2},?\d{3})\s*(?:B\.?C\.?|A\.?D\.?)?|\b[12]\d{3}\b/gi,
      ) || [],
    ),
  ).slice(0, 5);

const emphasizeDates = (text: string) =>
  text
    .split(/(\b(?:[12]\d{3}|\d{1,2},?\d{3})\s*(?:B\.?C\.?|A\.?D\.?)?\b)/gi)
    .map((part, i) => (/^\d/.test(part) ? <mark key={i}>{part}</mark> : part));

export default function Explorer({
  breakthroughs,
}: {
  breakthroughs: Breakthrough[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("az");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<Breakthrough | null>(null);
  const [saved, setSaved] = useState<number[]>([]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        setSaved(JSON.parse(localStorage.getItem("sbxyz-saved") || "[]"));
      } catch {}
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    document.body.style.overflow = selected ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selected]);

  const categories = useMemo(() => {
    const counts = new Map<string, { label: string; count: number }>();
    breakthroughs.forEach((item) => {
      const key = categoryKey(item.category);
      const current = counts.get(key);
      counts.set(key, {
        label: displayCategory(item.category),
        count: (current?.count || 0) + 1,
      });
    });
    return [...counts.entries()].sort((a, b) => b[1].count - a[1].count);
  }, [breakthroughs]);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return breakthroughs
      .filter(
        (item) =>
          (category === "all" || categoryKey(item.category) === category) &&
          (!needle ||
            `${item.title} ${item.description} ${item.category}`
              .toLowerCase()
              .includes(needle)),
      )
      .sort((a, b) =>
        sort === "za"
          ? b.title.localeCompare(a.title)
          : a.title.localeCompare(b.title),
      );
  }, [breakthroughs, query, category, sort]);

  function toggleSaved(id: number) {
    setSaved((current) => {
      const next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];
      localStorage.setItem("sbxyz-saved", JSON.stringify(next));
      return next;
    });
  }
  function surprise() {
    setSelected(
      breakthroughs[Math.floor(Math.random() * breakthroughs.length)],
    );
  }

  return (
    <main>
      <header className={styles.header}>
        <a className={styles.brand} href="#top">
          <span>
            Scientific
            <br />
            Breakthroughs &
            <br />
            Milestones
          </span>
        </a>
        <nav>
          <a href="#explore">Explore</a>
          <button onClick={surprise}>
            Surprise me <span>↗</span>
          </button>
        </nav>
      </header>
      <section className={styles.hero} id="top">
        <div className={styles.eyebrow}>
          <span /> A field guide to human curiosity
        </div>
        <h1>
          Every big idea
          <br />
          started with a <em>question.</em>
        </h1>
        <div className={styles.heroBottom}>
          <p>
            Explore the discoveries, inventions, and unlikely turns that
            reshaped how we understand our world.
          </p>
          <div className={styles.stat}>
            <strong>{breakthroughs.length.toLocaleString()}</strong>
            <span>
              moments of
              <br />
              discovery
            </span>
          </div>
        </div>
      </section>
      <section className={styles.explorer} id="explore">
        <div className={styles.sectionHead}>
          <div>
            <span className={styles.kicker}>01 / The archive</span>
            <h2>
              Find your next
              <br />
              rabbit hole.
            </h2>
          </div>
          <p>
            Search the whole history of ingenuity, or follow a discipline and
            see where it takes you.
          </p>
        </div>
        <div className={styles.searchRow}>
          <label className={styles.search}>
            <span>⌕</span>
            <input
              aria-label="Search breakthroughs"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisible(PAGE_SIZE);
              }}
              placeholder="Search discoveries, people, or years…"
            />
            {query && (
              <button onClick={() => setQuery("")} aria-label="Clear search">
                ×
              </button>
            )}
          </label>
          <label className={styles.sort}>
            Sort{" "}
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="az">A—Z</option>
              <option value="za">Z—A</option>
            </select>
          </label>
        </div>
        <div className={styles.filters} aria-label="Filter by category">
          <button
            className={category === "all" ? styles.active : ""}
            onClick={() => {
              setCategory("all");
              setVisible(PAGE_SIZE);
            }}
          >
            All <small>{breakthroughs.length}</small>
          </button>
          {categories.map(([key, item]) => (
            <button
              key={key}
              className={category === key ? styles.active : ""}
              onClick={() => {
                setCategory(key);
                setVisible(PAGE_SIZE);
              }}
            >
              {item.label} <small>{item.count}</small>
            </button>
          ))}
        </div>
        <div className={styles.resultMeta}>
          <span>{results.length.toLocaleString()} breakthroughs</span>
          <span>Click any card to learn the story</span>
        </div>
        {results.length ? (
          <div className={styles.grid}>
            {results.slice(0, visible).map((item, index) => {
              const dates = getDates(item.description);
              return (
                <article
                  className={styles.card}
                  key={item.id}
                  style={
                    {
                      "--accent": accents[(item.id + index) % accents.length],
                    } as React.CSSProperties
                  }
                >
                  <button
                    className={styles.cardMain}
                    onClick={() => setSelected(item)}
                    aria-label={`Read about ${item.title}`}
                  >
                    <div className={styles.cardTop}>
                      <span>{displayCategory(item.category)}</span>
                      <span className={styles.arrow}>↗</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <div className={styles.cardFoot}>
                      <span>{dates[0] || "Science archive"}</span>
                      <span>Read story</span>
                    </div>
                  </button>
                  <button
                    className={`${styles.save} ${saved.includes(item.id) ? styles.isSaved : ""}`}
                    onClick={() => toggleSaved(item.id)}
                    aria-label={`Save ${item.title}`}
                  >
                    {saved.includes(item.id) ? "★" : "☆"}
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          <div className={styles.empty}>
            <span>?</span>
            <h3>No breakthroughs found</h3>
            <p>Try a broader term or choose another field.</p>
            <button
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
            >
              Reset the archive
            </button>
          </div>
        )}
        {visible < results.length && (
          <button
            className={styles.load}
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
          >
            Load more <span>↓</span>
          </button>
        )}
      </section>
      <section className={styles.manifesto}>
        <span className={styles.kicker}>02 / Stay curious</span>
        <blockquote>
          “The important thing is
          <br />
          not to stop <em>questioning.</em>”
        </blockquote>
        <p>— Albert Einstein</p>
        <button onClick={surprise}>
          Discover something unexpected <span>↗</span>
        </button>
      </section>
      <footer className={styles.footer}>
        <div className={styles.brand}>
          <span>
            Scientific
            <br />
            Breakthroughs &
            <br />
            Milestones
          </span>
        </div>
        <p>A site documenting ideas that moved humanity forward. Built with the help of technology developed by <Link href="https://www.coreysystems.io" target="_blank" style={{ textDecoration: "underline", fontWeight: "bold" }}>Corey Systems</Link></p>
        <a href="#top">Back to top ↑</a>
      </footer>
      {selected && (
        <div
          className={styles.modalBackdrop}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <article
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-title"
          >
            <button
              className={styles.close}
              onClick={() => setSelected(null)}
              aria-label="Close detail"
            >
              ×
            </button>
            <div className={styles.modalLabel}>
              <span>{displayCategory(selected.category)}</span>
              <span>Archive no. {String(selected.id).padStart(4, "0")}</span>
            </div>
            <h2 id="detail-title">{selected.title}</h2>
            {getDates(selected.description).length > 0 && (
              <div className={styles.dates}>
                <span>Key dates</span>
                {getDates(selected.description).map((date) => (
                  <strong key={date}>{date}</strong>
                ))}
              </div>
            )}
            <div className={styles.story}>
              <span>The story</span>
              <p>{emphasizeDates(selected.description)}</p>
            </div>
            <div className={styles.modalActions}>
              <button onClick={() => toggleSaved(selected.id)}>
                {saved.includes(selected.id)
                  ? "★ Saved to your collection"
                  : "☆ Save this breakthrough"}
              </button>
              <button onClick={surprise}>Next surprise ↗</button>
            </div>
          </article>
        </div>
      )}
    </main>
  );
}
