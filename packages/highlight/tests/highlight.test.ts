/// <reference types="vite/client" />
import { describe, expect, test } from "vitest";
import { spans, toHtml } from "../src/index.js";

const examples = import.meta.glob<string>("../../../examples/*.brew", { query: "?raw", import: "default", eager: true });

/// The spans as 'text:role', easier to read than offsets
const roles = (source: string) => spans(source).map((s) => `${source.slice(s.from, s.to)}:${s.role}`);

/// The HTML without its tags and entities: what the reader sees
const text = (html: string) =>
    html.replace(/<[^>]+>/g, "").replace(/&(lt|gt|quot|amp);/g, (_, e: string) => ({ lt: "<", gt: ">", quot: '"', amp: "&" })[e]!);

describe("spans", () => {
    test("each word gets its role", () => {
        expect(roles("@V60 15g 250g 94°C\ngrind medium-fine\n0:45 150g ~15s spiral\n1:30 /swirl\ntarget 3:00 -- done")).toEqual([
            "@V60:brewer",
            "15g:amount",
            "250g:amount",
            "94°C:temp",
            "grind:kw",
            "medium-fine:grind",
            "0:45:time",
            "150g:amount",
            "~15s:dur",
            "spiral:qual",
            "1:30:time",
            "/swirl:action",
            "target:kw",
            "3:00:time",
            "-- done:comment",
        ]);
    });

    test("the metadata block has keys and values", () => {
        expect(roles("---\ntitle: My V60\n---\n@V60 15g")).toEqual([
            "---:punct",
            "title:fmkey",
            " My V60:fmval",
            "---:punct",
            "@V60:brewer",
            "15g:amount",
        ]);
    });
});

describe("toHtml", () => {
    test("wraps each word in its class", () => {
        expect(toHtml("@V60 15g")).toBe(
            '<span class="brew-tok brew-tok-brewer">@V60</span> <span class="brew-tok brew-tok-amount">15g</span>',
        );
    });

    test("escapes the recipe", () => {
        expect(toHtml("@V60 15g -- <b>&</b>")).toContain("&lt;b&gt;&amp;&lt;/b&gt;");
    });

    test("no span crosses a line break", () => {
        const html = toHtml("---\ntitle: A\n---\n@V60 15g");
        for (const line of html.split("\n")) expect(line.split("<span").length).toBe(line.split("</span>").length);
    });

    test.each(Object.entries(examples))("keeps the text of %s", (_, source) => {
        expect(text(toHtml(source))).toBe(source);
    });
});
