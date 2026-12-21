# إعداد Authorize.Net Sandbox في Nabda Store

> الدفع بالبطاقة يستخدم Authorize.Net Accept Hosted. Sandbox هو الوضع الافتراضي؛ يبقى الإنتاج معطّلاً حتى اجتياز اختبارات Sandbox.

هذا التكامل مخصص لاختبار Portfolio فقط. معاملات Sandbox لا تخصم أموالاً حقيقية.

## 1) استخراج مفاتيح Sandbox

1. افتح لوحة Sandbox: https://sandbox.authorize.net/
2. سجّل الدخول ببيانات حساب المطور الذي أنشأته.
3. اذهب إلى **Account → Settings → API Credentials & Keys**.
4. انسخ **API Login ID**.
5. أنشئ **New Transaction Key**، وأكمل تحقق PIN إذا طُلب منك، ثم احفظ المفتاح فوراً.
6. أنشئ **New Signature Key** واحفظ القيمة كاملة. تظهر عادةً كسلسلة Hex بطول 128 حرفاً.

لا ترسل هذه المفاتيح في المحادثة، ولا تضعها في React أو في متغير يبدأ بـ `NEXT_PUBLIC_`.

## 2) إعداد البيئة دون الكتابة فوق إعدادات قاعدة البيانات

المجلد الذي أرسلته سابقاً احتوى على ملف `.env` فيه بيانات اتصال Neon. لا تستبدل هذا الملف بملف المثال، ولا ترفعه إلى Git. احتفظ بقيم `DATABASE_URL` و`DIRECT_URL` الموجودة محلياً، وأنشئ ملفاً جديداً باسم `.env.local` بجانب `package.json` وضع فيه:

```dotenv
AUTHORIZE_NET_MODE=sandbox
AUTHORIZE_NET_MODE=sandbox
AUTHORIZE_NET_SANDBOX_API_LOGIN_ID="ضع_API_Login_ID_هنا"
AUTHORIZE_NET_SANDBOX_TRANSACTION_KEY="ضع_Transaction_Key_هنا"
AUTHORIZE_NET_SANDBOX_SIGNATURE_KEY="ضع_Signature_Key_هنا"
AUTHORIZE_NET_PRODUCTION_ENABLED=false
APP_URL="https://your-public-preview.example"
CRON_SECRET="ضع_قيمة_عشوائية_طويلة_هنا"
```

لتوليد قيمة عشوائية لـ `CRON_SECRET` من Terminal:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

تتطلب Authorize.Net عنواناً عاماً يمكن الوصول إليه لروابط العودة والإلغاء. استخدم نفق HTTPS في `APP_URL` للاختبار المحلي؛ يرفض المزود روابط localhost.

## 3) فحص المفاتيح وتحديث قاعدة البيانات

من مجلد المشروع شغّل:

```bash
npm install
npm run payments:check-credentials
npx prisma migrate deploy
npx prisma generate
npm run dev
```

أمر `payments:check-credentials` يرسل `authenticateTestRequest` إلى Sandbox للتأكد من مفاتيح Sandbox، ولا ينشئ عملية دفع ولا يخصم أموالاً.

## 4) تفعيل Webhook لتأكيد الطلب تلقائياً

حتى يتحول الطلب إلى `PAID` تلقائياً بعد نجاح الدفع، يجب أن يكون التطبيق متاحاً بعنوان HTTPS عام. يمكنك استخدام رابط نشر Preview أو نفق HTTPS للتطوير.

1. غيّر `APP_URL` في `.env.local` إلى عنوان HTTPS العام، مثال:

   ```dotenv
   APP_URL="https://your-public-preview.example"
   ```

2. أعد تشغيل خادم التطوير إذا غيّرت متغيرات البيئة.
3. نفّذ:

   ```bash
   npm run payments:webhook:register
   ```

ينشئ السكربت Webhook في حساب Sandbox أو يحدّث الموجود لنفس عنوان الموقع. لا يمكن استلام Webhook على `localhost`.

بعد الدفع، لا تعتبر صفحة العودة وحدها دليلاً على الدفع. ينتظر المتجر Webhook صحيح التوقيع، ثم يستعلم من Authorize.Net عن المعاملة ويتأكد من رقم الفاتورة والمبلغ قبل وضع `PAID`.

## 5) اختبار عملية الدفع

1. سجّل الدخول إلى Nabda Store.
2. أضف منتجاً إلى السلة.
3. افتح Checkout واختر **Credit / debit card**.
4. أكمل نموذج الدفع المستضاف لدى Authorize.Net.
5. استخدم رقم اختبار Visa أو Mastercard أدناه، مع تاريخ انتهاء مستقبلي وCVV تجريبي من 3 أرقام.

| البطاقة | رقم الاختبار |
|---|---|
| Visa | `4111111111111111` |
| Mastercard | `5424000000000015` |
| American Express | `370000000000002` |
| Discover | `6011000000000012` |

لمحاكاة رفض مصرفي عام، استخدم الرمز البريدي `46282` في نموذج الدفع. هذه بيانات Sandbox فقط ولا تصلح لبطاقات حقيقية.

**إعداد حساب Sandbox:** اترك Sandbox في وضع معالجة المعاملات المعتاد. لا تشغّل خيار **Test Mode** المنفصل داخل لوحة الحساب؛ توضح إرشادات Authorize.Net أن المعاملات في هذا الوضع لا تُحفظ وتعود بمعرّف معاملة `0`، ما يمنع التحقق عبر Webhook.

## 6) انتهاء حجوزات المخزون

يحتفظ Nabda Store بالمخزون لمدة 20 دقيقة أثناء انتظار دفع البطاقة. عند الإلغاء يتحرر الحجز مباشرةً. وللطلبات التي تُترك دون إكمال، استدعِ نقطة التنظيف كل 5 دقائق باستخدام:

```bash
curl -X POST "$APP_URL/api/cron/expire-payments" \
  -H "Authorization: Bearer $CRON_SECRET"
```

## 7) ما الذي لا يفعله Sandbox؟

- لا يخصم أموالاً حقيقية ولا يثبت أن متجراً استُخدم تجارياً.
- مفاتيح Sandbox منفصلة عن مفاتيح الإنتاج.
- استقبال مدفوعات فعلية يتطلب حساب تاجر Live مؤهلاً واتفاق تسوية بنكية.

## ملاحظات أمان وتسليم

- لا ترفع `.env` أو `.env.local` إلى Git ولا تشارك مفاتيح API.
- ملف ZIP المحدّث لا يحتوي على `.env` أو `node_modules` أو `.next` أو مجلد Prisma المولّد. احتفظ بملف `.env` المحلي الحالي حتى لا تفقد روابط Neon.
- لوحة الإدارة في المشروع الأصلي ما زالت بلا حماية دخول وصلاحيات Admin. لا تنشرها للعامة أو تسلّمها لعميل قبل إكمال الحماية.
