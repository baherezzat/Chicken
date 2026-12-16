import os, time, json, sys, logging
from pathlib import Path
from datetime import datetime
import requests
from PIL import Image, ImageDraw, ImageFont, ImageWin
import arabic_reshaper
from bidi.algorithm import get_display
import win32print, win32ui

BASE = "https://chicken.egyptfree13.workers.dev"
ROOT = Path(__file__).resolve().parent
CFG = ROOT / "printer-config.json"
WIDTH = 576
LOG_DIR = Path(os.environ.get("LOCALAPPDATA", str(ROOT))) / "BanfsagPrinter"
LOG_DIR.mkdir(parents=True, exist_ok=True)
logging.basicConfig(filename=LOG_DIR / "printer.log", level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s", encoding="utf-8")
log = logging.getLogger("banfsag-printer")

def setup():
    print("\nطيور البنفسج - برنامج الطباعة التلقائية")
    token = input("الصق مفتاح الطباعة الذي تم إعداده في Cloudflare: ").strip()
    if not token:
        print("لم يتم حفظ الإعدادات."); return
    printers = [p[2] for p in win32print.EnumPrinters(2)]
    printer = ""
    if printers:
        try:
            default = win32print.GetDefaultPrinter()
        except Exception:
            default = printers[0]
        print("الطابعة الافتراضية:", default)
        if input("استخدام هذه الطابعة؟ (Y/n): ").strip().lower() == "n":
            for i, name in enumerate(printers, 1): print(i, name)
            choice = int(input("رقم الطابعة: "))
            if choice < 1 or choice > len(printers):
                print("اختيار غير صحيح."); return
            printer = printers[choice - 1]
        else:
            printer = default
    else:
        print("لم يتم توصيل طابعة بعد. سيتم حفظ مفتاح الاتصال الآن.")
        print("بعد شراء الطابعة وتثبيت تعريفها، شغّل install.bat مرة أخرى واختر الطابعة.")
    CFG.write_text(json.dumps({"token":token,"printer":printer},ensure_ascii=False,indent=2),encoding="utf-8")
    log.info("Printer configuration saved; printer=%s", printer or "not configured")
    print("تم حفظ الإعدادات.")

def ar(s):
    return get_display(arabic_reshaper.reshape(str(s)))

def font(size,bold=False):
    choices=["C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
             "C:/Windows/Fonts/tahoma.ttf"]
    for f in choices:
        if Path(f).exists(): return ImageFont.truetype(f,size)
    return ImageFont.load_default()

def receipt(o):
    lines=[]
    lines += [("طيور البنفسج",32,True),("فاتورة طلب جديد",22,True),(o["orderId"],20,True)]
    dt=datetime.fromisoformat(o["createdAt"].replace("Z","+00:00")).astimezone()
    lines += [(dt.strftime("%Y-%m-%d  %H:%M"),17,False),("-"*34,18,False)]
    lines += [("العميل: "+o["name"],19,True),("الموبايل: "+o["phone"],18,False)]
    if o.get("address"): lines.append(("العنوان: "+o["address"],18,False))
    lines += [("طريقة الاستلام: "+o["method"],18,False),("-"*34,18,False),("المنتجات",22,True)]
    for it in o["items"]:
        lines.append((it["name"],19,True))
        lines.append((f'{it["qty"]:g} {it["unit"]} × {it["price"]:g} = {it["lineTotal"]:g} جنيه',18,False))
    lines += [("-"*34,18,False),("إجمالي المنتجات: "+str(o["subtotal"])+" جنيه",19,False),
              ("التوصيل: "+str(o["delivery"])+" جنيه",19,False),
              ("الإجمالي: "+str(o["total"])+" جنيه",25,True)]
    if o.get("prep"): lines.append(("التجهيز: "+o["prep"],17,False))
    if o.get("notes"): lines.append(("ملاحظات: "+o["notes"],17,False))
    lines += [("-"*34,18,False),("شكراً لثقتكم بنا",20,True)]
    expanded=[]
    measure=ImageDraw.Draw(Image.new("RGB",(1,1)))
    max_width=WIDTH-24
    for text,sz,bold in lines:
        f=font(sz,bold)
        words=str(text).split()
        current=""
        for word in words or [""]:
            candidate=(current+" "+word).strip()
            if current and measure.textbbox((0,0),ar(candidate),font=f)[2]>max_width:
                expanded.append((current,sz,bold))
                current=word
            else:
                current=candidate
        expanded.append((current,sz,bold))
    h=sum(sz+15 for _,sz,_ in expanded)+35
    im=Image.new("RGB",(WIDTH,h),"white"); d=ImageDraw.Draw(im); y=15
    for text,sz,bold in expanded:
        f=font(sz,bold); shown=ar(text)
        d.text((WIDTH-12,y),shown,font=f,fill="black",anchor="ra")
        y+=sz+15
    return im

def print_order(o, printer):
    im=receipt(o)
    dc=win32ui.CreateDC()
    try:
        dc.CreatePrinterDC(printer)
        dc.StartDoc("طيور البنفسج "+o["orderId"])
        dc.StartPage()
        dib=ImageWin.Dib(im)
        dib.draw(dc.GetHandleOutput(),(0,0,im.width,im.height))
        dc.EndPage()
        dc.EndDoc()
    finally:
        dc.DeleteDC()

def main():
    if "--setup" in sys.argv:
        setup()
        return
    if not CFG.exists():
        setup()
        return
    cfg=json.loads(CFG.read_text(encoding="utf-8"))
    token=cfg["token"]; printer=cfg.get("printer","")
    log.info("Printer agent started; printer=%s", printer or "not configured")
    print("بدأ استقبال الطلبات. اترك النافذة مفتوحة.")
    if not printer:
        print("لا توجد طابعة محددة بعد. سيستمر البرنامج في الانتظار؛ أعد الإعداد بعد توصيل الطابعة.")
    state_file = ROOT / "printed-orders.json"
    try:
        printed = set(json.loads(state_file.read_text(encoding="utf-8"))) if state_file.exists() else set()
    except Exception:
        printed = set()
    while True:
        try:
            r=requests.get(BASE+"/api/print/next",headers={"Authorization":"Bearer "+token},timeout=20)
            r.raise_for_status()
            orders=r.json().get("orders",[])
            for o in orders:
                order_id = o["orderId"]
                if order_id not in printed:
                    if not printer:
                        continue
                    log.info("Printing order %s", order_id)
                    print("طباعة", order_id)
                    print_order(o, printer)
                    printed.add(order_id)
                    state_file.write_text(json.dumps(sorted(printed),ensure_ascii=False,indent=2),encoding="utf-8")
                ack=requests.post(BASE+"/api/print/ack",headers={"Authorization":"Bearer "+token,"Content-Type":"application/json"},
                                 json={"orderIds":[order_id]},timeout=20)
                ack.raise_for_status()
                log.info("Acknowledged order %s", order_id)
                print("تم تأكيد الطلب المطبوع:", order_id)
        except requests.HTTPError as e:
            log.exception("HTTP error while polling or acknowledging orders")
            print("خطأ اتصال/صلاحية:",e)
        except Exception as e:
            log.exception("Printing cycle failed; will retry")
            print("تعذر الطباعة - سيعاد المحاولة:",e)
        time.sleep(5)

if __name__=="__main__":
    main()
