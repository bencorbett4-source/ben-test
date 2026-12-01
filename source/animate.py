"""Inject slide transitions + animation timelines into a pptxgenjs deck, and de-duplicate media.
usage: python animate.py deck.pptx anim.json out.pptx
"""
import sys, json, re, zipfile, hashlib, posixpath
from lxml import etree

src, spec_path, out = sys.argv[1:4]
spec = json.load(open(spec_path))
NS = {"p": "http://schemas.openxmlformats.org/presentationml/2006/main",
      "a": "http://schemas.openxmlformats.org/drawingml/2006/main"}

zin = zipfile.ZipFile(src)
files = {n: zin.read(n) for n in zin.namelist()}

# ---- slide order from presentation.xml ----
pres = files["ppt/presentation.xml"].decode()
rels = files["ppt/_rels/presentation.xml.rels"].decode()
rid2t = dict(re.findall(r'Id="(rId\d+)"[^>]*Target="([^"]+)"', rels)) | {a: b for b, a in re.findall(r'Target="([^"]+)"[^>]*Id="(rId\d+)"', rels)}
order = re.findall(r'<p:sldId [^>]*r:id="(rId\d+)"', pres)
slides = ["ppt/" + rid2t[r].lstrip("/").replace("ppt/", "") for r in order]
assert len(slides) == len(spec), (len(slides), len(spec))


class T:
    def __init__(self): self.i = 2
    def nid(self): self.i += 1; return self.i


def tgt(sp): return f'<p:tgtEl><p:spTgt spid="{sp}"/></p:tgtEl>'


def cbhvr(t, sp, dur, attrs=None, extra="", additive=""):
    an = "".join(f"<p:attrName>{a}</p:attrName>" for a in (attrs or []))
    al = f"<p:attrNameLst>{an}</p:attrNameLst>" if attrs else ""
    return f'<p:cBhvr{additive}><p:cTn id="{t.nid()}" dur="{dur}" fill="hold"{extra}/>{tgt(sp)}{al}</p:cBhvr>'


def setvis(t, sp):
    return (f'<p:set><p:cBhvr><p:cTn id="{t.nid()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>'
            f'{tgt(sp)}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>')


def fade(t, sp, dur):
    return f'<p:animEffect transition="in" filter="fade">{cbhvr(t, sp, dur)}</p:animEffect>'


def anim(t, sp, dur, attr, pts, ease=""):
    tav = "".join(f'<p:tav tm="{tm}"><p:val><p:strVal val="{v}"/></p:val></p:tav>' for tm, v in pts)
    return (f'<p:anim calcmode="lin" valueType="num">{cbhvr(t, sp, dur, [attr], ease, " additive=\"base\"")}'
            f'<p:tavLst>{tav}</p:tavLst></p:anim>')


def rot_in(t, sp, dur):
    return (f'<p:anim calcmode="lin" valueType="num">{cbhvr(t, sp, dur, ["style.rotation"])}'
            f'<p:tavLst><p:tav tm="0"><p:val><p:fltVal val="-200"/></p:val></p:tav><p:tav tm="100000"><p:val><p:fltVal val="0"/></p:val></p:tav></p:tavLst></p:anim>')


DECEL = ' decel="100000"'


def effect(t, f, sp, node):
    """returns (xml, presetClass, presetID, presetSubtype, extraCTnAttrs)"""
    ty, d = f["type"], f["dur"]
    if ty == "fade":
        body, cls, pid, sub = setvis(t, sp) + fade(t, sp, d), "entr", 10, 0
    elif ty == "pop":
        body = setvis(t, sp) + fade(t, sp, int(d * 0.5)) + \
            anim(t, sp, d, "ppt_w", [(0, "0"), (65000, "#ppt_w*1.12"), (82000, "#ppt_w*0.96"), (100000, "#ppt_w")]) + \
            anim(t, sp, d, "ppt_h", [(0, "0"), (65000, "#ppt_h*1.12"), (82000, "#ppt_h*0.96"), (100000, "#ppt_h")])
        cls, pid, sub = "entr", 53, 16
    elif ty == "spin":
        body = setvis(t, sp) + fade(t, sp, int(d * 0.6)) + \
            anim(t, sp, d, "ppt_w", [(0, "0"), (100000, "#ppt_w")], DECEL) + \
            anim(t, sp, d, "ppt_h", [(0, "0"), (100000, "#ppt_h")], DECEL) + rot_in(t, sp, d)
        cls, pid, sub = "entr", 31, 0
    elif ty == "rise":
        body = setvis(t, sp) + fade(t, sp, d) + anim(t, sp, d, "ppt_y", [(0, "#ppt_y+0.12"), (100000, "#ppt_y")], DECEL)
        cls, pid, sub = "entr", 42, 0
    elif ty in ("flyLeft", "flyRight"):
        start = "0-#ppt_w/2" if ty == "flyLeft" else "1+#ppt_w/2"
        body = setvis(t, sp) + fade(t, sp, int(d * 0.7)) + anim(t, sp, d, "ppt_x", [(0, start), (100000, "#ppt_x")], DECEL)
        cls, pid, sub = "entr", 2, (8 if ty == "flyLeft" else 2)
    elif ty == "drop":
        body = setvis(t, sp) + anim(t, sp, d, "ppt_y", [(0, "#ppt_y-0.45"), (70000, "#ppt_y+0.02"), (86000, "#ppt_y-0.008"), (100000, "#ppt_y")])
        cls, pid, sub = "entr", 2, 1
    elif ty == "fall":  # looping motion path
        p = f'M 0 0 C {f["dx"]} 0.35 {-f["dx"]} 0.75 {f["dx"] / 2:.3f} 1.18 E'
        body = (f'<p:animMotion origin="layout" path="{p}" pathEditMode="relative" rAng="0" ptsTypes="">'
                f'{cbhvr(t, sp, d, ["ppt_x", "ppt_y"])}<p:rCtr x="0" y="0"/></p:animMotion>')
        return body, "path", 0, 0, ' repeatCount="indefinite"'
    elif ty == "swing":
        body = f'<p:animRot by="{int(f["deg"] * 60000)}">{cbhvr(t, sp, d, ["r"])}</p:animRot>'
        return body, "emph", 8, 0, ' accel="50000" decel="50000" autoRev="1" repeatCount="indefinite"'
    elif ty == "pulse":
        sc = f.get("scale", 108) * 1000
        body = f'<p:animScale>{cbhvr(t, sp, d)}<p:by x="{sc}" y="{sc}"/></p:animScale>'
        return body, "emph", 6, 0, ' accel="50000" decel="50000" autoRev="1" repeatCount="indefinite"'
    else:
        raise ValueError(ty)
    return body, cls, pid, sub, ""


