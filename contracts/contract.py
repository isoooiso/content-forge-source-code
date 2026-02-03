# { "Depends": "py-genlayer:test" }

from genlayer import *
import json
import hashlib
import time


class ContentForge(gl.Contract):
    last_result_json: TreeMap[Address, str]
    last_debug: TreeMap[Address, str]

    gallery_items: TreeMap[bigint, str]
    gallery_owner: TreeMap[bigint, Address]
    gallery_count: bigint

    def __init__(self):
        pass

    def _clamp(self, s: str, n: int) -> str:
        s = (s or "").strip()
        if len(s) > n:
            return s[:n]
        return s

    def _clean_spaces(self, s: str) -> str:
        s = (s or "").replace("\n", " ").replace("\r", " ").strip()
        while "  " in s:
            s = s.replace("  ", " ")
        return s

    def _extract_json(self, s: str) -> str:
        s = (s or "").strip()
        first = s.find("{")
        last = s.rfind("}")
        if first != -1 and last != -1 and last > first:
            s = s[first:last + 1]
        s = s.replace("\u201c", '"').replace("\u201d", '"').replace("\u2018", "'").replace("\u2019", "'")
        s = s.replace("\n", " ").replace("\r", " ")
        return self._clean_spaces(s)

    def _looks_ru(self, s: str) -> bool:
        for ch in (s or ""):
            o = ord(ch)
            if 0x0400 <= o <= 0x04FF:
                return True
        return False

    def _resolve_eq_fn(self):
        candidates = []

        for name in [
            "eq_principle_prompt_non_comparative",
            "eq_principle_prompt",
            "eq_prompt",
            "eq_principle_non_comparative",
        ]:
            fn = getattr(gl, name, None)
            if callable(fn):
                candidates.append((name, fn))

        mod = getattr(gl, "eq_principle", None)
        if mod is not None:
            for sub in ["prompt_non_comparative", "prompt", "run", "call"]:
                fn = getattr(mod, sub, None)
                if callable(fn):
                    candidates.append((f"eq_principle.{sub}", fn))

        mod2 = getattr(gl, "eq", None)
        if mod2 is not None:
            for sub in ["prompt_non_comparative", "prompt", "run", "call"]:
                fn = getattr(mod2, sub, None)
                if callable(fn):
                    candidates.append((f"eq.{sub}", fn))

        if len(candidates) == 0:
            raise AttributeError("No callable eq-principle function found in this GenLayer runtime")

        return candidates[0]

    def _call_eq(self, prompt: str, task: str, criteria: str):
        name, fn = self._resolve_eq_fn()

        try:
            return name, fn(lambda: prompt, task=task, criteria=criteria)
        except TypeError:
            pass

        try:
            return name, fn(lambda: prompt, task=task)
        except TypeError:
            pass

        return name, fn(lambda: prompt)

    def _mode_brief(self, mode: str) -> str:
        m = (mode or "").lower().strip()
        if m == "youtube_script":
            return "Write a YouTube script with a strong hook, clear beats, timestamps, and a concise CTA."
        if m == "x_thread":
            return "Write a punchy X/Twitter thread with 8-12 posts, clear takeaways, and a closing CTA."
        if m == "blog_outline":
            return "Produce a blog outline and a compact draft (short paragraphs) that can be expanded."
        if m == "landing_copy":
            return "Write landing page copy: headline, subhead, problem, benefits, features, objections, CTA."
        if m == "image_prompt_pack":
            return "Generate an image prompt pack: 6-10 prompt variations with style + composition + constraints."
        return "Generate content according to the user's request."

    def _sanitize_list(self, v, max_items: int, max_len: int):
        if not isinstance(v, list):
            return []
        out = []
        for x in v:
            if len(out) >= max_items:
                break
            out.append(self._clamp(str(x), max_len))
        return out

    def _fallback(self, mode: str, topic: str, audience: str, tone: str, constraints: str, seed: str, sender: Address, err: str, raw_preview: str, eq_used: str):
        lang = "ru" if self._looks_ru(topic + " " + audience + " " + tone + " " + constraints) else "en"

        base_seed = f"{mode}|{topic}|{audience}|{tone}|{constraints}|{seed}|{sender}"
        h = hashlib.sha256(base_seed.encode()).digest()
        _ = h[0]

        title = "Content Draft" if lang == "en" else "Черновик контента"
        if mode == "image_prompt_pack":
            title = "Prompt Pack" if lang == "en" else "Пак промптов"

        if lang == "en":
            if mode == "x_thread":
                primary = "\n".join([
                    "1) A quick take on the topic.",
                    "2) Why it matters right now.",
                    "3) The core idea in one sentence.",
                    "4) Step 1 / insight 1.",
                    "5) Step 2 / insight 2.",
                    "6) Common mistake to avoid.",
                    "7) Simple example.",
                    "8) Key takeaway.",
                    "9) CTA: ask a question."
                ])
            elif mode == "landing_copy":
                primary = "\n".join([
                    "Headline: A clear promise.",
                    "Subhead: Who it is for + what it unlocks.",
                    "Problem: The pain in one paragraph.",
                    "Solution: How it works (3 bullets).",
                    "Benefits: 3-5 bullets.",
                    "CTA: Start now."
                ])
            elif mode == "image_prompt_pack":
                primary = "\n".join([
                    "Prompt 1: subject + scene + lighting + lens + style",
                    "Prompt 2: same subject, different angle + composition",
                    "Prompt 3: minimal variant",
                    "Prompt 4: cinematic variant",
                    "Prompt 5: high-detail variant",
                    "Prompt 6: stylized variant"
                ])
            elif mode == "blog_outline":
                primary = "\n".join([
                    "Outline:",
                    "- Intro (the hook)",
                    "- The problem",
                    "- The approach",
                    "- Practical steps",
                    "- Pitfalls",
                    "- Conclusion + CTA",
                    "",
                    "Draft (compact):",
                    "Start with a clear hook, then expand each section into short paragraphs."
                ])
            else:
                primary = "\n".join([
                    "00:00 Hook (1 sentence)",
                    "00:10 Context (why this matters)",
                    "00:25 Main points (3 bullets)",
                    "01:10 Example / demo idea",
                    "01:40 Summary + CTA"
                ])
            sections = ["Hook", "Context", "Core points", "Example", "CTA"]
            variants = ["Variant A: more direct.", "Variant B: more playful.", "Variant C: more analytical."]
            cta = "Ask for feedback and invite comments."
        else:
            if mode == "x_thread":
                primary = "\n".join([
                    "1) Короткий тейк по теме.",
                    "2) Почему это важно сейчас.",
                    "3) Главная мысль одной фразой.",
                    "4) Инсайт №1 / шаг №1.",
                    "5) Инсайт №2 / шаг №2.",
                    "6) Частая ошибка, которую стоит избегать.",
                    "7) Простой пример.",
                    "8) Итоговый вывод.",
                    "9) CTA: задай вопрос аудитории."
                ])
            elif mode == "landing_copy":
                primary = "\n".join([
                    "Заголовок: чёткое обещание.",
                    "Подзаголовок: для кого + что даёт.",
                    "Проблема: боль одним абзацем.",
                    "Решение: как работает (3 пункта).",
                    "Польза: 3–5 буллетов.",
                    "CTA: начать сейчас."
                ])
            elif mode == "image_prompt_pack":
                primary = "\n".join([
                    "Промпт 1: объект + сцена + свет + оптика + стиль",
                    "Промпт 2: тот же объект, другой ракурс + композиция",
                    "Промпт 3: минималистичный вариант",
                    "Промпт 4: киношный вариант",
                    "Промпт 5: высокодетализированный вариант",
                    "Промпт 6: стилизованный вариант"
                ])
            elif mode == "blog_outline":
                primary = "\n".join([
                    "План:",
                    "- Вступление (хук)",
                    "- Проблема",
                    "- Подход",
                    "- Практические шаги",
                    "- Ошибки",
                    "- Вывод + CTA",
                    "",
                    "Черновик (кратко):",
                    "Начни с чёткого хука, затем расширь каждый пункт короткими абзацами."
                ])
            else:
                primary = "\n".join([
                    "00:00 Хук (1 предложение)",
                    "00:10 Контекст (почему это важно)",
                    "00:25 Главные пункты (3 буллета)",
                    "01:10 Пример / идея демонстрации",
                    "01:40 Итог + CTA"
                ])
            sections = ["Хук", "Контекст", "Суть", "Пример", "CTA"]
            variants = ["Вариант A: более прямой.", "Вариант B: более playful.", "Вариант C: более аналитичный."]
            cta = "Попроси фидбек и пригласи в комментарии."

        tags = ["content", "genlayer", mode.replace(" ", "_")]

        res = {
            "title": self._clamp(title, 80),
            "mode": self._clamp(mode, 24),
            "language": lang,
            "primary_output": self._clamp(primary, 2400),
            "sections": [self._clamp(x, 80) for x in sections][:12],
            "variants": [self._clamp(x, 140) for x in variants][:6],
            "cta": self._clamp(cta, 240),
            "tags": [self._clamp(x, 20) for x in tags][:12],
            "fallback": True
        }

        self.last_debug[sender] = json.dumps({
            "error": self._clamp(err, 300),
            "eq": eq_used,
            "raw": self._clamp(raw_preview, 900)
        })

        return res

    @gl.public.write
    def generate_content(self, mode: str, topic: str, audience: str, tone: str, constraints: str, seed: str):
        sender = gl.message.sender_address

        m = self._clamp(mode or "youtube_script", 24)
        t = self._clamp(topic or "", 900)
        a = self._clamp(audience or "", 120)
        tn = self._clamp(tone or "", 120)
        c = self._clamp(constraints or "", 240)
        sd = self._clamp(seed or "0", 40)

        lang = "ru" if self._looks_ru(t + " " + a + " " + tn + " " + c) else "en"

        brief = self._mode_brief(m)

        prompt = (
            "You are a high-signal content generator for creators and builders.\n"
            "Create structured, publish-ready content. Avoid fluff.\n"
            "Respond in the SAME language as the user's input.\n"
            "Return ONLY strict JSON. No markdown. No extra keys.\n"
            "All strings must be single-line.\n\n"
            f"Mode brief: {brief}\n\n"
            "Input:\n"
            f"- mode: {m}\n"
            f"- topic_or_prompt: {t}\n"
            f"- audience: {a}\n"
            f"- tone: {tn}\n"
            f"- constraints: {c}\n"
            f"- seed: {sd}\n\n"
            "Output JSON schema (exact keys):\n"
            "{"
            "\"title\": string <= 80,"
            "\"mode\": string,"
            "\"language\": string,"
            "\"primary_output\": string <= 2400,"
            "\"sections\": [string] (0..12),"
            "\"variants\": [string] (0..6),"
            "\"cta\": string <= 240,"
            "\"tags\": [string] (0..12)"
            "}\n\n"
            "Rules:\n"
            "- sections should be short bullets or steps.\n"
            "- variants should be alternative hooks/angles.\n"
            "- tags are short keywords without #.\n"
        )

        task = "Generate content as strict JSON"
        criteria = "JSON only. Must match schema exactly."

        raw_preview = ""
        eq_used = ""

        try:
            eq_used, raw = self._call_eq(prompt, task, criteria)

            if isinstance(raw, dict):
                data_obj = raw
                raw_preview = json.dumps(raw)
            else:
                raw_preview = str(raw)
                s = self._extract_json(raw_preview)
                data_obj = json.loads(s)

            title = self._clamp(str(data_obj.get("title", "Output")), 80)
            mode_out = self._clamp(str(data_obj.get("mode", m)), 24)
            language = self._clamp(str(data_obj.get("language", lang)), 8)
            primary_output = self._clamp(str(data_obj.get("primary_output", "")), 2400)
            sections = self._sanitize_list(data_obj.get("sections", []), 12, 80)
            variants = self._sanitize_list(data_obj.get("variants", []), 6, 140)
            cta_out = self._clamp(str(data_obj.get("cta", "")), 240)
            tags = self._sanitize_list(data_obj.get("tags", []), 12, 20)

            result_obj = {
                "title": title,
                "mode": mode_out,
                "language": language,
                "primary_output": primary_output,
                "sections": sections,
                "variants": variants,
                "cta": cta_out,
                "tags": [self._clamp(str(x).replace("#", ""), 20) for x in tags],
                "fallback": False
            }

            self.last_debug[sender] = json.dumps({
                "error": "",
                "eq": eq_used,
                "raw": self._clamp(raw_preview, 900)
            })

        except Exception as e:
            result_obj = self._fallback(m, t, a, tn, c, sd, sender, str(e), raw_preview, eq_used)

        self.last_result_json[sender] = json.dumps(result_obj)

    @gl.public.write
    def save_last_to_gallery(self):
        sender = gl.message.sender_address

        try:
            last = self.last_result_json[sender]
        except Exception:
            last = ""

        if not last:
            self.last_debug[sender] = json.dumps({ "error": "no last result", "eq": "", "raw": "" })
            return

        try:
            obj = json.loads(last)
        except Exception:
            self.last_debug[sender] = json.dumps({ "error": "invalid last result json", "eq": "", "raw": self._clamp(last, 400) })
            return

        title = self._clamp(str(obj.get("title", "Untitled")), 80)
        mode = self._clamp(str(obj.get("mode", "")), 24)
        language = self._clamp(str(obj.get("language", "")), 8)

        tags = obj.get("tags", [])
        if not isinstance(tags, list):
            tags = []
        tags = [self._clamp(str(x).replace("#", ""), 20) for x in tags][:10]

        primary = self._clamp(str(obj.get("primary_output", "")), 500)
        preview = primary

        try:
            c = int(self.gallery_count)
        except Exception:
            c = 0

        new_id = c + 1
        self.gallery_count = new_id

        created_at = str(int(time.time()))

        item = {
            "id": new_id,
            "owner": str(sender),
            "title": title,
            "mode": mode,
            "language": language,
            "tags": tags,
            "preview": preview,
            "created_at": created_at
        }

        self.gallery_items[new_id] = json.dumps(item)
        self.gallery_owner[new_id] = sender

    @gl.public.view
    def get_last_result(self, user_address: str) -> str:
        try:
            addr = Address(user_address)
            return self.last_result_json[addr]
        except Exception:
            return json.dumps({
                "title": "",
                "mode": "",
                "language": "en",
                "primary_output": "",
                "sections": [],
                "variants": [],
                "cta": "",
                "tags": [],
                "fallback": False
            })

    @gl.public.view
    def get_last_debug(self, user_address: str) -> str:
        try:
            addr = Address(user_address)
            return self.last_debug[addr]
        except Exception:
            return json.dumps({ "error": "no debug", "eq": "", "raw": "" })

    @gl.public.view
    def get_gallery(self, limit: int) -> str:
        try:
            lim = int(limit)
        except Exception:
            lim = 10
        if lim < 1:
            lim = 1
        if lim > 50:
            lim = 50

        try:
            c = int(self.gallery_count)
        except Exception:
            c = 0

        out = []
        i = c
        while i > 0 and len(out) < lim:
            try:
                row = self.gallery_items[i]
                out.append(json.loads(row))
            except Exception:
                pass
            i -= 1

        return json.dumps(out)
