"use client";

import React, { useMemo, useState } from "react";
import { Check, X } from "@phosphor-icons/react/dist/ssr";
import { useLang } from "@/lib/i18n";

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
  const match = text.match(/^(.*?)(?:\s+(?:Catatan|Note):\s*)(.+)$/i);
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

interface DetailChecklistGroupProps {
  group: DetailGroup;
}

const DetailChecklistGroup: React.FC<DetailChecklistGroupProps> = ({ group }) => {
  const { isEn } = useLang();
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>({});

  const total = group.items.length;
  const doneCount = useMemo(
    () => group.items.reduce((acc, _, idx) => acc + (checkedMap[idx] ? 1 : 0), 0),
    [group.items, checkedMap]
  );
  const percent = total > 0 ? Math.round((doneCount / total) * 100) : 0;
  const allDone = total > 0 && doneCount === total;

  const toggleItem = (idx: number) => {
    setCheckedMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="border-t border-zinc-800/60 pt-3.5 space-y-2.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-poppins-semi text-zinc-100 leading-snug">
            {group.title}
          </p>
          <p className="text-[11px] text-zinc-500 mt-0.5">
            {isEn
              ? "Check off quests already completed on your account"
              : "Centang yang sudah selesai di akunmu"}
          </p>
        </div>

        <span
          className={`font-price text-xs flex-shrink-0 mt-0.5 transition-colors ${
            allDone
              ? "text-emerald-500 dark:text-emerald-400"
              : "text-zinc-400"
          }`}
        >
          {percent}%
        </span>
      </div>

      <ul className="space-y-1.5">
        {group.items.map((item, idx) => {
          const isChecked = Boolean(checkedMap[idx]);
          return (
            <li key={idx}>
              <button
                type="button"
                role="checkbox"
                aria-checked={isChecked}
                onClick={() => toggleItem(idx)}
                className={`w-full text-left rounded-lg border px-3 py-2.5 flex items-start gap-3 transition-all duration-150 ${
                  isChecked
                    ? "bg-zinc-950/60 border-zinc-800/50 opacity-60"
                    : "bg-zinc-900/85 border-zinc-800/90 hover:border-zinc-700 hover:bg-zinc-900"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-[18px] h-[18px] mt-0.5 rounded-[5px] border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                    isChecked
                      ? "bg-zinc-100 border-zinc-100 text-zinc-950"
                      : "bg-zinc-950/70 border-zinc-600 text-transparent"
                  }`}
                >
                  <Check className="w-3 h-3" weight="bold" />
                </span>

                <div className="min-w-0 flex-1">
                  {item.label ? (
                    <>
                      <p
                        className={`text-[13px] font-poppins-medium leading-snug transition-colors ${
                          isChecked
                            ? "line-through text-zinc-400 decoration-zinc-500"
                            : "text-zinc-100"
                        }`}
                      >
                        {item.label}
                      </p>
                      <p
                        className={`text-xs leading-relaxed mt-0.5 transition-colors ${
                          isChecked ? "text-zinc-500" : "text-zinc-400"
                        }`}
                      >
                        {item.detail}
                      </p>
                    </>
                  ) : (
                    <p
                      className={`text-[13px] leading-relaxed transition-colors ${
                        isChecked
                          ? "line-through text-zinc-500 decoration-zinc-600"
                          : "text-zinc-200"
                      }`}
                    >
                      {item.detail}
                    </p>
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

interface DetailInfoViewProps {
  text: string;
}

const DetailInfoView: React.FC<DetailInfoViewProps> = ({ text }) => {
  const { isEn } = useLang();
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
      <p className="text-sm font-poppins-semi text-zinc-100">
        {isEn ? "Details" : "Keterangan"}
      </p>

      {sections.map((section, sIdx) => {
        if (section.type === "group") {
          return (
            <DetailChecklistGroup
              key={`${text.length}-${sIdx}-${section.group.title}`}
              group={section.group}
            />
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
                        {isEn ? "Note: " : "Catatan: "}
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
