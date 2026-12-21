# إصلاح صفحة الحساب – Nabda Store

## سبب الخطأ

كانت الدالة `getMyOrders` في `server/queries/auth.js` تستدعي `db.order.findMany()` دون استيراد كائن قاعدة البيانات `db`، فظهر الخطأ:

`ReferenceError: db is not defined`

## الإصلاح

أُضيف الاستيراد التالي إلى أعلى الملف:

```js
import { db } from "@/server/db";
```

## لماذا هذا هو الاستيراد الصحيح؟

`server/db.js` هو نقطة الدخول المشتركة لعميل Prisma داخل التطبيق، ويستخدم `server-only` لمنع وصول كود قاعدة البيانات إلى مكونات المتصفح.

## التحقق

- `node --check server/queries/auth.js` نجح.
- `npm test` نجح: 15 اختباراً من 15.

## تطبيق الإصلاح يدوياً

افتح `server/queries/auth.js` وتأكد من وجود هذا السطر مع الاستيرادات في أعلى الملف:

```js
import { db } from "@/server/db";
```

احفظ الملف ثم أعد تشغيل `npm run dev`. لم يتطلب الإصلاح أي Migration أو تعديل لقاعدة البيانات.
