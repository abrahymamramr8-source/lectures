# دليل بناء الموقع (Sketch)

الملف ده بيوصف إزاي الموقع مبني وإزاي تضيف مادة جديدة أو باب جديد بنفس النظام. كل اللي فيه متجرّب على مادة وراثة (١١ محاضرة + ١٢ درس عملي).

---

## ١) فكرة الموقع

موقع ثابت (static) على GitHub Pages: HTML + CSS + JS بس، من غير سيرفر ولا قاعدة بيانات. الأسئلة بتتخزن في ملفات `.js` على شكل مصفوفة `QUESTIONS`، والصفحات بتقراها في المتصفح.

**مجلد العمل:** `/downloads/lectures` (ريبو git). الملفات المهمة:

| الملف | وظيفته |
|---|---|
| `index.html` | الصفحة الرئيسية — كروت المواد |
| `subjects.html` | قائمة المواد بالنص |
| `<subject>.html` | صفحة المادة (hub): كروت الشرح / أهم النقط / البنك + كروت السكاشن |
| `<subject>-explain.html` | صفحة الشرح — باب لكل `<section>` |
| `<subject>-key.html` | أهم النقط — نفس الأبواب بشكل مراجعة |
| `<subject>-bank.html` | محرك البنك (مش بيتعدل) — بيقرا `<subject>-questions.js` |
| `<subject>-questions.js` | الأسئلة |
| `<subject>-sections-*.html` + `-sections-questions.js` | نفس التلاتة للكتاب العملي/السكاشن |
| `style.css` | كل التنسيق (ثيم غامق افتراضي + `theme-light`) |
| `menu.js` | الشريط الجانبي (rail) + زووم الأشكال |
| `app.js` | سلوك عام للصفحات |
| `sw.js` | Service Worker + `VERSION` للكاش |
| `pwa.js` / `manifest.json` | تثبيت التطبيق على الموبايل |
| `counter.js` | عدّاد الزيارات |

---

## ٢) هيكل صفحة شرح

```html
<body class="read">
<header>
  <h1>أساسيات الكيمياء العضوية — الشرح باب بباب</h1>
  <p class="sub">من الكتاب — كلية الزراعة، جامعة الإسكندرية</p>
</header>

<div class="wrap">
  <section class="sheet">
    <h2>محتوى الصفحة</h2>
    <ul class="kp">
      <li><a href="#ch1">الباب الأول — ...</a> (ص ١٤–٤١)</li>
    </ul>
  </section>

  <section class="sheet chapter" id="ch1">
    <h2 class="chead">الباب الأول — ... <span class="pg">ص ١٤–٤١</span></h2>
    <div class="obj"><b class="objt">أهداف الباب</b><ul><li>...</li></ul></div>

    <h3 class="sec" id="ch1s1"><span class="n">١</span> عنوان القسم</h3>
    <p>نص الشرح…</p>

    <div class="gt"><table>…</table></div>          <!-- جدول -->
    <div class="note"><b>خد بالك:</b> …</div>        <!-- تنبيه أزرق/ذهبي -->
    <div class="note warn"><b>ملاحظة أمانة:</b> …</div> <!-- تنبيه تحذيري -->

    <figure>
      <img src="images/<subject>/ch1-f1.jpg" alt="وصف تفصيلي للشكل" loading="lazy">
      <figcaption>شكل ١ — الشرح… — من الكتاب، ص ٢٠</figcaption>
    </figure>

    <div class="sum"><b>خلاصة الباب</b><p>…</p><p><strong>ملخص الكتاب:</strong> «نص الكتاب الحرفي» — ص ٤١.</p></div>
  </section>
</div>

<a class="back" href="index.html">‹ رجوع</a>
<footer>إعداد هيما</footer>
<script src="app.js?v=NN" defer></script>
<script src="menu.js?v=NN" defer></script>
</body>
```

### الكلاسات المهمة

| الكلاس | الاستخدام |
|---|---|
| `section.sheet` | بلوك أبيض/كحلي مستقل (صفحة المحتوى، صندوق) |
| `section.sheet.chapter` | بلوك باب كامل — ده اللي بيتعدّ في التحقق |
| `h2.chead` + `span.pg` | عنوان الباب + رقم الصفحات في الكتاب |
| `.obj` / `.objt` | صندوق «أهداف الباب» |
| `h3.sec` + `span.n` | عنوان قسم جوه الباب، والرقم العربي جواه |
| `h3.part` | فاصل كبير بين أجزاء الباب (اختياري) |
| `.gt` + `<table>` | أي جدول من الكتاب — لازم يبقى جدول HTML حقيقي |
| `.note` | تنبيه/قاعدة. `.note.warn` لملاحظات الأمانة |
| `.sum` | خلاصة الباب في الآخر (فيه `b` كعنوان و`p` للنص) |
| `figure` + `figcaption` | شكل مقصوص + تعليقه |
| `.kp` | قائمة محتوى الصفحة (روابط داخلية) |
| `.mindmap` | خريطة SVG اختيارية في أول الباب |

