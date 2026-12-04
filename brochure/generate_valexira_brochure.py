from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image
from reportlab.graphics import renderPDF
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.lib.colors import CMYKColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = Path(__file__).resolve().parent / "Valexira-A4-CMYK.pdf"
PAGE_W, PAGE_H = A4

INK = CMYKColor(0.95, 0.64, 0.34, 0.30)
BLUE = CMYKColor(1.00, 0.70, 0.34, 0.22)
GREEN = CMYKColor(0.55, 0.08, 0.38, 0.20)
CORAL = CMYKColor(0.00, 0.57, 0.65, 0.05)
PAPER = CMYKColor(0.02, 0.015, 0.045, 0.00)
WHITE = CMYKColor(0.00, 0.00, 0.00, 0.00)
MUTED = CMYKColor(0.17, 0.10, 0.10, 0.50)
PALE_GREEN = CMYKColor(0.10, 0.02, 0.08, 0.00)
LIGHT_GRAY = CMYKColor(0.04, 0.025, 0.025, 0.00)

FONT_DIR = Path("C:/Windows/Fonts")
pdfmetrics.registerFont(TTFont("Arial", str(FONT_DIR / "arial.ttf")))
pdfmetrics.registerFont(TTFont("Arial-Bold", str(FONT_DIR / "arialbd.ttf")))


def text(c, x, y, value, size=10, color=INK, font="Arial"):
    c.setFillColor(color)
    c.setFont(font, size)
    c.drawString(x, y, value)


def paragraph(c, x, y, value, width, size=10, leading=15, color=INK, font="Arial"):
    c.setFillColor(color)
    c.setFont(font, size)
    for line in simpleSplit(value, font, size, width):
        c.drawString(x, y, line)
        y -= leading
    return y


def brand(c, x, y, inverse=False):
    main = WHITE if inverse else INK
    sub = CORAL if inverse else GREEN
    c.setFillColor(CORAL)
    c.circle(x + 13, y + 13, 13, fill=1, stroke=0)
    c.setFillColor(GREEN)
    c.circle(x + 13, y + 13, 7, fill=1, stroke=0)
    text(c, x + 36, y + 15, "VALEXIRA", 15, main, "Arial-Bold")
    text(c, x + 37, y + 4, "D İ J İ T A L", 6.3, sub, "Arial-Bold")


def rounded_photo(c, image_path, x, y, width, height, radius=12):
    with Image.open(image_path) as image:
        image_width, image_height = image.size
    scale = max(width / image_width, height / image_height)
    draw_width, draw_height = image_width * scale, image_height * scale
    clip = c.beginPath()
    if radius:
        clip.roundRect(x, y, width, height, radius)
    else:
        clip.rect(x, y, width, height)
    c.saveState()
    c.clipPath(clip, stroke=0, fill=0)
    c.drawImage(
        str(image_path),
        x + (width - draw_width) / 2,
        y + (height - draw_height) / 2,
        width=draw_width,
        height=draw_height,
        preserveAspectRatio=True,
        mask=None,
    )
    c.restoreState()


def draw_wave(c, y_left, y_mid, y_right, color):
    p = c.beginPath()
    p.moveTo(0, y_left)
    p.curveTo(115, y_left - 50, 165, y_mid + 65, PAGE_W * 0.53, y_mid)
    p.curveTo(PAGE_W * 0.75, y_mid - 30, PAGE_W * 0.84, y_right - 40, PAGE_W, y_right)
    p.lineTo(PAGE_W, 0)
    p.lineTo(0, 0)
    p.close()
    c.setFillColor(color)
    c.drawPath(p, fill=1, stroke=0)


def dot_pattern(c, x, y, columns=8, rows=5, spacing=11, radius=1.5):
    c.setFillColor(LIGHT_GRAY)
    for row in range(rows):
        for column in range(columns):
            c.circle(x + column * spacing, y + row * spacing, radius, fill=1, stroke=0)


