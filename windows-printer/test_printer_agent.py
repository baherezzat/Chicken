import unittest
from printer_agent import receipt

class ReceiptRenderingTests(unittest.TestCase):
    def test_receipt_renders_arabic_and_long_fields(self):
        order = {
            "orderId": "BV-20261216-0001",
            "createdAt": "2026-12-16T18:30:00Z",
            "name": "عميل تجريبي",
            "phone": "01012345678",
            "address": "شارع طويل جداً لاختبار التفاف السطور في الفاتورة الحرارية، مدينة نصر، القاهرة، الدور الثالث، شقة 12",
            "method": "توصيل",
            "items": [
                {"name": "فراخ بيضاء كاملة", "qty": 1.5, "unit": "كيلو", "price": 85, "lineTotal": 127.5}
            ],
            "subtotal": 127.5,
            "delivery": 25,
            "total": 152.5,
            "prep": "تقطيع 8 قطع",
            "notes": "طلب تجريبي لا يتم إرساله أو طباعته"
        }
        image = receipt(order)
        self.assertEqual(image.width, 576)
        self.assertGreater(image.height, 200)

if __name__ == "__main__":
    unittest.main()