**قاعدة مهمة:** جوه `.sum` العنوان `<b>` بيبقى block، فلو عايز تشديد جوه النص استخدم `<strong>` مش `<b>`.

---

## ٣) الـids وقواعد الترقيم

- المحاضرات: `id="chN"` للباب، والأقسام `id="chNsM"` (مثال `ch3s2`).
- السكاشن: `id="lN"` للدرس، والأقسام `id="lNsM"`، والمراجع `id="lrefs"`.
- المراجع في المحاضرات: `id="refs"`.
- كل `href="#..."` في قائمة المحتوى لازم يقابل `id` موجود، وكل `id` يظهر **مرة واحدة** بس في الصفحة.

---

## ٤) إضافة باب جديد (الخطوات بالترتيب)

الملفات التلاتة بتتعدل مع بعض: الشرح، أهم النقط، وملف الأسئلة.

**(أ) صفحة الشرح `-explain.html`:**
1. ضيف `<li><a href="#chN">…</a> (ص …)</li>` في آخر `<ul class="kp">`.
2. ضيف بلوك `<section class="sheet chapter" id="chN">…</section>` قبل `</main>` مباشرة.

**(ب) صفحة أهم النقط `-key.html`:** نفس الحاجة بنفس `id` (`chN`).

**(ج) الأسئلة `-questions.js`:** ضيف الأسئلة قبل `];` الأخير **بفاصلة قبله**.

**الإدراج الآمن بـPython** (الطريقة اللي اتعملت بيها كل الأبواب):

```python
s = open(path, encoding='utf-8').read()
s = s.replace('\n</main>', '\n' + block + '\n</main>', 1)      # البلوك
toc = '      <li><a href="#ch3">…</a></li>'
s = s.replace(toc, toc + '\n      <li><a href="#ch4">…</a></li>', 1)
assert s.count('href="#ch4"') == 1 and 'id="ch4"' in s          # تحقق
open(path, 'w', encoding='utf-8').write(s)
```

**بعد الإدراج لازم تتأكد:**
- عدد `class="sheet chapter"` زاد واحد.
- `id="chN"` موجود مرة واحدة، و`href="#chN"` مرة واحدة.
- الأقواس متوازنة (افتح الصفحة في المتصفح وشوف الكونسول).

---

## ٥) ملف الأسئلة

```js
var QUESTIONS = [
  {"ch": 1, "lvl": 2, "q": "نص السؤال؟", "options": ["أ", "ب", "ج", "د"], "correct": 2, "why": "سبب الإجابة من الكتاب."},
];
```

| الحقل | معناه |
|---|---|
| `ch` | رقم الباب/الدرس (بيتبني منه اختيار الفصل في صفحة البنك) |
| `lvl` | صعوبة: ١ سهل، ٢ متوسط، ٣ صعب |
| `q` | نص السؤال |
| `options` | **٤ اختيارات بالظبط** (الاستثناء الوحيد: أسئلة صح/غلط القديمة في الفصل الأول باختيارين) |
| `correct` | رقم الاختيار الصح، **العد يبدأ من ١** |
| `why` | تفسير مختصر يظهر بعد الإجابة |

**قواعد الكتابة:**
- الكثافة: **٧٠–٨٠ سؤال لكل باب**. لو زاد عن ٨٠ اقصر لحد ٨٠.
- الأسئلة من داخل الباب نفسه: أرقامه، جداوله، المصطلحات اللاتينية، أسماء العلماء.
- وزّع `correct` على الأربع مواضع (مش كله ١) — الطريقة: بعد بناء القائمة لفّ الاختيارات `k = i % 4` وصحّح `correct` معاها.
- ابنِ الملف بـPython: `',\n'.join(json.dumps(o, ensure_ascii=False) for o in out)` — **كائن واحد في كل سطر**. متعملش join بفاصلة على نص فيه فواصل.
- **بعد كل إضافة لازم تحقق بـnode:** الإجمالي، عدد كل باب، التكرار، والاختيارات الناقصة.