def draw_check(c, x, y):
    c.setStrokeColor(CORAL)
    c.setLineWidth(2.4)
    c.setLineCap(1)
    p = c.beginPath()
    p.moveTo(x, y)
    p.lineTo(x + 4, y - 4)
    p.lineTo(x + 11, y + 5)
    c.drawPath(p, stroke=1, fill=0)


def draw_front(c, photos):
    c.setFillColor(PAPER)
    c.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)
    rounded_photo(c, photos["store"], 0, 480, PAGE_W, PAGE_H - 480, 0)

    c.setFillColor(WHITE)
    c.roundRect(PAGE_W - 181, PAGE_H - 62, 144, 43, 8, fill=1, stroke=0)
    brand(c, PAGE_W - 174, PAGE_H - 58)

    c.setFillColor(WHITE)
    c.roundRect(24, 532, 310, 153, 12, fill=1, stroke=0)
    c.setFillColor(CORAL)
    badge = c.beginPath()
    badge.moveTo(38, PAGE_H)
    badge.lineTo(139, PAGE_H)
    badge.lineTo(139, PAGE_H - 85)
    badge.curveTo(139, PAGE_H - 111, 118, PAGE_H - 128, 88, PAGE_H - 128)
    badge.curveTo(58, PAGE_H - 128, 38, PAGE_H - 111, 38, PAGE_H - 85)
    badge.close()
    c.drawPath(badge, fill=1, stroke=0)
    text(c, 53, PAGE_H - 38, "TASARIM", 8, WHITE, "Arial-Bold")
    text(c, 51, PAGE_H - 64, "360°", 22, WHITE, "Arial-Bold")
    text(c, 50, PAGE_H - 81, "ÇÖZÜM", 8, WHITE, "Arial-Bold")

    text(c, 42, 658, "ZEYTİNBURNU  ·  İSTANBUL", 8, GREEN, "Arial-Bold")
    text(c, 39, 621, "Markanız", 34, BLUE, "Arial-Bold")
    text(c, 39, 583, "görünsün.", 34, GREEN, "Arial-Bold")
    c.setFillColor(CORAL)
    c.roundRect(42, 544, 190, 26, 4, fill=1, stroke=0)
    text(c, 52, 553, "TASARIM  ·  BASKI  ·  UYGULAMA", 8.2, WHITE, "Arial-Bold")

    draw_wave(c, 517, 522, 495, CORAL)
    draw_wave(c, 507, 512, 485, PAPER)

    dot_pattern(c, 48, 405, columns=7, rows=4, spacing=11)
    text(c, 39, 456, "FİKRİ ALIYOR,", 9, GREEN, "Arial-Bold")
    text(c, 38, 429, "baskıya taşıyoruz.", 19, BLUE, "Arial-Bold")
    paragraph(
        c,
        40,
        407,
        "Tasarım, üretim ve uygulama tek elde. Küçük tirajdan büyük ebatlı işlere kadar yanınızdayız.",
        250,
        size=8.8,
        leading=12,
        color=MUTED,
    )

    services = [
        "Branda, afiş ve geniş format baskı",
        "Vitrin, cam ve araç folyosu",
        "Kartvizit, broşür ve etiket",
        "Tabela, levha ve promosyon",
    ]
    for index, item in enumerate(services):
        row_y = 341 - index * 22
        draw_check(c, 43, row_y + 2)
        text(c, 62, row_y, item, 8.3, INK, "Arial-Bold")

    c.setFillColor(WHITE)
    c.roundRect(324, 348, 233, 137, 11, fill=1, stroke=0)
    rounded_photo(c, photos["print"], 330, 405, 221, 73, 8)
    rounded_photo(c, photos["glass"], 330, 354, 105, 44, 6)
    rounded_photo(c, photos["banner"], 442, 354, 109, 44, 6)
    text(c, 337, 410, "ÜRETİM", 6.4, WHITE, "Arial-Bold")
    text(c, 337, 359, "FOLYO", 6, WHITE, "Arial-Bold")
    text(c, 448, 359, "GENİŞ FORMAT", 5.7, WHITE, "Arial-Bold")

    c.setFillColor(PALE_GREEN)
    c.roundRect(39, 201, PAGE_W - 78, 62, 9, fill=1, stroke=0)
    text(c, 53, 245, "İHTİYACINIZA GÖRE, BAŞTAN SONA", 7.2, GREEN, "Arial-Bold")
    for i, (number, title) in enumerate(
        [("01", "Ölçü & fikir"), ("02", "Tasarım"), ("03", "Baskı"), ("04", "Uygulama")]
    ):
        x = 54 + i * 128
        text(c, x, 222, number, 8, CORAL, "Arial-Bold")
        text(c, x + 24, 222, title, 8.1, INK, "Arial-Bold")
        if i < 3:
            text(c, x + 103, 221, "›", 14, GREEN, "Arial-Bold")

    c.setFillColor(INK)
    c.rect(0, 0, PAGE_W, 170, fill=1, stroke=0)
    c.setFillColor(CORAL)
    wave = c.beginPath()
    wave.moveTo(0, 170)
    wave.curveTo(115, 192, 178, 145, 285, 160)
    wave.curveTo(389, 175, 470, 199, PAGE_W, 158)
    wave.lineTo(PAGE_W, 170)
    wave.close()
    c.drawPath(wave, fill=1, stroke=0)
    text(c, 39, 143, "İşinizi birlikte büyütelim.", 18, WHITE, "Arial-Bold")
    text(c, 40, 121, "Hızlı teklif ve bilgi için bize ulaşın.", 8.5, WHITE)

    c.setFillColor(CORAL)
    c.roundRect(PAGE_W - 186, 116, 148, 38, 6, fill=1, stroke=0)
    text(c, PAGE_W - 175, 130, "0542 741 29 94", 10.4, WHITE, "Arial-Bold")
    c.linkURL("https://wa.me/905427412994", (PAGE_W - 186, 116, PAGE_W - 38, 154), relative=0)
    text(c, 40, 83, "valexira.com", 9, WHITE, "Arial-Bold")
    text(c, 40, 63, "@valexira_dijital", 8, WHITE)
    text(c, 40, 35, "Maltepe Mah. · 2. Matbaacılar Sitesi · Zeytinburnu / İstanbul", 7, WHITE)
    c.linkURL("https://valexira.com/", (39, 77, 117, 96), relative=0)
    c.linkURL("https://www.instagram.com/valexira_dijital/", (39, 57, 147, 75), relative=0)
    c.showPage()


