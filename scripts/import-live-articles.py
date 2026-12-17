"""Reads the articles published on the old dejudomlaw.com into the site's Article model (data/articles.ts), word for
word. Used once, on 17 December 2026; kept so the import can be checked or run again.

    python3 -I scripts/import-live-articles.py <folder of saved pages> <slugs.txt> <old list.ts> <out.json>

<folder of saved pages>: each article's page as https://dejudomlaw.com/en/insight/<slug> served it, saved as
<slug>.html. <old list.ts>: data/live-insights.ts as it stood before commit 7f3800d (the topics of 60 of them).
Writes {"articles": [...], "notes": {slug: [...]}}. Nothing is reworded: the text, headings, lists, quotations and
tables come over as they are; the closing "How we can help" sections are left out and named in the notes.

The compliance review that followed (Lawyers Council rules, the firm's style) then left out contact lines,
disclaimers and paragraphs about the firm, replaced each em dash, and held some articles back for a decision. Each
of those is recorded with the firm's internal notes (docs/internal, not in this public code); data/live-articles.json
keeps only the articles: {"published": [...], "held": [...]}.
"""
import html
import json
import re
import sys
from html.parser import HTMLParser

SRC, SLUGS, OLD, OUT = sys.argv[1:5]

TOPIC_PHOTO = {
    'corporate': 'bangkok-spiral-wide', 'litigation': 'litigation-columns', 'tax': 'calculator-tax',
    'immigration': 'suvarnabhumi-hall', 'ip': 'brand-design', 'employment': 'bangkok-station-stairs',
    'banking': 'finance-towers', 'realestate': 'condo', 'pdpa': 'architecture-columns', 'boi': 'chao-phraya-dusk-wide',
}
# the closing photo: one that is not the topic's own, chosen by topic so neighbours differ
CLOSING = {
    'corporate': 'meeting-chairs', 'litigation': 'stamp-seal', 'tax': 'finance-towers', 'immigration': 'suvarnabhumi-concourse',
    'ip': 'office-lobby', 'employment': 'bangkok-street', 'banking': 'city-dusk-wide', 'realestate': 'bangkok-street',
    'pdpa': 'office-lobby', 'boi': 'factory',
}
HELP = re.compile(r'(?i)^(where|how) (we|dej-udom (&|and) associates) can (help|assist)( you)?\.?$')
TAKEAWAYS = re.compile(r'(?i)^key takeaways$')


def cf_decode(hexs):
    b = bytes.fromhex(hexs)
    return ''.join(chr(x ^ b[0]) for x in b[1:])


def clean(s):
    s = s.replace(' ', ' ')
    return re.sub(r'\s+', ' ', s).strip()