```bash
node -e '
const fs=require("fs");
let s=fs.readFileSync("SUBJECT-questions.js","utf8").trim().replace(/;$/,"");
const arr=eval("("+s.replace(/^\s*(const|var|let)\s+\w+\s*=\s*/,"")+")");
console.log("total",arr.length);
const by={}; arr.forEach(q=>by[q.ch]=(by[q.ch]||0)+1); console.log(JSON.stringify(by));
const seen=new Set(); let dup=0; arr.forEach(q=>{if(seen.has(q.q))dup++; seen.add(q.q)});
console.log("dups",dup,"bad4",arr.filter(q=>q.options.length!==4).length,
  "badCorrect",arr.filter(q=>q.correct<1||q.correct>q.options.length).length);'
```

---

## ٦) قص الأشكال من صفحات الكتاب

الكتاب مصدره PDF. لو النص مش مقروء أو الأرقام بتطلع غلط، اقرا **صورة الصفحة** مش النص.

```bash
# ١) تحويل الصفحات لصور (١٣٠ dpi = ١١٠٥×١٤٣٠ بكسل تقريباً)
pdftoppm -f 20 -l 21 -r 130 -png book.pdf /workspace/pages/p

# ٢) دمج صفحتين في صورة واحدة للقراءة الأسرع
python3 - <<'PY'
from PIL import Image
a=Image.open('/workspace/pages/p-20.png'); b=Image.open('/workspace/pages/p-21.png')
c=Image.new('RGB',(a.width+b.width, max(a.height,b.height)),'white')
c.paste(a,(0,0)); c.paste(b,(a.width,0)); c.save('/tmp/pair1.png')
PY

# ٣) بعد تحديد موضع الشكل، اقصّه وكبّره
python3 - <<'PY'
from PIL import Image
im=Image.open('/workspace/pages/p-20.png').convert('RGB')
c=im.crop((168, 400, 915, 980))            # (يسار، فوق، يمين، تحت)
c=c.resize((c.width*2, c.height*2), Image.LANCZOS)
c.save('/downloads/lectures/images/<subject>/ch1-f1.jpg', quality=88)
PY
```

**قواعد القص:**
- الصفحة المطبوعة حوافها حوالي ١٤٠ و٩٧٥ — سيبها بره القص عشان متجيبش خط الإطار.
- كل شكل لازم يتشاف بعد القص (اقرا الصورة بـ`tools read`) قبل ما يتحط في الصفحة؛ لو ظهر نص مكان الشكل، اعد القص.
- التعليق (figcaption) بنص الكتاب نفسه + رقم الصفحة.
- مسار الصور: `images/<subject>/` جوه الريبو.
- الأشكال في الصفحة بتتظبط لوحدها (`figure img{max-width:100%}`)، والزووم بالضغط شغال من `menu.js`.

---

## ٧) ملاحظات الأمانة

أي حاجة مش مقروءة، ناقصة، متناقضة، أو فيها خطأ مطبعي في الكتاب → تتحط في `<div class="note warn"><b>ملاحظة أمانة:</b> …</div>` في آخر الباب، **وممنوع التخمين**.

الصيغة المتّبعة:
- الأخطاء المطبعية: «نقلنا معناها كما هي: «…»، «…»».
- الأرقام المتناقضة: اذكر الرقم المطبوع، والرقم اللي فهمناه من نص المسألة، وليه.
- الصفحات الفاضية أو الجداول اللي الطالب بيملاها: قول كده صريح.
- أي حاجة مش واضحة في نسخة الـPDF (زي تظليل ناقص في شكل): تنبيه منفصل.

---

## ٨) النشر والكاش

كل تعديل بيحتاج **حاجتين** مع بعض، وإلا المتصفح هيفضل يعرض النسخة القديمة:

1. `sw.js` → غيّر `const VERSION = 'vYYYY-MM-DD-NN';`
2. كل صفحات `.html` → غيّر `?v=NN` في `style.css` و`app.js` و`menu.js` و`counter.js`:

```bash
sed -i 's/v2027-01-02-93/v2027-01-02-94/' sw.js
sed -i 's/?v=80/?v=81/g' *.html
```

**الرفع** (التوكن في `/home/sandbox/.vault/github-token-.../password`):

```bash
TOKEN=$(cat /home/sandbox/.vault/github-token-abrahymamramr8-source-2671b9/password)
B64=$(printf "x-access-token:%s" "$TOKEN" | base64 -w0)
git add -A && git commit -m "…"
git -c http.extraHeader="Authorization: Basic $B64" push -q origin main
```

