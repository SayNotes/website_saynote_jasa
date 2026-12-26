"use client";

import React, { useMemo, useState } from "react";
import {
  CaretDown,
  Check,
  Info,
  WarningCircle,
  X,
} from "@phosphor-icons/react/dist/ssr";

type BulletKind = "info" | "check" | "cross";

interface DetailBullet {
  type: "bullet";
  kind: BulletKind;
  text: string;
  note?: string;
}

interface DetailGroupItem {
  label?: string;
  detail: string;
}

interface DetailGroup {
  type: "group";
  title: string;
  items: DetailGroupItem[];
}

type DetailBlock = DetailBullet | DetailGroup;

const stripBulletPrefix = (line: string): { kind: BulletKind; text: string } => {
  if (/^✔️?\s*/.test(line)) {
    return { kind: "check", text: line.replace(/^✔️?\s*/, "").trim() };
  }
  if (/^❌\s*/.test(line)) {
    return { kind: "cross", text: line.replace(/^❌\s*/, "").trim() };
  }
  return {
    kind: "info",
    text: line.replace(/^[•·▪▸]\s*/, "").trim(),
  };
};

const isSubLine = (line: string) => /^[-–—]\s+/.test(line);

const splitInlineNote = (text: string): { main: string; note?: string } => {
  const match = text.match(/^(.*?)(?:\s+Catatan:\s*)(.+)$/i);
  if (!match) return { main: text };
  const main = match[1].trim();
  const note = match[2].trim();
  return main ? { main, note } : { main: text };
};

const parseSubItem = (rawLine: string): DetailGroupItem => {
  const clean = rawLine.replace(/^[-–—]\s+/, "").trim();
  const emIdx = clean.indexOf(" — ");
  if (emIdx > 0) {
    return {
      label: clean.slice(0, emIdx).trim(),
      detail: clean.slice(emIdx + 3).trim(),
    };
  }
  const enIdx = clean.indexOf(" – ");
  if (enIdx > 0) {
    return {
      label: clean.slice(0, enIdx).trim(),
      detail: clean.slice(enIdx + 3).trim(),
    };
  }
  return { detail: clean };
};

function parseDetailInfo(raw: string): DetailBlock[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const blocks: DetailBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const current = lines[i];

    // Kumpulan sub-item ("- Area — Syarat") yang didahului baris judul
    if (!isSubLine(current) && i + 1 < lines.length && isSubLine(lines[i + 1])) {
      const { text: headerText } = stripBulletPrefix(current);
      const title = headerText
        .replace(/:$/, "")
        .replace(/\s+berikut$/i, "")
        .trim();
      const items: DetailGroupItem[] = [];
      i++;
      while (i < lines.length && isSubLine(lines[i])) {
        items.push(parseSubItem(lines[i]));
        i++;
      }
      blocks.push({ type: "group", title, items });
      continue;
    }

    // Sub-item tanpa baris judul sebelumnya
    if (isSubLine(current)) {
      const items: DetailGroupItem[] = [];
      while (i < lines.length && isSubLine(lines[i])) {
        items.push(parseSubItem(lines[i]));
        i++;
      }
      blocks.push({ type: "group", title: "Rincian", items });
      continue;
    }

    const { kind, text } = stripBulletPrefix(current);
    const { main, note } = splitInlineNote(text);
    blocks.push({ type: "bullet", kind, text: main, note });
    i++;
  }

  return blocks;
}

interface DetailGroupCardProps {
  group: DetailGroup;
}