def draw_service_card(c, x, y, width, number, title, detail, accent):
    c.setFillColor(WHITE)
    c.roundRect(x, y, width, 59, 8, fill=1, stroke=0)
    c.setFillColor(accent)
    c.circle(x + 23, y + 38, 11, fill=1, stroke=0)
    text(c, x + 17, y + 35, number, 7.5, WHITE, "Arial-Bold")
    text(c, x + 43, y + 40, title, 8.5, INK, "Arial-Bold")
    paragraph(c, x + 43, y + 23, detail, width - 53, 7.4, 10, MUTED)


def draw_qr(c, value, x, y, size):
    c.setFillColor(WHITE)
    c.roundRect(x - 5, y - 5, size + 10, size + 10, 5, fill=1, stroke=0)
    widget = QrCodeWidget(value)
    x0, y0, x1, y1 = widget.getBounds()
    drawing = Drawing(
        size,
        size,
        transform=[size / (x1 - x0), 0, 0, size / (y1 - y0), 0, 0],
    )
    drawing.add(widget)
    renderPDF.draw(drawing, c, x, y)


def draw_back(c, photos):
    c.setFillColor(PAPER)
    c.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)
    c.setFillColor(INK)
    c.rect(0, PAGE_H - 205, PAGE_W, 205, fill=1, stroke=0)
    brand(c, 38, PAGE_H - 58, inverse=True)
    text(c, 39, PAGE_H - 98, "İHTİYACA UYGUN MALZEME. ÖZENLİ UYGULAMA.", 7.3, WHITE, "Arial-Bold")
    text(c, 38, PAGE_H - 135, "Üretir,", 26, WHITE, "Arial-Bold")
    text(c, 38, PAGE_H - 167, "markanıza değer katarız.", 23, WHITE, "Arial-Bold")
    rounded_photo(c, photos["banner"], 356, PAGE_H - 186, 200, 125, 9)
    c.setFillColor(CORAL)
    c.roundRect(399, PAGE_H - 204, 157, 30, 5, fill=1, stroke=0)
    text(c, 408, PAGE_H - 193, "TASARIMDAN TESLİME", 7.2, WHITE, "Arial-Bold")
    draw_wave(c, PAGE_H - 190, PAGE_H - 218, PAGE_H - 197, CORAL)
    draw_wave(c, PAGE_H - 200, PAGE_H - 228, PAGE_H - 207, PAPER)

    text(c, 39, PAGE_H - 251, "HER İŞE UYGUN BİR ÇÖZÜM", 7.5, GREEN, "Arial-Bold")
    text(c, 38, PAGE_H - 281, "Neler yapıyoruz?", 21, BLUE, "Arial-Bold")
    margin, gap = 38, 12
    card_width = (PAGE_W - 2 * margin - gap) / 2
    top = PAGE_H - 300
    services = [
        ("01", "GENİŞ FORMAT BASKI", "Branda, afiş, poster ve dış mekân baskıları.", GREEN),
        ("02", "FOLYO & CAM", "Vitrin, ofis ve araçlar için folyo çözümleri.", CORAL),
        ("03", "MATBAA", "Kartvizit, broşür, el ilanı, etiket ve sticker.", GREEN),
        ("04", "TABELA & LEVHA", "Yönlendirme, bilgilendirme ve görünürlük.", CORAL),
        ("05", "PROMOSYON", "Logolu tekstil ve tanıtım ürünleri.", GREEN),
        ("06", "GRAFİK TASARIM", "Kurumsal kimlikten baskıya hazır dosyaya.", CORAL),
    ]
    for i, (number, title, detail, accent) in enumerate(services):
        x = margin + (i % 2) * (card_width + gap)
        y = top - (i // 2) * 67
        draw_service_card(c, x, y, card_width, number, title, detail, accent)

    c.setFillColor(WHITE)
    c.roundRect(38, 342, PAGE_W - 76, 54, 8, fill=1, stroke=0)
    value_props = [
        ("ÖLÇÜYE GÖRE", "Projeye uygun çözüm"),
        ("ÖZENLİ ÜRETİM", "Baskıda temiz sonuç"),
        ("YERİNDE UYGULAMA", "İstanbul genelinde"),
    ]
    for i, (title, detail) in enumerate(value_props):
        x = 53 + i * 168
        c.setFillColor(CORAL if i == 1 else GREEN)
        c.circle(x + 6, 369, 6, fill=1, stroke=0)
        text(c, x + 19, 372, title, 7.1, INK, "Arial-Bold")
        text(c, x + 19, 357, detail, 7, MUTED)

    c.setFillColor(PALE_GREEN)
    c.roundRect(38, 253, PAGE_W - 76, 80, 9, fill=1, stroke=0)
    text(c, 51, 314, "İSTANBUL’DA YERİNDE HİZMET", 7.3, GREEN, "Arial-Bold")
    rounded_photo(c, photos["store"], 444, 261, 103, 60, 6)
    areas = [
        ("Zeytinburnu", "Bağcılar", "Bayrampaşa", "Fatih"),
        ("Bakırköy", "Esenler", "Aksaray", "İkitelli"),
    ]
    for row, labels in enumerate(areas):
        for col, label in enumerate(labels):
            x = 52 + col * 94
            y = 292 - row * 22
            c.setFillColor(CORAL if row == 0 and col == 0 else GREEN)
            c.circle(x + 3, y + 3, 2, fill=1, stroke=0)
            text(c, x + 11, y, label, 7.2, INK, "Arial-Bold")

    c.setFillColor(INK)
    c.rect(0, 0, PAGE_W, 236, fill=1, stroke=0)
    c.setFillColor(CORAL)
    c.rect(0, 231, PAGE_W, 5, fill=1, stroke=0)
    text(c, 39, 202, "Projeniz için bize ulaşın.", 17, WHITE, "Arial-Bold")
    text(c, 40, 181, "Teklif ve bilgi için arayın veya WhatsApp’tan yazın.", 8.1, WHITE)

    text(c, 39, 149, "TELEFON / WHATSAPP", 7, CORAL, "Arial-Bold")
    text(c, 39, 130, "0542 741 29 94", 12, WHITE, "Arial-Bold")
    c.linkURL("https://wa.me/905427412994", (38, 123, 194, 149), relative=0)
    text(c, 39, 104, "E-POSTA", 7, CORAL, "Arial-Bold")
    text(c, 39, 87, "valexiradijital@gmail.com", 8.5, WHITE)
    c.linkURL("mailto:valexiradijital@gmail.com", (38, 80, 232, 102), relative=0)
    text(c, 39, 60, "valexira.com  ·  @valexira_dijital", 7.8, WHITE, "Arial-Bold")
    c.linkURL("https://www.instagram.com/valexira_dijital/", (38, 54, 242, 73), relative=0)

    address_x = 302
    text(c, address_x, 149, "ADRESİMİZ", 7, CORAL, "Arial-Bold")
    paragraph(
        c,
        address_x,
        131,
        "Maltepe Mah. Litros Yolu Sk. 2. Matbaacılar Sitesi, B Blok, Kat: 5 No: 119, 34010 Zeytinburnu / İstanbul",
        171,
        7.5,
        10,
        WHITE,
    )
    c.linkURL(
        "https://maps.google.com/?q=Matbaac%C4%B1lar+Sitesi+Zeytinburnu+Istanbul",
        (address_x, 88, PAGE_W - 38, 148),
        relative=0,
    )
    draw_qr(c, "https://wa.me/905427412994", 493, 52, 48)
    text(c, 476, 38, "QR İLE YAZIN", 5.9, WHITE, "Arial-Bold")
    text(c, 39, 27, "VALEXIRA DİJİTAL  ·  TASARIM, BASKI VE UYGULAMA", 6.8, WHITE, "Arial-Bold")
    c.showPage()


def main():
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    sources = {
        "store": ROOT / "images" / "hizmetlerimiz-magaza.jpeg",
        "print": ROOT / "images" / "branda-baski-uretim.jpeg",
        "glass": ROOT / "images" / "one-way-vision.webp",
        "banner": ROOT / "images" / "branda-baski.webp",
    }

    with TemporaryDirectory() as temp_dir:
        photos = {}
        for name, source in sources.items():
            converted = Path(temp_dir) / f"{name}-cmyk.jpg"
            with Image.open(source) as image:
                image.convert("RGB").convert("CMYK").save(
                    converted, "JPEG", quality=94, subsampling=0
                )
            photos[name] = converted

        pdf = canvas.Canvas(str(OUTPUT), pagesize=A4, pageCompression=1)
        pdf.setTitle("Valexira Dijital - A4 Çift Yön Broşür")
        pdf.setAuthor("Valexira Dijital")
        pdf.setSubject("A4, iki sayfa, CMYK baskı broşürü")
        draw_front(pdf, photos)
        draw_back(pdf, photos)
        pdf.save()


if __name__ == "__main__":
    main()
