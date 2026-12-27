/* payment confirmation to the client (payCfSheet / payBlock, src/js/67zze-paycf.js). The message itself stays Hebrew (like the quote reminder).
   "סגירה", "העתקת ההודעה", "💬 שליחה בוואטסאפ" and the no-phone line already exist in TX.
   The row button "💬 אישור" is NOT translated on purpose: after the build strips 💬 its key is the bare "אישור", which is also the OK button
   of every info() dialog, so a translation here would rename those too. Its aria-label below is translated, and the neighbour "🧾 לקבלה" is Hebrew-only as well. */
(function(){var X={
"אישור תשלום ללקוח":{en:"Payment confirmation to the client",ar:"تأكيد الدفع للعميل"},
"שליחת אישור תשלום ללקוח":{en:"Send a payment confirmation to the client",ar:"إرسال تأكيد الدفع للعميل"},
"ההעתקה נכשלה. אפשר לסמן את ההודעה ולהעתיק ידנית.":{en:"Copy failed. You can select the message and copy it by hand.",ar:"فشل النسخ. يمكنك تحديد الرسالة ونسخها يدويًا."},
"התשלום לא נמצא. ייתכן שנמחק.":{en:"Payment not found. It may have been deleted.",ar:"لم يتم العثور على الدفعة. ربما تم حذفها."}
};Object.keys(X).forEach(function(k){if(!TX[k])TX[k]={};Object.keys(X[k]).forEach(function(l){if(!TX[k][l])TX[k][l]=X[k][l]})})})();
