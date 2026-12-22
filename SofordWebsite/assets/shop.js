// Shared shopping controls. Product data stays in the published catalog.
const shopLabels = {
  removeItem:["Remove item","移除商品","Quitar producto","Remover produto","Retirer le produit","Artikel entfernen","Удалить товар","إزالة المنتج"],
  phoneHint:["Use + and 7–15 digits including country code.","请输入 + 和含国家代码的 7–15 位数字。","Usa + y 7–15 dígitos con prefijo de país.","Use + e 7–15 dígitos com o código do país.","Saisissez + et 7 à 15 chiffres avec indicatif pays.","+ und 7–15 Ziffern mit Landesvorwahl eingeben.","Введите + и 7–15 цифр с кодом страны.","أدخل + و7–15 رقمًا مع رمز البلد."],
  badFile:["Select a valid PNG image up to 512 KiB.","请选择不超过 512 KiB 的有效 PNG 图片。","Elige un PNG válido de hasta 512 KiB.","Escolha um PNG válido de até 512 KiB.","Choisissez un PNG valide de 512 Kio maximum.","Gültiges PNG bis 512 KiB wählen.","Выберите PNG размером до 512 КиБ.","اختر صورة PNG صالحة لا تتجاوز 512 كيلوبايت."],
  clearBasket:["Clear quote list","清空询价清单","Vaciar lista de cotización","Limpar lista de cotação","Vider la liste de devis","Anfrageliste leeren","Очистить список запроса","إفراغ قائمة طلب الأسعار"],
  clearDraft:["Remove {n} items and the inquiry draft, including any attachment?","确认清空 {n} 款商品及询价草稿（含附件）？","¿Eliminar {n} artículos y el borrador con sus adjuntos?","Remover {n} itens e o rascunho com anexos?","Supprimer {n} articles et le brouillon avec ses pièces jointes ?","{n} Artikel und Entwurf samt Anhang löschen?","Удалить позиции ({n}) и черновик с вложениями?","هل تريد حذف المنتجات ({n}) ومسودة الطلب مع المرفقات؟"],
  undoClear:["Restore quote list and draft","撤销清空，恢复清单与草稿","Restaurar lista y borrador","Restaurar lista e rascunho","Restaurer la liste et le brouillon","Liste und Entwurf wiederherstellen","Восстановить список и черновик","استعادة القائمة والمسودة"],
  stale:["Recovery window expired. Check the previous receipt before sending again.","恢复时限已过，请先核对上次回执再发送。","Recuperación vencida. Compruebe la recepción anterior.","Prazo expirado. Confira o recibo anterior.","Délai expiré. Vérifiez la réception précédente.","Frist abgelaufen. Vorherigen Eingang prüfen.","Срок истёк. Проверьте прошлый запрос.","انتهت المهلة. تحقق من الاستلام السابق."],
  offline:["Offline. Reconnect and check before retrying.","网络已断开，恢复连接后请先查询回执。","Sin conexión. Verifique antes de reintentar.","Sem conexão. Verifique antes de repetir.","Hors ligne. Vérifiez avant de réessayer.","Offline. Vor erneutem Senden prüfen.","Нет сети. Проверьте перед повтором.","لا يوجد اتصال. تحقق قبل إعادة المحاولة."],
  separate:["Start a separate inquiry","另发一笔新询价","Nueva consulta","Nova consulta","Nouvelle demande","Neue Anfrage","Новый запрос","استفسار جديد"],
  confirmWidth:["Confirm width","宽度待确认","Confirmar ancho","Confirmar largura","Largeur à confirmer","Breite bestätigen","Уточнить ширину","تأكيد العرض"],
  replace: ["Replace saved line with these details?","用当前明细替换清单中的同款商品？","¿Sustituir la línea guardada?","Substituir o item salvo?","Remplacer la ligne enregistrée ?","Gespeicherte Position ersetzen?","Заменить сохранённую позицию?","استبدال البند المحفوظ؟"],
  full: ["Not added. Remove a product first (limit 12).","未加入，请先移除一款商品（最多 12 款）。","No añadido. Elimine un producto (máx. 12).","Não adicionado. Remova um item (máx. 12).","Non ajouté. Retirez un article (max. 12).","Nicht hinzugefügt. Erst einen Artikel entfernen (max. 12).","Не добавлено. Удалите товар (макс. 12).","لم تتم الإضافة. احذف منتجًا أولاً (الحد 12)."],
  discard: ["Continue without image","不附图片继续","Continuar sin imagen","Continuar sem imagem","Continuer sans image","Ohne Bild fortfahren","Продолжить без фото","المتابعة دون صورة"],
  check: ["Check previous receipt","查询上次回执","Consultar recepción","Verificar recebimento","Vérifier la réception","Eingang prüfen","Проверить получение","تحقق من الاستلام"],
  unknown: ["Receipt not confirmed. Check email or retry unchanged.","尚未确认收件，请核对邮箱或按原内容重试。","Sin confirmar. Verifique el correo o reintente sin cambios.","Não confirmado. Confira o email ou tente sem alterações.","Non confirmé. Vérifiez le courriel ou réessayez sans modification.","Unbestätigt. E-Mail prüfen oder unverändert wiederholen.","Не подтверждено. Проверьте почту или повторите без изменений.","لم يتم التأكيد. راجع البريد أو أعد المحاولة دون تغيير."],
  includeNote: ["Include line notes","附上商品备注","Incluir notas","Incluir notas","Inclure les notes","Notizen einfügen","Добавить заметки","تضمين الملاحظات"],
  format: ["Use this format","请按此格式输入","Use este formato","Use este formato","Format attendu","Zahlenformat","Формат","التنسيق"],
  confirmLead:["On request","按单确认","A consultar","Sob consulta","Sur demande","Auf Anfrage","По запросу","عند الطلب"],
  printSpecs:["Print / save PDF","打印或保存 PDF","Imprimir / guardar PDF","Imprimir / salvar PDF","Imprimer / enregistrer en PDF","Drucken / PDF speichern","Печать / сохранить PDF","طباعة أو حفظ PDF"],
  evidence:["View document","查看资料","Ver documento","Ver documento","Voir le document","Dokument ansehen","Открыть документ","عرض المستند"],
  warranty:["Certification & warranty","认证与质保","Certificación y garantía","Certificação e garantia","Certification et garantie","Zertifizierung und Garantie","Сертификация и гарантия","الشهادات والضمان"],
  area:["Project area","项目面积","Área del proyecto","Área do projeto","Surface du projet","Projektfläche","Площадь проекта","مساحة المشروع"],
  applyArea:["Use order quantity","使用建议订购量","Aplicar cantidad","Aplicar quantidade","Appliquer la quantité","Menge übernehmen","Применить количество","اعتماد الكمية"],
  subtotal:["Goods estimate · freight excluded","预估货值 · 不含运费","Importe sin transporte","Valor sem frete","Estimation hors transport","Warenwert ohne Versand","Стоимость без доставки","تقدير دون الشحن"],
  rounded:["Rounded up to whole m² and minimum order","按整平方米向上取整，至少满足起订量","Redondeo al m² superior y pedido mínimo","Arredondado para cima, respeitando o mínimo","Arrondi au m² supérieur avec minimum de commande","Auf volle m² und Mindestmenge aufgerundet","Округление вверх до целых м² с учётом минимума","تقريب لأعلى بالمتر المربع مع مراعاة الحد الأدنى"],
  timing:["Confirm lead time by product and quantity","交期按产品和数量确认","Confirmar plazo según producto y cantidad","Confirmar prazo por produto e quantidade","Délai à confirmer selon produit et quantité","Lieferzeit je Produkt und Menge bestätigen","Срок зависит от товара и количества","تأكيد المدة حسب المنتج والكمية"],
  indicative:["Indicative price · confirm by quantity","参考价 · 按数量确认","Precio orientativo según cantidad","Preço indicativo conforme quantidade","Prix indicatif selon quantité","Richtpreis je nach Menge","Ориентир цены зависит от объёма","سعر تقديري حسب الكمية"],
  policy:["Sample policy · no bulk order","咨询样品政策 · 非大货订单","Consultar muestras","Consultar amostras","Demande d’échantillon","Musteranfrage","Запрос образца","طلب عينة"],
  reattach:["Reselect image","请重新选择图片","Reseleccionar imagen","Selecionar imagem novamente","Resélectionner l’image","Bild erneut wählen","Выберите фото снова","أعد اختيار الصورة"],
  reuse:["Use quote list details","沿用清单明细","Usar lista","Usar lista","Utiliser la liste","Liste übernehmen","Из списка","استخدام القائمة"],
  unavailable:["Unavailable","已失效","No disponible","Indisponível","Indisponible","Nicht verfügbar","Недоступно","غير متاح"],
  choose:["Choose again","重新选择","Elegir de nuevo","Escolher de novo","Choisir à nouveau","Neu wählen","Выберите снова","اختر مجددًا"],
  language:["Language","语言","Idioma","Idioma","Langue","Sprache","Язык","اللغة"],
  price:["Price","价格","Precio","Preço","Prix","Preis","Цена","السعر"],
  piece:["pc","件","ud.","un.","pc","Stk.","шт.","قطعة"],
  Length:["Length","长度","Longitud","Comprimento","Longueur","Länge","Длина","الطول"],
  Density:["Density","密度","Densidad","Densidade","Densité","Dichte","Плотность","الكثافة"],
  Gauge:["Gauge","针距","Galga","Calibre","Jauge","Teilung","Шаг","المقياس"],
  Backing:["Backing","底背","Base","Base","Support","Rücken","Основа","البطانة"],
  Hardness:["Hardness","硬度","Dureza","Dureza","Dureté","Härte","Твёрдость","الصلابة"],
  Feature:["Feature","特点","Característica","Característica","Caractéristique","Merkmal","Особенности","الميزة"],
  Certificate:["Certificate","证书","Certificado","Certificado","Certificat","Zertifikat","Сертификат","الشهادة"],
  Warranty:["Warranty","质保","Garantía","Garantia","Garantie","Garantie","Гарантия","الضمان"],
  Packing:["Packing","包装","Embalaje","Embalagem","Emballage","Verpackung","Упаковка","التعبئة"],
  fire:["Fire protection","防火","Protección contra incendios","Proteção contra incêndios","Protection incendie","Brandschutz","Огнезащита","الحماية من الحريق"],
  featured:["Selected models","精选型号","Modelos destacados","Modelos selecionados","Notre sélection","Ausgewählte Modelle","Подборка моделей","منتجات مختارة"],
  favorites:["Favorites","收藏","Favoritos","Favoritos","Favoris","Favoriten","Избранное","المفضلة"],
  preview:["Preview","预览","Vista previa","Prévia","Aperçu","Vorschau","Просмотр","معاينة"],
  list:["List","列表","Lista","Lista","Liste","Liste","Список","قائمة"],
  grid:["Grid","网格","Cuadrícula","Grade","Grille","Raster","Сетка","شبكة"],
  size:["Size","尺寸","Tamaño","Tamanho","Taille","Größe","Размер","المقاس"],
  min:["Minimum","下限","Mínimo","Mínimo","Minimum","Minimum","Минимум","الحد الأدنى"],
  history:["Clear history","清除历史","Borrar historial","Limpar histórico","Effacer l’historique","Verlauf löschen","Очистить историю","مسح السجل"],
  basket:["Quote list","询价清单","Cotización","Cotação","Devis","Anfrageliste","Заявка","طلب عرض"],
  note:["Note","备注","Nota","Nota","Note","Notiz","Примечание","ملاحظة"],
  phone:["Phone","电话","Teléfono","Telefone","Téléphone","Telefon","Телефон","الهاتف"],
  more:["Show more","展开全文","Ver más","Ver mais","Voir plus","Mehr anzeigen","Ещё","المزيد"],
  file:["Image","图片附件","Imagen","Imagem","Image","Bild","Изображение","صورة"],
  video:["Video","视频","Vídeo","Vídeo","Vidéo","Video","Видео","فيديو"],
  filter: ["Filters","筛选","Filtros","Filtros","Filtres","Filter","Фильтры","تصفية"],
  clear: ["Reset","重置","Restablecer","Limpar","Réinitialiser","Zurücksetzen","Сбросить","إعادة ضبط"],
  compare: ["Compare","对比","Comparar","Comparar","Comparer","Vergleichen","Сравнить","مقارنة"],
  recent: ["Recently viewed","最近浏览","Vistos recientemente","Vistos recentemente","Vus récemment","Zuletzt angesehen","Недавно просмотренные","شوهدت مؤخرًا"],
  contactJump:["Contact details","填写联系方式","Datos de contacto","Dados de contato","Coordonnées","Kontaktdaten","Контакты","بيانات الاتصال"],
  retryImage:["Retry photo","重新加载图片","Recargar foto","Recarregar foto","Recharger la photo","Foto neu laden","Загрузить фото","إعادة تحميل الصورة"],
  retry: ["Try again","重试","Reintentar","Tentar novamente","Réessayer","Erneut versuchen","Повторить","إعادة المحاولة"],
  close: ["Close","关闭","Cerrar","Fechar","Fermer","Schließen","Закрыть","إغلاق"],
  top: ["Back to top","返回顶部","Volver arriba","Voltar ao topo","Haut de page","Nach oben","Наверх","أعلى الصفحة"],
  specs: ["Specifications","规格","Especificaciones","Especificações","Caractéristiques","Technische Daten","Характеристики","المواصفات"],
  material: ["Material","材质","Material","Material","Matériau","Material","Материал","المادة"],
  color: ["Color","颜色","Color","Cor","Couleur","Farbe","Цвет","اللون"],
  use: ["Application","用途","Uso","Uso","Usage","Einsatz","Применение","الاستخدام"],
  max: ["Maximum","上限","Máximo","Máximo","Maximum","Maximal","Максимум","الحد الأقصى"],
  next: ["Next","下一张","Siguiente","Próxima","Suivante","Weiter","Далее","التالي"],
  prev: ["Previous","上一张","Anterior","Anterior","Précédente","Zurück","Назад","السابق"],
  results: ["Show results","查看结果","Ver resultados","Ver resultados","Voir les résultats","Ergebnisse anzeigen","Показать результаты","عرض النتائج"],
  updating: ["Updating…","更新中…","Actualizando…","Atualizando…","Mise à jour…","Aktualisieren…","Обновление…","جارٍ التحديث…"],
  undoRemove:["Undo removal","撤销移除","Deshacer eliminación","Desfazer remoção","Annuler le retrait","Entfernen rückgängig","Отменить удаление","تراجع عن الإزالة"],
  emptyBasket:["Your quote list is empty.","询价清单为空。","Tu lista está vacía.","Sua lista está vazia.","Votre liste est vide.","Ihre Liste ist leer.","Список пуст.","قائمة عروض الأسعار فارغة."],
  openChat:["Open WhatsApp","打开 WhatsApp","Abrir WhatsApp","Abrir WhatsApp","Ouvrir WhatsApp","WhatsApp öffnen","Открыть WhatsApp","فتح WhatsApp"],
  copyText:["Copy message","复制消息","Copiar mensaje","Copiar mensagem","Copier le message","Text kopieren","Копировать текст","نسخ الرسالة"],
  copied:["Copied","已复制","Copiado","Copiado","Copié","Kopiert","Скопировано","تم النسخ"],
  manualCopy:["Select and copy the text","请手动复制选中的内容","Selecciona y copia el texto","Selecione e copie o texto","Sélectionnez et copiez le texte","Text auswählen und kopieren","Выделите и скопируйте текст","حدد النص وانسخه"],
};
function label(key) {
  return shopLabels[key][SOFORD_LANGS.findIndex(l => l.id === document.documentElement.lang)] || shopLabels[key][0];
}
function saved(key, fallback) {
  try { return JSON.parse(sessionStorage.getItem("soford." + key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try {
    if (value === null) sessionStorage.removeItem("soford." + key);
    else sessionStorage.setItem("soford." + key, JSON.stringify(value));
  } catch { /* Storage is optional. */ }
}
let favorites = saved("favorites",[]);
let basket = saved("basket",[]);
const recentIds = saved("recent", []);
let selection = saved("compare", []);
let summary = null;
let currentDetail;
const groupInfo = id => summary?.groups.find(g => g.id === id);
function groupPrice(id, items) {
  const group = groupInfo(id);
  if (!group) return fromPrice(items);
  return group.price > 0 && /^[A-Z]{3}$/.test(group.currency) && group.unit ?
    money(group.price, group.currency) + " / " + unitLabel(group.unit) : "";
}
function modal(content, title, kind = "") {
  const previous = document.activeElement;
  const box = document.createElement("dialog");
  box.className = "shop-dialog " + kind;
  box.setAttribute("aria-label", title);
  box.innerHTML = '<button class="dismiss" aria-label="' + label("close") + '">×</button>';
  if (typeof content === "string") box.insertAdjacentHTML("beforeend", content);
  else box.append(content);
  document.body.append(box);
  box.querySelector(".dismiss").onclick = () => box.close();
  box.onclick = e => {
    const rect = box.getBoundingClientRect();
    if (e.target === box && (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom))
      box.querySelector(".dismiss").click();
  };
  box.addEventListener("close", () => {
    box.remove();
    // The native close event is queued. Don't steal focus from a newer action.
    if (previous?.isConnected && document.activeElement === document.body && !document.querySelector("dialog[open]"))
      previous.focus({preventScroll:true});
  });
  box.showModal();
  return box;
}

// Keep a single mobile action row. Only observe controls intersecting its footprint.
function mobileActions(bar) {
  const dock=document.querySelector(".dock"), top=document.querySelector(".to-top");
  const catalog=document.body.dataset.page==="catalog";
  const mobile=matchMedia(catalog ? "(max-width:1024px)" : "(max-width:820px)");
  const targets=[
    ".image-retry",".card-tools",".card-actions",".pick",".form-actions",".pd-actions",".progress",
    "[data-more] button",".site-footer a",".toolbar button",".filter-open",
    ".area-tool button",".pd-thumbs",".segments",".form input",".form select",".form textarea",
    ".form button",".hero-actions",".faq summary",".inline-compare"
  ].join(",");
  const blocked=new Set();
  let observer, height=0, viewportHeight=0;
  const observe=node=>{
    if(node.nodeType!==1 || !observer || node.closest("dialog,.dock")) return;
    if(node.matches(targets)) observer.observe(node);
    node.querySelectorAll(targets).forEach(el=>{ if(!el.closest("dialog,.dock")) observer.observe(el); });
  };
  const layout=()=>{
    // Keep the reserved space stable while the soft keyboard hides the row.
    if (mobile.matches && document.body.classList.contains("typing")) return;
    const size=mobile.matches ? dock.offsetHeight : 0;
    if(size===height && viewportHeight===innerHeight) return;
    height=size;
    viewportHeight=innerHeight;
    document.documentElement.style.setProperty("--dock-height",height+"px");
    observer?.disconnect();
    observer=null;
    blocked.clear();
    dock.classList.remove("yield-space");
    if(!height || getComputedStyle(dock).position!=="fixed") return;
    observer=new IntersectionObserver((entries,current)=>{
      if(current!==observer) return;
      for(const entry of entries) {
        if(entry.isIntersecting && entry.target.isConnected) blocked.add(entry.target);
        else blocked.delete(entry.target);
      }
      dock.classList.toggle("yield-space",blocked.size>0);
    },{rootMargin:"-"+Math.max(0,innerHeight-height-2)+"px 0px 0px 0px"});
    observe(document.body);
  };
  const place=()=>{
    const host=mobile.matches ? dock : document.body;
    if(catalog) {
      if(mobile.matches) host.prepend(bar);
      else document.querySelector(".filters .search").after(bar);
    }
    if(!bar.isConnected) host.append(bar);
    host.append(top);
    layout();
  };
  mobile.addEventListener("change",place);
  place();
  new ResizeObserver(layout).observe(dock);
  addEventListener("resize",layout);
  new MutationObserver(records=>{
    if(!observer) return;
    for(const record of records) {
      record.addedNodes.forEach(observe);
      for(const node of record.removedNodes) {
        if(node.nodeType!==1 || node.isConnected) continue;
        if(node.matches(targets)) observer.unobserve(node);
        node.querySelectorAll(targets).forEach(el=>observer.unobserve(el));
      }
    }
    for(const el of blocked) if(!el.isConnected) blocked.delete(el);
    dock.classList.toggle("yield-space",blocked.size>0);
  }).observe(document.body,{childList:true,subtree:true});
}

function siteControls() {
  document.documentElement.classList.toggle("light-catalog",lightCatalog());
  const top = document.createElement("button");
  top.className = "to-top";
  top.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12l8-8 8 8M12 4v16"/></svg>';
  let focusFrame;
  const viewport = () => {
    const vv=window.visualViewport;
    const height=vv?.height || innerHeight, top=vv?.offsetTop || 0;
    const style=document.documentElement.style;
    style.setProperty("--available",height+"px");
    style.setProperty("--visible-top",top+"px");
    style.setProperty("--keyboard-gap",Math.max(0,innerHeight-top-height)+"px");
    document.body.classList.toggle("typing", matchMedia("(pointer:coarse), (max-width:820px)").matches &&
      !!document.activeElement?.matches("input:not([type=checkbox]):not([type=radio]),textarea"));
    cancelAnimationFrame(focusFrame);
    focusFrame=requestAnimationFrame(()=>{
      const field=document.activeElement;
      if (!field?.matches(".form input:not([type=radio]),.form textarea,.form select,.chat-preview textarea")) return;
      const panel=field.closest(".inquiry-scroll,.chat-body");
      const bounds=panel?.getBoundingClientRect();
      const upper=Math.max(top,bounds?.top ?? document.querySelector(".site-header").getBoundingClientRect().bottom)+10;
      const lower=Math.min(top+height,bounds?.bottom ?? Infinity)-10;
      const rect=field.getBoundingClientRect();
      if(rect.height>lower-upper || !rect.height) return;
      const delta=rect.top<upper || rect.bottom>lower ? (rect.top+rect.bottom-upper-lower)/2 : 0;
      if(Math.abs(delta)>1) (panel || window).scrollBy({top:delta,behavior:"instant"});
    });
  };
  window.visualViewport?.addEventListener("resize",viewport);
  window.visualViewport?.addEventListener("scroll",viewport);
  window.addEventListener("resize",viewport);
  document.addEventListener("focusin",viewport);
  document.addEventListener("focusout",()=>requestAnimationFrame(viewport));
  viewport();
  top.setAttribute("aria-label", label("top"));
  top.onclick = () => window.scrollTo({top: 0});
  document.body.append(top);
  const update = () => {
    const hidden = scrollY < innerHeight;
    if (top.hidden !== hidden) top.hidden = hidden;
  };
  update();
  let idle;
  addEventListener("scroll", () => {
    update();
    if (!top.closest(".dock") || top.hidden) return;
    top.classList.add("scrolling");
    clearTimeout(idle);
    idle=setTimeout(()=>top.classList.remove("scrolling"),180);
  }, { passive: true });
  const compact = matchMedia("(max-width: 600px)");
  const language = document.querySelector(".lang-switch select");
  language.setAttribute("aria-label",label("language"));
  language.addEventListener("change", () => {
    const target = new URL(location.href);
    target.searchParams.set("lang",language.value);
    save("languagePosition",{url:target.href, y:scrollY, shown:history.state?.shown});
  },true);
  const position = saved("languagePosition",null);
  save("languagePosition",null);
  if (position?.url === location.href) history.replaceState({y:position.y,shown:position.shown,languageChange:true},"");
  const updateLanguage = () => {
    for (const option of language.options) {
      const full = SOFORD_LANGS.find(l=>l.id===option.value).label;
      option.textContent = compact.matches ? option.value.toUpperCase() : full;
      option.setAttribute("aria-label",full);
    }
  };
  updateLanguage();
  compact.addEventListener("change",updateLanguage);
  const shade = document.createElement("div");
  shade.className = "nav-shade";
  shade.hidden = true;
  document.body.append(shade);
  const blocked = new Set();
  const syncMenu = () => {
    const open = nav.classList.contains("open");
    shade.hidden = !open;
    if (open) {
      for (const el of document.body.children) {
        if (el === shade || el.contains(nav) || el.inert || el.matches("script,style,link")) continue;
        el.inert = true;
        blocked.add(el);
      }
    } else {
      for (const el of blocked) el.inert = false;
      blocked.clear();
    }
  };
  new MutationObserver(syncMenu).observe(nav,{attributes:true,attributeFilter:["class"]});
  syncMenu();
  shade.onclick = () => setNavigation(false,true);
  const products = nav.querySelector(".nav-products");
  const wrap = nav.closest(".wrap");
  const align = () => {
    const frame = wrap.getBoundingClientRect(), trigger = products.getBoundingClientRect();
    const start = getComputedStyle(nav).direction === "rtl" ? frame.right-trigger.right : trigger.left-frame.left;
    products.style.setProperty("--menu-start", (start-16)+"px");
  };
  const observer = new ResizeObserver(align);
  for (const el of [wrap, ...wrap.children]) observer.observe(el);
  products.addEventListener("pointerenter", () => {
    products.classList.remove("dismissed");
    align();
  });
  products.addEventListener("focusin", () => products.classList.remove("dismissed"));
  products.addEventListener("keydown", e => {
    if (e.key !== "ArrowDown" || e.target !== products.querySelector("a")) return;
    e.preventDefault();
    products.classList.remove("dismissed");
    products.querySelector(".mega a")?.focus();
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
    if (nav.classList.contains("open")) setNavigation(false,true);
    else if (products.matches(":hover, :focus-within")) {
      if (products.contains(document.activeElement)) products.querySelector("a").focus({preventScroll:true});
      products.classList.add("dismissed");
    }
  });
  document.addEventListener("click", e => {
    if (nav.classList.contains("open") && !nav.contains(e.target) && !toggle.contains(e.target)) setNavigation(false);
  });
  matchMedia("(max-width: 820px)").addEventListener("change", () => setNavigation(false));
  document.addEventListener("error", e => {
    const img = e.target;
    if (img instanceof HTMLImageElement && !img.dataset.failed) {
      const original=safeHttpUrl(img.dataset.fallback);
      if (original && img.src!==original) {
        // Try a smaller CDN variant once before downloading a full PNG on a card.
        const small=thumbUrl(original,200);
        if(img.matches(".card-img > img:first-child") && /\.png$/i.test(original)
          && small!==original && img.src!==small && !img.dataset.smallRetry) {
          img.dataset.smallRetry="1";
          img.src=small;
          return;
        }
        img.src=original;
        return;
      }
      img.dataset.failed = "1";
      if (img.matches(".card-img > img:first-child") && img.dataset.fallback) {
        const card=img.closest(".card");
        const retry=document.createElement("button");
        retry.type="button";
        retry.className="image-retry";
        retry.textContent=label("retryImage");
        retry.onclick=()=>{
          retry.remove();
          delete img.dataset.failed;
          delete img.dataset.smallRetry;
          img.src=thumbUrl(img.dataset.fallback,catalogImageWidth());
          card.querySelector(".card-open").focus({preventScroll:true});
        };
        card.append(retry);
      }
      img.src = "assets/logo.png";
    }
  }, true);
}

function filterControls(onReset) {
  const filters = document.querySelector(".filters");
  const panel = document.createElement("div");
  panel.className = "filter-panel";
  panel.append(...Array.from(filters.children).slice(1));
  for (const [key, title] of Object.entries({material:label("material"),color:label("color"),use:label("use"),size:label("size"),min:label("min")+" · "+label("price"),
    moq:label("max")+" · MOQ",price:label("max")+" · "+label("price")})) {
    const numeric = ["min","moq","price"].includes(key);
    panel.insertAdjacentHTML("beforeend", `<label>${escapeHtml(title)}<input data-facet="${key}" type="${numeric ? "number" : "search"}" ${numeric ? 'min="0" step="any"' : 'maxlength="80"'}></label>`);
  }
  const bases = summary?.bases || [...new Set(PRODUCTS.map(p=>p.currency+"/"+p.unit))];
  panel.querySelector("[data-facet=min]").parentElement.insertAdjacentHTML("beforebegin",
    '<label>'+escapeHtml(label("price"))+' / MOQ<select data-facet="basis"><option value="">—</option>'+
    bases.map(v=>'<option>'+escapeHtml(v)+'</option>').join("")+'</select></label>');
  const reset = document.createElement("button");
  reset.className = "btn btn-line";
  reset.textContent = label("clear");
  reset.onclick = onReset;
  panel.append(reset);
  const open = document.createElement("button");
  open.className = "btn btn-dark filter-open";
  open.setAttribute("aria-haspopup","dialog");
  open.textContent = label("filter");
  filters.append(open, panel);
  const done = document.createElement("button");
  done.className = "btn btn-primary filter-done";
  done.setAttribute("aria-live","polite");
  panel.append(done);
  let box;
  open.onclick = () => {
    box = modal(panel, label("filter"), "filter-sheet");
    const header = document.createElement("header");
    const title = document.createElement("h2");
    title.textContent = label("filter");
    header.append(title,box.querySelector(".dismiss"));
    box.prepend(header);
    const footer = document.createElement("footer");
    footer.append(reset,done);
    box.append(footer);
    header.querySelector(".dismiss").focus({preventScroll:true});
    box.addEventListener("close", () => {
      panel.append(reset,done);
      filters.append(panel);
      if (open.getClientRects().length) open.focus({preventScroll:true});
    });
  };
  matchMedia("(max-width: 1024px)").addEventListener("change", () => box?.close());
  return panel;
}

// New pages inherit the selection without revisiting earlier cards.
function comparisonState(id) {
  return selection.includes(id) ? "checked" : selection.length >= 4 ? "disabled" : "";
}

function updateComparison() {
  const bar = document.querySelector(".compare-bar");
  if (!bar) return;
  bar.hidden = !selection.length;
  bar.firstChild.textContent = label("compare")+" · "+selection.length+"/4";
  document.querySelectorAll("[data-pick]").forEach(input => {
    const state = comparisonState(input.closest(".card").dataset.id);
    if (input.checked !== (state==="checked")) input.checked = state==="checked";
    if (input.disabled !== (state==="disabled")) input.disabled = state==="disabled";
  });
  save("compare",selection);
}

function compareProducts() {
  const products = selection.map(id => byId.get(id)).filter(Boolean);
  const row = (name, cell) => "<tr><th>"+escapeHtml(name)+"</th>"+products.map(p=>"<td>"+cell(p)+"</td>").join("")+"</tr>";
  const textRow = (name, get) => row(name,p => escapeHtml(get(p) || "—"));
  const table = row(t("form.product","Product"), p =>
    `<a href="product.html?id=${encodeURIComponent(p.id)}"><img data-fallback="${escapeHtml(p.images[0])}" src="${escapeHtml(thumbUrl(p.images[0],200))}" alt="" decoding="async" referrerpolicy="no-referrer">${escapeHtml(p.title)}</a>
    <button data-remove="${escapeHtml(p.id)}" aria-label="${escapeHtml(t("catalog.remove","Remove"))}">×</button>`) +
    textRow(t("catalog.thickness","Thickness"),productThickRaw) +
    textRow(label("material"),p=>spec(p,"Material")) +
    textRow(label("color"),p=>spec(p,"Color")) +
    (SITE.showPrices ? textRow(label("price"),p=>priced(p)?priceText(p)+" / "+unitLabel(p.unit):priceText(p)) : "") +
    textRow("MOQ",p=>p.moq+" "+unitLabel(p.unit)) +
    textRow(t("pd.lead","Lead time"),p=>leadTimeText(p)+(p.leadTimeDays>0?" "+t("pd.days","days"):""));
  const box = modal(`<h2>${label("compare")}</h2><div class="compare-scroll" tabindex="0"><table>${table}</table></div><button class="btn btn-primary">${escapeHtml(t("pd.quote","Request a quote"))}</button>`,label("compare"),"comparison");
  box.querySelectorAll("[data-remove]").forEach(btn => btn.onclick = () => {
    selection = selection.filter(id=>id!==btn.dataset.remove);
    updateComparison();
    box.close();
    if (selection.length) compareProducts();
  });
  box.querySelector(".btn-primary").onclick = () => { box.close(); quickInquiry(products,false); };
}

// Preserve the form (including its FileList) across clear/undo and keep all
// controls inside it so native validation and keyboard submission still work.
function layoutInquiry(box,form) {
  const head=document.createElement("div");
  head.className="inquiry-heading";
  const title=box.querySelector(":scope > h2") || form.querySelector(".pd-form-head h3");
  head.append(title,box.querySelector(".dismiss"));
  form.querySelector(".pd-form-head").remove();
  const body=document.createElement("div");
  body.className="inquiry-scroll";
  const actions=form.querySelector(".form-actions");
  for(const child of [...box.children]) if(child!==form) body.append(child);
  for(const child of [...form.children]) if(child!==actions) body.append(child);
  body.append(actions.querySelector(".form-note"));
  form.prepend(body);
  const jump=body.querySelector(".jump-contact");
  if(jump) {
    actions.before(jump);
    const editor=body.querySelector(".quote-lines");
    const positionJump=()=>{
      jump.hidden=editor.querySelectorAll(".basket-row").length<2 ||
        (body.scrollTop>0 && editor.getBoundingClientRect().bottom<=body.getBoundingClientRect().bottom);
    };
    body.addEventListener("scroll",positionJump,{passive:true});
    jump.addEventListener("click",positionJump);
  }
  box.prepend(head);
  box.classList.add("inquiry-dialog");
  head.querySelector(".dismiss").focus({preventScroll:true});
}

function quickInquiry(products,sample) {
  const first = products[0];
  const multiple = products.length > 1;
  const product = multiple ? {title:products.map(p=>p.id).join(", ")} : first;
  const title = sample ? t("pd.sample","Ask for a sample") : t("pd.quote","Request a quote");
  const box = modal(inquiryPanel(product),title,"quick");
  const form = box.querySelector("form");
  const head = form.querySelector(".pd-form-head");
  head.querySelector("h3").textContent = title;
  form.dataset.intent = sample ? "sample" : "quote";
  form.dataset.draft = "quick-"+form.dataset.intent+"-"+products.map(p=>p.id).join(",");
  form.quoteProducts = products;
  bindInquiryForm(form,multiple ? null : first);
  layoutInquiry(box,form);
  box.addEventListener("cancel",e=>{if(form.getAttribute("aria-busy")==="true") e.preventDefault();});
}

function bindDraft(form, product) {
  const key = "draft:"+(form.dataset.draft || document.body.dataset.page+"-"+(product?.id || "general"));
  const fields = ["name","company","email","country","phone","quantity","message","buyerType"];
  const draft = saved(key,{});
  if (draft.category && form.elements.product.tagName === "SELECT" && !product) {
    const index = CATEGORIES.findIndex(c => c.id === draft.category);
    if (index >= 0) form.elements.product.selectedIndex = index + 1;
  }
  for (const name of fields) {
    if (typeof draft[name] === "string" && form.elements[name]) form.elements[name].value = draft[name];
  }
  if (draft.intent === "sample" && form.dataset.intent !== "sample") form.elements.message.value = "";
  if (form.dataset.intent === "sample" && form.querySelector("h3")) form.querySelector("h3").textContent = t("pd.sample","Ask for a sample");
  form.querySelectorAll(".field > label").forEach(el=>{
    const input = el.nextElementSibling;
    if (!input?.name) return;
    if (input.id) return;
    input.id = (form.closest("dialog") ? "quick-" : "field-")+input.name;
    el.htmlFor = input.id;
  });
  const persist = () => {
    const data = {intent:form.dataset.intent};
    if (!product && form.elements.product.tagName === "SELECT")
      data.category = CATEGORIES[form.elements.product.selectedIndex-1]?.id;
    for (const name of fields) if (form.elements[name]) data[name] = form.elements[name].value;
    save(key,data);
  };
  form.addEventListener("input",persist);
  form.addEventListener("change",persist);
  return () => save(key,null);
}

function shopping() {
  const id = new URLSearchParams(location.search).get("id");
  if (!lightCatalog() && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    document.addEventListener("pointerover",e=>{
      const area = e.target.closest(".card-img");
      if (!area || area.children.length > 1 || area.querySelector("[data-failed],[data-card-src]")) return;
      const second = byId.get(area.closest(".card").dataset.id)?.images[1];
      if (!second) return;
      const img = new Image();
      img.alt = "";
      img.referrerPolicy = "no-referrer";
      img.onload = () => { if (!img.dataset.failed) img.classList.add("ready"); };
      area.append(img);
      img.dataset.fallback=second;img.src = thumbUrl(second,cardImageWidth());
    });
  }
  if (document.body.dataset.page === "product" && byId.has(id)) {
    save("recent",[id,...recentIds.filter(x=>x!==id)].slice(0,4));
  }
  const recent = recentIds.filter(x=>x!==id).map(x=>byId.get(x)).filter(Boolean);
  if (recent.length && document.body.dataset.page !== "home") {
    document.querySelector("main").insertAdjacentHTML("beforeend",`<section class="wrap recent"><h2>${label("recent")}</h2><div class="grid">${recent.map(p=>cardHtml(p)).join("")}</div></section>`);
  }
  selection = selection.filter(id=>byId.has(id));
  collectionTools();
  const bar = document.createElement("div");
  bar.className = "compare-bar";
  bar.innerHTML = '<button></button><button aria-label="'+label("clear")+'">×</button>';
  bar.firstChild.onclick = compareProducts;
  bar.lastChild.onclick = () => {selection = [];updateComparison();};
  const actions=document.querySelector(".pd-info .pd-actions");
  if(actions) {
    bar.classList.add("inline-compare");
    actions.parentElement.append(bar);
  } else if(document.querySelector(".hero-categories")) {
    bar.classList.add("inline-compare");
    document.querySelector(".hero-categories").after(bar);
  }
  document.addEventListener("click",e=>{
    if(e.target.closest("[data-open-compare]")) compareProducts();
  });
  mobileActions(bar);
  updateComparison();
  document.addEventListener("change",e=>{
    if (!e.target.matches("[data-pick]")) return;
    const id = e.target.closest(".card").dataset.id;
    selection = e.target.checked ? [...selection,id].slice(0,4) : selection.filter(x=>x!==id);
    updateComparison();
  });
  document.addEventListener("click",e=>{
    const a = e.target.closest(".card-actions a");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const item = byId.get(a.closest(".card").dataset.id);
    if (!item) return;
    e.preventDefault();
    quickInquiry([item],!a.classList.contains("quote"));
  });
  addEventListener("pageshow",e=>{
    if (e.persisted) {
      const ids = saved("compare",[]);
      const latest = saved("recent",[]);
      if (ids.some(x=>!byId.has(x)) || latest.join() !== recentIds.join()) {
        location.reload();
        return;
      }
      selection = ids;
      updateComparison();
    }
  });
}

function gallery(root,p) {
  const main = root.querySelector(".pd-main");
  const thumbs = [...root.querySelectorAll(".pd-thumbs button")];
  let index = 0;
  let viewer;
  function switchPhoto(img) {
    const src = p.images[index];
    if (img.getAttribute("src") === src) return;
    img.classList.remove("photo-changed");
    // Keep the native image request and only animate a completed replacement.
    img.onload = img.hasAttribute("src") ? () => {
      img.onload = null;
      if (img.complete && img.naturalWidth && !img.dataset.failed && img.getAttribute("src") === src)
        img.classList.add("photo-changed");
    } : null;
    img.src = src;
  }
  function show(i) {
    index = (i+thumbs.length)%thumbs.length;
    thumbs.forEach((btn,n)=>{
      btn.setAttribute("aria-current",String(n===index));
      btn.setAttribute("aria-label",(n+1)+" / "+thumbs.length);
    });
    for (const container of [main,viewer].filter(Boolean)) {
      const img = container.querySelector("img");
      delete img.dataset.failed;
      switchPhoto(img);
      img.classList.remove("magnified");
      const zoom = container.querySelector(".zoom-toggle");
      if (zoom) {
        zoom.textContent="+";
        zoom.setAttribute("aria-pressed","false");
        img.parentElement.scrollTo(0,0);
      }
      const counter = container.querySelector("output");
      if (counter) counter.textContent = (index+1)+" / "+thumbs.length;
    }
    const thumb = thumbs[index];
    const strip = thumb.parentElement;
    strip.scrollLeft += thumb.getBoundingClientRect().left-strip.getBoundingClientRect().left-(strip.clientWidth-thumb.clientWidth)/2;
  }
  function controls(el) {
    if (thumbs.length < 2) return;
    el.insertAdjacentHTML("beforeend",`<output></output><button class="prev" aria-label="${label("prev")}">‹</button><button class="next" aria-label="${label("next")}">›</button>`);
    el.querySelector(".prev").onclick = () => show(index-1);
    el.querySelector(".next").onclick = () => show(index+1);
    el.onkeydown = e => {
      if (e.key==="ArrowLeft" || e.key==="ArrowRight") {
        e.preventDefault();
        show(index+(e.key==="ArrowLeft"?-1:1));
      }
    };
    let start;
    el.ontouchstart = e => {start=e.touches.length===1 ? e.touches[0] : null;};
    el.ontouchend = e => {
      if (!start || el.querySelector(".magnified")) return;
      const dx = e.changedTouches[0].clientX-start.clientX;
      if (Math.abs(dx)>Math.max(45,Math.abs(e.changedTouches[0].clientY-start.clientY))) {
        if (e.cancelable) e.preventDefault();
        show(index+(dx<0?1:-1));
      }
    };
  }
  controls(main);
  thumbs.forEach((btn,n)=>{
    btn.onclick=()=>show(n);
    btn.onkeydown=e=>{
      if (!["ArrowLeft","ArrowRight","Home","End"].includes(e.key)) return;
      e.preventDefault();
      const direction=document.documentElement.dir==="rtl" ? -1 : 1;
      show(e.key==="Home" ? 0 : e.key==="End" ? thumbs.length-1 :
        n+(e.key==="ArrowRight" ? direction : -direction));
      thumbs[index].focus({preventScroll:true});
    };
  });
  if (thumbs.length===1) thumbs[0].parentElement.hidden=true;
  show(0);
  main.querySelector(".pd-zoom").onclick = () => {
    viewer = modal('<div class="zoom-scroll"><img referrerpolicy="no-referrer"></div>',p.title,"viewer");
    const image = viewer.querySelector("img");
    image.alt = p.title;
    const area = image.parentElement;
    image.draggable = false;
    image.ondblclick = () => {
      const enlarged=image.classList.toggle("magnified");
      zoom.setAttribute("aria-pressed",enlarged);
      zoom.textContent=enlarged ? "−" : "+";
    };
    const zoom = document.createElement("button");
    zoom.className = "zoom-toggle";
    zoom.textContent = "+";
    zoom.setAttribute("aria-pressed","false");
    zoom.setAttribute("aria-label",t("pd.zoom","Zoom"));
    zoom.onclick = image.ondblclick;
    viewer.append(zoom);
    let drag;
    image.onpointerdown = e=>{
      if (!image.classList.contains("magnified")) return;
      image.setPointerCapture(e.pointerId);
      drag = [area.scrollLeft+e.clientX,area.scrollTop+e.clientY];
    };
    image.onpointermove = e=>{
      if (!drag) return;
      area.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY);
    };
    image.onlostpointercapture = ()=>{drag=null;};
    viewer.onclose = e => {if (viewer === e.target) viewer = null;};
    controls(viewer);
    show(index);
  };
  const dock = document.querySelector(".dock");
  dock.querySelector(".dock-link").remove();
  const sample = document.createElement("button");
  sample.className = "btn btn-line";
  sample.textContent = t("card.sample","Sample");
  sample.onclick = () => root.querySelector("[data-pd-sample]").click();
  dock.prepend(sample);
  const links = document.createElement("nav");
  links.className = "pd-nav";
  for (const [selector,anchor,text] of [[".pd","overview",t("form.product","Product")],[".specs","specs",label("specs")],[".pd-detail","details",t("pd.detail","Details")],["#inquiry","inquiry",t("nav.quote","Get a quote")]]) {
    const section = root.querySelector(selector);
    if (!section) continue;
    section.id = anchor;
    const a = document.createElement("a");
    a.href = "#"+anchor;
    a.textContent = text;
    links.append(a);
  }
  root.prepend(links);
  const highlight = () => {
    let active = links.firstChild;
    for (const link of links.children) if (document.getElementById(link.hash.slice(1)).getBoundingClientRect().top<=145) active=link;
    if (!active.classList.contains("current")) {
      for (const link of links.children) {
        link.classList.toggle("current",link===active);
        if (link===active) link.setAttribute("aria-current","location");
        else link.removeAttribute("aria-current");
      }
      const rect=active.getBoundingClientRect(), bounds=links.getBoundingClientRect();
      if(rect.left<bounds.left || rect.right>bounds.right)
        links.scrollLeft+=rect.left-bounds.left-(bounds.width-rect.width)/2;
    }
  };
  highlight();
  addEventListener("scroll",highlight,{passive:true});
  if (!history.state?.languageChange && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

function cardTools(p) {
  return '<div class="card-tools"><button data-preview>'+label("preview")+'</button>'+
    '<button data-fav aria-label="'+label("favorites")+'" aria-pressed="'+favorites.includes(p.id)+'">♥</button>'+
    '<button data-add aria-label="'+label("basket")+'">＋</button></div>';
}

function collectionTools() {
  favorites = favorites.filter(id=>byId.has(id));
  const tools = document.createElement("div");
  tools.className = "collection";
  document.querySelector(".lang-switch").before(tools);
  tools.innerHTML = '<button aria-label="'+label("favorites")+'"></button><button aria-label="'+label("basket")+'"></button>';
  const updateFavorites = () => {
    tools.firstChild.textContent = "♥ "+favorites.length;
    document.querySelectorAll("[data-fav]").forEach(btn=>{
      const pressed = String(favorites.includes(btn.closest("[data-id]").dataset.id));
      if (btn.getAttribute("aria-pressed") !== pressed) btn.setAttribute("aria-pressed",pressed);
    });
    save("favorites",favorites);
  };
  const update = () => {
    tools.lastChild.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5"/></svg> '+basket.length;
    save("basket",basket);
  };
  updateFavorites();
  update();
  tools.firstChild.onclick = () => {modal('<h2>'+label("favorites")+'</h2><div class="grid">'+
    (favorites.map(id=>cardHtml(byId.get(id))).join("") || "—")+'</div>',label("favorites"),"comparison");};
  document.querySelectorAll('.header-cta,.dock .btn-primary,.hero-actions a[href="#contact"]').forEach(link=>{
    if (document.body.dataset.page==="product") return;
    link.addEventListener("click",e=>{
      if (!basket.length || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const box=modal("<h2>"+label("basket")+" · "+basket.length+"</h2>",label("basket"),"comparison");
      const quote=document.createElement("button");
      quote.className="btn btn-primary";
      quote.textContent=t("pd.quote","Request a quote")+" ("+basket.length+")";
      quote.onclick=()=>{box.close();openBasket(update);};
      const other=document.createElement("a");
      other.className="btn btn-line";
      other.textContent=t("form.general","General inquiry");
      other.href=link.href;
      other.onclick=()=>box.close();
      box.append(quote,other);
      quote.focus();
    });
  });
  tools.lastChild.onclick = () => openBasket(update);
  addEventListener("pageshow",e=>{
    if (e.persisted && (JSON.stringify(saved("basket",basket))!==JSON.stringify(basket) ||
      JSON.stringify(saved("favorites",favorites))!==JSON.stringify(favorites))) location.reload();
  });
  document.addEventListener("click",e=>{
    const btn = e.target.closest("[data-fav],[data-preview],[data-add]");
    if (!btn) return;
    const id = btn.closest("[data-id]").dataset.id;
    const p = byId.get(id);
    if (btn.hasAttribute("data-fav")) {
      favorites = favorites.includes(id) ? favorites.filter(x=>x!==id) : [id,...favorites].slice(0,20);
      if (!favorites.includes(id) && btn.closest("dialog.comparison")) btn.closest(".card")?.remove();
      updateFavorites();
      if (favorites.includes(id)) btn.classList.add("saved-feedback");
      else btn.classList.remove("saved-feedback");
    } else if (btn.hasAttribute("data-preview")) {
      const box = modal(cardHtml(p,cardImageWidth()),label("preview"),"preview-box");
      box.querySelector("[data-preview]").remove();
      const title=box.querySelector("h3");
      title.textContent=p.title;
      title.dir="auto";
      title.insertAdjacentHTML("afterend",'<div class="pd-highlight">'+highlightCells(p)+'</div><small>'+escapeHtml(t("pd.lead","Lead time")+" · "+leadTimeText(p)+(p.leadTimeDays?" "+t("pd.days","days"):""))+'</small>');
      box.querySelector(".pick").remove();
    } else {
      const existing = basket.find(x=>x.id===id);
      if (!existing && basket.length>=12) {
        openBasket(update,label("full"));
        return;
      }
      const detail=btn.closest(".pd-actions") && document.querySelector("#inquiry form");
      if (detail && !detail.validateLines()) return;
      const current=detail?.quoteLine?.();
      if(current && existing && (existing.quantity!==current.quantity || existing.option!==current.option || existing.note!==current.note)) {
        if(confirm(label("replace")+"\n"+existing.quantity+" → "+current.quantity+" "+unitLabel(p.unit)))
          Object.assign(existing,current);
      }
      if(!existing) basket.push(current || {id,quantity:Math.max(1,p.moq),option:"",note:""});
      update();
      openBasket(update);
    }
  });
}

function suggest(input) {
  const panel = document.createElement("div");
  panel.className = "suggestions";
  panel.hidden = true;
  panel.id = "matches";
  input.autocomplete = "off";
  input.maxLength = 100;
  input.setAttribute("aria-controls",panel.id);
  input.setAttribute("role","combobox");
  input.setAttribute("aria-autocomplete","list");
  input.setAttribute("aria-expanded","false");
  panel.setAttribute("role","listbox");
  input.after(panel);
  let index = -1, version = 0, timer, pending;
  const remember = () => {
    const q = input.value.trim();
    if (q) save("queries",[q,...saved("queries",[]).filter(x=>x!==q)].slice(0,6));
  };
  const hide = () => {
    pending?.abort();
    version++;
    clearTimeout(timer);
    panel.hidden = true;
    input.setAttribute("aria-expanded","false");
    input.removeAttribute("aria-activedescendant");
  };
  const show = (items,clear=false) => {
    index = -1;
    panel.replaceChildren();
    for (const term of [...new Set(items),...(clear?[null]:[])]) {
      const btn = document.createElement("button");
      btn.id = "term-"+panel.childElementCount;
      btn.setAttribute("role","option");
      btn.textContent = term || label("history");
      btn.onmousedown = e=>e.preventDefault();
      btn.onclick = ()=>{
        if (!term) save("queries",[]);
        else {
          input.value = term;
          input.dispatchEvent(new Event("input"));
          remember();
        }
        hide();
      };
      panel.append(btn);
    }
    panel.hidden = !panel.childElementCount;
    input.setAttribute("aria-expanded",!panel.hidden);
  };
  const lookup = () => {
    hide();
    const q = input.value.trim(), current = version;
    if (!q) {
      const recent = saved("queries",[]);
      return show([...recent,"EPDM","EVA","20mm"],recent.length>0);
    }
    if (!summary?.bases) return;
    timer = setTimeout(async()=>{
      try {
        pending=new AbortController();
        const data = await fetchView("suggest",{q,lang:document.documentElement.lang},pending.signal);
        if (version===current) show(data.suggestions || []);
      } catch { /* Search itself remains available. */ }
    },160);
  };
  input.addEventListener("input",lookup);
  input.onfocus = lookup;
  input.onkeydown = e=>{
    if (e.key==="Escape" && !panel.hidden) { e.preventDefault(); hide(); }
    if (e.key==="Enter" && !e.isComposing) {
      if (!panel.hidden && index>=0) panel.children[index].click();
      else { remember(); hide(); }
    }
    if (panel.hidden || !["ArrowDown","ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const n = panel.children.length;
    index = (index+(e.key==="ArrowDown"?1:-1)+n)%n;
    [...panel.children].forEach((btn,i)=>{btn.classList.toggle("current",i===index);btn.setAttribute("aria-selected",i===index);});
    input.setAttribute("aria-activedescendant",panel.children[index].id);
    panel.children[index].scrollIntoView({block:"nearest"});
  };
  document.addEventListener("pointerdown",e=>{if(!input.parentElement.contains(e.target)) hide();});
  input.parentElement.onfocusout = e=>{if(!input.parentElement.contains(e.relatedTarget)) hide();};
}

function parseArea(text,lang) {
  const raw=text.trim().replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/[\u00a0\u202f]/g," ");
  const locale=lang.split("-")[0];
  const decimal=locale==="ar" && /[٫٬]/.test(raw) ? "٫" : ["es","pt","fr","de","ru"].includes(locale) ? "," : ".";
  const group=decimal==="٫" ? "٬" : decimal==="." ? "," : ".";
  const [whole,fraction,...rest]=raw.split(decimal);
  if(rest.length || (fraction!==undefined && !/^\d+$/.test(fraction))) return NaN;
  const chunks=whole.split(whole.includes(" ")?" ":group);
  if(!/^\d+$/.test(chunks[0]) || (chunks.length>1 && (chunks[0].length>3 || chunks[0][0]==="0" || chunks.slice(1).some(c=>!/^\d{3}$/.test(c))))) return NaN;
  return Number(chunks.join("")+"."+(fraction||"0"));
}

function areaQuantity(area,unit,moq) {
  if (!Number.isFinite(area) || area<=0 || !["ft²","m²"].includes(unit)) return null;
  const quantity=Math.max(Math.ceil(unit==="ft²"?area*0.09290304:area),moq,1);
  return Number.isSafeInteger(quantity) && quantity<=2147483647 ? quantity : null;
}

function areaTool(qty,p,form) {
  const tool=document.createElement("details");
  tool.className="area-tool";
  tool.innerHTML='<summary>'+label("area")+' · m² / ft²</summary><input type="text" inputmode="decimal"><select><option>m²</option><option>ft²</option></select><small></small><button type="button" class="btn btn-line"></button>';
  const input=tool.querySelector("input"), units=tool.querySelector("select"), apply=tool.querySelector("button");
  input.setAttribute("aria-label",label("area")+" · "+p.id);
  units.setAttribute("aria-label","m² / ft²");
  tool.querySelector("small").textContent=label("rounded");
  const area=()=>parseArea(input.value,document.documentElement.lang);
  const value=()=>areaQuantity(area(),units.value,p.moq);
  const hint=tool.querySelector("small");
  hint.setAttribute("aria-live","polite");
  const refresh=()=>{
    const n=value(), invalid=input.value.trim() && !n;
    const format=label("format")+" · "+localNumber(3500.5);
    const metric=units.value==="ft²"?area()*0.09290304:area();
    hint.textContent=invalid ? format : n ? localNumber(area())+" "+units.value+" ≈ "+localNumber(metric)+" m² → "+localNumber(Math.ceil(metric))+" m² · MOQ "+localNumber(p.moq)+" m²" : label("rounded");
    apply.disabled=!n;
    input.setCustomValidity(invalid?format:input.value.trim()?label("applyArea"):"");
    // A change on blur can run between pointerdown and click in WebKit.
    const caption=label("applyArea")+(n?" · "+localNumber(n)+" m²":"");
    if (apply.textContent!==caption) apply.textContent=caption;
  };
  input.oninvalid=()=>{tool.open=true;};
  input.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();apply.click();}};
  tool.oninput=tool.onchange=refresh;
  form.addEventListener("reset",()=>queueMicrotask(refresh));
  apply.onclick=()=>{
    if(!value()) return;
    qty.value=value();
    input.value="";
    refresh();
    qty.dispatchEvent(new Event("input",{bubbles:true}));
    tool.open=false;
    qty.focus();
  };
  refresh();
  return tool;
}

function tierPrice(p,quantity) {
  if (!Number.isSafeInteger(quantity) || quantity<p.moq || !/^[A-Z]{3}$/.test(p.currency)) return null;
  const tier = p.tiers?.filter(x=>x.quantity<=quantity && x.price>0).at(-1);
  return tier?.price ?? null;
}

function optionInput(p,value="") {
  const select = document.createElement("select");
  select.setAttribute("aria-label",label("specs"));
  select.append(new Option(label("specs")+" —",""));
  for (const item of p.options || []) select.append(new Option(item.name,item.name));
  select.value = value;
  select.hidden = !p.options?.length;
  return select;
}

function productExtras(root,p) {
  const actions = root.querySelector(".pd-actions");
  const select = optionInput(p);
  select.className = "variant";
  select.onchange = ()=>{
    const option = p.options.find(item=>item.name===select.value);
    if (option) root.querySelectorAll(".pd-thumbs button")[option.image-1]?.click();
  };
  actions.prepend(select);
  const conditions=document.createElement("small");
  conditions.textContent=[SITE.showPrices && priced(p) && !p.tiers?.length ? label("indicative") : "",label("timing")].filter(Boolean).join(" · ");
  root.querySelector(".pd-buy").after(conditions);
  if (p.tiers?.length && SITE.showPrices && priced(p)) {
    const tiers = document.createElement("div");
    tiers.className = "tiers";
    for (const item of p.tiers) {
      const row = document.createElement("div");
      row.textContent = "≥ "+item.quantity+" "+unitLabel(p.unit)+" · "+money(item.price,p.currency)+" / "+unitLabel(p.unit);
      tiers.append(row);
    }
    const input = document.createElement("input");
    input.type="number"; input.min=input.value=p.moq;
    input.setAttribute("aria-label",t("form.qty","Quantity"));
    const output = document.createElement("output");
    input.oninput = ()=>{
      const price = tierPrice(p,input.valueAsNumber);
      output.textContent = price ? money(price,p.currency)+" / "+unitLabel(p.unit)+" · "+label("subtotal")+" ≈ "+money(price*input.valueAsNumber,p.currency) : t("pd.quote","Request a quote");
    };
    input.oninput();
    tiers.append(input,output);
    actions.before(tiers);
  }
  const print=document.createElement("button");
  print.type="button";
  print.className="btn btn-line print-specs";
  print.textContent=label("printSpecs");
  print.onclick=()=>{
    document.querySelector(".spec-print")?.remove();
    const sheet=document.createElement("section");
    sheet.className="spec-print";
    const title=document.createElement("h1");
    title.textContent="Soford · "+p.title;
    const source=document.createElement("p");
    source.textContent=p.id+" · "+document.querySelector('link[rel="canonical"]').href;
    sheet.append(title,source);
    for(const selector of [".pd-main img",".pd-buy",".specs",".tiers"]) {
      const node=root.querySelector(selector)?.cloneNode(true);
      if(!node) continue;
      node.querySelectorAll("input,output").forEach(el=>el.remove());
      sheet.append(node);
    }
    sheet.append(conditions.cloneNode(true));
    document.body.append(sheet);
    window.addEventListener("afterprint",()=>sheet.remove(),{once:true});
    window.print();
  };
  actions.after(print);
  const html = root.querySelector(".pd-html");
  if (!html) return;
  html.querySelectorAll("table").forEach(table=>{
    const wrapper = document.createElement("div");
    wrapper.className = "wide";
    wrapper.tabIndex = 0;
    table.before(wrapper);
    wrapper.append(table);
  });
  for (const a of html.querySelectorAll("a[href]")) {
    if (a.protocol==="https:" && /\.(mp4|webm)$/i.test(a.pathname)) {
      const video = document.createElement("video");
      video.controls=true; video.preload="none"; video.src=a.href;
      a.after(video);
    }
  }
  const more = document.createElement("button");
  more.className = "btn btn-line";
  more.textContent = label("more");
  more.hidden = true;
  html.after(more);
  const check = ()=>{
    if (html.scrollHeight>1250) {
      html.classList.add("folded");
      more.hidden=false;
    }
  };
  html.addEventListener("load",check,true);
  requestAnimationFrame(check);
  more.onclick = ()=>{
    html.removeEventListener("load",check,true);
    html.classList.remove("folded");
    more.remove();
  };
  html.onfocusin = ()=>{if(!more.hidden) more.click();};
}

function openBasket(update,warning) {
  const items = basket.map(row=>byId.get(row.id)).filter(Boolean);
  const box = modal('<h2>'+label("basket")+' · '+basket.length+'/12</h2>',label("basket"),"comparison");
  const heading=box.querySelector("h2");
  if(warning) {
    const msg=document.createElement("p");
    msg.setAttribute("role","alert");
    msg.textContent=warning;
    heading.after(msg);
  }
  const syncCount=()=>{
    update();
    heading.textContent=label("basket")+" · "+basket.length+"/12";
    if(basket.length<12) box.querySelector('[role="alert"]')?.remove();
  };
  if (!basket.length) {
    const empty=document.createElement("div");
    empty.className="empty";
    const browse=document.createElement("a");
    browse.className="btn btn-primary";
    browse.href="products.html?lang="+encodeURIComponent(document.documentElement.lang);
    browse.textContent=t("hero.browse","Browse products");
    empty.append(label("emptyBasket"),document.createElement("br"),browse);
    box.append(empty);
    return;
  }
  const reset = document.createElement("button");
  reset.type="button";
  reset.className="btn btn-line";
  reset.textContent=label("clearBasket");
  reset.onclick=()=>{
    if(!confirm(label("clearDraft").replace("{n}",basket.length))) return;
    const previous=basket;
    const draft=["draft:basket","lines:basket:retry","lines:basket:file"].map(key=>[key,saved(key,null)]);
    // Keep the original form only until this dialog closes so undo also restores its FileList.
    const content=[...box.children].filter(el=>!el.matches(".dismiss,.inquiry-heading"));
    content.forEach(el=>el.remove());
    basket=[];
    heading.textContent=label("basket")+" · 0/12";
    draft.forEach(([key])=>save(key,null));
    update();
    const undo=document.createElement("button");
    undo.className="btn btn-primary";
    undo.textContent=label("undoClear");
    undo.onclick=()=>{
      basket=previous;
      draft.forEach(([key,value])=>save(key,value));
      undo.remove();
      box.append(...content);
      syncCount();
      reset.focus();
    };
    box.append(undo);
    undo.focus();
  };
  box.append(reset);
  for (const row of basket.filter(x=>!byId.has(x.id))) {
    const missing = document.createElement("button");
    missing.type="button";
    missing.className="chip";
    missing.textContent=row.id+" · "+t("pd.missing","Unavailable")+" ×";
    missing.onclick=()=>{if(basket.length===1) return reset.click();basket=basket.filter(x=>x!==row);syncCount();missing.remove();if(!basket.length)box.close();};
    box.append(missing);
  }
  if (!items.length) return;
  box.insertAdjacentHTML("beforeend",inquiryPanel({title:items.map(x=>x.id).join(", ")}));
  const form = box.querySelector("form");
  form.dataset.draft="basket";
  form.quoteProducts=items;
  form.updateBasket=syncCount;
  form.clearBasket=()=>reset.click();
  form.onReceived=()=>{ basket=basket.filter(x=>!items.some(p=>p.id===x.id));syncCount();reset.remove(); };
  bindInquiryForm(form,null);
  layoutInquiry(box,form);
  box.oncancel=e=>{if(form.getAttribute("aria-busy")==="true") e.preventDefault();};
}

// Share only a digest and random request ID, never buyer data or attachments.
const recoveryWindow = 24*60*60*1000;
async function reserveInquiry(fingerprint, previous, separate) {
  const key = "soford.receipts:"+SITE.inquiryEndpoint;
  const reserve = ()=>{
    const now=Date.now();
    let recent=[];
    try {
      recent=JSON.parse(localStorage.getItem(key)||"[]").filter(x=>
        typeof x.fingerprint==="string" && typeof x.id==="string" && now-x.at<recoveryWindow);
    } catch { /* Private mode may disable storage. */ }
    const match=recent.find(x=>x.fingerprint===fingerprint);
    const prior=separate ? null : previous || match;
    const entry={fingerprint,id:prior?.id || crypto.randomUUID(),at:prior?.at || now};
    try {
      const rest=recent.filter(x=>x.fingerprint!==fingerprint && x.id!==entry.id);
      localStorage.setItem(key,JSON.stringify([entry,...rest.slice(0,19)]));
    } catch { /* Session retries still work. */ }
    return {entry,shared:!!match && !previous && !separate};
  };
  return globalThis.navigator?.locks?.request ? navigator.locks.request(key,reserve) : reserve();
}

async function validPng(file) {
  if (!validFileMetadata(file)) return false;
  const bytes = new Uint8Array(await file.arrayBuffer());
  return [137,80,78,71,13,10,26,10].every((n,i)=>bytes[i]===n)
    && [73,72,68,82].every((n,i)=>bytes[i+12]===n)
    && [73,69,78,68].every((n,i)=>bytes[bytes.length-8+i]===n);
}

function validFileMetadata(file) {
  return file.type==="image/png" && file.size>=45 && file.size<=524288;
}

let inquirySequence=0;
function validPhone(value) {
  return !value.trim() || /^\+[1-9][0-9]{6,14}$/.test(value.trim().replace(/[ -]/g,""));
}

function quantityControl(qty,unit) {
  const control=document.createElement("div");
  control.className="quantity-control";
  qty.inputMode="numeric";
  const step=direction=>{
    const button=document.createElement("button");
    button.type="button";
    button.textContent=direction>0 ? "+" : "−";
    button.setAttribute("aria-label",button.textContent+" "+qty.getAttribute("aria-label"));
    button.onclick=()=>{
      const next=qty.value ? Math.round(qty.valueAsNumber)+direction : Number(qty.min);
      qty.value=String(Math.max(Number(qty.min),Math.min(Number(qty.max),next)));
      qty.dispatchEvent(new Event("input",{bubbles:true}));
    };
    return button;
  };
  const minus=step(-1), plus=step(1);
  const update=()=>{
    minus.disabled=qty.valueAsNumber<=Number(qty.min);
    plus.disabled=qty.valueAsNumber>=Number(qty.max);
  };
  qty.addEventListener("input",update);
  qty.addEventListener("change",update);
  update();
  control.append(minus,qty,plus,unit);
  return control;
}

function inquiryFields(form,product) {
  const products = form.quoteProducts || (product?[product]:[]);
  const inBasket = form.dataset.draft==="basket";
  const sample = form.dataset.intent==="sample";
  if (sample) {
    form.elements.message.defaultValue=tf("form.sampleMsg",'Please confirm sample cost and delivery for "{title}".',{title:products[0].title});
  }
  if (products.length && !sample) {
    form.dataset.intent="quote";
    form.elements.message.value="";
    form.elements.message.required=false;
    form.elements.message.removeAttribute("minlength");
    const field=form.elements.message.closest(".field").querySelector("label");
    field.textContent=field.textContent.replace("*","").trim();
  }
  const key = "lines:"+(form.dataset.draft || document.body.dataset.page+"-"+(product?.id || "general"));
  const retryKey = key+":retry";
  let retry = saved(retryKey,null);
  let sendSeparately=false;
  const rows = inBasket ? basket : saved(key,[]);
  const actions = form.querySelector(".form-actions");
  actions.insertAdjacentHTML("beforebegin",'<label class="field">'+label("phone")+'<input type="tel" name="phone" maxlength="30" autocomplete="tel" placeholder="+…"></label>'+
    '<label class="field">'+label("file")+' · PNG ≤512 KiB<input type="file" accept="image/png" name="reference"></label>');
  const prefix="inquiry-"+(++inquirySequence);
  for(const key of ["name","email","message"]) {
    const field=form.elements[key];
    const warning=document.createElement("span");
    warning.className="field-warning";
    warning.id=prefix+"-"+key+"-error";
    field.after(warning);
    field.setAttribute("aria-describedby",warning.id);
    const update=()=>{
      field.setAttribute("aria-invalid",String(!field.validity.valid));
      warning.textContent=field.validationMessage;
    };
    field.addEventListener("invalid",update);
    field.addEventListener("input",()=>{if(warning.textContent) update();});
    form.addEventListener("reset",()=>{
      field.removeAttribute("aria-invalid");
      warning.textContent="";
    });
  }
  for(const name of ["name","email","company","country","phone","quantity"]) {
    form.elements[name].enterKeyHint="next";
  }
  form.elements.email.autocapitalize="none";
  form.elements.email.spellcheck=false;
  form.addEventListener("keydown",event=>{
    const field=event.target;
    if(event.key!=="Enter" || event.isComposing || field.enterKeyHint!=="next") return;
    const inputs=[...form.querySelectorAll("input,textarea")].filter(el=>
      !el.disabled && !el.readOnly && !["radio","file","hidden"].includes(el.type) && el.getClientRects().length);
    const next=inputs[inputs.indexOf(field)+1];
    if(next) {
      event.preventDefault();
      if(field.reportValidity()) next.focus();
    }
  });
  const phone=form.elements.phone;
  const warning=document.createElement("span");
  warning.className="phone-warning";
  warning.id=prefix+"-phone";
  warning.setAttribute("aria-live","polite");
  phone.closest(".field").append(warning);
  phone.setAttribute("aria-label",label("phone"));
  phone.setAttribute("aria-describedby",warning.id);
  const validatePhone=event=>{
    const message=validPhone(phone.value) ? "" : label("phoneHint");
    phone.setCustomValidity(message);
    phone.setAttribute("aria-invalid",String(!!message));
    if(!message || event?.type!=="input" || warning.textContent) warning.textContent=message;
  };
  phone.addEventListener("invalid",validatePhone);
  phone.addEventListener("blur",validatePhone);
  phone.addEventListener("input",validatePhone);
  phone.addEventListener("change",validatePhone);
  form.addEventListener("reset",()=>queueMicrotask(validatePhone));
  queueMicrotask(validatePhone);
  const persist = ()=>inBasket ? save("basket",basket) : save(key,rows);
  const lines = [];
  const originalOrder=inBasket ? basket.map(row=>row.id) : [];
  const editor=document.createElement("div");
  editor.className="field full quote-lines";
  if(products.length) {
    form.querySelector(".pd-form-head, .field").after(editor);
    form.elements.product.closest(".field").hidden=true;
  }
  if(products.length>1) {
    const jump=document.createElement("button");
    jump.type="button";
    jump.className="chip jump-contact";
    jump.textContent=label("contactJump");
    jump.onclick=()=>{
      const name=form.elements.name;
      name.focus({preventScroll:true});
      name.scrollIntoView({block:"center",behavior:"instant"});
    };
    editor.append(jump);
  }
  for (const p of products) {
    const selected=!sample && basket.find(x=>x.id===p.id);
    const row = rows.find(x=>x.id===p.id) || (selected ? {...selected} : {id:p.id,quantity:Math.max(1,p.moq),option:"",note:""});
    if (!rows.includes(row)) rows.push(row);
    const group = document.createElement("div");
    group.className="field full basket-row";
    const title = document.createElement("strong");
    title.title=p.title;
    title.textContent=(p.title.length>80?Array.from(p.title).slice(0,77).join("")+"…":p.title)+" · "+p.id+(sample?" · "+label("policy"):" · MOQ "+p.moq+" "+unitLabel(p.unit));
    const thumb=new Image();
    thumb.referrerPolicy="no-referrer";
    thumb.dataset.fallback=p.images[0];thumb.src=thumbUrl(p.images[0],100);thumb.alt="";thumb.width=56;thumb.height=56;
    title.prepend(thumb);
    const qty = document.createElement("input");
    qty.type="number"; qty.min=Math.max(1,p.moq); qty.max=2147483647; qty.required=true; qty.defaultValue=String(Math.max(1,p.moq)); qty.value=row.quantity;
    qty.setAttribute("aria-label",t("form.qty","Quantity")+" · "+p.id+" · "+unitLabel(p.unit));
    const option=optionInput(p,row.option);
    if (row.option && option.value!==row.option) {
      option.hidden=false;
      const expired=new Option(row.option+" · "+label("unavailable")+" · "+label("choose"),"");
      expired.disabled=true;
      option.prepend(expired);
      option.selectedIndex=0;
      option.setCustomValidity(label("choose"));
      option.addEventListener("change",()=>option.setCustomValidity(""));
    }
    const main = product && !form.quoteProducts && document.querySelector(".variant");
    const estimate = main && document.querySelector(".tiers input");
    if (estimate) {
      estimate.value=qty.value;
      estimate.oninput();
      estimate.addEventListener("input",()=>{qty.value=estimate.value;qty.dispatchEvent(new Event("input",{bubbles:true}));});
    }
    if (main) {
      main.value=option.value;
      main.onchange?.();
      main.addEventListener("change",()=>{option.value=main.value;option.dispatchEvent(new Event("change",{bubbles:true}));});
    }
    const note = document.createElement("input");
    note.maxLength=300; note.value=row.note; note.placeholder=label("note");
    note.setAttribute("aria-label",label("note")+" · "+p.id);
    const sync = ()=>{
      if (!option.validity.valid && option.selectedIndex!==0) option.setCustomValidity("");
      if (main && main.value!==option.value) {main.value=option.value;main.onchange?.();}
      if (estimate) {estimate.value=qty.value;estimate.oninput();}
      Object.assign(row,{quantity:Number(qty.value),option:option.validity.valid?option.value:row.option,note:note.value});
      persist();
    };
    group.oninput=group.onchange=sync;
    group.append(title,option);
    if (!sample) group.append(quantityControl(qty,unitLabel(p.unit)));
    note.className="line-note";
    group.append(note);
    const existing=selected;
    if (!sample && !inBasket && existing) {
      const use=document.createElement("button");
      use.type="button";use.className="chip";use.textContent=label("reuse");
      use.onclick=()=>{qty.value=existing.quantity;note.value=existing.note;option.value=existing.option;qty.dispatchEvent(new Event("input",{bubbles:true}));};
      group.append(use);
    }
    if (inBasket) {
      const remove=document.createElement("button");
      remove.type="button"; remove.textContent="×";remove.className="chip remove-row";
      remove.setAttribute("aria-label",label("removeItem")+" · "+p.id);
      remove.onclick=()=>{
        if (basket.length === 1) return form.clearBasket();
        const syncList=()=>{
          form.updateBasket();
          const jump=form.querySelector(".jump-contact");
          if(jump) jump.hidden=lines.length<2;
          form.elements.product.value=lines.map(get=>get().id).join(", ");
          form.dispatchEvent(new Event("input"));
        };
        const [readLine]=lines.splice(lines.findIndex(get=>get().id===p.id),1);
        basket=basket.filter(x=>x!==row);
        const undo=document.createElement("button");
        undo.type="button";
        undo.className="chip undo-row";
        undo.textContent=label("undoRemove")+" · #"+p.id;
        group.replaceWith(undo);
        syncList();
        undo.onclick=()=>{
          basket.push(row);
          basket.sort((a,b)=>originalOrder.indexOf(a.id)-originalOrder.indexOf(b.id));
          lines.push(readLine);
          lines.sort((a,b)=>originalOrder.indexOf(a().id)-originalOrder.indexOf(b().id));
          undo.replaceWith(group);
          syncList();
          remove.focus({preventScroll:true});
        };
        if(!lines.length) form.closest("dialog").close();
        else undo.focus({preventScroll:true});
      };
      group.append(remove);
    }
    if (!sample && p.unit==="Square Meter") group.append(areaTool(qty,p,form));
    editor.append(group);
    lines.push(()=>({id:p.id,option:option.value,quantity:sample?0:Number(qty.value),unit:sample?"":p.unit,note:note.value}));
  }
  form.validateLines=()=>[...editor.querySelectorAll("input,select")].every(control=>control.reportValidity());
  form.quoteLine=()=>lines[0]?.();
  if (lines.length) {
    form.elements.quantity.closest(".field").hidden=true;
    form.elements.quantity.disabled=true;
    form.elements.quantity.value="";
  }
  const addWhatsApp=()=>{
    const number=publicProfile?.contacts?.map(c=>normalizePublicContact(c).whatsapp.replace(/\D/g,"")).find(n=>/^[1-9]\d{6,14}$/.test(n));
    if (!number || sample) return;
    const link=document.createElement("a");
    link.className="chat-action";
    link.href="#inquiry";
    link.setAttribute("aria-haspopup","dialog");
    link.textContent="WhatsApp";
    link.addEventListener("click",e=>{
      e.preventDefault();
      if(!form.validateLines()) return;
      const selected=lines.map(get=>get());
      const message=selected.length ? whatsappMessage(selected) :
        [form.elements.product.value || t("form.general","General inquiry"),form.elements.quantity.value.trim()].filter(Boolean).join(" · ");
      const notes=selected.filter(x=>x.note.trim()).map(x=>x.id+" · "+x.note).join("\n");
      chatPreview(number,message,notes);
    });
    actions.append(link);
  };
  if (publicProfile) addWhatsApp();
  else profileReady?.then(addWhatsApp);
  const summary=document.createElement("output");
  summary.setAttribute("aria-live","polite");
  summary.className="field full quote-summary";
  actions.before(summary);
  const fileInput=form.elements.reference;
  const discard=document.createElement("button");
  discard.className="chip discard-image";discard.type="button";discard.textContent=label("discard");
  fileInput.closest(".field").after(discard);
  const fileWarning=document.createElement("span");
  fileWarning.className="file-warning";
  fileWarning.setAttribute("role","alert");
  fileWarning.id=prefix+"-reference";
  fileInput.setAttribute("aria-describedby",fileWarning.id);
  discard.before(fileWarning);
  let invalidFile=null;
  discard.onclick=()=>{
    fileInput.value="";
    invalidFile=null;
    save(key+":file",null);
    refreshSummary();
    fileInput.focus({preventScroll:true});
  };
  const check=document.createElement("button");
  check.className="chip receipt-check";check.type="button";check.textContent=label("check");
  const receipt=document.createElement("output");
  const submit=form.querySelector('[type="submit"]');
  let recoveryCounted=false;
  function showReceipt(number) {
    receipt.hidden=false;
    receipt.textContent=number ? t("form.sent","Inquiry received")+" · "+number : label("unknown");
    separate.hidden=!number;
    submit.hidden=!!number;
    if(number) {
      form.querySelector(".form-note").textContent="";
      if(!recoveryCounted) form.onReceiptRecovered?.();
      recoveryCounted=true;
    }
    receipt.scrollIntoView({block:"nearest"});
  }
  receipt.className="field full receipt-status";
  receipt.setAttribute("aria-live","polite");
  const separate=document.createElement("button");
  separate.type="button";separate.className="chip separate-inquiry";separate.hidden=true;
  separate.textContent=label("separate");
  separate.onclick=()=>{
    if(!confirm(receipt.textContent+"\n"+label("separate")+"?")) return;
    recoveryCounted=false;
    retry=null;sendSeparately=true;save(retryKey,null);
    check.hidden=receipt.hidden=separate.hidden=true;
    submit.hidden=false;
  };
  actions.before(check,receipt,separate);
  check.hidden=!retry;receipt.hidden=true;
  const expired=()=>retry && Date.now()-retry.at>=recoveryWindow;
  if(expired()) {
    receipt.hidden=false;
    receipt.textContent=label("stale");
  }
  async function checkReceipt() {
    const response=await fetch(SITE.inquiryEndpoint+"?receipt=1",{
      method:"POST",credentials:"omit",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({checkReceipt:true,requestId:retry.id,email:retry.email||form.elements.email.value.trim()}),
      signal:AbortSignal.timeout(12000)
    });
    if(response.status===429) throw Error(t("form.rate",label("unknown")));
    if(!response.ok) throw Error(label("unknown"));
    const result=await response.json();
    if(result.received && !result.number) throw Error(label("unknown"));
    return result.received ? result.number : null;
  }
  check.onclick=async()=>{
    check.disabled=true;
    try {
      showReceipt(await checkReceipt());
    } catch(error) {
      if(separate.hidden) receipt.textContent=!navigator.onLine ? label("offline") :
        error instanceof TypeError ? label("unknown") : error.message;
    }
    finally {receipt.hidden=false;check.disabled=false;}
  };
  const refreshSummary=()=>{
    const file=form.elements.reference.files[0];
    const missing=!!(!file && saved(key+":file",false));
    discard.hidden=!missing && !file;
    const problem=missing ? label("reattach") : file && (file===invalidFile || !validFileMetadata(file)) ? label("badFile") : "";
    fileInput.setCustomValidity(problem);
    fileInput.setAttribute("aria-invalid",String(Boolean(problem)));
    if(fileWarning.textContent!==problem) fileWarning.textContent=problem;
    const parts=sample?[label("policy")]:lines.map(get=>{const x=get();return [x.id,x.option,x.quantity+" "+unitLabel(x.unit)].filter(Boolean).join(" / ");});
    summary.textContent=[lines.length?label("basket")+" ("+lines.length+")":t("form.general","General inquiry"),...parts,file?.name || (saved(key+":file",false)?label("reattach"):"")].filter(Boolean).join(" · ");
  };
  fileInput.onchange=async()=>{
    const file=fileInput.files[0];
    invalidFile=null;
    if(file) save(key+":file",true);
    refreshSummary();
    if(file && validFileMetadata(file) && !await validPng(file).catch(()=>false) && fileInput.files[0]===file){
      invalidFile=file;
      refreshSummary();
    }
  };
  form.addEventListener("input",e=>{if(e.target===form || editor.contains(e.target)) refreshSummary();});
  editor.addEventListener("change",refreshSummary);
  form.addEventListener("reset",()=>queueMicrotask(refreshSummary));
  refreshSummary();
  return {
    async prepare(body) {
      if(!separate.hidden) throw Error(label("separate"));
      if(!navigator.onLine) throw Error(label("offline"));
      body.intent=sample?"sample":lines.length?"quote":"general";
      body.phone=form.elements.phone.value.trim();
      if (lines.length) {
        body.lines=lines.map(get=>get());
        body.quantity=sample?"":body.lines.map(x=>x.quantity+" "+x.unit).join(", ");
        if(!sample && body.message.length<10) body.message="Quote request"+(body.message?"\n"+body.message:"");
      }
      const file=form.elements.reference.files[0];
      if (file) {
        if (!await validPng(file).catch(()=>false)) throw Error(label("badFile"));
        body.image=await new Promise((resolve,reject)=>{
          const reader=new FileReader();
          reader.onload=()=>resolve(reader.result.split(",")[1]);
          reader.onerror=()=>reject(Error(label("retry")));
          reader.readAsDataURL(file);
        });
      }
      const payload = JSON.stringify({...body,pageUrl:undefined});
      if (crypto.subtle && crypto.randomUUID) {
        const digest = new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(payload)));
        const fingerprint = Array.from(digest).join(".");
        if(expired()) {
          const number=await checkReceipt();
          showReceipt(number);
          if(!number) {
            separate.hidden=false;
            receipt.textContent=label("stale");
          }
          throw Error("");
        }
        if(retry && retry.fingerprint!==fingerprint) {
          // A changed attachment or draft must not silently become a second inquiry.
          const number=await checkReceipt();
          if(number) {
            showReceipt(number);
            throw Error("");
          }
        }
        const {entry,shared}=await reserveInquiry(fingerprint,retry,sendSeparately);
        sendSeparately=false;
        retry={...entry,email:body.email};
        check.hidden=false;
        body.requestId=retry.id;
        save(retryKey,retry);
        if(shared) {
          const number=await checkReceipt();
          if(number) {
            showReceipt(number);
            throw Error("");
          }
        }
      }
    },
    clear() {
      retry=null;
      check.hidden=receipt.hidden=separate.hidden=true;
      submit.hidden=false;
      save(key+":file",null);
      save(retryKey,null);
      save(key,null);
      form.onReceived?.();
    }
  };
}

function chatPreview(number,message,notes) {
  const title="WhatsApp · "+label("preview");
  const box=modal(`<header class="inquiry-heading"><h2>${escapeHtml(title)}</h2></header>
    <div class="chat-body"><textarea dir="auto" aria-label="WhatsApp"></textarea>
    <button type="button" class="chip"></button><output role="status"></output></div>
    <footer><button type="button" class="btn btn-line"></button>
    <a class="btn btn-primary" target="_blank" rel="noopener noreferrer"></a></footer>`,title,"chat-preview");
  const dismiss=box.querySelector(".dismiss");
  box.querySelector("header").append(dismiss);
  dismiss.focus({preventScroll:true});
  const text=box.querySelector("textarea"), add=box.querySelector(".chip");
  const copy=box.querySelector("footer button"), open=box.querySelector("footer a");
  const status=box.querySelector("output");
  let copyVersion=0;
  const update=()=>{
    copyVersion++;
    status.classList.remove("saved-feedback");
    status.textContent="";
    copy.disabled=!text.value.trim();
    open.href="https://wa.me/"+number+"?text="+encodeURIComponent(text.value);
  };
  text.value=message;
  text.oninput=update;
  update();
  open.textContent=label("openChat");
  add.textContent=label("includeNote");
  add.hidden=!notes;
  add.onclick=()=>{
    text.value+="\n"+notes;
    add.hidden=true;
    update();
    text.focus();
    text.setSelectionRange(text.value.length,text.value.length);
  };
  copy.textContent=label("copyText");
  copy.onclick=async()=>{
    const version=++copyVersion;
    status.classList.remove("saved-feedback");
    try {
      await navigator.clipboard.writeText(text.value);
      if(version!==copyVersion || !box.open) return;
      status.textContent=label("copied");
      status.classList.add("saved-feedback");
    } catch {
      if(version!==copyVersion || !box.open) return;
      text.focus();
      text.select();
      status.textContent=label("manualCopy");
    }
  };
}

function whatsappMessage(lines) {
  return lines.map(x=>{
    const url=new URL("product.html?id="+encodeURIComponent(x.id),location.href);
    const item=["SOFORD #"+x.id,x.option].filter(Boolean).join(" · ");
    return item+" × "+x.quantity+" "+unitLabel(x.unit)+"\n"+url.href;
  }).join("\n\n");
}

function blocks(kind) {
  const rows = (publicProfile?.blocks || []).filter(b=>b.kind===kind && !b.paused);
  const lang = document.documentElement.lang;
  return [...new Set(rows.map(b=>b.key))].map(key=>{
    const group = rows.filter(b=>b.key===key);
    return [lang,"","en"].map(l=>group.find(b=>b.lang===l)).find(Boolean);
  }).filter(Boolean);
}
function block(kind,key) { return blocks(kind).find(b=>b.key===key); }

// Start the configured hero independently of the catalog.
function renderBanner() {
  const area=document.querySelector(".hero-visual");
  if (!area || area.querySelector(".hero-main[src]")) return;
  const slides = blocks("banner").filter(b=>safeHttpUrl(b.image));
  if (slides.length) {
    const media=matchMedia("(max-width:600px)");
    const link=document.createElement("a");
    const img=new Image();
    img.className="hero-main"; img.referrerPolicy="no-referrer"; img.fetchPriority="high";
    link.append(img);
    const caption=document.createElement("div");
    caption.className="caption";
    const prev=document.createElement("button"), next=document.createElement("button");
    area.replaceChildren(link,caption,prev,next);
    let index=0, start;
    const show=n=>{
      index=(n+slides.length)%slides.length;
      const b=slides[index];
      img.alt=b.title;
      delete img.dataset.failed;
      img.dataset.fallback=b.image;
      img.src=media.matches && safeHttpUrl(b.mobile) || b.image;
      caption.textContent=[b.title,b.text].filter(Boolean).join(" · ");
      caption.hidden=!caption.textContent;
      if (safeHttpUrl(b.link)) link.href=b.link;
      else link.removeAttribute("href");
    };
    prev.textContent="‹"; next.textContent="›";
    prev.className="prev";next.className="next";
    prev.setAttribute("aria-label",label("prev"));next.setAttribute("aria-label",label("next"));
    prev.hidden=next.hidden=slides.length===1;
    prev.onclick=()=>show(index-1); next.onclick=()=>show(index+1);
    area.ontouchstart=e=>{start=e.touches[0].clientX;};
    area.ontouchend=e=>{
      const dx=e.changedTouches[0].clientX-start;
      if (Math.abs(dx)>50) { if(e.cancelable)e.preventDefault(); show(index+(dx<0?1:-1)); }
    };
    media.onchange=()=>show(index);
    show(0);
  } else {
    const hero=safeHttpUrl(publicProfile?.heroImage);
    if (hero) area.querySelector(".hero-main").src=hero;
  }
}

async function operations() {
  const featured = document.querySelector("[data-featured]");
  featured.closest("section").id="featured";
  document.querySelector('[data-i18n="popular.title"]').textContent=label("featured");
  document.querySelector('[data-i18n="popular.eyebrow"]').textContent=t("nav.products","Products");
  for (const id of publicProfile?.hidden || []) {
    const section=document.getElementById(id);
    if (section) section.hidden=true;
    document.querySelectorAll('a[href="#'+id+'"]').forEach(a=>a.hidden=true);
  }
  for (const item of blocks("category").reverse()) {
    const card=[...document.querySelectorAll("[data-category]")].find(c=>c.dataset.category===item.key);
    if (!card) continue;
    card.parentElement.prepend(card);
  }
  const shortcuts=document.createElement("nav");
  shortcuts.className="hero-categories";
  shortcuts.setAttribute("aria-label",t("nav.products","Products"));
  for(const category of CATEGORIES) {
    if(!groupInfo(category.id)?.count && !inCategory(category.id).length) continue;
    const link=document.createElement("a");
    link.href="products.html?cat="+category.id+"&lang="+document.documentElement.lang;
    link.textContent=catName(category);
    shortcuts.append(link);
  }
  document.querySelector(".category-reserve")?.remove();
  if(shortcuts.childElementCount) document.querySelector(".hero-grid").append(shortcuts);
  for (const [kind,id] of [["scenario","applications"],["factory","why"],["certificate","why"],["case","applications"],["faq","faq"]]) {
    for (const b of blocks(kind)) {
      const el=document.createElement(kind==="faq"?"details":"article");
      const title=document.createElement(kind==="faq"?"summary":"h3");
      title.textContent=b.title;
      const text=document.createElement("p");
      text.textContent=b.text;
      el.append(title,text);
      if (safeHttpUrl(b.image)) {
        const img=new Image();img.loading="lazy";img.src=b.image;img.alt=b.title;
        el.append(img);
      }
      if (safeHttpUrl(b.link)) {
        const link=document.createElement("a");link.href=b.link;link.textContent=kind==="certificate"?label("evidence"):b.title||label("more");
        link.target="_blank";link.rel="noopener noreferrer";
        el.append(link);
      }
      el.className="operation";
      document.querySelector(kind==="faq"?".faq-panel":"#"+id+" .wrap").append(el);
    }
  }
  const ids = blocks("product").map(b=>b.key).slice(0,8);
  if (!ids.length || !summary || catalogError) return;
  try {
    const data=await fetchView("list",{limit:1,ids:ids.join(",")});
    const items=ids.map(id=>data.extra.find(p=>p.id===id)).filter(Boolean);
    items.forEach(p=>byId.set(p.id,p));
    if(items.length) featured.innerHTML=items.map(p=>cardHtml(p)).join("");
  } catch { /* Keep published category samples. */ }
}

function specName(name) {
  return ({Material:label("material"),Color:label("color"),Size:label("size"),Thickness:t("pd.thickness","Thickness"),
    Width:t("pd.width","Width"),"Pile height":t("pd.pile","Pile height"),Application:label("use"),"Fire protection":label("fire")})[name]
    || (Object.hasOwn(shopLabels,name)?label(name):name);
}

function localProduct(p) {
  const values = new Map((p.translations||[]).filter(t=>t.lang===document.documentElement.lang).map(t=>[t.field,t.value]));
  const ambiguous=p.specs?.some(([k,v])=>k==="Width" && v==="1m,1.22m .1.25m");
  if (!values.size && !ambiguous) return p;
  return {...p,title:values.get("Title")||p.title,translatedDescription:values.get("Description"),
    specs:p.specs.map(([k,v])=>[k,values.get(k)||(k==="Width" && ambiguous ? label("confirmWidth") : v)])};
}

function metadata() {
  const lang=document.documentElement.lang;
  const page=document.body.dataset.page;
  const url=new URL(location.href);
  const id=url.searchParams.get("id");
  const product=page==="product" ? byId.get(id) : null;
  if (page==="product" && !product || catalogError) {
    if (!document.querySelector('meta[name="robots"]')) document.head.insertAdjacentHTML("beforeend",'<meta name="robots" content="noindex">');
    return;
  }
  url.search="";url.hash="";
  if(page==="home") url.pathname=url.pathname.replace(/index\.html$/,"");
  if(product) url.searchParams.set("id",id);
  const cat=page==="catalog" && categoryOf(new URL(location.href).searchParams.get("cat"));
  if(cat) url.searchParams.set("cat",cat.id);
  const linkFor=l=>{
    const u=new URL(url);
    if(l!=="en") u.searchParams.set("lang",l);
    return u.href;
  };
  document.head.querySelectorAll('link[rel="canonical"],link[hreflang],meta[property^="og:"],script[type="application/ld+json"]').forEach(el=>el.remove());
  const description=document.querySelector('meta[name="description"]').content;
  const canonical=linkFor(lang);
  const image=product?.images[0] || document.querySelector(".hero-main")?.src || new URL("assets/logo.png",url).href;
  const add=(tag,attrs)=>{
    const el=document.createElement(tag);
    for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
    document.head.append(el);
    return el;
  };
  add("link",{rel:"canonical",href:canonical});
  for(const {id:l} of SOFORD_LANGS) add("link",{rel:"alternate",hreflang:l,href:linkFor(l)});
  for(const [key,content] of Object.entries({type:product?"product":"website",title:document.title,description,url:canonical,image}))
    add("meta",{property:"og:"+key,content});
  add("script",{type:"application/ld+json"}).textContent=JSON.stringify({"@context":"https://schema.org",
    "@type":product?"Product":page==="home"?"WebSite":"CollectionPage",name:product?.title||document.title,description,url:canonical,image});
  if(product || cat) {
    const crumbs=[[t("catalog.home","Home"),"index.html"],[t("nav.products","Products"),"products.html"]];
    const category=cat || categoryOf(product.category);
    if(category) crumbs.push([catName(category),"products.html?cat="+category.id]);
    if(product) crumbs.push([product.title,"product.html?id="+encodeURIComponent(product.id)]);
    const itemListElement=crumbs.map(([name,path],i)=>{
      const item=new URL(path,url);
      if(lang!=="en") item.searchParams.set("lang",lang);
      return {"@type":"ListItem",position:i+1,name,item:item.href};
    });
    add("script",{type:"application/ld+json"}).textContent=JSON.stringify({"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement});
  }
}

function lightCatalog() {
  const device = globalThis.navigator;
  const network = device?.connection;
  return !!network?.saveData || /^(slow-)?2g$/.test(network?.effectiveType)
    || (device?.deviceMemory > 0 && device.deviceMemory <= 2);
}

function cardImageWidth() {
  if (lightCatalog()) return 350;
  return globalThis.devicePixelRatio >= 2 ? 500 : 350;
}

function catalogImageWidth() {
  // At two columns the image occupies less than half the viewport.
  const width = globalThis.innerWidth;
  if (width >= 360 && width <= 600 && !saved("list",false)) {
    const pixels=(width-44)/2 * (globalThis.devicePixelRatio || 1);
    if (pixels<=200) return 200;
    if (pixels<=350 || globalThis.navigator?.connection?.effectiveType==="3g") return 350;
  }
  return cardImageWidth();
}

function thumbUrl(url,width) {
  return /^https:\/\/sc04\.alicdn\.com\/[^?#]+\.(jpg|png)$/i.test(url||"")
    ? url+"_"+width+"x"+width+".jpg_.webp" : url;
}
