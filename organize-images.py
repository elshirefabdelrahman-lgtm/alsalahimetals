from pathlib import Path
import json
from PIL import Image, ImageOps

root = Path(__file__).resolve().parent
sources = sorted(root.glob("*.jpeg"), key=lambda p: (
    0 if "  (" in p.name else 1,
    int(p.stem.split("(")[1][:-1]) if "(" in p.name else 99,
    p.name,
))
groups = {
    "مظلات": {1:"مظلة سيارات بإطار أسود",7:"مظلة جانبية على واجهة منزل",8:"مظلة سيارات بأعمدة بيضاء",9:"مظلة مدخل بحوامل مزخرفة"},
    "برجولات": {6:"برجولة قائمة بأعمدة معدنية",16:"هيكل برجولة فوق فناء"},
    "سواتر": {10:"سياج أسود بقضبان رأسية",11:"ساتر بشرائح أفقية بلون خشبي",12:"ساتر معدني بشرائح متداخلة",13:"تجميعة تصاميم سواتر زخرفية",14:"ساتر أسود مثبت فوق سور",15:"سياج حديقة بألواح زخرفية",17:"ساتر أسود بشرائح أفقية",23:"سياج مزخرف على امتداد حديقة"},
    "شبابيك": {5:"شباك حديد بقوس وزخارف",18:"شبك شباك بشرائح أفقية",19:"شبك نافذة بزخارف نباتية",20:"حماية شباك بقضبان رأسية",21:"حماية شباك بقضبان أفقية",22:"شبك نافذة بزخارف متناظرة",24:"حماية نافذة بخطوط هندسية",25:"شباك بقضبان أفقية وزخرفة جانبية",26:"شبك نافذة بأشكال هندسية",32:"شباك بحماية بيضاء مزخرفة"},
    "سلالم-ودرابزين": {2:"درابزين مزخرف على سلم حجري",3:"سلم معدني خارجي مع بسطة",27:"درابزين خارجي بزخرفة هندسية",28:"درابزين أسود بلوحات مفرغة",29:"درابزين داخلي بقضبان أفقية"},
    "مراجعة": {4:"إطار معدني مسطح بشبك",42:"مجموعة نماذج أبواب داخلية",44:"أبواب داخلية بتشطيبات متباينة",45:"باب داخلي بتشطيب خشبي"},
    "أبواب-وبوابات": {30:"بوابة مدخل طويلة بلوح زخرفي",31:"بوابة مدخل عريضة بألواح مفرغة",33:"باب مزدوج بلوحات زخرفية بيضاء",34:"باب مدخل مفرد بزخرفة شبكية",35:"بوابة مزدوجة سوداء بزخارف نباتية",36:"بوابة مزدوجة بزخرفة دائرية",37:"باب مفرد بشبكة زخرفية",43:"باب أسود بخطوط هندسية ذهبية"},
    "هناجر": {38:"هيكل هنجر معدني قيد التركيب",39:"هنجر مفتوح بواجهة عريضة",40:"هنجر مكسو بألواح رمادية",41:"هيكل سقف هنجر من الداخل"},
    "غلاف": {46:"بوابة حديد مزخرفة أمام منزل بإضاءة مسائية"},
    "هوية": {47:"شعار الصلاحي بأدوات حدادة ذهبية"},
}

assert len(sources) == 47
assert sorted(i for entries in groups.values() for i in entries) == list(range(1, 48))
manifest = []
for category, entries in groups.items():
    for index, alt in entries.items():
        source = sources[index - 1]
        slug = alt.replace(" ", "-")
        if index == 46:
            slug = "حداد-مكة-غلاف"
        elif index == 47:
            slug = "شعار-الحدادة"
        target = root / "assets" / "images" / category / f"الصلاحي-{slug}-{index:02}.webp"
        target.parent.mkdir(parents=True, exist_ok=True)
        with Image.open(source) as original:
            picture = ImageOps.exif_transpose(original).convert("RGB")
            limit = 1920 if index == 46 else 640 if index == 47 else 1440
            picture.thumbnail((limit, limit), Image.Resampling.LANCZOS)
            picture.save(target, "WEBP", quality=87 if index in (46, 47) else 83, method=6)
        with Image.open(target) as check:
            assert check.format == "WEBP"
            width, height = check.size
            check.load()
        manifest.append(dict(source=source.name, path=target.relative_to(root).as_posix(),
                             category=category, alt=alt, width=width, height=height,
                             ready=category != "مراجعة"))
(root / "image-inventory.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"Verified {len(manifest)} WebP images")