def build_timing(steps, ids):
    t = T()
    pars, entr = [], set()
    for si, st in enumerate(steps):
        if not st["fx"]:
            continue
        outer_id = t.nid()
        inner_id = t.nid()
        kids = []
        for k, f in enumerate(st["fx"]):
            sp, kind = ids[f["name"]]
            node = "clickEffect" if (st["trigger"] == "click" and k == 0) else "withEffect"
            eid = t.nid()
            body, cls, pid, sub, extra = effect(t, f, sp, node)
            if cls == "entr":
                entr.add((sp, kind))
            kids.append(
                f'<p:par><p:cTn id="{eid}" presetID="{pid}" presetClass="{cls}" presetSubtype="{sub}"{extra} fill="hold" grpId="0" nodeType="{node}">'
                f'<p:stCondLst><p:cond delay="{f["delay"]}"/></p:stCondLst><p:childTnLst>{body}</p:childTnLst></p:cTn></p:par>')
        if st["trigger"] == "auto":
            cond = '<p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond>'
        else:
            cond = '<p:cond delay="indefinite"/>'
        pars.append(
            f'<p:par><p:cTn id="{outer_id}" fill="hold"><p:stCondLst>{cond}</p:stCondLst><p:childTnLst>'
            f'<p:par><p:cTn id="{inner_id}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
            + "".join(kids) + '</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>')
    if not pars:
        return ""
    bld = ""
    for sp, kind in sorted(entr):
        if kind == "sp":
            bld += f'<p:bldP spid="{sp}" grpId="0" animBg="1"/>'
        elif kind == "graphicFrame":
            bld += f'<p:bldGraphic spid="{sp}" grpId="0"><p:bldAsOne/></p:bldGraphic>'
    seq = ('<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
           '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
           + "".join(pars) +
           '</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
           '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>'
           '</p:childTnLst></p:cTn></p:par></p:tnLst>'
           + (f"<p:bldLst>{bld}</p:bldLst>" if bld else "") + '</p:timing>')
    return seq


def build_transition(tr):
    spd = "slow"
    if tr["kind"] == "p14":
        inner = f'<p14:{tr["el"]} {tr["attrs"]}/>'
        req = "p14"
    else:
        inner = f'<p15:prstTrans {tr["attrs"]}/>'
        req = "p15"
    return ('<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006">'
            f'<mc:Choice xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" xmlns:p15="http://schemas.microsoft.com/office/powerpoint/2012/main" Requires="{req}">'
            f'<p:transition spd="{spd}" p14:dur="{tr["dur"]}">{inner}</p:transition></mc:Choice>'
            f'<mc:Fallback><p:transition spd="{spd}"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>')


for path, sd in zip(slides, spec):
    xml = files[path].decode()
    root = etree.fromstring(files[path])
    ids = {}
    for kind in ("sp", "pic", "graphicFrame"):
        for el in root.iter(f"{{{NS['p']}}}{kind}"):
            c = el.find(".//p:cNvPr", NS)
            if c is not None:
                assert c.get("name") not in ids, (path, c.get("name"))
                ids[c.get("name")] = (c.get("id"), kind)
    for st in sd["steps"]:
        for f in st["fx"]:
            assert f["name"] in ids, (path, f["name"], list(ids)[:5])
    add = build_transition(sd["trans"]) + build_timing(sd["steps"], ids)
    assert "<p:timing" not in xml and "<p:transition" not in xml
    if "</p:clrMapOvr>" in xml:
        xml = xml.replace("</p:clrMapOvr>", "</p:clrMapOvr>" + add, 1)
    else:
        xml = xml.replace("</p:cSld>", "</p:cSld>" + add, 1)
    files[path] = xml.encode()

# ---- de-duplicate identical media ----
by_hash, rename = {}, {}
for n in sorted(files):
    if n.startswith("ppt/media/"):
        h = hashlib.sha1(files[n]).hexdigest()
        if h in by_hash:
            rename[n] = by_hash[h]
        else:
            by_hash[h] = n
for n in list(files):
    if n.endswith(".rels"):
        x = files[n].decode()
        for old, new in rename.items():
            x = x.replace(f'"../media/{posixpath.basename(old)}"', f'"../media/{posixpath.basename(new)}"')
        files[n] = x.encode()
for old in rename:
    del files[old]

with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    # [Content_Types].xml first
    for n in sorted(files, key=lambda k: (k != "[Content_Types].xml", k)):
        z.writestr(n, files[n])
print(f"animated {len(slides)} slides; removed {len(rename)} duplicate media files")
