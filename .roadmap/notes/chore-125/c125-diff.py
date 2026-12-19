#!/usr/bin/env python3
"""CHORE-125 card text/name diff: engine (lorcana-cards dump) vs Lorcast + LorcanaJSON.
Offline: reads cached JSON only. Usage: diff.py ENGINE_JSON CACHE_DIR OUT_JSON
Third-party data is reference-only; nothing here writes into the engine."""
import json, os, re, sys, collections, unicodedata

ENGINE, CACHE, OUT = sys.argv[1:4]
e = json.load(open(ENGINE))
LJ = json.load(open(os.path.join(CACHE, 'lorcanajson-allCards.json')))['cards']
LSETS = json.load(open(os.path.join(CACHE, 'lorcast-sets.json')))['results']
LC = {s['code']: json.load(open(os.path.join(CACHE, 'lorcast-set-%s.json' % s['code']))) for s in LSETS}
CORR_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'corrections.json')
CORR = json.load(open(CORR_PATH)) if os.path.exists(CORR_PATH) else []

PROMO_LC = {'p1':'P1','p2':'P2','p3':'P3','p4':'P4','d23':'D23','c1':'cp','c2':'C2','cc1':'CC1','pd1':'PD1'}
PROMO_LJ = {'p1':'P1','p2':'P2','p3':'P3','p4':'P4','d23':'D23','c1':'C1','c2':'C2','cc1':'CC1','pd1':'PD1'}
GLYPH = {'¤':'{S}','◊':'{L}','⛉':'{W}','⬡':'{I}','⟳':'{E}','◉':'{IW}'}

def etext(t):
    if not t: return ''
    if isinstance(t, str): return t
    return ' '.join(' '.join(x for x in (p.get('title'), p.get('description')) if x) for p in t)

def light(s):
    s = s or ''
    for k, v in GLYPH.items(): s = s.replace(k, ' %s ' % v)
    s = s.replace('\u2019', "'").replace('\u2018', "'").replace('\u201c', '"').replace('\u201d', '"')
    s = s.replace('\u2014', '-').replace('\u2013', '-').replace('\u2026', '...')
    s = re.sub(r'\{(\w+)\}', lambda m: '{%s}' % m.group(1).upper(), s)
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r' ([.,!?:;)])', r'\1', s); s = re.sub(r'\( ', '(', s)
    return s

