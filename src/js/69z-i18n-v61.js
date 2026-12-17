/* beta.61 translations (#25): the quote number label ("מס׳ 3") in the client card's quote list and in the open-quotes card
   is now its own <span>, so it is translated instead of staying Hebrew inside an English/Arabic line. */
(function(){var X={
"מס׳":{en:"No.",ar:"رقم",ru:"№",fr:"N°",es:"N.º"}
};Object.keys(X).forEach(function(k){if(!TX[k])TX[k]={};Object.keys(X[k]).forEach(function(l){if(!TX[k][l])TX[k][l]=X[k][l]})})})();
