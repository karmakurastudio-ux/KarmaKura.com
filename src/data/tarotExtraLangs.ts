import { LocalizedText, TarotCardData } from '../types';

export type ExtraLang = 'zh' | 'vi' | 'hi' | 'es';
export type CoreLang = 'th' | 'ja' | 'ko' | 'en';
export type CoreLocalizedText = Record<CoreLang, string>;

export interface RawTarotCardData {
  id: number;
  numeral: string;
  element: 'fire' | 'water' | 'air' | 'earth';
  planet: string;
  luckyNumber: string;
  name: CoreLocalizedText;
  archetype: CoreLocalizedText;
  uprightKeywords: CoreLocalizedText;
  reversedKeywords: CoreLocalizedText;
  uprightMeaning: CoreLocalizedText;
  reversedMeaning: CoreLocalizedText;
  actionHint: CoreLocalizedText;
  deepLayer: CoreLocalizedText;
}

interface TarotCardExtraCopy {
  name: Record<ExtraLang, string>;
  archetype: Record<ExtraLang, string>;
  uprightKeywords: Record<ExtraLang, string>;
  reversedKeywords: Record<ExtraLang, string>;
  uprightMeaning: Record<ExtraLang, string>;
  reversedMeaning: Record<ExtraLang, string>;
  actionHint: Record<ExtraLang, string>;
  deepLayer: Record<ExtraLang, string>;
}