const DetailGroupCard: React.FC<DetailGroupCardProps> = ({ group }) => {
  const [expanded, setExpanded] = useState(true);
  const isRequirement = /syarat|wajib|quest/i.test(group.title);

  return (
    <div
      className={`rounded-lg border overflow-hidden ${
        isRequirement
          ? "border-amber-500/30 dark:border-spark/25 bg-amber-500/[0.04] dark:bg-spark/[0.04]"
          : "border-zinc-800/80 bg-card/70"
      }`}
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-zinc-900/40 transition-colors"
      >
        <div className="flex items-start gap-2 min-w-0">
          {isRequirement ? (
            <WarningCircle
              className="w-4 h-4 text-amber-600 dark:text-spark flex-shrink-0 mt-0.5"
              weight="fill"
            />
          ) : (
            <Info
              className="w-4 h-4 text-brand-deep dark:text-brand flex-shrink-0 mt-0.5"
              weight="bold"
            />
          )}
          <span className="text-xs font-poppins-semi text-zinc-100 leading-snug">
            {group.title}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className="text-[10px] font-poppins-medium px-1.5 py-0.5 rounded bg-zinc-900/90 border border-zinc-800 text-zinc-400 tabular-nums">
            {group.items.length}{" "}
            {group.items.every((it) => Boolean(it.label)) && isRequirement
              ? "area"
              : "poin"}
          </span>
          <CaretDown
            className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-150 ${
              expanded ? "rotate-180" : ""
            }`}
            weight="bold"
          />
        </div>
      </button>

      {expanded && (
        <ul className="divide-y divide-zinc-800/60 border-t border-zinc-800/60 bg-card/60">
          {group.items.map((item, idx) => (
            <li key={idx} className="px-3 py-2.5">
              {item.label ? (
                <div className="space-y-0.5">
                  <p className="text-[11.5px] sm:text-xs font-poppins-semi text-zinc-100 leading-snug">
                    {item.label}
                  </p>
                  <p className="text-[11px] sm:text-xs text-zinc-400 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ) : (
                <p className="text-[11.5px] sm:text-xs text-zinc-300 leading-relaxed">
                  {item.detail}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

interface DetailInfoViewProps {
  text: string;
}

const DetailInfoView: React.FC<DetailInfoViewProps> = ({ text }) => {
  const blocks = useMemo(() => parseDetailInfo(text), [text]);
  if (blocks.length === 0) return null;

  // Gabungkan bullet berurutan ke dalam <ul> agar semantik & jaraknya konsisten
  const sections: Array<
    { type: "bullets"; items: DetailBullet[] } | { type: "group"; group: DetailGroup }
  > = [];

  for (const block of blocks) {
    if (block.type === "bullet") {
      const prev = sections[sections.length - 1];
      if (prev && prev.type === "bullets") {
        prev.items.push(block);
      } else {
        sections.push({ type: "bullets", items: [block] });
      }
    } else {
      sections.push({ type: "group", group: block });
    }
  }

  return (
    <div className="rounded-xl border border-zinc-800/90 bg-zinc-950/75 overflow-hidden">
      <div className="px-3.5 py-2.5 border-b border-zinc-800/70 flex items-center gap-2">
        <Info
          className="w-3.5 h-3.5 text-brand-deep dark:text-brand flex-shrink-0"
          weight="bold"
        />
        <p className="text-xs sm:text-[13px] font-poppins-semi text-zinc-100">
          Keterangan
        </p>
      </div>

      <div className="p-3.5 space-y-3">
        {sections.map((section, sIdx) => {
          if (section.type === "group") {
            return <DetailGroupCard key={sIdx} group={section.group} />;
          }

          return (
            <ul key={sIdx} className="space-y-2">
              {section.items.map((item, bIdx) => (
                <li key={bIdx} className="flex items-start gap-2.5">
                  {item.kind === "check" ? (
                    <Check
                      className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 flex-shrink-0 mt-[3px]"
                      weight="bold"
                    />
                  ) : item.kind === "cross" ? (
                    <X
                      className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0 mt-[3px]"
                      weight="bold"
                    />
                  ) : (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-brand-deep dark:bg-brand flex-shrink-0 mt-[7px]"
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p
                      className={`text-xs sm:text-[13px] leading-relaxed ${
                        item.kind === "cross"
                          ? "text-zinc-500 line-through decoration-zinc-700"
                          : "text-zinc-300"
                      }`}
                    >
                      {item.text}
                    </p>
                    {item.note && (
                      <p className="text-[11px] sm:text-xs text-zinc-400 leading-relaxed bg-card/80 border border-zinc-800/80 rounded-md px-2.5 py-1.5">
                        <span className="font-poppins-semi text-zinc-200">
                          Catatan:{" "}
                        </span>
                        {item.note}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          );
        })}
      </div>
    </div>
  );
};

export default React.memo(DetailInfoView);
