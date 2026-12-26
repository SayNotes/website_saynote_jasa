"use client";

import React, { useMemo } from "react";
import { Check, X } from "@phosphor-icons/react/dist/ssr";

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

interface DetailInfoViewProps {
  text: string;
}

const DetailInfoView: React.FC<DetailInfoViewProps> = ({ text }) => {
  const blocks = useMemo(() => parseDetailInfo(text), [text]);
  if (blocks.length === 0) return null;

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
    <div className="border-t border-zinc-800/70 pt-4 space-y-4">
      <p className="text-sm font-poppins-semi text-zinc-100">Keterangan</p>

      {sections.map((section, sIdx) => {
        if (section.type === "group") {
          return (
            <div
              key={sIdx}
              className="border-t border-zinc-800/60 pt-3.5 space-y-3"
            >
              <p className="text-xs font-poppins-semi text-zinc-200 leading-snug">
                {section.group.title}
              </p>

              <dl className="space-y-3.5 border-l-2 border-zinc-800 pl-3.5">
                {section.group.items.map((item, idx) => (
                  <div key={idx}>
                    {item.label ? (
                      <>
                        <dt className="text-[13px] font-poppins-medium text-zinc-100 leading-snug">
                          {item.label}
                        </dt>
                        <dd className="text-[13px] text-zinc-400 leading-relaxed mt-0.5">
                          {item.detail}
                        </dd>
                      </>
                    ) : (
                      <dd className="text-[13px] text-zinc-300 leading-relaxed">
                        {item.detail}
                      </dd>
                    )}
                  </div>
                ))}
              </dl>
            </div>
          );
        }

        const hasChecklist = section.items.some((it) => it.kind !== "info");

        return (
          <ul key={sIdx} className="space-y-2">
            {section.items.map((item, bIdx) => (
              <li
                key={bIdx}
                className={hasChecklist ? "flex items-start gap-2" : "space-y-1"}
              >
                {item.kind === "check" && (
                  <Check
                    className="w-4 h-4 text-emerald-500 dark:text-emerald-400 flex-shrink-0 mt-0.5"
                    weight="bold"
                  />
                )}
                {item.kind === "cross" && (
                  <X
                    className="w-4 h-4 text-zinc-500 flex-shrink-0 mt-0.5"
                    weight="bold"
                  />
                )}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p
                    className={`text-[13px] leading-relaxed ${
                      item.kind === "cross"
                        ? "text-zinc-500 line-through decoration-zinc-700"
                        : "text-zinc-300"
                    }`}
                  >
                    {item.text}
                  </p>
                  {item.note && (
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      <span className="font-poppins-medium text-zinc-300">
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
  );
};

export default React.memo(DetailInfoView);