const TAROT_EXTRA_LANGS: Record<number, TarotCardExtraCopy> = {
  0: {
    name: { zh: '愚者（The Fool）', vi: 'Kẻ Khờ (The Fool)', hi: 'द फूल (नई शुरुआत)', es: 'El Loco (The Fool)' },
    archetype: { zh: '純粹新起點', vi: 'Khởi đầu thuần khiết', hi: 'निर्भय आरंभ', es: 'Comienzo Puro' },
    uprightKeywords: { zh: '新旅程・自由・信任直覺', vi: 'Khởi đầu · Tự do · Niềm tin', hi: 'नई यात्रा · स्वतंत्रता · आस्था', es: 'Nuevo viaje · Libertad · Fe' },
    reversedKeywords: { zh: '猶豫・衝動・害怕改變', vi: 'Do dự · Vội vàng · Ngại đổi mới', hi: 'हिचकिचाहट · जल्दबाज़ी · भय', es: 'Duda · Impulsividad · Miedo' },
    uprightMeaning: { zh: '嶄新篇章正輕盈展開，放下舊框框，帶著好奇與信任勇敢跨出第一步。', vi: 'Một chương mới đang mở ra rạng rỡ. Hãy buông định kiến cũ và bước đi bằng sự tò mò lạc quan.', hi: 'जीवन का एक ताज़ा अध्याय खुल रहा है। पुरानी धारणाएँ छोड़कर जिज्ञासा और भरोसे के साथ पहला कदम बढ़ाएँ।', es: 'Se abre un capítulo luminoso. Suelta viejos supuestos y avanza con curiosidad y ligereza.' },
    reversedMeaning: { zh: '可能因擔心出錯而停步，或尚未看清腳下便急於跳躍，先檢查基本細節再前行。', vi: 'Bạn có thể đang chần chừ vì sợ sai hoặc bước quá vội chưa xem kỹ nền tảng. Hãy rà lại điều cơ bản.', hi: 'या तो संकोच आपको रोक रहा है या बिना तैयारी के छलाँग लग रही है; आगे बढ़ने से पहले मूल बातें जाँच लें।', es: 'La duda te frena o el impulso corre sin mirar el suelo; revisa lo esencial antes de saltar.' },
    actionHint: { zh: '48小時內嘗試一件輕鬆的新鮮小事，不必追求完美。', vi: 'Thử một trải nghiệm mới nhỏ trong 48 giờ tới mà không cần hoàn hảo.', hi: 'अगले 48 घंटों में बिना पूर्णता की चिंता किए एक छोटा नया प्रयोग करें।', es: 'Prueba en 48 horas un pequeño experimento nuevo sin exigir perfección.' },
    deepLayer: { zh: '數字0象徵無限潛能，鬆開過多預設，最契合的緣分自會靠近。', vi: 'Số 0 tượng trưng cho tiềm năng vô hạn—càng cởi mở, cơ duyên càng dễ đến.', hi: 'शून्य अनंत संभावना का प्रतीक है—अपेक्षाएँ हल्की करते ही सही संयोग जुड़ते हैं।', es: 'El cero es potencial ilimitado: soltar expectativas rígidas invita sincronicidades.' },
  },
  1: {
    name: { zh: '魔術師（The Magician）', vi: 'Ảo Thuật Gia (The Magician)', hi: 'द मैजिशियन (सृजन शक्ति)', es: 'El Mago (The Magician)' },
    archetype: { zh: '顯化與專注', vi: 'Sáng tạo & Hiện thực hóa', hi: 'कौशल व सृजन', es: 'Manifestación y Destreza' },
    uprightKeywords: { zh: '才華具備・專注・化想為真', vi: 'Đủ nguồn lực · Tập trung · Kiến tạo', hi: 'दक्षता · एकाग्रता · संकल्प सिद्धि', es: 'Ingenio · Enfoque · Creación' },
    reversedKeywords: { zh: '精力分散・自我懷疑・表達偏差', vi: 'Phân tán · Tự ti · Chưa rõ hướng', hi: 'ध्यान भटकाव · आत्म-संदेह', es: 'Energía dispersa · Duda propia' },
    uprightMeaning: { zh: '所需資源與能力皆已在手，此刻正是將靈感轉化為具體成果的黃金時刻。', vi: 'Mọi công cụ bạn cần đều đã nằm trong tay. Hãy tập trung biến ý tưởng thành thành quả thật.', hi: 'आपके पास सभी आवश्यक कौशल और साधन मौजूद हैं। स्पष्ट संकल्प से विचार को वास्तविकता में बदलें।', es: 'Ya tienes todas las herramientas sobre la mesa; enfoca tu intención para materializar resultados reales.' },
    reversedMeaning: { zh: '同時開展太多項目分散了力氣，或低估了自己；收斂焦點至最重要的一件事。', vi: 'Năng lượng đang bị chia nhỏ cho quá nhiều việc. Hãy chọn đúng một mục tiêu chính.', hi: 'बहुत से काम एक साथ लेने से ऊर्जा बिखर रही है; केवल एक प्रमुख लक्ष्य चुनें।', es: 'Tu energía se dispersa en demasiados frentes; concéntrate en un único objetivo claro.' },
    actionHint: { zh: '寫下唯一核心目標，並在今天完成第一步具體行動。', vi: 'Viết ra 1 mục tiêu chính và hoàn thành bước thực tế đầu tiên ngay hôm nay.', hi: 'एक मुख्य लक्ष्य लिखें और आज ही उसका पहला ठोस चरण पूरा करें।', es: 'Escribe una meta prioritaria y completa hoy mismo su primer paso concreto.' },
    deepLayer: { zh: '水星能量祝福清晰溝通，說清楚你的願景，助力便會集結。', vi: 'Năng lượng Sao Thủy ủng hộ giao tiếp sáng rõ—nói rõ mục tiêu, nguồn lực sẽ hội tụ.', hi: 'बुध की ऊर्जा स्पष्ट संवाद को बल देती है—विचार साफ़ रखते ही सहयोग जुटता है।', es: 'Mercurio respalda la comunicación clara: nombra tu visión con nitidez.' },
  },
  2: {
    name: { zh: '女祭司（The High Priestess）', vi: 'Nữ Tu Tối Cao (High Priestess)', hi: 'द हाई प्रीस्टेस (अंतर्ज्ञान)', es: 'La Suma Sacerdotisa' },
    archetype: { zh: '靜謐直覺', vi: 'Trực giác tĩnh lặng', hi: 'गूढ़ ज्ञान व अंतर्मन', es: 'Sabiduría Intuitiva' },
    uprightKeywords: { zh: '直覺敏銳・內在智慧・靜觀其變', vi: 'Trực giác · Bí ẩn · Lắng nghe nội tâm', hi: 'अंतर्ज्ञान · मौन ज्ञान · धैर्य', es: 'Intuición · Misterio · Quietud' },
    reversedKeywords: { zh: '忽略直覺・心浮氣躁・過度外求', vi: 'Bỏ qua trực giác · Nóng vội', hi: 'अंतर्मन की अनदेखी · अधीरता', es: 'Ignorar la intuición · Ruido mental' },
    uprightMeaning: { zh: '答案早已藏在平靜的直覺與夢境裡，暫時放慢腳步傾聽內心勝過急促詢問他人。', vi: 'Câu trả lời đang nằm sẵn trong trực giác tĩnh lặng và giấc mơ của bạn. Hãy lắng nghe trước khi vội quyết.', hi: 'सही उत्तर आपके शांत अंतर्मन और सपनों में छिपा है। बाहरी शोर से दूर रहकर भीतर की आवाज़ सुनें।', es: 'Las respuestas ya habitan en tu intuición serena; escuchar el silencio revelará más que la prisa.' },
    reversedMeaning: { zh: '外界聲音太吵掩蓋了你的判斷，給自己一段安靜獨處時間即可重拾清澈。', vi: 'Tiếng ồn xung quanh đang lấn át cảm nhận thật của bạn. Hãy dành khoảng lặng riêng.', hi: 'बाहरी राय आपके स्पष्ट अनुभव को ढक रही है; थोड़ा एकांत लेकर मन शांत करें।', es: 'El ruido externo tapa tu brújula interior; regálate unos minutos de silencio real.' },
    actionHint: { zh: '今晚睡前安靜坐3分鐘，把腦海浮現的第一個念頭寫下來。', vi: 'Ngồi yên 3 phút tối nay và ghi lại suy nghĩ đầu tiên xuất hiện nhẹ nhàng.', hi: 'आज रात 3 मिनट शांत बैठें और मन में उभरा पहला शांत विचार लिख लें।', es: 'Siéntate en calma tres minutos esta noche y anota la primera idea serena que surja.' },
    deepLayer: { zh: '月光之牌提醒：有些真相在溫柔等待中才會完整顯影。', vi: 'Lá bài ánh trăng nhắc rằng có những sự thật chỉ lộ rõ khi ta đủ bình tĩnh chờ đợi.', hi: 'चंद्र तत्व बताता है कि कुछ सत्य धैर्य और शांति से ही पूरी तरह प्रकट होते हैं।', es: 'La luna enseña que ciertas verdades maduran en la calma antes de revelarse.' },
  },
  3: {
    name: { zh: '皇后（The Empress）', vi: 'Nữ Hoàng (The Empress)', hi: 'द एम्प्रेस (समृद्धि व सृजन)', es: 'La Emperatriz' },
    archetype: { zh: '豐盛與滋養', vi: 'Sung túc & Nuôi dưỡng', hi: 'पोषण व प्रचुरता', es: 'Abundancia y Cuidado' },
    uprightKeywords: { zh: '豐盛・溫暖・創意綻放', vi: 'Thịnh vượng · Ấm áp · Sáng tạo', hi: 'समृद्धि · स्नेह · रचनात्मकता', es: 'Abundancia · Calidez · Creatividad' },
    reversedKeywords: { zh: '過度付出・忽略自我・靈感停滯', vi: 'Quá sức vì người khác · Quên chăm mình', hi: 'स्वयं की उपेक्षा · थकान', es: 'Descuidarte · Bloqueo creativo' },
    uprightMeaning: { zh: '溫暖豐饒的生長季降臨！無論情感、家庭或創意計畫都正在得到滋養與豐厚收穫。', vi: 'Mùa sinh trưởng sung túc đang đến! Tình cảm, gia đình và ý tưởng sáng tạo đều nảy nở đẹp đẽ.', hi: 'समृद्धि और सृजन का सुखद समय है। प्रेम, परिवार और नए विचारों में भरपूर वृद्धि होगी।', es: 'Llega una etapa fértil y cálida: tus proyectos, afectos y creatividad florecen con abundancia.' },
    reversedMeaning: { zh: '照顧別人太久忘了疼惜自己；先補滿自己的睡眠與愉悅感，靈感就會回流。', vi: 'Bạn chăm lo cho mọi người quá nhiều mà quên bản thân. Hãy tự chăm sóc mình trước.', hi: 'दूसरों की देखभाल में स्वयं को थका लिया है; पहले अपना आराम और आनंद लौटाएँ।', es: 'Has dado demasiado hacia afuera; nutrirte primero devolverá tu fluidez creativa.' },
    actionHint: { zh: '今天做一件讓感官放鬆的事：好好吃頓飯、親近植物或早點休息。', vi: 'Hôm nay hãy tự chăm mình bằng bữa ăn ngon, đi dạo gần cây xanh hoặc ngủ sớm.', hi: 'आज प्रकृति के पास थोड़ा समय बिताएँ या स्वयं को एक सुखद आराम दें।', es: 'Regálate hoy algo que nutra tus sentidos: buena comida, naturaleza o descanso real.' },
    deepLayer: { zh: '金星能量告訴你：溫柔善待生活本身，就是最長久的聚財之道。', vi: 'Năng lượng Sao Kim nhắc rằng yêu thương cuộc sống chính là gốc rễ của thịnh vượng.', hi: 'शुक्र की कृपा कहती है कि सौंदर्य और आभार से समृद्धि स्वतः आकर्षित होती है।', es: 'Venus recuerda que cuidar la belleza cotidiana atrae prosperidad duradera.' },
  },
  4: {
    name: { zh: '皇帝（The Emperor）', vi: 'Hoàng Đế (The Emperor)', hi: 'द एम्परर (स्थिरता व नेतृत्व)', es: 'El Emperador' },
    archetype: { zh: '秩序與守護', vi: 'Trật tự & Vững chãi', hi: 'अनुशासन व आधार', es: 'Estructura y Firmeza' },
    uprightKeywords: { zh: '穩固基礎・領導力・清晰界線', vi: 'Ổn định · Bản lĩnh · Ranh giới rõ', hi: 'स्थिरता · नेतृत्व · स्पष्ट सीमा', es: 'Estabilidad · Liderazgo · Orden' },
    reversedKeywords: { zh: '過度僵硬・控制焦慮・缺乏規劃', vi: 'Cứng nhắc · Thiếu kế hoạch', hi: 'अधिक कठोरता · अव्यवस्था', es: 'Rigidez · Falta de estructura' },
    uprightMeaning: { zh: '以清晰結構和穩健紀律掌舵，現在正是建立長期事業、財務與安全基石的時刻。', vi: 'Kỷ luật và cấu trúc rõ ràng đang giúp bạn đứng vững—rất thuận xây nền móng sự nghiệp và tài chính.', hi: 'सुव्यवस्थित योजना और दृढ़ नेतृत्व से करियर व वित्त में मजबूत नींव तैयार हो रही है।', es: 'El orden sereno y los límites claros construyen hoy bases sólidas para tu trabajo y finanzas.' },
    reversedMeaning: { zh: '過度想控制細節反而緊繃，或計劃過於鬆散；在彈性與原則之間找回平衡。', vi: 'Kiểm soát quá chặt gây mệt mỏi, hoặc thiếu khung kế hoạch. Hãy giữ nguyên tắc nhưng vẫn linh hoạt.', hi: 'अधिक नियंत्रण से तनाव बढ़ सकता है; दृढ़ता के साथ थोड़ी नम्रता अपनाएँ।', es: 'El exceso de control tensa o la falta de orden dispersa; equilibra firmeza con flexibilidad.' },
    actionHint: { zh: '把一件雜亂事項排成3個明確步驟，立刻就能重拾掌控感。', vi: 'Sắp xếp một việc đang rối thành 3 bước rõ ràng để lấy lại thế chủ động.', hi: 'किसी एक उलझे काम को 3 सरल चरणों में बाँट लें—तुरंत स्पष्टता आएगी।', es: 'Ordena un asunto caótico en tres pasos simples para recuperar control sereno.' },
    deepLayer: { zh: '真正的力量不是強壓，而是溫和卻不可動搖的承諾。', vi: 'Sức mạnh đích thực không phải áp đặt, mà là lời hứa vững vàng và đáng tin.', hi: 'सच्ची शक्ति कठोरता नहीं, बल्कि शांत और भरोसेमंद स्थिरता है।', es: 'La verdadera autoridad es serena, protectora y constante.' },
  },
  5: {
    name: { zh: '教皇（The Hierophant）', vi: 'Giáo Hoàng (The Hierophant)', hi: 'द हायरोफैंट (गुरु व परंपरा)', es: 'El Sumo Sacerdote' },
    archetype: { zh: '傳承與良師', vi: 'Truyền thống & Người dẫn lối', hi: 'विवेक व मार्गदर्शन', es: 'Sabiduría y Mentores' },
    uprightKeywords: { zh: '貴人指點・傳統智慧・誠信', vi: 'Thầy giỏi · Giá trị bền vững · Học hỏi', hi: 'गुरु कृपा · नैतिकता · ज्ञान', es: 'Mentoría · Tradición · Ética' },
    reversedKeywords: { zh: '墨守成規・渴望走自己的路', vi: 'Rập khuôn · Muốn phá cách', hi: 'अंधानुकरण से मुक्ति · स्वतंत्र राह', es: 'Rigidez · Buscar tu propio camino' },
    uprightMeaning: { zh: '遵循經得起時間考驗的方法，或向經驗豐富的前輩請益，將為你省下大量彎路。', vi: 'Lời khuyên từ người đi trước hoặc phương pháp chuẩn mực truyền thống sẽ giúp bạn đi rất chắc.', hi: 'अनुभवी गुरु, परंपरागत ज्ञान और नैतिक मार्ग पर चलने से स्पष्ट सफलता मिलेगी।', es: 'Un mentor sabio o un método probado por el tiempo te ahorrará rodeos innecesarios.' },
    reversedMeaning: { zh: '舊規則已不再完全適合現在的你，保留核心價值，同時勇敢微調屬於自己的做法。', vi: 'Quy tắc cũ có thể không còn vừa vặn nữa—hãy giữ cốt lõi tốt đẹp và linh hoạt cách làm mới.', hi: 'पुरानी रूढ़ियाँ अब सीमित लग सकती हैं; मूल्यों को रखते हुए अपना नया तरीका चुनें।', es: 'Alguna regla antigua ya te queda estrecha; conserva la esencia y adapta tu camino.' },
    actionHint: { zh: '向一位你信任的前輩或可靠知識來源請教一個具體問題。', vi: 'Hỏi một người có kinh nghiệm đáng tin hoặc đọc tài liệu chuẩn về điều bạn đang băn khoăn.', hi: 'किसी विश्वसनीय गुरु या अनुभवी व्यक्ति से एक स्पष्ट सलाह लें।', es: 'Consulta una pregunta concreta a un mentor o fuente confiable hoy.' },
    deepLayer: { zh: '真正的智慧連結過去與未來，既根基深厚又不失仁心。', vi: 'Trí tuệ sâu sắc luôn kết nối nền tảng truyền thống với lòng nhân hậu.', hi: 'सच्चा ज्ञान परंपरा और करुणा के संगम से जन्म लेता है।', es: 'La sabiduría une raíces firmes con un corazón abierto.' },
  },
  6: {
    name: { zh: '戀人（The Lovers）', vi: 'Đôi Tình Nhân (The Lovers)', hi: 'द लवर्स (प्रेम व चुनाव)', es: 'Los Enamorados' },
    archetype: { zh: '心靈契合與抉擇', vi: 'Hòa hợp & Lựa chọn từ tim', hi: 'सामंजस्य व हृदय का निर्णय', es: 'Armonía y Elección' },
    uprightKeywords: { zh: '真誠相愛・默契・遵從本心', vi: 'Tình yêu chân thành · Hòa hợp · Lựa chọn đúng', hi: 'सच्चा प्रेम · साझेदारी · सही चयन', es: 'Amor sincero · Unión · Elección' },
    reversedKeywords: { zh: '價值分歧・猶豫不決・失去平衡', vi: 'Lệch nhịp · Phân vân · Thiếu cân bằng', hi: 'असंतुलन · दुविधा · संवाद कमी', es: 'Duda afectiva · Desequilibrio' },
    uprightMeaning: { zh: '情感與合作迎來真誠共鳴！這也是提醒你做出忠於內心價值的清晰選擇。', vi: 'Sự đồng điệu chân thành đang nở rộ trong tình cảm lẫn hợp tác. Hãy chọn điều đúng với giá trị của bạn.', hi: 'रिश्तों और साझेदारी में गहरी समझ व प्रेम का योग है। अपने मूल्यों के अनुरूप सच्चा चुनाव करें।', es: 'Sincronía sincera en el amor y alianzas; elige aquello que honre tus valores más profundos.' },
    reversedMeaning: { zh: '先釐清自己真正要什麼，避免因迎合他人而勉強自己，坦誠對話能修復裂痕。', vi: 'Đừng chọn chỉ để làm vừa lòng người khác. Hãy thành thật với chính mình trước.', hi: 'दूसरों को खुश करने के लिए अपने मन के विरुद्ध निर्णय न लें; स्पष्ट संवाद से संतुलन लौटेगा।', es: 'Alinea primero lo que realmente deseas antes de prometer; la honestidad repara tensiones.' },
    actionHint: { zh: '對重要的人說一句真誠感謝，或明確寫下你心中的優先順序。', vi: 'Nói một lời cảm ơn thật lòng với người quan trọng hoặc chốt rõ ưu tiên của bạn.', hi: 'किसी प्रियजन से सच्चे मन से कृतज्ञता कहें या अपनी प्राथमिकता स्पष्ट करें।', es: 'Expresa gratitud sincera a alguien querido o define con claridad tu prioridad.' },
    deepLayer: { zh: '當行動與信念一致時，最深的幸福感便會湧現。', vi: 'Khi lựa chọn khớp với trái tim, cảm giác bình an và hạnh phúc sẽ tự đến.', hi: 'जब कर्म और हृदय एक स्वर में हों, तभी सच्चा सुख मिलता है।', es: 'La armonía nace cuando tus actos coinciden con tu verdad interior.' },
  },
  7: {
    name: { zh: '戰車（The Chariot）', vi: 'Cỗ Xe (The Chariot)', hi: 'द चैरियट (विजय व गति)', es: 'El Carro' },
    archetype: { zh: '破浪前行', vi: 'Bứt phá & Chiến thắng', hi: 'दृढ़ इच्छाशक्ति व जीत', es: 'Impulso y Victoria' },
    uprightKeywords: { zh: '突破・勝利・專注掌控', vi: 'Tiến mạnh · Chiến thắng · Quyết tâm', hi: 'विजय · गति · आत्म-नियंत्रण', es: 'Avance · Triunfo · Determinación' },
    reversedKeywords: { zh: '方向迷失・急躁拉扯・暫時受阻', vi: 'Mất lái · Nóng vội · Chững nhẹ', hi: 'दिशा भ्रम · जल्दबाज़ी', es: 'Falta de rumbo · Impaciencia' },
    uprightMeaning: { zh: '強勁動能助你突破僵局！穩握韁繩、聚焦方向，勝利與進展近在眼前。', vi: 'Đà tiến mạnh mẽ đang giúp bạn vượt chướng ngại. Giữ chắc tay lái và tiến thẳng về đích!', hi: 'मजबूत संकल्प और संतुलन से बड़ी सफलता व तेज़ प्रगति का समय आ गया है।', es: 'Un impulso decidido destraba el camino; mantén el rumbo firme y conquistarás tu meta.' },
    reversedMeaning: { zh: '內在兩種想法互相拉扯，先暫停校準方向，再加速才不會白費力氣。', vi: 'Hai luồng ý nghĩ đang kéo ngược nhau. Dừng lại chỉnh hướng rồi hãy tăng tốc.', hi: 'विरोधी विचारों से गति धीमी है; पहले दिशा तय करें फिर आगे बढ़ें।', es: 'Fuerzas opuestas tiran en dos sentidos; detente un momento a recalibrar tu rumbo.' },
    actionHint: { zh: '選定本週最想攻克的一個難關，全神貫注推進30分鐘。', vi: 'Chọn 1 việc khó nhất tuần này và tập trung xử lý liên tục 30 phút.', hi: 'इस सप्ताह के सबसे अहम लक्ष्य पर आज पूरे 30 मिनट एकाग्रता से काम करें।', es: 'Dedica hoy 30 minutos sin distracciones al reto clave de tu semana.' },
    deepLayer: { zh: '真正的凱旋來自駕馭情緒與理智並肩前進。', vi: 'Chiến thắng bền vững đến từ việc hài hòa cả lý trí lẫn cảm xúc.', hi: 'सच्ची विजय भावना और विवेक दोनों को साथ साधने से मिलती है।', es: 'El triunfo nace al alinear corazón y razón en una misma dirección.' },
  },
  8: {
    name: { zh: '力量（Strength）', vi: 'Sức Mạnh (Strength)', hi: 'स्ट्रेंथ (सौम्य साहस)', es: 'La Fuerza' },
    archetype: { zh: '以柔克剛', vi: 'Bản lĩnh dịu dàng', hi: 'धैर्य व आंतरिक बल', es: 'Coraje Sereno' },
    uprightKeywords: { zh: '內在勇氣・耐心・溫柔堅定', vi: 'Kiên cường · Dịu dàng · Tự tin', hi: 'सौम्य साहस · धैर्य · करुणा', es: 'Valor suave · Paciencia · Compasión' },
    reversedKeywords: { zh: '疲憊・自我懷疑・情緒緊繃', vi: 'Mệt mỏi · Nghi ngờ bản thân', hi: 'थकान · आत्मविश्वास की कमी', es: 'Cansancio · Duda interna' },
    uprightMeaning: { zh: '你比自己想像得更堅強！不靠硬碰硬，而是用溫柔耐心與自信就能馴服眼前難題。', vi: 'Bạn mạnh mẽ hơn mình nghĩ rất nhiều! Sự điềm tĩnh và lòng nhân hậu sẽ hóa giải thử thách nhẹ nhàng.', hi: 'आप अपनी सोच से कहीं अधिक सशक्त हैं। कठोरता नहीं, बल्कि धैर्य और करुणा से हर कठिन परिस्थिति सुलझेगी।', es: 'Eres más fuerte de lo que crees: la paciencia cálida y la confianza serena doman cualquier reto.' },
    reversedMeaning: { zh: '別因暫時疲累而否定自己，休息充電後你的溫柔力量將再次耀眼。', vi: 'Đừng tự trách khi thấy mệt. Nghỉ ngơi nạp lại năng lượng rồi sức mạnh bên trong sẽ hồi phục.', hi: 'अस्थायी थकान को कमज़ोरी न मानें; थोड़ा विश्राम आपका आत्मबल फिर जगा देगा।', es: 'No confundas cansancio con debilidad; descansa y tu fuerza interior regresará intacta.' },
    actionHint: { zh: '面對壓力時先放柔語氣與呼吸，感受穩定的力量回到胸口。', vi: 'Khi gặp áp lực, hãy thả lỏng vai và thở chậm để cảm nhận sự vững vàng bên trong.', hi: 'कठिन पल में मधुर वाणी और शांत श्वास चुनें—वही आपकी सबसे बड़ी शक्ति है।', es: 'Responde hoy con voz serena ante cualquier tensión; ahí reside tu verdadero poder.' },
    deepLayer: { zh: '柔中帶剛的定力，是穿越風浪最可靠的護身符。', vi: 'Sự mềm mỏng mà kiên định là tấm khiên tốt nhất vượt qua sóng gió.', hi: 'कोमलता में छिपा धैर्य हर तूफ़ान को शांत कर देता है।', es: 'La templanza amable supera lo que la fuerza bruta no alcanza.' },
  },
  9: {
    name: { zh: '隱者（The Hermit）', vi: 'Ẩn Sĩ (The Hermit)', hi: 'द हर्मिट (आत्मचिंतन)', es: 'El Ermitaño' },
    archetype: { zh: '內在明燈', vi: 'Ánh đèn nội tâm', hi: 'अंतर्मुखी विवेक', es: 'Luz Interior' },
    uprightKeywords: { zh: '獨處反思・清晰智慧・內省', vi: 'Tĩnh tâm · Suy ngẫm · Sáng rõ', hi: 'आत्ममंथन · शांति · सच्ची दिशा', es: 'Reflexión · Claridad · Calma' },
    reversedKeywords: { zh: '過度孤立・逃避人群・思緒過載', vi: 'Khép kín quá mức · Quá tải suy nghĩ', hi: 'अकेलापन · अधिक सोचना', es: 'Aislamiento excesivo · Sobrepensar' },
    uprightMeaning: { zh: '暫時退一步遠離喧囂，你的提燈正照亮真正重要的下一步，不急不躁最得智慧。', vi: 'Tạm lùi khỏi ồn ào một chút—ngọn đèn nội tâm đang soi sáng đúng bước tiếp theo bạn cần.', hi: 'थोड़ी देर कोलाहल से दूर शांत चिंतन करें—आपका भीतर का दीप बिल्कुल सही राह दिखा रहा है।', es: 'Apartarte un momento del ruido ilumina con nitidez el próximo paso verdadero.' },
    reversedMeaning: { zh: '適當獨處有助充電，但過度封閉會倍感孤單；向一位理解你的朋友輕輕開口吧。', vi: 'Tĩnh lặng là tốt nhưng đừng tự cô lập quá lâu; hãy chia sẻ với một người bạn tin cậy.', hi: 'अकेले सब सहने के बजाय किसी समझदार मित्र से मन की बात साझा करें।', es: 'El retiro sana, pero el aislamiento pesa; comparte un poco de lo que sientes con alguien cercano.' },
    actionHint: { zh: '今天留給自己15分鐘安靜散步或寫日記，聽見真實心聲。', vi: 'Dành 15 phút đi bộ yên tĩnh hoặc viết nhật ký để nghe lòng mình rõ hơn.', hi: 'आज 15 मिनट शांत टहलें या डायरी में अपने सच्चे विचार लिखें।', es: 'Tómate 15 minutos de paseo tranquilo o escritura para aclarar tu mente.' },
    deepLayer: { zh: '提燈一次只照亮前一步，而那一步就足以帶你走出迷霧。', vi: 'Ngọn đèn chỉ cần soi sáng một bước phía trước là đủ dẫn bạn ra khỏi sương mù.', hi: 'एक दीप केवल अगला कदम उजाला करता है, और वही मंज़िल तक ले जाने को पर्याप्त है।', es: 'Tu linterna ilumina el paso inmediato, y con ese paso basta para avanzar.' },
  },
  10: {
    name: { zh: '命運之輪（Wheel of Fortune）', vi: 'Bánh Xe Số Phận (Wheel of Fortune)', hi: 'व्हील ऑफ़ फ़ॉर्च्यून (भाग्य चक्र)', es: 'La Rueda de la Fortuna' },
    archetype: { zh: '好運轉折', vi: 'Bước ngoặt vận may', hi: 'शुभ परिवर्तन व समय चक्र', es: 'Giro de Fortuna' },
    uprightKeywords: { zh: '轉運良機・順流・意外驚喜', vi: 'Vận may xoay chiều · Cơ hội mới', hi: 'भाग्योदय · सुखद मोड़ · अवसर', es: 'Buena racha · Cambio · Destino' },
    reversedKeywords: { zh: '短暫延遲・抗拒變化・等待時機', vi: 'Chậm nhịp tạm thời · Ngại thay đổi', hi: 'अस्थायी विलंब · धैर्य परीक्षा', es: 'Demora temporal · Resistir el cambio' },
    uprightMeaning: { zh: '命運之輪正向有利的一面轉動！意想不到的好機緣與轉折即將敲門，準備迎接順風。', vi: 'Bánh xe vận mệnh đang xoay về phía sáng! Cơ hội bất ngờ và chuyển biến tích cực sắp gõ cửa.', hi: 'भाग्य का चक्र आपके अनुकूल घूम रहा है! सुखद संयोग और नए अवसर शीघ्र द्वार पर हैं।', es: 'La rueda gira a tu favor: oportunidades inesperadas y giros afortunados se acercan.' },
    reversedMeaning: { zh: '進度稍微放緩只是為了避開彎路，不必硬推，順勢調整很快就能再度啟程。', vi: 'Mọi thứ chậm lại một nhịp chỉ để bạn kịp điều chỉnh tốt hơn—đừng nóng ruột.', hi: 'थोड़ी धीमी गति आपको बेहतर तैयारी का समय दे रही है; समय शीघ्र बदलेगा।', es: 'Una pausa pasajera solo reacomoda las piezas; fluye con el cambio sin forzarlo.' },
    actionHint: { zh: '對今天出現的小巧合或新邀約說聲「好」，看看它帶來的驚喜。', vi: 'Hãy mở lòng đón nhận một lời mời hoặc sự trùng hợp thú vị trong hôm nay.', hi: 'आज मिलने वाले किसी नए अवसर या संयोग का खुले मन से स्वागत करें।', es: 'Acepta con mente abierta una coincidencia o invitación inesperada hoy.' },
    deepLayer: { zh: '萬物皆有盈虧循環，保持中心平穩便能乘風而起。', vi: 'Vạn vật vận hành theo chu kỳ—giữ tâm vững bạn sẽ luôn đón được gió lành.', hi: 'समय का चक्र सदैव गतिशील है; शांत केंद्र में रहकर आप हर मोड़ का लाभ उठा सकते हैं।', es: 'Todo gira en ciclos; mantener tu centro te permite aprovechar cada viento favorable.' },
  },
  11: {
    name: { zh: '正義（Justice）', vi: 'Công Lý (Justice)', hi: 'जस्टिस (न्याय व संतुलन)', es: 'La Justicia' },
    archetype: { zh: '公平與真相', vi: 'Công bằng & Minh bạch', hi: 'सत्य व संतुलन', es: 'Equilibrio y Verdad' },
    uprightKeywords: { zh: '公正結果・真相大白・平衡', vi: 'Công bằng · Rõ ràng · Trách nhiệm', hi: 'न्याय · निष्पक्षता · स्पष्टता', es: 'Equidad · Verdad · Claridad' },
    reversedKeywords: { zh: '資訊不全・失衡・逃避面對', vi: 'Thiếu công tâm · Chưa rõ dữ kiện', hi: 'असंतुलन · अधूरी जानकारी', es: 'Desequilibrio · Datos incompletos' },
    uprightMeaning: { zh: '因果清晰、公平降臨！你的誠實與踏實付出將得到公正評價，適合簽約或釐清權責。', vi: 'Sự công bằng và minh bạch đang lên tiếng. Công sức chân thật của bạn sẽ được ghi nhận xứng đáng.', hi: 'सत्य और न्याय का समय है। आपकी ईमानदारी व परिश्रम का उचित और संतुलित फल प्राप्त होगा।', es: 'Llega claridad justa: tu integridad rinde frutos equilibrados; buen momento para acuerdos claros.' },
    reversedMeaning: { zh: '先核對所有事實再下結論，也要誠實檢視自己在關係或工作中的付出是否失衡。', vi: 'Hãy kiểm tra đủ thông tin trước khi đánh giá và xem lại sự cân bằng cho – nhận.', hi: 'निर्णय से पहले सभी तथ्य जाँच लें और अपने समय व ऊर्जा का संतुलन सुधारें।', es: 'Verifica todos los hechos antes de juzgar y revisa si algún trato está desequilibrado.' },
    actionHint: { zh: '把一件重要約定白紙黑字確認清楚，讓彼此都安心。', vi: 'Xác nhận rõ ràng bằng văn bản một thỏa thuận quan trọng để đôi bên yên tâm.', hi: 'किसी महत्वपूर्ण समझौते या योजना को स्पष्ट रूप से लिखकर पक्का करें।', es: 'Deja por escrito con claridad un acuerdo importante para tranquilidad de todos.' },
    deepLayer: { zh: '清澈的選擇會為未來種下最穩固的安心感。', vi: 'Sự minh bạch hôm nay là nền tảng cho sự an tâm lâu dài.', hi: 'सत्यनिष्ठा से लिया गया निर्णय दीर्घकालिक शांति देता है।', es: 'Elegir con transparencia siembra tranquilidad duradera.' },
  },
  12: {
    name: { zh: '倒吊人（The Hanged Man）', vi: 'Người Treo Ngược (Hanged Man)', hi: 'द हैंग्ड मैन (नया दृष्टिकोण)', es: 'El Colgado' },
    archetype: { zh: '換位頓悟', vi: 'Đổi góc nhìn & Khai sáng', hi: 'धैर्य व नई दृष्टि', es: 'Nueva Perspectiva' },
    uprightKeywords: { zh: '轉換視角・靜待・放下執著', vi: 'Góc nhìn mới · Tạm dừng · Buông nhẹ', hi: 'नया नजरिया · ठहराव · समर्पण', es: 'Pausa sabia · Cambio de mirada' },
    reversedKeywords: { zh: '白費等待・原地打轉・該行動了', vi: 'Trì hoãn quá lâu · Cần bước ra', hi: 'अनावश्यक प्रतीक्षा · जड़ता तोड़ना', es: 'Estancamiento · Hora de soltar' },
    uprightMeaning: { zh: '暫時的停頓不是浪費，而是邀請你換個角度看事情——原本卡住的結會突然鬆開。', vi: 'Khoảng dừng này không vô ích; khi bạn thử nhìn từ góc khác, nút thắt sẽ tự mở ra.', hi: 'यह ठहराव व्यर्थ नहीं है—दृष्टिकोण बदलते ही जटिल समस्या का सरल उपाय दिख जाएगा।', es: 'Esta pausa no es tiempo perdido: mirar la situación desde otro ángulo destraba el nudo.' },
    reversedMeaning: { zh: '等待的功課已經完成，不再需要無謂犧牲，是時候輕快踏出下一步了。', vi: 'Bạn đã suy ngẫm đủ lâu rồi—đã đến lúc dừng trì hoãn và chủ động bước tiếp.', hi: 'प्रतीक्षा का समय पूरा हुआ; अब अनावश्यक उलझन छोड़कर आगे बढ़ने की बारी है।', es: 'La espera ya cumplió su propósito; suelta la indecisión y vuelve a moverte.' },
    actionHint: { zh: '針對困擾你的問題，寫下一個與以往完全相反的解決想法。', vi: 'Viết ra một cách nhìn hoàn toàn mới cho vấn đề đang làm bạn vướng bận.', hi: 'अपनी उलझन को किसी मित्र की नज़र से देखकर एक नया विकल्प लिखें।', es: 'Anota una perspectiva completamente distinta sobre el asunto que te inquieta.' },
    deepLayer: { zh: '退一步海闊天空，鬆手反而讓你看見全景。', vi: 'Lùi một bước để thấy cả bầu trời—buông căng thẳng sẽ thấy rõ lối đi.', hi: 'हठ छोड़ते ही मन को नई स्पष्टता और शांति मिलती है।', es: 'Soltar la prisa te deja ver el mapa completo.' },
  },
  13: {
    name: { zh: '死神・蛻變（Death）', vi: 'Sự Chuyển Hóa (Death)', hi: 'डेथ (शुभ रूपांतरण)', es: 'La Muerte (Transformación)' },
    archetype: { zh: '破繭重生', vi: 'Khép cũ mở mới', hi: 'नवीनीकरण व पुनर्जन्म', es: 'Renacimiento Profundo' },
    uprightKeywords: { zh: '圓滿結束・蛻變・迎接新生', vi: 'Khép lại · Lột xác · Khởi sinh mới', hi: 'परिवर्तन · पुराना अंत · नया उदय', es: 'Cierre · Transformación · Renacer' },
    reversedKeywords: { zh: '緊抓過去・拖延告別・害怕轉型', vi: 'Bám víu quá khứ · Ngại bước sang trang', hi: 'परिवर्तन का विरोध · पुरानी आदत', es: 'Apego al pasado · Resistencia' },
    uprightMeaning: { zh: '別害怕這張牌——它象徵溫柔而徹底的「破繭重生」。結束消耗你的舊階段，黎明正為你展開！', vi: 'Đừng lo lắng trước lá bài này—nó báo hiệu sự lột xác tốt đẹp: khép lại điều đã cũ để đón bình minh mới.', hi: 'यह कार्ड भय का नहीं बल्कि शुभ कायाकल्प का प्रतीक है—पुराना बोझ समाप्त होकर नया सवेरा आ रहा है।', es: 'No temas a esta carta: anuncia un cierre liberador para dar paso a un amanecer completamente nuevo.' },
    reversedMeaning: { zh: '緊抓已經過期的習慣只會消耗心力；溫柔告別過去，新機會才能進駐。', vi: 'Giữ mãi điều đã hết duyên khiến bạn mệt mỏi. Hãy dịu dàng khép lại để đón điều tươi mới.', hi: 'जो अध्याय पूरा हो चुका है उसे पकड़े रहने से थकान बढ़ती है—प्रेम से विदा लें।', es: 'Aferrarte a una etapa cumplida retrasa lo nuevo; despídete con gratitud.' },
    actionHint: { zh: '整理並放下今天一件不再適合你的舊物品或舊習慣。', vi: 'Dọn bỏ một món đồ cũ hoặc thói quen không còn phù hợp để đón năng lượng mới.', hi: 'आज किसी एक पुरानी अनुपयोगी वस्तु या आदत को विदा करें।', es: 'Suelta hoy un objeto o hábito viejo para hacer espacio a lo nuevo.' },
    deepLayer: { zh: '落葉化作春泥，每一次圓滿道別都孕育更豐盛的新芽。', vi: 'Lá rụng để chồi non nảy lộc—mỗi lần khép lại đều mở ra sức sống mới.', hi: 'पतझड़ के बाद ही वसंत आता है; हर अंत एक उज्ज्वल आरंभ का द्वार है।', es: 'Cada cierre honesto abona la tierra de una vida más libre.' },
  },
  14: {
    name: { zh: '節制（Temperance）', vi: 'Chừng Mực (Temperance)', hi: 'टेम्परेंस (संतुलन व चिकित्सा)', es: 'La Templanza' },
    archetype: { zh: '和諧療癒', vi: 'Điều hòa & Chữa lành', hi: 'सामंजस्य व शांति', es: 'Alquimia y Calma' },
    uprightKeywords: { zh: '平衡・療癒・溫和進展', vi: 'Cân bằng · Chữa lành · Hài hòa', hi: 'संतुलन · आरोग्य · धैर्यपूर्ण मेल', es: 'Armonía · Sanación · Equilibrio' },
    reversedKeywords: { zh: '走極端・心急・作息失調', vi: 'Cực đoan · Nóng vội · Mất cân bằng', hi: 'असंतुलन · अति करना · अधीरता', es: 'Excesos · Impaciencia · Desajuste' },
    uprightMeaning: { zh: '一切正逐漸調和成最舒服的狀態！保持適度節奏與耐心，身心與關係都會獲得深層療癒。', vi: 'Mọi thứ đang dần hòa quyện êm đẹp. Giữ nhịp sống cân bằng sẽ mang lại sự chữa lành sâu sắc.', hi: 'जीवन में सुंदर संतुलन और मानसिक शांति लौट रही है। मध्यम मार्ग अपनाने से श्रेष्ठ परिणाम मिलेंगे।', es: 'Las piezas se mezclan con armonía; el equilibrio paciente trae sanación profunda.' },
    reversedMeaning: { zh: '最近可能工作太拼或情緒起伏偏大，把生活拉回溫和中道就能立刻舒緩。', vi: 'Có vẻ bạn đang dồn sức quá mức vào một phía. Hãy kéo nhịp sống về trạng thái cân bằng.', hi: 'अति श्रम या चिंता से संतुलन बिगड़ रहा है; विश्राम और काम में उचित तालमेल बिठाएँ।', es: 'Algún exceso te sacó de eje; vuelve a un ritmo moderado y amable.' },
    actionHint: { zh: '今天喝足溫水、放慢說話速度，讓身心重新對齊。', vi: 'Uống đủ nước ấm và làm chậm nhịp độ hôm nay để cơ thể được hồi phục.', hi: 'आज पर्याप्त जल पिएँ और अपने काम व आराम के बीच सुंदर संतुलन रखें।', es: 'Hidrata tu cuerpo y reduce el apuro hoy para restaurar tu equilibrio.' },
    deepLayer: { zh: '最珍貴的煉金術，是在日常點滴裡調和出長久平靜。', vi: 'Phép màu bền bỉ nhất là giữ được sự điều độ giữa đời thường.', hi: 'संतुलन ही दीर्घकालिक सुख और सफलता की सच्ची कुंजी है।', es: 'La verdadera alquimia consiste en mezclar acción y calma en justa medida.' },
  },
  15: {
    name: { zh: '惡魔・覺醒界線（The Devil）', vi: 'Xiềng Xích & Giải Thoát (The Devil)', hi: 'द डेविल (मोह से मुक्ति)', es: 'El Diablo (Liberación)' },
    archetype: { zh: '覺察束縛與自由', vi: 'Nhận diện ràng buộc để tự do', hi: 'आसक्ति से जागरण', es: 'Conciencia y Liberación' },
    uprightKeywords: { zh: '覺察執念・誘惑・重拾自主權', vi: 'Nhận diện thói quen · Lấy lại tự chủ', hi: 'आत्म-जागरूकता · बंधन पहचानना', es: 'Apego · Tentación · Poder propio' },
    reversedKeywords: { zh: '掙脫枷鎖・清醒・重獲自由', vi: 'Thoát khỏi ràng buộc · Tự do trở lại', hi: 'बंधन मुक्ति · नई स्वतंत्रता', es: 'Liberación · Claridad · Desapego' },
    uprightMeaning: { zh: '溫柔看見那些讓你感到被困住的習慣、擔憂或討好——其實鎖鍊很鬆，你隨時能拿回自主權。', vi: 'Hãy nhìn rõ thói quen hay nỗi lo đang trói chân bạn—sợi xích thực ra rất lỏng, bạn luôn có quyền tự do.', hi: 'जो आदत या भय आपको बाँधे हुए है उसे स्पष्ट देखें—बंधन ढीले हैं और स्वतंत्रता आपके हाथ में है।', es: 'Observa con lucidez el hábito o miedo que te ata: las cadenas están sueltas y el poder es tuyo.' },
    reversedMeaning: { zh: '恭喜你正在掙脫消耗心力的舊循環！清醒與自由正回到你手中。', vi: 'Chúc mừng—bạn đang bước ra khỏi vòng lặp mệt mỏi và lấy lại sự tự do sáng suốt!', hi: 'अद्भुत संकेत—आप पुराने नकारात्मक चक्र से बाहर निकलकर नई स्वतंत्रता पा रहे हैं।', es: 'Excelente señal: rompes un ciclo agotador y recuperas tu libertad interior.' },
    actionHint: { zh: '今天溫和地對一個消耗你的習慣或衝動說一次「不需要」。', vi: 'Hôm nay hãy nhẹ nhàng nói “không” với một thói quen làm bạn tốn năng lượng.', hi: 'आज किसी एक थकाने वाली आदत या अनावश्यक दबाव को शांत भाव से मना करें।', es: 'Di hoy un "no" sereno a un hábito o impulso que drena tu paz.' },
    deepLayer: { zh: '看見束縛的那一刻，自由就已經開始發芽。', vi: 'Khoảnh khắc bạn nhận ra sợi dây ràng buộc cũng là lúc bạn bắt đầu tự do.', hi: 'जागरूकता ही हर बंधन से मुक्ति की पहली किरण है।', es: 'En cuanto reconoces una atadura, ya comenzaste a liberarte.' },
  },
  16: {
    name: { zh: '高塔・破舊立新（The Tower）', vi: 'Tòa Tháp (The Tower)', hi: 'द टावर (अचानक स्पष्टता)', es: 'La Torre' },
    archetype: { zh: '震盪與真相', vi: 'Thức tỉnh & Xây nền mới', hi: 'भ्रम टूटना व नई नींव', es: 'Despertar Liberador' },
    uprightKeywords: { zh: '突然醒悟・打破假象・重建穩固', vi: 'Bừng tỉnh · Phá vỡ vỏ bọc · Nền móng thật', hi: 'सत्य का उदय · बदलाव · मुक्ति', es: 'Revelación · Ruptura · Verdad' },
    reversedKeywords: { zh: '平緩過渡・內部轉型・避開風波', vi: 'Chuyển biến êm hơn · Sửa sớm', hi: 'सौम्य बदलाव · भीतर से सुधार', es: 'Cambio gradual · Ajuste interno' },
    uprightMeaning: { zh: '突如其來的變化看似震撼，其實是在幫你拆掉早已不穩的舊屋頂，讓你站上更真實安全的大地。', vi: 'Sự thay đổi bất ngờ đang tháo bỏ điều vốn không còn vững để bạn xây lại nền móng thật sự an toàn.', hi: 'अचानक आया परिवर्तन किसी कमज़ोर ढाँचे को हटाकर आपको अधिक सत्य और मजबूत आधार देने आया है।', es: 'Un sacudón inesperado derrumba solo lo frágil para que reconstruyas sobre tierra verdadera.' },
    reversedMeaning: { zh: '你已經提早察覺問題並在內心默默調整，這讓轉變變得平順溫和許多。', vi: 'Bạn đã sớm nhận ra điều cần sửa nên quá trình đổi mới sẽ nhẹ nhàng hơn nhiều.', hi: 'आपने समय रहते बदलाव स्वीकार कर लिया है, इसलिए यह रूपांतरण अधिक सहज रहेगा।', es: 'Tu conciencia anticipada suaviza el cambio; ajustas desde adentro sin sobresaltos.' },
    actionHint: { zh: '與其害怕變化，不如先寫下「這件事幫我省去了什麼隱患」。', vi: 'Thay vì lo âu, hãy tự hỏi thay đổi này đang giải phóng bạn khỏi điều gì.', hi: 'बदलाव से घबराने के बजाय देखें कि यह आपको किस बोझ से मुक्त कर रहा है।', es: 'Pregúntate qué peso innecesario está despejando este cambio para ti.' },
    deepLayer: { zh: '閃電過後空氣格外清澈，真實永遠比脆弱的表象更保護你。', vi: 'Sau cơn giông trời sẽ trong xanh hơn—sự thật luôn bảo vệ bạn tốt hơn ảo ảnh.', hi: 'तूफ़ान के बाद आकाश सबसे निर्मल होता है—सत्य हमेशा सुरक्षित आधार देता है।', es: 'Tras el relámpago el aire queda limpio; la verdad te protege más que cualquier ilusión.' },
  },
  17: {
    name: { zh: '星星（The Star）', vi: 'Ngôi Sao (The Star)', hi: 'द स्टार (आशा व आशीर्वाद)', es: 'La Estrella' },
    archetype: { zh: '希望與祝福', vi: 'Hy vọng & Phục hồi', hi: 'आशा, उपचार व प्रकाश', es: 'Esperanza y Sanación' },
    uprightKeywords: { zh: '希望重燃・療癒・吉星守護', vi: 'Hy vọng · Chữa lành · Ánh sáng dẫn lối', hi: 'आशा · शांति · दैवीय मार्गदर्शन', es: 'Esperanza · Fe · Inspiración' },
    reversedKeywords: { zh: '暫時氣餒・忘記自己有多閃耀', vi: 'Hơi nản lòng · Cần tin vào mình hơn', hi: 'निराशा छोड़ना · विश्वास जगाना', es: 'Desánimo pasajero · Renovar fe' },
    uprightMeaning: { zh: '最溫柔的祝福牌！風雨已經過去，星光正照耀你的前路，希望、療癒與好消息正在靠近。', vi: 'Lá bài dịu dàng của hy vọng! Cơn mưa đã qua, ánh sao đang soi sáng con đường hồi phục và tin vui sắp tới.', hi: 'अत्यंत शुभ व आश्वस्त करने वाला कार्ड! कठिन दौर बीत चुका है—आशा, शांति और नई प्रेरणा आपके साथ है।', es: 'Carta de bendición serena: pasó la tormenta y una estrella guía tu sanación y tus sueños.' },
    reversedMeaning: { zh: '就算雲層暫時遮住星光，星星從未消失；溫柔肯定自己走過的每一步吧。', vi: 'Dù mây tạm che ngang, ngôi sao vẫn luôn ở đó. Hãy dịu dàng tin tưởng lại vào chính mình.', hi: 'बादलों के पीछे तारे कभी नहीं खोते; अपने प्रयासों पर फिर से विश्वास जगाएँ।', es: 'Aunque las nubes cubran el cielo un instante, tu estrella sigue brillando; confía en ti.' },
    actionHint: { zh: '寫下一個你真心期待實現的小願望，並相信它正在路上。', vi: 'Viết ra một ước mơ nhỏ bạn thật sự mong đợi và tin rằng nó đang đến gần.', hi: 'अपने मन की एक सच्ची आशा लिखें और विश्वास रखें कि अच्छा समय निकट है।', es: 'Escribe hoy un deseo genuino y da un pequeño gesto de fe hacia él.' },
    deepLayer: { zh: '希望不是空想，而是引領你穿越黑夜的溫柔北極星。', vi: 'Hy vọng chính là ngọn hải đăng êm dịu dẫn bạn qua mọi đêm tối.', hi: 'आशा वह शांत प्रकाश है जो हर अंधेरे में सही मार्ग दिखाता है।', es: 'La esperanza es el faro sereno que sostiene el alma.' },
  },
  18: {
    name: { zh: '月亮（The Moon）', vi: 'Mặt Trăng (The Moon)', hi: 'द मून (स्वप्न व अंतर्मन)', es: 'La Luna' },
    archetype: { zh: '夢境與潛意識', vi: 'Tiềm thức & Màn sương', hi: 'अवचेतन मन व रहस्य', es: 'Sueños e Intuición' },
    uprightKeywords: { zh: '敏銳感受・夢境訊息・看清迷霧', vi: 'Nhạy cảm · Thông điệp giấc mơ · Thận trọng', hi: 'गहन भावनाएँ · स्वप्न संकेत · सावधानी', es: 'Intuición · Sueños · Niebla' },
    reversedKeywords: { zh: '迷霧散去・真相明朗・安心', vi: 'Sương tan · Sáng tỏ · Hết lo âu', hi: 'भ्रम दूर होना · स्पष्टता मिलना', es: 'Niebla que despeja · Claridad' },
    uprightMeaning: { zh: '月光下影子容易看起來比實際更大。別被想像的恐懼嚇到，慢一步核實事實並留意夢境啟示。', vi: 'Dưới ánh trăng cái bóng thường lớn hơn sự thật. Đừng vội lo lắng theo suy đoán—hãy kiểm chứng bình tĩnh.', hi: 'चाँदनी में परछाइयाँ बड़ी दिखती हैं—कल्पना के डर में न आएँ, धैर्य से तथ्य स्पष्ट होने दें।', es: 'Bajo la luna las sombras parecen mayores de lo que son; camina despacio y verifica antes de temer.' },
    reversedMeaning: { zh: '好消息！原本模糊不安的迷霧正在散開，誤會解除，內心重新恢復踏實。', vi: 'Tin vui: màn sương mơ hồ đang tan dần, hiểu lầm được gỡ bỏ và lòng bạn nhẹ hẳn.', hi: 'सुखद संकेत—अस्पष्टता और चिंता का कोहरा छँट रहा है और सत्य सामने आ रहा है।', es: 'Buenas noticias: la niebla se disipa, los malentendidos se aclaran y vuelve la calma.' },
    actionHint: { zh: '把擔憂的事寫下來並區分「確定事實」與「內心猜測」。', vi: 'Viết ra điều bạn đang lo và tách riêng đâu là sự thật, đâu chỉ là suy đoán.', hi: 'अपनी चिंता कागज़ पर लिखें और तथ्य व कल्पना को अलग-अलग देखें।', es: 'Separa por escrito lo que es hecho comprobado de lo que es solo suposición.' },
    deepLayer: { zh: '穿越月夜的勇氣，能鍛鍊出最清明的直覺之眼。', vi: 'Đi qua màn sương bằng sự bình tĩnh sẽ rèn cho bạn trực giác cực kỳ sáng suốt.', hi: 'अनिश्चितता में शांत बने रहने से अंतर्ज्ञान अत्यंत प्रखर होता है।', es: 'Caminar con serenidad en la incertidumbre afila tu intuición.' },
  },
  19: {
    name: { zh: '太陽（The Sun）', vi: 'Mặt Trời (The Sun)', hi: 'द सन (उज्ज्वल सफलता)', es: 'El Sol' },
    archetype: { zh: '喜悅與大吉', vi: 'Niềm vui & Thành công rực rỡ', hi: 'आनंद, यश व प्रकाश', es: 'Alegría y Éxito' },
    uprightKeywords: { zh: '大吉・光明・成功與喜樂', vi: 'Đại cát · Thành công · Rạng rỡ', hi: 'सफलता · प्रसन्नता · स्पष्टता', es: 'Éxito · Alegría · Vitalidad' },
    reversedKeywords: { zh: '短暫陰雲・別忘享受小確幸', vi: 'Mây thoáng qua · Hãy vui với điều nhỏ', hi: 'छोटा विलंब · उत्साह बनाए रखें', es: 'Nube breve · Valorar lo logrado' },
    uprightMeaning: { zh: '塔羅中最明亮的大吉之牌！困惑散盡，事業、財運、人際與笑容都迎來溫暖豐收。', vi: 'Lá bài rực rỡ nhất bộ Tarot! Mọi mây mù tan biến, niềm vui, thành công và sự ấm áp đang tỏa sáng.', hi: 'टैरो का सबसे उज्ज्वल और मंगलकारी कार्ड! संदेह मिटेंगे और सफलता, प्रसन्नता व सम्मान प्राप्त होगा।', es: 'La carta más radiante del Tarot: claridad total, alegría genuina y éxito cálido en camino.' },
    reversedMeaning: { zh: '陽光仍在，只是被小煩惱暫時遮擋；給自己一點掌聲，你比想像中更接近成功。', vi: 'Ánh nắng vẫn luôn ở đó, chỉ bị vài lo toan nhỏ che nhẹ. Bạn đang rất gần thành quả rồi.', hi: 'सफलता निकट है, बस छोटी चिंता को अपना उत्साह कम न करने दें।', es: 'El sol sigue ahí detrás de una nube pasajera; celebra lo que ya lograste.' },
    actionHint: { zh: '今天大方分享你的好消息或微笑，把陽光傳給身邊的人。', vi: 'Chia sẻ niềm vui hoặc nụ cười ấm áp với người xung quanh hôm nay.', hi: 'आज किसी के साथ मुस्कान या शुभ समाचार साझा करें—उत्साह दोगुना होगा।', es: 'Comparte hoy una buena noticia o una sonrisa generosa con alguien cercano.' },
    deepLayer: { zh: '真誠與喜悅本身就是最強大的開運磁場。', vi: 'Niềm vui chân thành chính là nam châm thu hút may mắn mạnh mẽ nhất.', hi: 'सच्चा आनंद और कृतज्ञता सबसे बड़ा सौभाग्य आकर्षण है।', es: 'La alegría auténtica es el imán más luminoso de buena fortuna.' },
  },
  20: {
    name: { zh: '審判・覺醒（Judgement）', vi: 'Phán Xét & Thức Tỉnh (Judgement)', hi: 'जजमेंट (नवजागरण व पुकार)', es: 'El Juicio' },
    archetype: { zh: '寬恕與昇華', vi: 'Thức tỉnh & Khởi sắc', hi: 'क्षमा, उन्नति व नया स्तर', es: 'Despertar y Renovación' },
    uprightKeywords: { zh: '重要覺醒・寬恕過去・人生升級', vi: 'Thức tỉnh · Tha thứ · Bước lên tầm mới', hi: 'जागरण · क्षमा · नया अध्याय', es: 'Renovación · Perdón · Llamado' },
    reversedKeywords: { zh: '過度自責・猶豫回應新召喚', vi: 'Tự trách quá mức · Chần chừ đổi mới', hi: 'आत्म-ग्लानि छोड़ना · संकोच', es: 'Autocrítica excesiva · Dudar' },
    uprightMeaning: { zh: '過去的歷練正匯聚成一次美妙昇華！原諒曾經的遺憾，回應心中那份清晰的召喚吧。', vi: 'Mọi trải nghiệm cũ đang kết tinh thành bước nhảy vọt mới. Hãy tha thứ cho quá khứ và tiến lên.', hi: 'पिछले अनुभव आपको एक ऊँचे स्तर पर ले जा रहे हैं। पुरानी गलतियों को क्षमा कर नए अवसर को अपनाएँ।', es: 'Tus aprendizajes culminan en un despertar claro: perdona el pasado y responde a tu llamado.' },
    reversedMeaning: { zh: '停止反覆苛責過去的自己，你當時已經盡力了；放下罪惡感，輕裝前行。', vi: 'Đừng tự trách bản thân mãi nữa—lúc đó bạn đã cố hết sức rồi. Hãy nhẹ lòng bước tiếp.', hi: 'स्वयं की कठोर आलोचना बंद करें; अपने प्रति करुणा रखते ही नई राह खुलेगी।', es: 'Deja de juzgarte con dureza por ayer; perdónate y sigue adelante liviano.' },
    actionHint: { zh: '原諒自己一件過去的小遺憾，並寫下你準備迎接的新角色。', vi: 'Tha thứ cho bản thân về một điều cũ và viết xuống bước khởi đầu bạn mong muốn.', hi: 'अतीत की किसी एक बात को क्षमा करें और अपने नए लक्ष्य को स्वीकार करें।', es: 'Perdónate hoy un error pasado y nombra la nueva etapa que deseas abrir.' },
    deepLayer: { zh: '每一次清醒的選擇，都能為人生寫下截然不同的新篇章。', vi: 'Mỗi lựa chọn tỉnh thức đều có thể mở ra một trang đời hoàn toàn mới.', hi: 'सचेत निर्णय जीवन को नई ऊँचाई और शांति प्रदान करता है।', es: 'Un instante de claridad honesta puede transformar todo un capítulo.' },
  },
  21: {
    name: { zh: '世界（The World）', vi: 'Thế Giới (The World)', hi: 'द वर्ल्ड (पूर्णता व उपलब्धि)', es: 'El Mundo' },
    archetype: { zh: '圓滿成就', vi: 'Viên mãn & Hoàn thành', hi: 'पूर्ण सिद्धि व विस्तार', es: 'Plenitud y Logro' },
    uprightKeywords: { zh: '大圓滿・達成目標・國際與遠行', vi: 'Trọn vẹn · Thành tựu · Mở rộng chân trời', hi: 'पूर्ण सफलता · सम्मान · व्यापक अवसर', es: 'Culminación · Logro · Plenitud' },
    reversedKeywords: { zh: '只差最後一哩・收尾未完', vi: 'Gần về đích · Cần khép nốt bước cuối', hi: 'अंतिम चरण शेष · समापन की ओर', es: 'Falta el cierre final · Casi listo' },
    uprightMeaning: { zh: '一段重要旅程迎來圓滿句點與豐收！慶祝你的成長，更寬廣的世界與機遇正張開雙臂。', vi: 'Một chặng đường quan trọng đang khép lại viên mãn! Hãy ăn mừng thành quả và đón chân trời rộng mở.', hi: 'एक महत्वपूर्ण चक्र गौरवपूर्ण सफलता के साथ पूर्ण हो रहा है! अपनी उपलब्धि मनाएँ और नए क्षितिज का स्वागत करें।', es: 'Un ciclo importante culmina con plenitud y logro; celebra tu crecimiento y abre horizontes más amplios.' },
    reversedMeaning: { zh: '你離終點只差最後一小步！把剩餘的收尾整理妥當，圓滿立刻屬於你。', vi: 'Bạn chỉ còn cách vạch đích một bước nhỏ nữa thôi—hoàn tất nốt phần cuối là trọn vẹn!', hi: 'आप लक्ष्य के बिल्कुल करीब हैं—अंतिम छोटे कार्य पूरे करते ही पूर्ण सफलता मिलेगी।', es: 'Estás a un paso de la meta; cierra el último detalle pendiente para completar el ciclo.' },
    actionHint: { zh: '列出你近期完成的三件事並好好肯定自己，再訂下一個願景。', vi: 'Ghi ra 3 điều bạn đã làm tốt gần đây và tự chúc mừng trước khi mở mục tiêu mới.', hi: 'हाल की तीन उपलब्धियों के लिए स्वयं को बधाई दें और अगले बड़े लक्ष्य की कल्पना करें।', es: 'Celebra tres logros recientes antes de trazar tu próximo gran ciclo.' },
    deepLayer: { zh: '圓滿不是終點，而是帶著完整智慧邁向更高階的開始。', vi: 'Sự trọn vẹn không phải điểm dừng mà là bệ phóng cho hành trình rực rỡ tiếp theo.', hi: 'पूर्णता अंत नहीं, बल्कि समृद्ध अनुभव के साथ नए शिखर की शुरुआत है।', es: 'Cada culminación te eleva a un ciclo más sabio y libre.' },
  },
};

function mergeLocalized(core: CoreLocalizedText, extra: Record<ExtraLang, string>): LocalizedText {
  return {
    ...core,
    ...extra,
  };
}

export function applyTarotExtraLangs(raw: RawTarotCardData[]): TarotCardData[] {
  return raw.map((card) => {
    const ext = TAROT_EXTRA_LANGS[card.id];
    return {
      ...card,
      name: mergeLocalized(card.name, ext.name),
      archetype: mergeLocalized(card.archetype, ext.archetype),
      uprightKeywords: mergeLocalized(card.uprightKeywords, ext.uprightKeywords),
      reversedKeywords: mergeLocalized(card.reversedKeywords, ext.reversedKeywords),
      uprightMeaning: mergeLocalized(card.uprightMeaning, ext.uprightMeaning),
      reversedMeaning: mergeLocalized(card.reversedMeaning, ext.reversedMeaning),
      actionHint: mergeLocalized(card.actionHint, ext.actionHint),
      deepLayer: mergeLocalized(card.deepLayer, ext.deepLayer),
    };
  });
}