def sem(s):
    s = light(s)
    s = re.sub(r'\s*(\{\w+\})', r' \1', s); s = re.sub(r'\+\s+', '+', s)
    while re.search(r'\([^()]*\)', s): s = re.sub(r'\([^()]*\)', ' ', s)
    s = s.lower()
    s = re.sub(r'(shift \d+) \{i\}', r'\1', s)
    s = re.sub(r"[^a-z0-9{}+ ]", ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

def nums(s): return sorted(re.findall(r'\d+', sem(s)))
def syms(s): return sorted(re.findall(r'\{\w+\}', sem(s)))
def nname(s): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', (s or '').lower().replace('"', '')))
def full(n, v): return nname(n) + '|' + nname(v)

# index sources
lc_by = {}; lc_by_id = {}; lc_by_name = collections.defaultdict(list)
for code, cards in LC.items():
    for c in cards:
        lc_by[(code, c['collector_number'])] = c; lc_by_id[c['id']] = c
        lc_by_name[full(c['name'], c.get('version'))].append(c)
lj_by = {}; lj_by_name = collections.defaultdict(list)
for c in LJ:
    key = (c['promoGrouping'], str(c['number'])) if c.get('promoGrouping') else (c['setCode'], str(c['number']))
    lj_by.setdefault(key, c)
    lj_by_name[full(c['name'], c.get('version'))].append(c)

def printing_key(p):
    m = re.match(r'set(\d+)-([a-z]+\d*)-', p['id'])
    sn = re.match(r'set(\d+)', p['setCode']).group(1)
    if m and not m.group(2).isdigit():
        g = m.group(2); return g, sn
    return None, sn

def ink_lc(c): return sorted(x.lower() for x in (c.get('inks') or ([c['ink']] if c.get('ink') else [])))
def ink_lj(c): return sorted(x.lower() for x in (c.get('colors') or ([c['color']] if c.get('color') else [])))
def type_lc(c):
    t = [x.lower() for x in c['type']]; return [x for x in t if x != 'song'][0] if t else None
def kw_e(card):
    out = []
    for a in card['abilities']:
        if a.get('type') == 'static' and a.get('name') in ('Adventurous', 'Alert'):
            out.append(a['name']); continue
        if a.get('type') != 'keyword' or a.get('hasCondition'): continue
        k = a.get('keyword'); k = 'Sing Together' if k == 'SingTogether' else k
        v = a.get('value')
        if k == 'Shift' and isinstance(a.get('cost'), dict):
            v = a['cost'].get('ink')  # non-ink Shift costs (discard, ink drops) compare by name only
        if isinstance(v, dict): v = v.get('ink')
        out.append('%s %s' % (k, v) if v is not None else k)
    return sorted(out)
def kw_lj(c):
    out = []
    for a in c.get('abilities', []):
        if a['type'] != 'keyword': continue
        v = a.get('keywordValueNumber'); k = a['keyword']
        if k.endswith(' Shift') or k == 'Shift':
            k = 'Shift'
            v = int(a['keywordValue']) if (a.get('keywordValue') or '').strip().isdigit() else None
        out.append('%s %s' % (k, v) if v is not None else k)
    return sorted(out)

rows = []
for card in e:
    p = (card.get('printings') or [{}])[0]
    grp, sn = printing_key(p) if p else (None, card['set'].lstrip('0'))
    cn = p.get('collectorNumber', str(card.get('cardNumber')))
    method = {}
    # Lorcast
    lc = None
    if grp: lc = lc_by.get((PROMO_LC.get(grp, '?'), cn)); method['lc'] = 'promo-number'
    else: lc = lc_by.get((sn, cn)); method['lc'] = 'set-number'
    if lc and full(lc['name'], lc.get('version')) != full(card['name'], card.get('version')): lc = None
    if not lc:
        cand = lc_by_name.get(full(card['name'], card.get('version')))
        if cand: lc = cand[0]; method['lc'] = 'name'
        elif card.get('externalIds', {}).get('lorcast') in lc_by_id: lc = lc_by_id[card['externalIds']['lorcast']]; method['lc'] = 'lorcast-id'
        else: method['lc'] = None
    lj = None
    if grp: lj = lj_by.get((PROMO_LJ.get(grp, '?'), cn)); method['lj'] = 'promo-number'
    else: lj = lj_by.get((sn, cn)); method['lj'] = 'set-number'
    if lj and full(lj['name'], lj.get('version')) != full(card['name'], card.get('version')): lj = None
    if not lj:
        cand = lj_by_name.get(full(card['name'], card.get('version')))
        if cand: lj = cand[0]; method['lj'] = 'name'
        else: method['lj'] = None
    # name-only fallback by number when full name differs (catches name drift)
    near = {}
    if not lc and not grp:
        c2 = lc_by.get((sn, cn))
        if c2: near['lc'] = (c2['name'], c2.get('version'))
    if not lj and not grp:
        c2 = lj_by.get((sn, cn))
        if c2: near['lj'] = (c2['name'], c2.get('version'))
    et = etext(card.get('text'))
    fields = {}
    def cmp(field, ev, lv, jv):
        fields[field] = {'engine': ev, 'lorcast': lv, 'lorcanajson': jv}
    cmp('name', card['name'], lc and lc['name'], lj and lj['name'])
    cmp('version', card.get('version'), lc and lc.get('version'), lj and lj.get('version'))
    cmp('cost', card.get('cost'), lc and lc.get('cost'), lj and lj.get('cost'))
    cmp('inkable', card.get('inkable'), lc and lc.get('inkwell'), lj and lj.get('inkwell'))
    cmp('ink', sorted(x.lower() for x in card.get('inkType') or []), lc and ink_lc(lc), lj and ink_lj(lj))
    cmp('cardType', card['cardType'], lc and type_lc(lc), lj and lj['type'].lower())
    for f, lf, jf in (('strength','strength','strength'),('willpower','willpower','willpower'),('lore','lore','lore'),('moveCost','move_cost','moveCost')):
        cmp(f, card.get(f), lc and lc.get(lf), lj and lj.get(jf))
    cmp('classifications', sorted(card.get('classifications') or []), lc and sorted(x for x in (lc.get('classifications') or []) if x != 'Location'), lj and sorted(x for x in (lj.get('subtypes') or []) if x != 'Song'))
    cmp('song', card.get('actionSubtype') == 'song', lc and ('Song' in lc['type']), lj and ('Song' in (lj.get('subtypes') or [])))
    cmp('keywords', kw_e(card), None, lj and kw_lj(lj))
    cmp('keywordNames', sorted(set(k.split(' ')[0] if not k.startswith('Sing Together') else 'Sing Together' for k in kw_e(card))), lc and sorted(set(lc.get('keywords') or [])), None)
    cmp('text', et, lc and (lc.get('text') or ''), lj and lj.get('fullText', ''))
    hist = [h.get('fullText', '') for h in ((lj or {}).get('historicData') or [])]
    rows.append({'id': card['id'], 'printing': p.get('id'), 'set': card['set'], 'promo': grp, 'cn': cn, 'name': card['name'], 'version': card.get('version'),
                 'cardType': card['cardType'], 'match': method, 'near': near, 'fields': fields, 'ljHistoric': hist})

def eq(field, a, b):
    if b is None and field not in ('version','strength','willpower','lore','moveCost'): return None
    if field in ('strength','willpower','lore','moveCost','version'):
        if a in (None, '') and b in (None, ''): return 'eq'
        if field != 'version' and b is None and a == 0: return 'source-null'
    if field == 'version':
        a2 = (a or '').strip('"'); b2 = (b or '').strip('"')
        if a2 == b2: return 'eq'
        return 'cosmetic' if nname(a2) == nname(b2) else 'diff'
    if field == 'name':
        if a == b: return 'eq'
        return 'cosmetic' if nname(a) == nname(b) else 'diff'
    if field == 'text':
        if light(a) == light(b): return 'eq'
        if sem(a) == sem(b): return 'cosmetic'
        return 'text-diff'
    return 'eq' if a == b else 'diff'

for r in rows:
    res = {}
    for f, v in r['fields'].items():
        res[f] = {'lorcast': eq(f, v['engine'], v['lorcast']) if r['match']['lc'] or f=='keywords' else None,
                  'lorcanajson': eq(f, v['engine'], v['lorcanajson']) if r['match']['lj'] or f=='keywordNames' else None}
        if f == 'keywords': res[f]['lorcast'] = None
        if f == 'keywordNames': res[f]['lorcanajson'] = None
        if f == 'text':
            for s in ('lorcast', 'lorcanajson'):
                if res[f][s] == 'text-diff':
                    sv = v[s]; ev = v['engine']
                    sub = []
                    if nums(ev) != nums(sv): sub.append('numbers')
                    if syms(ev) != syms(sv): sub.append('symbols')
                    if not ev.strip() and sem(sv): sub.append('engine-empty')
                    if s == 'lorcanajson' and any(sem(ev) == sem(h) for h in r['ljHistoric']): sub = ['superseded-official-wording']
                    res[f][s] = 'text-diff:' + (','.join(sub) or 'wording')
    r['result'] = res

# missing: source printings with no engine row
eng_keys = set(); eng_names = set()
for card in e:
    eng_names.add(full(card['name'], card.get('version')))
    for p in card.get('printings') or []:
        grp, sn = printing_key(p)
        eng_keys.add(((PROMO_LC.get(grp, grp) if grp else sn), p['collectorNumber']))
        eng_keys.add((('LJ:' + PROMO_LJ.get(grp, grp)) if grp else 'LJ:' + sn, p['collectorNumber']))
missing = []
for code, cards in LC.items():
    for c in cards:
        if (code, c['collector_number']) not in eng_keys:
            missing.append({'source': 'lorcast', 'group': code, 'cn': c['collector_number'], 'name': c['name'], 'version': c.get('version'),
                            'gameplayKnown': full(c['name'], c.get('version')) in eng_names})
for c in LJ:
    g = c.get('promoGrouping') or c['setCode']
    if ('LJ:' + g, str(c['number'])) not in eng_keys:
        missing.append({'source': 'lorcanajson', 'group': g, 'promo': bool(c.get('promoGrouping')), 'cn': str(c['number']), 'name': c['name'], 'version': c.get('version'),
                        'gameplayKnown': full(c['name'], c.get('version')) in eng_names})

# corrections: triaged mismatches (source-wrong / cosmetic / engine-wrong / representation).
# An entry is stale when the source no longer shows the recorded value (source fixed) or the
# engine side changed (engine fixed); stale entries need re-triage on the next run.
corr_out = []
byprint = {r['printing']: r for r in rows}
for k in CORR:
    r = byprint.get(k['printing'])
    cur = r and r['fields'][k['field']][k['source']]
    eng = r and r['fields'][k['field']]['engine']
    stale_src = r is None or light(json.dumps(cur)) != light(json.dumps(k['sourceValue']))
    stale_eng = r is not None and 'engineValue' in k and light(json.dumps(eng)) != light(json.dumps(k['engineValue']))
    corr_out.append(dict(k, current=cur, stale=bool(stale_src or stale_eng), staleReason=('source changed' if stale_src else 'engine changed' if stale_eng else None)))
    if r and not stale_src and not stale_eng:
        r['result'][k['field']][k['source']] = 'triaged:' + k['triage']
json.dump({'rows': rows, 'missing': missing, 'corrections': corr_out}, open(OUT, 'w'))
print('rows', len(rows), 'missing', len(missing), 'corrections', len(corr_out), 'stale', sum(c['stale'] for c in corr_out))