**انتظار البناء** (الـAPI بيرجع 404 من غير توكن):

```bash
HEAD=$(git rev-parse HEAD)
for i in $(seq 1 20); do
  S=$(curl -s -H "Authorization: Bearer $TOKEN" \
    https://api.github.com/repos/hema-lectures/lectures/pages/builds/latest \
    | jq -r '.status+" "+.commit')
  echo "$S"; case "$S" in "built $HEAD"*) break;; esac; sleep 8
done
```

**تحقق لايف:**

```bash
curl -s https://hema-lectures.github.io/lectures/SUBJECT-explain.html | grep -c 'class="sheet chapter"'
curl -s https://hema-lectures.github.io/lectures/SUBJECT-explain.html | grep -o 'id="chN"' | wc -l
curl -s https://hema-lectures.github.io/lectures/SUBJECT-questions.js | grep -o '"ch": N' | wc -l
```

---

## ٩) التحقق على ٣٩٠ بكسل (الموبايل)

بالمتصفح السحابي:

```
tools cloud_browser_scheduler acquire --url '<الصفحة>' --task-description '…' --json
tools cloud_browser set-viewport --lease-id L --preset mobile --json      # 390×844
tools cloud_browser navigate --lease-id L --tab-id T --url '<الصفحة>#chN' --wait-until load
tools cloud_browser execute-js --lease-id L --tab-id T --script '
  const d=document.documentElement;
  return {docW:d.clientWidth, scrollW:d.scrollWidth,
          hscroll:d.scrollWidth>d.clientWidth+1,
          sheets:document.querySelectorAll("section.sheet.chapter").length};'
tools cloud_browser screenshot --lease-id L --tab-id T --save --json
tools cloud_browser report --lease-id L --website hema-lectures.github.io --outcome success --did found
tools cloud_browser_scheduler release --lease-id L
```

**المعايير:** `docW = 390`، `hscroll = false`، الشكل بيتحمّل بعرض ≈٣٣٠px، والبار السفلي مش بيغطي آخر سطر (فيه padding أمان في `style.css`).

> ملاحظة: عناصر `ASIDE.tk-drawer` و`.tk-nav` بتطلع بعرض ٧٥٨ في القياس — دي قائمة الشريط الجانبي المخفية بره الشاشة، مش سكرول.

---

## ١٠) الشريط الجانبي والزووم

- الشريط (rail) في `menu.js` + `style.css`، ومفتاح الحفظ في `localStorage` اسمه `thakirli.rail.v1`.
- زر الإخفاء/الإظهار (✕/☰) موجود في كل صفحات الشرح والمفاتيح، والمحتوى بياخد العرض الكامل لما الشريط يختفي.
- زووم الأشكال: أي `figure img` بيتفتح overlay بالضغط، بيتكبّر بالسحب/الضغط، وبيتقفل بالضغط بره أو ✕. الشكل نفسه في الصفحة زي ما هو.

---

## ١١) مادة جديدة من الصفر

1. انسخ صفحة مادة موجودة (`genetics.html`) وسمّها `<subject>.html`، وعدّل الاسم والكروت.
2. اعمل ٣ صفحات: `<subject>-explain.html`، `<subject>-key.html`، `<subject>-bank.html` (البنك: انسخ `genetics-bank.html` وغيّر `<script src="…-questions.js">` والعنوان).
3. اعمل `<subject>-questions.js` بـ`var QUESTIONS = [];`.
4. للسكاشن: نفس التلاتة باسم `<subject>-sections-*` + `-sections-questions.js`.
5. ضيف كارت المادة في `index.html` وفي `subjects.html`.
6. ضيف مجلد الصور `images/<subject>/`.
7. غيّر `VERSION` و`?v=` وارفع.

---

## ١٢) أخطاء وقعنا فيها (خد بالك)

- **نسيان `?v=`** بعد تغيير `sw.js`: الصفحة بتفضل قديمة على الموبايل.
- **إدراج بلوك قبل `</main>` من غير فاصلة في ملف الأسئلة**: الملف كله بيقع والباكدج بيفضل فاضي.
- **`<b>` جوه `.sum`**: بيطلع block ويكسر السطر — استخدم `<strong>`.
- **الاعتماد على طبقة نص الـPDF**: بتطلع أرقام وأسماء لاتينية غلط؛ لازم تتأكد من صورة الصفحة.
- **عدّ الأسئلة بالعين**: استخدم سكريبت node في القسم ٥ قبل كل رفع.