class Body(HTMLParser):
    """Reads <article> into a flat list of (kind, payload) in page order."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out = []
        self.buf = None          # text being gathered for the current p/h/li/cell
        self.stack = []          # open containers: ('ul'|'ol', items) / ('quote', paras) / ('table', rows)
        self.row = None
        self.cell_head = False
        self.skip = 0            # inside <script>/<style>
        self.pre = False
        self.links = []
        self.dels = []

    # text gathering
    def start_text(self):
        self.buf = []

    def end_text(self):
        t = clean(''.join(self.buf)) if self.buf is not None else ''
        self.buf = None
        return t

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ('script', 'style'):
            self.skip += 1
            return
        if tag in ('p', 'h1', 'h2', 'h3', 'h4', 'li', 'td', 'th') and self.buf is None:
            self.start_text()
        if tag == 'pre':
            self.pre = True
            self.start_text()
        if tag in ('ul', 'ol'):
            self.stack.append((tag, []))
        if tag == 'blockquote':
            self.stack.append(('quote', []))
        if tag == 'table':
            self.stack.append(('table', []))
        if tag == 'tr':
            self.row = []
        if tag in ('th', 'td'):
            self.cell_head = tag == 'th'
        if tag == 'br' and self.buf is not None:
            self.buf.append(' ')
        if tag == 'span' and a.get('data-cfemail') and self.buf is not None:
            self.buf.append(cf_decode(a['data-cfemail']))
            self.skip += 1  # the "[email protected]" placeholder inside
            self._cfspan = True
        if tag == 'a' and a.get('href'):
            href = a['href']
            m = re.match(r'/cdn-cgi/l/email-protection#([0-9a-f]+)', href)
            self.links.append('mailto:' + cf_decode(m.group(1)) if m else href)
        if tag == 'del':
            self.dels.append(True)

    def handle_endtag(self, tag):
        if tag in ('script', 'style'):
            self.skip -= 1
            return
        if tag == 'span' and getattr(self, '_cfspan', False):
            self.skip -= 1
            self._cfspan = False
            return
        if tag in ('h1', 'h2', 'h3', 'h4'):
            self.out.append((tag, self.end_text()))
        elif tag == 'p':
            t = self.end_text()
            if not t:
                return
            if self.stack and self.stack[-1][0] == 'quote':
                self.stack[-1][1].append(t)
            elif self.stack and self.stack[-1][0] in ('ul', 'ol'):
                # a <p> inside an <li>: keep gathering the li
                self.start_text()
                self.buf.append(t + ' ')
            else:
                self.out.append(('p', t))
        elif tag == 'li':
            t = self.end_text()
            if t and self.stack and self.stack[-1][0] in ('ul', 'ol'):
                self.stack[-1][1].append(t)
        elif tag in ('ul', 'ol'):
            kind, items = self.stack.pop()
            if self.stack and self.stack[-1][0] in ('ul', 'ol'):
                # a nested list: its items join the outer list, marked as sub-points
                self.stack[-1][1].extend(items)
            elif self.stack and self.stack[-1][0] == 'quote':
                self.stack[-1][1].extend(items)
            else:
                self.out.append((kind, items))
        elif tag == 'blockquote':
            _, paras = self.stack.pop()
            t = self.end_text() if self.buf is not None else ''
            if t:
                paras.append(t)
            self.out.append(('quote', paras))
        elif tag in ('td', 'th'):
            if self.row is not None:
                self.row.append((self.end_text(), self.cell_head))
        elif tag == 'tr':
            if self.stack and self.stack[-1][0] == 'table' and self.row:
                self.stack[-1][1].append(self.row)
            self.row = None
        elif tag == 'table':
            _, rows = self.stack.pop()
            self.out.append(('table', rows))
        elif tag == 'pre':
            self.pre = False
            t = ''.join(self.buf or [])
            self.buf = None
            self.out.append(('pre', [clean(x) for x in t.split('\n') if clean(x)]))

    def handle_data(self, data):
        if self.skip:
            return
        if self.buf is not None:
            self.buf.append(data)
        elif clean(data) and not self.stack:
            # loose text straight inside <article>
            self.out.append(('p', clean(data)))


def topic_guess(text):
    """Only for articles the 30 November list did not have: the words decide, as a first guess the reviewers check."""
    t = text.lower()
    score = {
        'immigration': t.count('visa') + t.count('work permit') + t.count('immigration'),
        'boi': t.count('boi') + t.count('board of investment'),
        'tax': t.count('tax') + t.count('revenue'),
        'corporate': t.count('company') + t.count('foreign business act') + t.count('shareholder'),
        'employment': t.count('employee') + t.count('labour') + t.count('employer'),
        'ip': t.count('trademark') + t.count('patent') + t.count('copyright'),
        'pdpa': t.count('personal data') + t.count('pdpa'),
        'realestate': t.count('land') + t.count('condominium') + t.count('lease'),
        'banking': t.count('bank') + t.count('loan') + t.count('financial institution'),
        'litigation': t.count('court') + t.count('arbitration') + t.count('dispute'),
    }
    ranked = [k for k, v in sorted(score.items(), key=lambda kv: -kv[1]) if v > 0]
    return ranked[:3] or ['corporate']


def main():
    slugs = [s.strip() for s in open(SLUGS) if s.strip()]
    old = {}
    for m in re.finditer(r"slug: '([^']+)', date: '([^']+)', topics: \[([^\]]*)\]", open(OLD, encoding='utf-8').read()):
        old[m.group(1)] = [x.strip().strip("'") for x in m.group(3).split(',') if x.strip()]

    articles, notes = [], {}
    for slug in slugs:
        page = open(f'{SRC}/{slug}.html', encoding='utf-8').read()
        note = notes.setdefault(slug, [])
        ld = None
        for raw in re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', page, re.S):
            try:
                j = json.loads(raw)
            except ValueError:
                continue
            if isinstance(j, dict) and j.get('@type') == 'Article':
                ld = j
        body = re.search(r'<article[^>]*>(.*?)</article>', page, re.S).group(1)
        p = Body()
        p.feed(body)
        p.close()

        title = clean(html.unescape(ld['headline']))
        standfirst = clean(html.unescape(ld.get('description', '')))
        date = ld['datePublished'][:10]
        authors = [a['url'].rstrip('/').split('/')[-1] for a in ld.get('author', [])]

        # sections, split at each h2
        sections, intro = [], []
        cur = None
        for kind, val in p.out:
            if kind == 'h1':
                if clean(val).lower() in title.lower():
                    note.append(f'Left out: a second copy of the title inside the text ("{val}")')
                    continue
                kind = 'h3'
            if kind == 'h2':
                cur = {'title': val, 'blocks': []}
                sections.append(cur)
                continue
            target = cur['blocks'] if cur else intro
            if kind == 'p':
                if not cur and not intro and val[:80] == standfirst[:80]:
                    note.append('Left out: the opening paragraph repeated at the start of the text (it stands under the title)')
                    continue
                target.append({'p': val})
            elif kind in ('h3', 'h4'):
                target.append({'h': val})
            elif kind == 'ul':
                target.append({'list': val})
            elif kind == 'ol':
                target.append({'list': val, 'ordered': True})
            elif kind == 'quote':
                target.append({'quote': '\n\n'.join(val)})
            elif kind == 'table':
                head = [c for c, h in val[0]] if val and all(h for _, h in val[0]) else None
                rows = [[c for c, _ in r] for r in (val[1:] if head else val)]
                if not head:
                    head = [c for c, _ in val[0]]
                    rows = rows[1:]
                    note.append('A table had no marked head row: its first row is used as the head')
                target.append({'head': head, 'rows': rows})
            elif kind == 'pre':
                target.append({'list': val})
                note.append('A block of fixed-width text is shown as a list, one line a point')
        if intro:
            sections.insert(0, {'title': '', 'blocks': intro})

        def split_at_h(blocks, first_title=''):
            """blocks with sub-headings in them, as sections: each sub-heading starts one"""
            out = [{'title': first_title, 'blocks': []}]
            for b in blocks:
                if 'h' in b:
                    out.append({'title': b['h'], 'blocks': []})
                else:
                    out[-1]['blocks'].append(b)
            return [x for x in out if x['blocks'] or x['title']]

        takeaways = []
        kept = []
        for s in sections:
            if TAKEAWAYS.match(s['title']) and not takeaways and s['blocks'] and 'list' in s['blocks'][0] and len(s['blocks'][0]['list']) <= 6:
                takeaways = s['blocks'][0]['list']
                rest = s['blocks'][1:]
                if rest:
                    # the text of the article runs on under the key points without a heading of its own
                    kept.extend(split_at_h(rest))
                continue
            if TAKEAWAYS.match(s['title']):
                note.append(f'"{s["title"]}" kept as a section: more points than the six the key-points band shows')
            if HELP.match(s['title']):
                note.append(f'Left out: the closing section "{s["title"]}" (the page ends with its own contact band)')
                continue
            kept.append(s)
        sections = kept

        # an article written with sub-headings only: each sub-heading becomes a section
        if sum(1 for s in sections if s['title']) <= 1 and any('h' in b for s in sections for b in s['blocks']):
            redone = []
            for s in sections:
                redone.extend(split_at_h(s['blocks'], s['title']))
            sections = redone
            note.append('The article has sub-headings but almost no section headings: each sub-heading starts a section here')
            kept = []
            for s in sections:
                if HELP.match(s['title']):
                    note.append(f'Left out: the closing part "{s["title"]}" (the page ends with its own contact band)')
                    continue
                kept.append(s)
            sections = kept
        # an untitled run of text can only open the article
        merged = []
        for s in sections:
            if not s['title'] and merged:
                merged[-1]['blocks'].extend(s['blocks'])
            else:
                merged.append(s)
        sections = [s for s in merged if s['blocks']]

        # ids, as the back office makes them
        taken = set()
        for i, s in enumerate(sections):
            base = re.sub(r'-+$', '', re.sub(r'^-+|-+$', '', re.sub(r'[^a-z0-9]+', '-', s['title'].lower().replace('&', ' and ')))[:60]) or ('opening' if i == 0 else f'section-{i + 1}')
            sid, n = base, 2
            while sid in taken:
                sid, n = f'{base}-{n}', n + 1
            taken.add(sid)
            s['id'] = sid

        if slug in old:
            topics = old[slug]
        else:
            topics = topic_guess(' '.join([title, standfirst] + [json.dumps(s) for s in sections]))
            note.append(f'Topics are a first guess from the words (not on the 30 November list): {", ".join(topics)}')
        external = sorted({l for l in p.links if l.startswith('http') and 'dejudomlaw.com' not in l})
        mails = sorted({l for l in p.links if l.startswith('mailto:')})
        if external:
            note.append('Links in the text become plain words here: ' + ', '.join(external))
        if p.dels:
            note.append('Struck-through words in the text are kept as plain words')

        articles.append({
            'slug': slug, 'date': date, 'topics': topics[:4], 'authors': authors,
            'photo': TOPIC_PHOTO[topics[0]], 'closing': CLOSING[topics[0]],
            'title': title, 'standfirst': standfirst, 'takeaways': takeaways,
            'sections': sections, 'references': '',
            '_emails': mails,
        })

    json.dump({'articles': articles, 'notes': notes}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(articles), 'articles')


main()
