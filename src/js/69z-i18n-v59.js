/* beta.59 translations: follow-up reminder for quotes waiting 7+ days (qtFuHint / qtFuRow / qtFollow / qtDraw in src/js/67zzb-v49.js).
   The message to the client stays Hebrew (like the quote text). "סגירה", "העתקת ההודעה" and "💬 שליחה בוואטסאפ" already exist in TX.
   "נשלחה לפני" is followed by "N ימים" (translated by the phrase table), so each language reads "<this> 9 days". */
(function(){var X={
"הצעה אחת מחכה יותר משבוע – כדאי להזכיר ללקוח":{en:"One quote has been waiting over a week – worth reminding the client",ar:"عرض واحد ينتظر منذ أكثر من أسبوع – يُستحسن تذكير العميل",ru:"Одна смета ждёт больше недели – стоит напомнить клиенту",fr:"Un devis attend depuis plus d'une semaine – pensez à relancer le client",es:"Un presupuesto lleva más de una semana esperando – conviene recordárselo al cliente"},
"הצעות מחכות יותר משבוע – כדאי להזכיר ללקוח":{en:"quotes have been waiting over a week – worth reminding the clients",ar:"عروض تنتظر منذ أكثر من أسبوع – يُستحسن تذكير العملاء",ru:"смет ждут больше недели – стоит напомнить клиентам",fr:"devis attendent depuis plus d'une semaine – pensez à relancer les clients",es:"presupuestos llevan más de una semana esperando – conviene recordárselo a los clientes"},
"נשלחה לפני":{en:"Waiting",ar:"أُرسل قبل",ru:"Ждёт",fr:"Envoyé il y a",es:"Enviado hace"},
"💬 תזכורת":{en:"💬 Remind",ar:"💬 تذكير",ru:"💬 Напомнить",fr:"💬 Relancer",es:"💬 Recordar"},
"תזכורת נשלחה ב-":{en:"Reminder sent on ",ar:"أُرسل تذكير في ",ru:"Напоминание отправлено ",fr:"Relance envoyée le ",es:"Recordatorio enviado el "},
"💬 תזכורת ללקוח":{en:"💬 Remind the client",ar:"💬 تذكير العميل",ru:"💬 Напомнить клиенту",fr:"💬 Relancer le client",es:"💬 Recordar al cliente"},
"תזכורת על הצעת מחיר":{en:"Quote reminder",ar:"تذكير بعرض السعر",ru:"Напоминание о смете",fr:"Relance de devis",es:"Recordatorio de presupuesto"},
"אין טלפון ללקוח. אפשר להעתיק את ההודעה.":{en:"The client has no phone number. You can copy the message.",ar:"لا يوجد رقم هاتف للعميل. يمكنك نسخ الرسالة.",ru:"У клиента нет телефона. Можно скопировать сообщение.",fr:"Le client n'a pas de téléphone. Vous pouvez copier le message.",es:"El cliente no tiene teléfono. Puedes copiar el mensaje."},
"✓ התזכורת נרשמה":{en:"✓ Reminder recorded",ar:"✓ تم تسجيل التذكير",ru:"✓ Напоминание записано",fr:"✓ Relance enregistrée",es:"✓ Recordatorio registrado"},
"במצב צפייה בלבד אי אפשר לשלוח תזכורת.":{en:"In view-only mode you can't send a reminder.",ar:"في وضع العرض فقط لا يمكن إرسال تذكير.",ru:"В режиме только просмотра нельзя отправить напоминание.",fr:"En mode lecture seule, impossible d'envoyer une relance.",es:"En modo solo lectura no se puede enviar un recordatorio."}
};Object.keys(X).forEach(function(k){if(!TX[k])TX[k]={};Object.keys(X[k]).forEach(function(l){if(!TX[k][l])TX[k][l]=X[k][l]})})})();
