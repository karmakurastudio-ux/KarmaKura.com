import { DreamCategory, DreamEntry, LocalizedText } from '../types';
import { CoreLocalizedText, ExtraLang } from './tarotExtraLangs';

export interface RawDreamEntry {
  id: string;
  category: Exclude<DreamCategory, 'all'>;
  omen: 'auspicious' | 'transformative' | 'caution';
  title: CoreLocalizedText;
  keywords: string[];
  meaning: CoreLocalizedText;
  gentleSubconscious: CoreLocalizedText;
  hopeReinforcement: CoreLocalizedText;
  practicalAdvice: CoreLocalizedText;
  deepReflection: CoreLocalizedText;
  luckyNumbers: string[];
  symbolType: string;
}

interface DreamExtraCopy {
  title: Record<ExtraLang, string>;
  extraKeywords: string[];
  meaning: Record<ExtraLang, string>;
  gentleSubconscious: Record<ExtraLang, string>;
  hopeReinforcement: Record<ExtraLang, string>;
  practicalAdvice: Record<ExtraLang, string>;
  deepReflection: Record<ExtraLang, string>;
}

const DREAM_EXTRA_LANGS: Record<string, DreamExtraCopy> = {
  'snake-naga': {
    title: { zh: '夢見蛇／神龍', vi: 'Mơ thấy Rắn / Rồng', hi: 'साँप या नाग का सपना', es: 'Soñar con Serpiente o Dragón' },
    extraKeywords: ['蛇', '龍', 'rắn', 'rồng', 'साँप', 'नाग', 'serpiente', 'dragón', 'culebra'],
    meaning: { zh: '周公解夢中夢見蛇或龍多為財運上升、遇貴人與轉運大吉之兆。', vi: 'Trong sổ mơ phương Đông, rắn và rồng báo hiệu tài lộc, quý nhân và bước ngoặt cát lành.', hi: 'स्वप्न शास्त्र में साँप या नाग का दिखना धन लाभ, शुभ परिवर्तन और नए अवसर का संकेत है।', es: 'En la onirología tradicional, la serpiente o el dragón anuncian renovación, fortuna y encuentros valiosos.' },
    gentleSubconscious: { zh: '就像蛇溫柔蛻去緊繃的舊皮長得更強壯，你的心正在告訴你：你已經準備好放下舊擔憂，迎接更棒的自己。', vi: 'Như chú rắn lột bỏ lớp áo cũ chật chội để lớn mạnh hơn, trái tim bạn đang báo rằng bạn đã sẵn sàng bỏ lại lo âu cũ.', hi: 'जैसे साँप पुरानी केंचुली छोड़कर नया और मजबूत बनता है, वैसे ही आपका मन कह रहा है कि आप पुरानी चिंता छोड़कर आगे बढ़ने को तैयार हैं।', es: 'Como una serpiente que muda una piel vieja para crecer fuerte, tu mente te dice que estás superando miedos pasados.' },
    hopeReinforcement: { zh: '就算夢裡有點緊張，其實這是一個大好消息：你的復原力正在甦醒，貴人與好機會比你以為的更近。', vi: 'Dù trong mơ có hơi giật mình nhưng đây là tin vui: sức hồi phục của bạn đang mạnh lên và cơ hội tốt rất gần rồi.', hi: 'यदि सपने में थोड़ी घबराहट हुई हो तब भी यह शुभ संकेत है—आपकी आंतरिक शक्ति जाग रही है और अच्छे अवसर निकट हैं।', es: 'Aunque el sueño te sobresaltara, es una gran señal: tu resiliencia despierta y llegan ayudas valiosas.' },
    practicalAdvice: { zh: '未來兩週保持開放，留意身邊的新友誼或務實財務機會。', vi: 'Mở lòng đón kết nối mới và cơ hội tài chính thực tế trong hai tuần tới.', hi: 'अगले दो सप्ताह नए संपर्कों और आर्थिक अवसरों के प्रति सजग रहें।', es: 'Mantente abierto a una nueva amistad u oportunidad económica en las próximas semanas.' },
    deepReflection: { zh: '蛻皮象徵內在重生與生命力的回升。', vi: 'Hình ảnh lột xác phản chiếu sự tái sinh và nguồn sinh lực mới.', hi: 'केंचुली बदलना आत्मिक नवीनीकरण और बढ़ती जीवन ऊर्जा का प्रतीक है।', es: 'Mudar la piel refleja renovación profunda y vitalidad creciente.' },
  },
  'gold-money': {
    title: { zh: '夢見黃金／撿到錢', vi: 'Mơ thấy Vàng / Tiền bạc', hi: 'सोना या धन मिलने का सपना', es: 'Soñar con Oro o Dinero' },
    extraKeywords: ['黃金', '錢', '寶藏', 'vàng', 'tiền', 'सोना', 'पैसा', 'धन', 'oro', 'dinero', 'tesoro'],
    meaning: { zh: '代表過去的努力正獲得肯定與實質回報，自我價值感同步提升。', vi: 'Báo hiệu công sức bền bỉ của bạn đang được ghi nhận và mang lại thành quả xứng đáng.', hi: 'आपकी मेहनत का सम्मान, बढ़ता आत्ममूल्य और ठोस आर्थिक लाभ मिलने का शुभ संकेत है।', es: 'Simboliza reconocimiento merecido, autoestima creciente y recompensa por tu esfuerzo.' },
    gentleSubconscious: { zh: '夢裡的金子就像內心打開藏寶箱提醒你：「你心裡早就裝滿才華與善良了！」每一分努力都沒白費。', vi: 'Vàng trong mơ như chiếc rương kho báu nhắc bạn rằng bên trong bạn vốn đã đầy ắp giá trị và sự tử tế.', hi: 'सपने का सोना आपके मन का संदेश है: “तुम्हारे भीतर पहले से ही अमूल्य प्रतिभा और मेहनत का खज़ाना है।”', es: 'El oro en sueños es tu corazón recordándote cuánto valor, bondad y esfuerzo ya llevas dentro.' },
    hopeReinforcement: { zh: '請相信自己的價值——你默默耕耘的一切正準備發光並回饋給你。', vi: 'Hãy tin vào giá trị của mình—những điều tốt đẹp bạn gieo âm thầm sắp tỏa sáng.', hi: 'अपने मूल्य पर भरोसा रखें—आपकी शांत मेहनत अब चमकने और फल देने के लिए तैयार है।', es: 'Confía en tu valía: lo que sembraste en silencio comienza a brillar y volver a ti.' },
    practicalAdvice: { zh: '整理儲蓄計畫，並大方展現一件你用心完成的作品。', vi: 'Sắp xếp lại kế hoạch tiết kiệm và tự tin giới thiệu thành quả của bạn.', hi: 'अपनी बचत योजना व्यवस्थित करें और अपने श्रेष्ठ कार्य को आत्मविश्वास से सामने रखें।', es: 'Ordena tus finanzas y muestra con orgullo un proyecto en el que has trabajado.' },
    deepReflection: { zh: '黃金映照你不會隨時間褪色的內在才華與誠信。', vi: 'Vàng phản chiếu những phẩm chất quý giá bền vững bên trong bạn.', hi: 'स्वर्ण आपके उन स्थायी गुणों का दर्पण है जिन्हें कोई बाधा कम नहीं कर सकती।', es: 'El oro refleja talentos duraderos que ningún tropiezo puede empañar.' },
  },
  'clear-water': {
    title: { zh: '夢見清澈的水／大海／河流', vi: 'Mơ thấy Nước trong / Biển / Sông', hi: 'साफ़ जल, नदी या सागर का सपना', es: 'Soñar con Agua Clara o Mar' },
    extraKeywords: ['水', '海', '河', 'nước', 'biển', 'sông', 'पानी', 'जल', 'नदी', 'समुद्र', 'agua', 'mar', 'río'],
    meaning: { zh: '清水是平安順心與財流順暢的吉夢，令人煩憂的阻礙將漸漸化開。', vi: 'Nước trong lành là điềm báo bình an, khó khăn dần tan và tài chính lưu thông êm ái.', hi: 'स्वच्छ जल मानसिक शांति, बाधाओं के निवारण और सुगम धन प्रवाह का अत्यंत शुभ प्रतीक है।', es: 'El agua cristalina anuncia serenidad, alivio emocional y un flujo económico más liviano.' },
    gentleSubconscious: { zh: '清涼的溪水像是在輕輕洗去心裡的灰塵，你的潛意識正在幫你把疲憊沖走，換上一顆輕鬆透亮的心。', vi: 'Dòng nước mát như đang nhẹ nhàng rửa trôi bụi mệt trong tim để bạn thấy nhẹ nhõm trở lại.', hi: 'निर्मल जल आपके मन की थकान धो रहा है—आपका अवचेतन आपको ताज़गी और हल्कापन दे रहा है।', es: 'El agua limpia lava el cansancio emocional; tu mente te regala frescura y alivio.' },
    hopeReinforcement: { zh: '卡住的事情很快就會像水流一樣重新流動起來，好心情正回到你身邊。', vi: 'Những điều đang tắc sẽ sớm khơi thông êm ả như dòng nước mát.', hi: 'रुके हुए कार्य शीघ्र सहजता से आगे बढ़ेंगे और मन में नई शांति आएगी।', es: 'Lo que parecía estancado vuelve a fluir con suavidad; la calma regresa.' },
    practicalAdvice: { zh: '多喝溫水、整理生活環境，順著自然節奏推進計畫。', vi: 'Uống đủ nước, giữ không gian thoáng đãng và bước đi theo nhịp nhẹ nhàng.', hi: 'पर्याप्त जल पिएँ और अपने आसपास शांति व स्वच्छता बनाए रखें।', es: 'Hidrátate bien, despeja tu espacio y avanza sin forzar el ritmo.' },
    deepReflection: { zh: '水代表情感的清澈度，心靜自然看清方向。', vi: 'Nước đại diện cho cảm xúc trong trẻo—lòng yên thì đường sẽ sáng.', hi: 'जल भावनात्मक शुद्धता का प्रतीक है; शांत मन स्पष्ट राह दिखाता है।', es: 'El agua refleja claridad emocional: cuando la superficie calma, ves el fondo.' },
  },
  'flying-sky': {
    title: { zh: '夢見飛翔／翱翔天際', vi: 'Mơ thấy Bay lên bầu trời', hi: 'आकाश में उड़ने का सपना', es: 'Soñar con Volar' },
    extraKeywords: ['飛', '天空', '翅膀', 'bay', 'bầu trời', 'उड़ना', 'आकाश', 'volar', 'cielo', 'alas'],
    meaning: { zh: '象徵突破限制、事業升遷與心境開闊的大吉之兆。', vi: 'Biểu tượng của tự do, vượt qua giới hạn và bước tiến lớn trong sự nghiệp.', hi: 'सीमाओं से ऊपर उठने, प्रगति और नए उच्च अवसरों का अत्यंत शुभ संकेत।', es: 'Representa liberación, ascenso personal y horizontes que se expanden.' },
    gentleSubconscious: { zh: '夢見飛起來就像心情變成了輕盈的風箏，代表你內在渴望自由，也已經擁有越過小石頭的力量。', vi: 'Giấc mơ bay lượn giống như tâm hồn bạn đang nhẹ bẫng, sẵn sàng vượt qua những vướng bận nhỏ.', hi: 'उड़ने का सपना बताता है कि आपका मन आज़ाद और उत्साही है—आप छोटी रुकावटों से ऊपर उठ चुके हैं।', es: 'Volar en sueños muestra que tu espíritu ya se siente listo para elevarse sobre viejos límites.' },
    hopeReinforcement: { zh: '更大更寬廣的舞台正在等你，別害怕把夢想畫大一點！', vi: 'Một bầu trời rộng hơn đang mở ra phía trước—hãy tự tin mơ lớn hơn nhé!', hi: 'आपके सामने बड़ा आकाश खुल रहा है; अपने सपनों पर पूरा विश्वास रखें।', es: 'Te espera un horizonte más amplio; permítete soñar en grande con confianza.' },
    practicalAdvice: { zh: '本週勇敢提出一個有遠見的新點子或學習新技能。', vi: 'Mạnh dạn đề xuất một ý tưởng mới hoặc học thêm kỹ năng mở rộng tầm nhìn.', hi: 'इस सप्ताह किसी बड़े विचार या नए कौशल की शुरुआत करें।', es: 'Da un paso valiente hacia una meta ambiciosa o aprende algo nuevo esta semana.' },
    deepReflection: { zh: '飛翔反映靈魂對成長與高遠視野的呼喚。', vi: 'Bay cao phản ánh khát khao vươn lên và tầm nhìn rộng mở.', hi: 'उड़ान उच्च दृष्टिकोण और आत्म-विकास की प्रेरणा दर्शाती है।', es: 'Volar expresa el impulso natural de crecer y mirar desde más arriba.' },
  },
  'teeth-falling': {
    title: { zh: '夢見掉牙', vi: 'Mơ thấy Rụng răng', hi: 'दाँत गिरने का सपना', es: 'Soñar que se Caen los Dientes' },
    extraKeywords: ['掉牙', '牙齒', 'rụng răng', 'răng', 'दाँत', 'dientes', 'muela'],
    meaning: { zh: '這是全世界最常見的壓力釋放夢之一，提醒你關照身心休息、與家人溫柔溝通並安心迎接轉變。', vi: 'Một trong những giấc mơ giải tỏa căng thẳng phổ biến nhất—nhắc bạn nghỉ ngơi và trò chuyện dịu dàng với người thân.', hi: 'यह सबसे सामान्य तनाव-मुक्ति स्वप्नों में से एक है—जो आपको आराम करने, अपनों का हाल लेने और बदलाव को शांति से अपनाने की याद दिलाता है।', es: 'Uno de los sueños más comunes de descarga de estrés: invita a descansar, cuidarte y hablar con suavidad.' },
    gentleSubconscious: { zh: '就像小時候換乳牙會長出更堅固的新牙，這不是壞兆頭！它只是你的心在說：「最近有點累了，請抱抱自己、慢慢長大就好。」', vi: 'Giống như hồi nhỏ thay răng sữa để mọc răng mới chắc hơn—đây không phải điềm xấu đâu! Tâm trí chỉ nhắc bạn nghỉ ngơi và yêu thương mình hơn thôi.', hi: 'जैसे बचपन में दूध के दाँत गिरकर नए मजबूत दाँत आते हैं, यह अशुभ नहीं है! आपका मन बस कह रहा है कि थोड़ा आराम करें—आप और मजबूत बन रहे हैं।', es: 'Igual que al cambiar los dientes de leche por otros más fuertes, no es mal presagio: tu mente solo pide descanso mientras creces.' },
    hopeReinforcement: { zh: '你完全不需要害怕！好好睡一覺、關心一下家人，緊繃感很快就會化為踏實的新力量。', vi: 'Bạn hoàn toàn yên tâm nhé! Ngủ đủ giấc và hỏi thăm người thân sẽ giúp lòng bạn nhẹ tênh.', hi: 'घबराने की बिल्कुल आवश्यकता नहीं है—अच्छी नींद और अपनों से स्नेहपूर्ण बातचीत से मन हल्का होगा।', es: 'No hay nada que temer: descansar bien y llamar a quien quieres disolverá la tensión.' },
    practicalAdvice: { zh: '今晚提早休息、放鬆下顎與肩膀，並傳個溫暖訊息給家人。', vi: 'Ngủ sớm tối nay, thả lỏng cơ mặt – vai gáy và gửi lời hỏi thăm gia đình.', hi: 'आज रात जल्दी सोएँ, तनाव छोड़ें और परिवार के किसी सदस्य से स्नेह से बात करें।', es: 'Duerme temprano hoy, relaja mandíbula y hombros, y escribe un mensaje cariñoso a tu familia.' },
    deepReflection: { zh: '掉牙常出現在人生換檔期，象徵告別緊張並長出新自信。', vi: 'Giấc mơ này thường đến ở giai đoạn chuyển giao để bạn thêm vững vàng.', hi: 'यह स्वप्न जीवन के बदलाव के दौर में नया आत्मविश्वास बनने का संकेत देता है।', es: 'Suele aparecer en transiciones vitales, anunciando una versión más madura de ti.' },
  },
  'temple-ancestors': {
    title: { zh: '夢見寺廟／神明／祖先', vi: 'Mơ thấy Chùa / Tổ tiên / Thần linh', hi: 'मंदिर, देव या पूर्वजों का सपना', es: 'Soñar con Templo o Ancestros' },
    extraKeywords: ['廟', '寺廟', '神明', '祖先', 'chùa', 'tổ tiên', 'thần', 'मंदिर', 'भगवान', 'पूर्वज', 'templo', 'ancestros', 'iglesia'],
    meaning: { zh: '備受庇佑與守護的祥瑞之夢，代表你在重要決定時不會孤單，善念正為你鋪路。', vi: 'Giấc mơ cát lành của sự che chở và bình an—bạn luôn có điểm tựa tinh thần vững vàng.', hi: 'यह दैवीय कृपा, सुरक्षा और पूर्वजों के आशीर्वाद का अत्यंत पावन संकेत है।', es: 'Sueño profundamente auspicioso de protección espiritual, guía y raíces que te sostienen.' },
    gentleSubconscious: { zh: '就像溫暖的長輩輕拍你的肩膀說「別怕，我都在」，你的心正給自己滿滿的安全感與力量。', vi: 'Như bàn tay ấm áp của người thân vỗ nhẹ vai bạn bảo “Đừng lo, mọi chuyện sẽ ổn”—lòng bạn đang rất được chở che.', hi: 'जैसे किसी स्नेही बुज़ुर्ग का हाथ आपके सिर पर हो और कह रहा हो “चिंता मत करो, सब शुभ होगा।”', es: 'Como una mano cariñosa sobre tu hombro diciéndote “no estás solo”; tu corazón te abraza con paz.' },
    hopeReinforcement: { zh: '你正走在被守護的路上，懷著感謝與平靜前進，好緣分會自然匯聚。', vi: 'Bạn đang đi trên con đường an lành; giữ lòng biết ơn và bình tĩnh, duyên tốt sẽ tự đến.', hi: 'आप सुरक्षित और शुभ पथ पर हैं—कृतज्ञता के साथ आगे बढ़ें, उत्तम सहयोग मिलेगा।', es: 'Camina con serenidad y gratitud: estás protegido y acompañado en este ciclo.' },
    practicalAdvice: { zh: '今天做一件小小的善舉或向長輩致謝，讓福氣流動。', vi: 'Làm một việc thiện nhỏ hoặc gửi lời tri ân tới người lớn tuổi hôm nay.', hi: 'आज किसी की छोटी मदद करें या बड़ों का आशीर्वाद लें।', es: 'Realiza un pequeño gesto solidario hoy o agradece a alguien que te formó.' },
    deepReflection: { zh: '連結根源與感恩，能讓內在定力倍增。', vi: 'Kết nối cội nguồn và lòng biết ơn giúp tâm trí vững vàng hơn.', hi: 'जड़ों और कृतज्ञता से जुड़ाव मन को असीम शांति देता है।', es: 'Honrar tus raíces multiplica tu paz y claridad.' },
  },
  'lotus-flower': {
    title: { zh: '夢見蓮花／花朵盛開', vi: 'Mơ thấy Hoa sen / Hoa nở', hi: 'कमल या खिले फूलों का सपना', es: 'Soñar con Flor de Loto o Flores' },
    extraKeywords: ['蓮花', '花', 'hoa sen', 'hoa', 'कमल', 'फूल', 'loto', 'flores', 'flor'],
    meaning: { zh: '象徵心靈淨化、人緣轉旺、感情和美與好消息綻放。', vi: 'Báo hiệu tâm hồn thanh thản, nhân duyên đẹp và tin vui nở rộ.', hi: 'पवित्रता, सुखद समाचार, प्रेम और सुंदर सफलता खिलने का शुभ प्रतीक।', es: 'Anuncia pureza interior, armonía afectiva y buenas noticias en flor.' },
    gentleSubconscious: { zh: '蓮花從泥土中優雅盛開，你的心正在提醒你：就算經歷過辛苦的日子，你依然綻放得如此美麗。', vi: 'Hoa sen vươn lên từ bùn để nở rộ—trái tim nhắc rằng dù qua ngày mệt mỏi, bạn vẫn rất đẹp và mạnh mẽ.', hi: 'जैसे कमल कीचड़ में भी निर्मल खिलता है, आपका मन याद दिला रहा है कि कठिन समय के बाद अब सुंदर खिलने की बारी है।', es: 'El loto florece limpio incluso tras días difíciles: tu corazón celebra tu belleza resiliente.' },
    hopeReinforcement: { zh: '美好正在靜靜開花，溫柔對待自己，喜悅正朝你走來。', vi: 'Điều tốt đẹp đang lặng lẽ nở hoa—hãy dịu dàng với chính mình nhé.', hi: 'जीवन में सौंदर्य और प्रसन्नता खिल रही है; स्वयं से स्नेह रखें।', es: 'Algo hermoso está floreciendo en tu vida; recíbelo con suavidad.' },
    practicalAdvice: { zh: '為書桌添一點自然綠意或清香，並多說鼓勵他人的暖話。', vi: 'Đặt một bông hoa nhỏ trên bàn và trao lời động viên ấm áp cho ai đó.', hi: 'अपने स्थान को ताज़े फूल या स्वच्छता से सजाएँ और मधुर बोलें।', es: 'Acerca algo natural a tu espacio hoy y regala una palabra amable.' },
    deepReflection: { zh: '盛開的花朵反映心靈的仁善與療癒力。', vi: 'Đóa hoa nở phản chiếu sự thanh sáng và khả năng tự chữa lành.', hi: 'खिला हुआ फूल आंतरिक शांति और करुणा का प्रतिबिंब है।', es: 'La flor abierta refleja gracia, sanación y serenidad.' },
  },
  'fire-flame': {
    title: { zh: '夢見火焰／燈火通明', vi: 'Mơ thấy Lửa / Ánh đèn rực rỡ', hi: 'अग्नि या प्रज्वलित दीप का सपना', es: 'Soñar con Fuego o Luz Viva' },
    extraKeywords: ['火', '燈', 'lửa', 'đèn', 'आग', 'अग्नि', 'दीपक', 'fuego', 'llama', 'luz'],
    meaning: { zh: '象徵熱情覺醒、事業興旺與迅速轉變，火勢明亮溫暖多主紅火好運。', vi: 'Biểu trưng cho nhiệt huyết bùng sáng, công việc khởi sắc và chuyển hóa nhanh.', hi: 'उत्साह, तेज, कार्य में उन्नति और ऊर्जावान परिवर्तन का प्रतीक।', es: 'Representa pasión renovada, impulso laboral y transformación brillante.' },
    gentleSubconscious: { zh: '夢裡的暖火就像點亮營火，代表你心裡的勇氣與熱情回來了，準備把陰霾驅散！', vi: 'Ngọn lửa ấm trong mơ báo rằng ngọn lửa nhiệt huyết và dũng khí bên trong bạn đang bừng sáng lại.', hi: 'यह उज्ज्वल ज्योति बताती है कि आपके भीतर का उत्साह और साहस फिर से प्रज्वलित हो उठा है।', es: 'Una llama cálida señala que tu entusiasmo y coraje vuelven a encenderse.' },
    hopeReinforcement: { zh: '把這股熱度化成穩穩的行動力，你很快會看見亮眼進展。', vi: 'Hướng nguồn năng lượng ấm này vào việc bạn yêu thích, kết quả sẽ rất rực rỡ.', hi: 'इस सकारात्मक ऊर्जा को सही दिशा में लगाएँ—शानदार परिणाम मिलेंगे।', es: 'Canaliza este fuego con calma en tu meta y verás avances luminosos.' },
    practicalAdvice: { zh: '趁動力高漲啟動重要任務，同時記得保持冷靜溝通。', vi: 'Tận dụng lúc tràn đầy năng lượng để bắt đầu việc quan trọng và giữ lời nói điềm tĩnh.', hi: 'उत्साह का उपयोग किसी प्रमुख लक्ष्य की शुरुआत में करें और क्रोध से बचें।', es: 'Aprovecha este impulso para avanzar hoy, cuidando la serenidad al hablar.' },
    deepReflection: { zh: '火能取暖也能照明，關鍵在於溫柔掌舵。', vi: 'Ngọn lửa vừa sưởi ấm vừa soi đường khi được dẫn dắt điềm tĩnh.', hi: 'संतुलित अग्नि जीवन को प्रकाश और ऊष्मा दोनों देती है।', es: 'El fuego bien dirigido ilumina y abriga sin quemar.' },
  },
  'fish-carp': {
    title: { zh: '夢見魚／錦鯉', vi: 'Mơ thấy Cá / Cá chép', hi: 'मछली या सुनहरी मछली का सपना', es: 'Soñar con Peces o Carpas' },
    extraKeywords: ['魚', '錦鯉', 'cá', 'cá chép', 'मछली', 'pez', 'peces', 'carpa'],
    meaning: { zh: '「年年有餘」的經典招財吉夢！主豐收、偏財機緣與順遂進展。', vi: 'Giấc mơ tài lộc kinh điển (“dư dả sung túc”), báo hiệu cơ hội tiền bạc và thuận lợi.', hi: 'समृद्धि, सौभाग्य और आय में वृद्धि का अत्यंत मंगलकारी संकेत।', es: 'Clásico presagio de abundancia, fluidez económica y buenas noticias.' },
    gentleSubconscious: { zh: '自由悠游的小魚像是在告訴你：「別硬撐了，順著水流游反而最快到達豐盛的港灣。」', vi: 'Đàn cá bơi nhẹ nhàng nhắc bạn rằng thuận theo dòng chảy tự nhiên sẽ đến bến sung túc nhanh hơn.', hi: 'स्वतंत्र तैरती मछली बताती है कि सहज प्रवाह के साथ चलने से समृद्धि स्वतः मिलती है।', es: 'Peces nadando libremente muestran que fluir con confianza atrae abundancia natural.' },
    hopeReinforcement: { zh: '豐盛與小確幸正在游向你，保持輕鬆愉悅的心情最招財！', vi: 'May mắn và sự đủ đầy đang bơi về phía bạn—giữ tâm vui vẻ nhé!', hi: 'सौभाग्य और समृद्धि आपकी ओर बढ़ रही है—प्रसन्न मन से स्वागत करें।', es: 'La abundancia nada hacia ti; tu serenidad alegre abre la puerta.' },
    practicalAdvice: { zh: '留意合作提案或副業靈感，順勢把握機會。', vi: 'Chú ý tới gợi ý hợp tác hoặc nguồn thu mới trong tuần này.', hi: 'नए व्यावसायिक या अतिरिक्त आय के अवसर पर ध्यान दें।', es: 'Atiende una idea práctica de colaboración o ingreso extra.' },
    deepReflection: { zh: '魚象徵潛意識源源不絕的創意與福澤。', vi: 'Cá tượng trưng cho dòng sáng tạo và phúc lộc dồi dào.', hi: 'मछली निरंतर रचनात्मकता और समृद्धि का प्रतीक है।', es: 'El pez simboliza fertilidad creativa y prosperidad continua.' },
  },
  'tiger-lion': {
    title: { zh: '夢見老虎／獅子', vi: 'Mơ thấy Hổ / Sư tử', hi: 'बाघ या सिंह का सपना', es: 'Soñar con Tigre o León' },
    extraKeywords: ['老虎', '獅子', 'hổ', 'sư tử', 'बाघ', 'शेर', 'सिंह', 'tigre', 'león'],
    meaning: { zh: '威望、勇氣與重要晉升的象徵，代表你的實力正準備受到矚目。', vi: 'Biểu tượng của bản lĩnh, uy tín và cơ hội thăng tiến nổi bật.', hi: 'साहस, सम्मान, नेतृत्व और बड़ी सफलता का प्रबल प्रतीक।', es: 'Simboliza valor, respeto ganado y liderazgo en crecimiento.' },
    gentleSubconscious: { zh: '這隻威風的大貓其實代表你內心的勇敢守護者——你比自己以為的更有底氣！', vi: 'Chú hổ oai phong chính là người bảo vệ dũng cảm trong lòng bạn—bạn bản lĩnh hơn mình nghĩ rất nhiều!', hi: 'यह शक्तिशाली सिंह आपके भीतर छिपे साहस और आत्मबल का प्रतीक है।', es: 'Ese gran felino representa tu guardián valiente interior: tienes más fortaleza de la que imaginas.' },
    hopeReinforcement: { zh: '抬頭挺胸迎接機會吧，你的誠懇與魄力會贏得尊重。', vi: 'Hãy tự tin ngẩng cao đầu—bản lĩnh chân thành của bạn sẽ được tôn trọng.', hi: 'आत्मविश्वास से आगे बढ़ें—आपकी क्षमता और सत्यनिष्ठा को पूरा सम्मान मिलेगा।', es: 'Camina con frente en alto: tu entereza inspirará respeto genuino.' },
    practicalAdvice: { zh: '勇敢承擔一個關鍵角色或為自己的成果發聲。', vi: 'Tự tin nhận một vai trò quan trọng hoặc trình bày thành quả của bạn.', hi: 'किसी प्रमुख दायित्व को आत्मविश्वास से स्वीकार करें।', es: 'Asume hoy un papel visible o defiende con calma el valor de tu trabajo.' },
    deepReflection: { zh: '真正的威嚴源自穩定的自信而非焦躁。', vi: 'Uy tín thật sự đến từ sự điềm đạm vững vàng.', hi: 'सच्चा तेज शांत आत्मविश्वास से उत्पन्न होता है।', es: 'La nobleza interior nace de la calma segura.' },
  },
  'rain-blessing': {
    title: { zh: '夢見下雨／彩虹', vi: 'Mơ thấy Mưa / Cầu vồng', hi: 'वर्षा या इंद्रधनुष का सपना', es: 'Soñar con Lluvia o Arcoíris' },
    extraKeywords: ['雨', '彩虹', 'mưa', 'cầu vồng', 'बारिश', 'वर्षा', 'इंद्रधनुष', 'lluvia', 'arcoíris'],
    meaning: { zh: '雨水洗去煩惱、滋養新機；若見彩虹更是苦盡甘來的大喜預兆。', vi: 'Cơn mưa gột rửa muộn phiền để mầm mới lớn lên; cầu vồng báo hiệu nắng đẹp sau thử thách.', hi: 'वर्षा मन की थकान धोकर नई ताज़गी लाती है, और इंद्रधनुष कठिन समय के बाद सुखद आशीर्वाद का संकेत है।', es: 'La lluvia limpia tensiones y nutre lo nuevo; el arcoíris promete alivio tras el esfuerzo.' },
    gentleSubconscious: { zh: '一場溫柔的雨就像把心裡積壓已久的情緒輕輕哭出來或呼出來，雨停之後空氣就會特別清新。', vi: 'Cơn mưa dịu như giúp trái tim trút hết nặng nề để bầu trời bên trong lại trong xanh.', hi: 'कोमल वर्षा मन के संचित भावों को हल्का कर रही है—इसके बाद मन और अधिक निर्मल लगेगा।', es: 'La lluvia permite liberar peso guardado para que el aire interior vuelva a oler limpio.' },
    hopeReinforcement: { zh: '低潮正在退場，接下來等待你的是清爽與希望。', vi: 'Giai đoạn nặng lòng đang qua đi, sự tươi mới và hy vọng đang chờ phía trước.', hi: 'तनाव का बादल छँट रहा है और सुखद नया दौर शुरू होने वाला है।', es: 'El peso se despeja; lo que viene trae frescura y esperanza real.' },
    practicalAdvice: { zh: '允許自己好好釋放情緒，然後給自己一個清爽的新開始。', vi: 'Cho phép mình thả lỏng cảm xúc rồi nhẹ nhàng bước vào ngày mới.', hi: 'मन की बात को सहजता से स्वीकारें और नई ऊर्जा से शुरुआत करें।', es: 'Permítete soltar lo que pesaba y regálate un reinicio ligero.' },
    deepReflection: { zh: '沒有雨水就沒有豐收，情緒的流動正是療癒的開始。', vi: 'Có mưa mới có mùa màng xanh tốt—cảm xúc được giải tỏa là khởi đầu chữa lành.', hi: 'वर्षा के बिना हरियाली नहीं आती—भावनाओं का सहज प्रवाह ही आरोग्य है।', es: 'Sin lluvia no hay cosecha: sentir con honestidad inicia la sanación.' },
  },
  'house-key': {
    title: { zh: '夢見房子／拿到鑰匙', vi: 'Mơ thấy Ngôi nhà / Chìa khóa', hi: 'घर या चाबी मिलने का सपना', es: 'Soñar con Casa o Llave' },
    extraKeywords: ['房子', '家', '鑰匙', 'nhà', 'chìa khóa', 'घर', 'चाबी', 'casa', 'hogar', 'llave'],
    meaning: { zh: '象徵安全感提升、家庭和睦，鑰匙更代表你正握住解開難題的關鍵。', vi: 'Biểu trưng cho sự an cư, gia đình ấm êm và bạn đang cầm đúng chìa khóa giải quyết vấn đề.', hi: 'घर की सुख-शांति, सुरक्षा और किसी कठिन उलझन की सही चाबी मिलने का शुभ संकेत।', es: 'Anuncia estabilidad, bienestar en el hogar y la clave exacta para destrabar un asunto.' },
    gentleSubconscious: { zh: '鑰匙就像心靈交到你手上的小禮物，提醒你：「你其實已經有打開幸福大門的辦法了！」', vi: 'Chiếc chìa khóa như món quà tâm trí trao tay bạn, nhắc rằng bạn đã nắm trong tay cách mở cửa bình an.', hi: 'सपने की चाबी बताती है कि समाधान आपके अपने हाथों में ही मौजूद है।', es: 'La llave es el recordatorio de que ya tienes en tus manos la respuesta para abrir tu puerta.' },
    hopeReinforcement: { zh: '家的安穩與新的大門正為你打開，你會越來越踏實安心。', vi: 'Cánh cửa bình an và vững vàng đang mở ra trước mắt bạn.', hi: 'स्थिरता और सुखद नए अवसरों का द्वार आपके लिए खुल रहा है।', es: 'Se abren puertas de calma, hogar seguro y soluciones concretas.' },
    practicalAdvice: { zh: '整理家中一處小角落，同時整理一件懸而未決的事務。', vi: 'Dọn gọn một góc nhà và giải quyết nhẹ nhàng một việc còn tồn đọng.', hi: 'घर का एक कोना व्यवस्थित करें और किसी लंबित काम को पूरा करें।', es: 'Ordena un rincón de tu hogar y cierra hoy un pendiente práctico.' },
    deepReflection: { zh: '房子象徵內在心殿，照顧好內心便處處皆安。', vi: 'Ngôi nhà là thế giới nội tâm của bạn—bên trong gọn gàng thì bên ngoài bình an.', hi: 'घर आपके अंतर्मन का प्रतीक है—भीतर शांति हो तो जीवन स्थिर रहता है।', es: 'La casa refleja tu mundo interior: cuidarlo fortalece toda tu vida.' },
  },
  'moon-stars': {
    title: { zh: '夢見明月／繁星', vi: 'Mơ thấy Trăng sáng / Ngôi sao', hi: 'चंद्रमा या तारों का सपना', es: 'Soñar con Luna o Estrellas' },
    extraKeywords: ['月亮', '星星', 'trăng', 'sao', 'चाँद', 'तारे', 'luna', 'estrellas'],
    meaning: { zh: '主靈感湧現、柔美良緣、貴人暗助與內在平靜。', vi: 'Báo hiệu trực giác sáng rõ, nhân duyên đẹp và sự bình yên sâu lắng.', hi: 'सौम्य आशीर्वाद, प्रेरणा, शुभ संबंध और मानसिक शांति का सूचक।', es: 'Presagia inspiración luminosa, paz interior y sincronicidades afortunadas.' },
    gentleSubconscious: { zh: '夜空裡的星星像是在溫柔對你眨眼：就算夜再安靜，你身邊一直有指引與守護的光。', vi: 'Trăng sao dịu dàng nhắc rằng dù trong đêm tĩnh lặng, luôn có ánh sáng dõi theo và nâng đỡ bạn.', hi: 'आकाश के तारे आपको आश्वस्त कर रहे हैं कि शांत रात में भी मार्गदर्शक प्रकाश आपके साथ है।', es: 'La luna y las estrellas te guiñan calma: siempre hay luz guiando tu paso.' },
    hopeReinforcement: { zh: '你的直覺正處於最清澈的狀態，美好願望正悄悄靠近。', vi: 'Trực giác của bạn đang rất trong sáng và ước nguyện đẹp đang đến gần.', hi: 'आपका अंतर्ज्ञान अत्यंत स्पष्ट है और शुभ कामनाएँ निकट आ रही हैं।', es: 'Tu intuición brilla con claridad y tus deseos serenos toman forma.' },
    practicalAdvice: { zh: '記下夢境靈感，今晚早些放鬆享受靜謐時光。', vi: 'Ghi lại ý tưởng từ giấc mơ và dành buổi tối thư giãn nhẹ nhàng.', hi: 'सपने से मिली प्रेरणा लिख लें और शाम को शांत विश्राम करें।', es: 'Anota tus corazonadas y disfruta una velada tranquila hoy.' },
    deepReflection: { zh: '星月之美教人學會信任溫柔的節奏。', vi: 'Ánh trăng dạy ta tin vào nhịp điệu dịu dàng của cuộc sống.', hi: 'चंद्रमा और तारे धैर्य व सौम्य लय पर विश्वास सिखाते हैं।', es: 'El cielo nocturno enseña a confiar en los tiempos serenos.' },
  },
  'wedding-love': {
    title: { zh: '夢見婚禮／與心愛的人相聚', vi: 'Mơ thấy Đám cưới / Tình yêu', hi: 'विवाह या प्रियजन मिलन का सपना', es: 'Soñar con Boda o Amor' },
    extraKeywords: ['婚禮', '結婚', '愛情', 'đám cưới', 'kết hôn', 'tình yêu', 'शादी', 'विवाह', 'प्रेम', 'boda', 'amor', 'pareja'],
    meaning: { zh: '象徵承諾深化、合作結盟，或內在自我的圓滿和解與幸福感。', vi: 'Tượng trưng cho sự gắn kết bền chặt, hợp tác tốt đẹp hoặc hòa hợp sâu sắc với chính mình.', hi: 'संबंधों में प्रगाढ़ता, शुभ साझेदारी और आंतरिक सामंजस्य का प्रतीक।', es: 'Simboliza compromiso profundo, alianzas armónicas o reconciliación interior.' },
    gentleSubconscious: { zh: '婚禮代表兩個美好部分牽手合作——你的心正在學會更愛自己，也準備好迎接溫暖真誠的關係。', vi: 'Đám cưới là hình ảnh của sự đồng hành ấm áp—bạn đang học cách yêu mình và đón nhận tình cảm chân thành.', hi: 'यह सपना बताता है कि आपका मन स्नेह, सहयोग और सकारात्मक जुड़ाव के लिए पूरी तरह खुला है।', es: 'Representa unión afectuosa: estás en paz contigo y abierto a vínculos sinceros.' },
    hopeReinforcement: { zh: '溫暖與被珍惜的感覺正在走近你，敞開心懷接受善意吧！', vi: 'Sự ấm áp và trân trọng đang đến gần—hãy mở lòng đón nhận nhé.', hi: 'जीवन में स्नेह और अपनत्व बढ़ रहा है; खुले हृदय से स्वीकार करें।', es: 'El cariño y el respeto mutuo se acercan; recíbelos con el corazón abierto.' },
    practicalAdvice: { zh: '向你重視的伴侶、朋友或合作夥伴表達真誠謝意。', vi: 'Dành lời cảm ơn ấm áp tới người thân yêu hoặc người đồng hành cùng bạn.', hi: 'अपने जीवनसाथी, मित्र या सहयोगी के प्रति आभार प्रकट करें।', es: 'Expresa gratitud sincera a tu pareja, amigo o aliado importante hoy.' },
    deepReflection: { zh: '真正的結合始於內心與自己和平共處。', vi: 'Mọi gắn kết đẹp đều bắt đầu từ sự hòa hợp bên trong chính mình.', hi: 'सच्चा मिलन स्वयं के साथ शांति और सम्मान से शुरू होता है।', es: 'Toda unión sana comienza al hacer las paces contigo mismo.' },
  },
  'journey-road': {
    title: { zh: '夢見旅行／寬廣道路', vi: 'Mơ thấy Hành trình / Con đường', hi: 'यात्रा या खुले मार्ग का सपना', es: 'Soñar con Viaje o Camino' },
    extraKeywords: ['旅行', '路', '道路', 'du lịch', 'con đường', 'यात्रा', 'रास्ता', 'मार्ग', 'viaje', 'camino', 'carretera'],
    meaning: { zh: '人生即將展開令人期待的新階段，遠方機會、學習或新環境帶來好運。', vi: 'Báo hiệu chặng đường mới đầy hứng khởi, cơ hội từ xa hoặc bước chuyển tích cực.', hi: 'जीवन में नए रोमांचक चरण, सीखने और दूरस्थ अवसरों का शुभ संकेत।', es: 'Anuncia una etapa nueva estimulante, aprendizajes y caminos que se abren.' },
    gentleSubconscious: { zh: '一條展開在眼前的道路，代表你的心正興奮地準備冒險：不管走快或走慢，每一步都算數！', vi: 'Con đường rộng mở phía trước cho thấy lòng bạn đã sẵn sàng khám phá—đi nhanh hay chậm mỗi bước đều đáng quý.', hi: 'खुला रास्ता बताता है कि आपका मन नई खोज और प्रगति के लिए तैयार है—हर छोटा कदम महत्वपूर्ण है।', es: 'Un camino abierto muestra que tu mente está lista para avanzar: cada paso cuenta.' },
    hopeReinforcement: { zh: '前面的風景比你以為的更美，帶著好奇心穩步出發吧！', vi: 'Cảnh đẹp phía trước còn rực rỡ hơn bạn nghĩ—hãy vững tin bước đi nhé.', hi: 'आगे का मार्ग आशाजनक और सुंदर है; धैर्य व उत्साह से बढ़ते रहें।', es: 'El paisaje que viene es más luminoso de lo que imaginas; avanza con confianza.' },
    practicalAdvice: { zh: '規劃一個期待的小行程或為三個月後的目標邁出一步。', vi: 'Lên kế hoạch một chuyến đi nhỏ hoặc bắt đầu bước đầu cho mục tiêu 3 tháng tới.', hi: 'अगले तीन महीनों के लक्ष्य के लिए आज एक सरल योजना बनाएँ।', es: 'Traza un pequeño plan ilusionante o da hoy un paso hacia tu meta trimestral.' },
    deepReflection: { zh: '旅程的意義不只在終點，更在沿途越來越從容的你。', vi: 'Ý nghĩa hành trình nằm ở sự trưởng thành bình an của bạn qua từng bước.', hi: 'यात्रा का सौंदर्य केवल मंज़िल नहीं, बल्कि उस दौरान आपके विकास में है।', es: 'El valor del viaje está en la serenidad que ganas al caminarlo.' },
  },
  'lucky-numbers': {
    title: { zh: '夢見數字／幸運號碼', vi: 'Mơ thấy Con số / Số may mắn', hi: 'शुभ अंकों का सपना', es: 'Soñar con Números de Suerte' },
    extraKeywords: ['數字', '號碼', '樂透', 'con số', 'số đẹp', 'xổ số', 'अंक', 'नंबर', 'números', 'lotería'],
    meaning: { zh: '潛意識捕捉到特別的時機代碼或幸運符號，可結合出生靈數輕鬆參考。', vi: 'Tiềm thức đang gửi gắm mã thời điểm hoặc con số may mắn đặc biệt để bạn tham khảo nhẹ nhàng.', hi: 'आपका अवचेतन किसी शुभ समय या भाग्यशाली अंक का संकेत दे रहा है।', es: 'Tu subconsciente destaca un código de tiempo o motivo afortunado para explorar con ligereza.' },
    gentleSubconscious: { zh: '當心裡充滿期待與好奇時，大腦最愛玩數字小謎題——這份開朗的希望本身就是你最強的幸運符！', vi: 'Khi lòng vui vẻ và đầy hy vọng, tâm trí hay gửi những con số thú vị—chính niềm lạc quan ấy là bùa may mắn nhất!', hi: 'जब मन आशावान और उत्साहित होता है तब सपनों में अंक दिखते हैं—यही सकारात्मक भाव आपका सबसे बड़ा सौभाग्य है।', es: 'Cuando tu mente siente ilusión, juega con números: esa chispa optimista es tu mejor amuleto.' },
    hopeReinforcement: { zh: '保持輕鬆好玩的心情，同時張開雙眼留意現實中悄然降臨的好機會！', vi: 'Hãy vui vẻ đón nhận nhẹ nhàng và đừng bỏ lỡ cơ hội thực tế đang đến gần nhé.', hi: 'हल्के-फुल्के आनंद के साथ वास्तविक जीवन के शुभ अवसरों को भी पहचानें।', es: 'Disfruta la señal con alegría mientras notas las oportunidades reales que llegan hoy.' },
    practicalAdvice: { zh: '醒來立刻記下數字，並到幸運選號區理性搭配參考。', vi: 'Ghi lại ngay con số vừa nhớ và thử ghép hài hòa tại cổng Số đẹp.', hi: 'जागते ही अंक लिख लें और शुभ अंक पोर्टल में संतुलित संयोजन देखें।', es: 'Anota las cifras al despertar y pruébalas con responsabilidad en el portal de Lotería.' },
    deepReflection: { zh: '夢中數字常與重要紀念日、年齡或里程碑相呼應。', vi: 'Các con số trong mơ thường liên hệ với ngày kỷ niệm hoặc cột mốc đáng nhớ.', hi: 'सपने के अंक अक्सर किसी महत्वपूर्ण तिथि या जीवन के पड़ाव से जुड़े होते हैं।', es: 'Las cifras oníricas suelen reflejar fechas queridas o metas cercanas.' },
  },
};

function mergeLocalized(core: CoreLocalizedText, extra: Record<ExtraLang, string>): LocalizedText {
  return {
    ...core,
    ...extra,
  };
}

export function applyDreamExtraLangs(raw: RawDreamEntry[]): DreamEntry[] {
  return raw.map((entry) => {
    const ext = DREAM_EXTRA_LANGS[entry.id];
    return {
      ...entry,
      title: mergeLocalized(entry.title, ext.title),
      keywords: [...entry.keywords, ...ext.extraKeywords],
      meaning: mergeLocalized(entry.meaning, ext.meaning),
      gentleSubconscious: mergeLocalized(entry.gentleSubconscious, ext.gentleSubconscious),
      hopeReinforcement: mergeLocalized(entry.hopeReinforcement, ext.hopeReinforcement),
      practicalAdvice: mergeLocalized(entry.practicalAdvice, ext.practicalAdvice),
      deepReflection: mergeLocalized(entry.deepReflection, ext.deepReflection),
    };
  });
}
